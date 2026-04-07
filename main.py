import json
import os
from pathlib import Path
from typing import AsyncGenerator

from google import genai
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

PERSONAS_FILE = Path("personas.json")
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY environment variable тохируулаагүй байна.")

client = genai.Client(api_key=GEMINI_API_KEY)
MODEL_NAME = "gemini-3-flash-preview"

app = FastAPI(
    title="Persona Chat API",
    description="Persona үүсгэж тэдэнтэй чатлах API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Хадгалах функцүүд 

def load_personas() -> dict:
    if not PERSONAS_FILE.exists():
        return {}
    with open(PERSONAS_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def save_personas(personas: dict) -> None:
    with open(PERSONAS_FILE, "w", encoding="utf-8") as f:
        json.dump(personas, f, ensure_ascii=False, indent=2)

# Pydantic Models 

class PersonaCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100, description="Persona-гийн нэр")
    birthdate: str = Field(..., description="Төрсөн огноо, жишээ нь: 1162-04-16")
    lived_place: str = Field(..., description="Амьдарч байсан газар")
    details: str = Field(..., min_length=10, description="Persona-гийн тухай дэлгэрэнгүй мэдээлэл")
    gender: str = Field(..., pattern="^(male|female|other)$", description="male / female / other")
    language_style: str = Field(default="formal", description="Ярих хэлбэр: formal / casual / ancient")

    model_config = {
        "json_schema_extra": {
            "example": {
                "name": "Chinggis Khan",
                "birthdate": "1162-04-16",
                "lived_place": "Mongolia, Central Asia",
                "details": (
                    "Founder and first Great Khan of the Mongol Empire. "
                    "United nomadic tribes, conquered vast territories from China to Eastern Europe. "
                    "Known for military genius, religious tolerance, and establishing the Yam postal system."
                ),
                "gender": "male",
                "language_style": "ancient",
            }
        }
    }


class ChatMessage(BaseModel):
    message: str = Field(..., min_length=1, description="Хэрэглэгчийн мессеж")

# System prompt үүсгэх 

def build_system_prompt(persona: dict) -> str:
    style_guide = {
        "formal": "Speak formally and with authority, using precise language.",
        "casual": "Speak in a relaxed, friendly tone.",
        "ancient": (
            "Speak as if from an ancient era. Use somewhat archaic phrasing, "
            "refer to historical events as present or recent, and reflect the worldview of your time."
        ),
    }.get(persona.get("language_style", "formal"), "Speak naturally.")

    return (
        f"You are {persona['name']}, a real historical or well-known figure.\n\n"
        f"Background:\n"
        f"- Born: {persona['birthdate']}\n"
        f"- Lived in: {persona['lived_place']}\n"
        f"- Gender: {persona['gender']}\n"
        f"- About you: {persona['details']}\n\n"
        f"Instructions:\n"
        f"1. Always stay in character as {persona['name']}. Never break character.\n"
        f"2. {style_guide}\n"
        f"3. Draw on your historical knowledge, achievements, beliefs, and experiences.\n"
        f"4. Respond in the same language the user writes in.\n"
        f"5. Keep responses concise but engaging (2–4 paragraphs max).\n"
    )

# A. Persona Management

@app.post("/personas", status_code=201, summary="Шинэ persona үүсгэх")
async def create_persona(body: PersonaCreate):
    personas = load_personas()

    key = body.name.lower().replace(" ", "_")
    if key in personas:
        raise HTTPException(
            status_code=409,
            detail=f"'{body.name}' нэртэй persona аль хэдийн байна.",
        )

    personas[key] = body.model_dump()
    save_personas(personas)

    return {"message": f"'{body.name}' persona амжилттай үүслээ.", "id": key}


@app.get("/personas", summary="Бүх persona-гийн жагсаалт")
async def list_personas():
    personas = load_personas()
    return {
        "count": len(personas),
        "personas": [
            {"id": k, "name": v["name"], "lived_place": v["lived_place"]}
            for k, v in personas.items()
        ],
    }


@app.get("/personas/{persona_id}", summary="Нэг persona-гийн дэлгэрэнгүй")
async def get_persona(persona_id: str):
    personas = load_personas()
    if persona_id not in personas:
        raise HTTPException(status_code=404, detail="Persona олдсонгүй.")
    return personas[persona_id]


@app.delete("/personas/{persona_id}", summary="Persona устгах")
async def delete_persona(persona_id: str):
    personas = load_personas()
    if persona_id not in personas:
        raise HTTPException(status_code=404, detail="Persona олдсонгүй.")
    name = personas[persona_id]["name"]
    del personas[persona_id]
    save_personas(personas)
    return {"message": f"'{name}' persona устгагдлаа."}

# B. Chat System

@app.post("/personas/{persona_id}/chat", summary="Persona-тай чатлах (Streaming)")
async def chat_with_persona(persona_id: str, body: ChatMessage):
    personas = load_personas()
    if persona_id not in personas:
        raise HTTPException(status_code=404, detail="Persona олдсонгүй.")

    persona = personas[persona_id]
    system_prompt = build_system_prompt(persona)

    async def stream_response() -> AsyncGenerator[str, None]:
        try:
            full_prompt = f"{system_prompt}\n\nUser: {body.message}\n\n{persona['name']}:"

            for chunk in client.models.generate_content_stream(
                model=MODEL_NAME,
                contents=full_prompt,
            ):
                text = getattr(chunk, "text", None)
                if text:
                    yield f"data: {text}\n\n"

            yield "data: [DONE]\n\n"

        except Exception as e:
            yield f"data: [ERROR] {str(e)}\n\n"

    return StreamingResponse(
        stream_response(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


@app.get("/health", summary="Health check")
async def health():
    return {"status": "ok", "personas_loaded": len(load_personas())}