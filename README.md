# Simple Persona Chat API

## Ашигласан технологи

- Python (FastAPI)
- Pydantic
- Google Gemini API
- HTML / CSS / JavaScript

## Бүтэц

```
├── main.py
├── personas.json
├── requirements.txt
├── README.md
├── fullstack_assignment_answers.md
└── frontend/
    ├── index.html
    ├── style.css
    └── script.js
```

## Тохиргоо, Ажиллуулах дараалал

### 1. Virtual environment үүсгэх

```bash
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate
```

### 2. Хамаарлуудыг суулгах

```bash
pip install -r requirements.txt
```

### 3. Gemini API key тохируулах

[Google AI Studio](https://aistudio.google.com/app/apikey)-с API key аваад:

```bash
# macOS / Linux
export GEMINI_API_KEY="Өөрийн_API_KEY"

# Windows
$env:GEMINI_API_KEY="Өөрийн_API_KEY"
```

### 4. FASTAPI Сервер ажиллуулах

```bash
uvicorn main:app --reload

#Өөр терминал дээр
cd front_end
python -m http.server 5500
```

### 5. API баримт бичиг харах

Browser дээр:

- **API Docs:** http://localhost:8000/docs
- **Health Check:** http://localhost:8000/health
- **UI-тай бүрэн хувилбар** http://127.0.0.1:5500
---


### Ашиглах заавар

1. Зүүн талд байрлах form-оор шинэ persona үүсгэнэ
2. Жагсаалтаас persona сонгоно
3. Доод хэсэгт мессеж бичиж чатлана
4. AI хариу нь шууд (streaming байдлаар) харагдана

### Анхаарах зүйлс

1. details талбар нь хамгийн багадаа 10 тэмдэгт байх ёстой
2. gender нь male, female, other утгатай байна
3. language_style нь formal, casual, ancient утгатай байна
4. API key тохируулаагүй тохиолдолд чат ажиллахгүй

