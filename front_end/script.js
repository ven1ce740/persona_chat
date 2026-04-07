const API_BASE = "http://127.0.0.1:8000";

const personaListEl = document.getElementById("personaList");
const personaForm = document.getElementById("personaForm");
const refreshBtn = document.getElementById("refreshBtn");

const selectedPersonaNameEl = document.getElementById("selectedPersonaName");
const selectedPersonaMetaEl = document.getElementById("selectedPersonaMeta");
const deletePersonaBtn = document.getElementById("deletePersonaBtn");

const chatMessagesEl = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const sendBtn = document.getElementById("sendBtn");

const personaFormError = document.getElementById("personaFormError");
const chatError = document.getElementById("chatError");

const chatHistories = {};

let selectedPersonaId = null;
let selectedPersonaData = null;

function setPersonaFormError(message = "") {
  if (personaFormError) {
    personaFormError.textContent = message;
  }
}

function setChatError(message = "") {
  if (chatError) {
    chatError.textContent = message;
  }
}

function resetChatView() {
  chatMessagesEl.innerHTML = `
    <div class="empty-state">
      <h3>Чат эхлээгүй байна</h3>
      <p>Persona сонгоод мессеж бичээрэй.</p>
    </div>
  `;
}

function saveCurrentChat() {
  if (!selectedPersonaId) return;
  chatHistories[selectedPersonaId] = chatMessagesEl.innerHTML;
}

function loadChatForPersona(personaId) {
  const history = chatHistories[personaId];
  if (history) {
    chatMessagesEl.innerHTML = history;
  } else {
    resetChatView();
  }
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function clearChatEmptyState() {
  const empty = chatMessagesEl.querySelector(".empty-state");
  if (empty) empty.remove();
}

function addMessage(role, text = "") {
  clearChatEmptyState();

  const row = document.createElement("div");
  row.className = `message-row ${role}`;

  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  bubble.textContent = text;

  row.appendChild(bubble);
  chatMessagesEl.appendChild(row);
  chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;

  return bubble;
}

function setSelectedPersona(personaId, personaData) {
  if (selectedPersonaId && selectedPersonaId !== personaId) {
    saveCurrentChat();
  }

  selectedPersonaId = personaId;
  selectedPersonaData = personaData;

  selectedPersonaNameEl.textContent = personaData.name;
  selectedPersonaMetaEl.textContent = `${personaData.lived_place} • ${personaData.birthdate}`;
  deletePersonaBtn.disabled = false;
  chatInput.disabled = false;
  sendBtn.disabled = false;

  document.querySelectorAll(".persona-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.id === personaId);
  });

  loadChatForPersona(personaId);
  setChatError("");
}

async function loadPersonas() {
  try {
    const res = await fetch(`${API_BASE}/personas`);
    if (!res.ok) throw new Error("Persona жагсаалт авч чадсангүй.");

    const data = await res.json();
    renderPersonaList(data.personas || []);
  } catch (err) {
    personaListEl.innerHTML = `<p class="status-text">${err.message}</p>`;
  }
}

function renderPersonaList(personas) {
  personaListEl.innerHTML = "";

  if (!personas.length) {
    personaListEl.innerHTML = `<p class="status-text">Одоогоор persona алга.</p>`;
    return;
  }

  personas.forEach((persona) => {
    const item = document.createElement("div");
    item.className = "persona-item";
    item.dataset.id = persona.id;

    item.innerHTML = `
      <h3>${escapeHtml(persona.name)}</h3>
      <p>${escapeHtml(persona.lived_place)}</p>
    `;

    item.addEventListener("click", async () => {
      await loadSinglePersona(persona.id);
    });

    personaListEl.appendChild(item);
  });
}

async function loadSinglePersona(personaId) {
  try {
    const res = await fetch(`${API_BASE}/personas/${personaId}`);
    if (!res.ok) throw new Error("Persona мэдээлэл авч чадсангүй.");

    const data = await res.json();
    setSelectedPersona(personaId, data);
  } catch (err) {
    alert(err.message);
  }
}

personaForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  setPersonaFormError("");

  const payload = {
    name: document.getElementById("name").value.trim(),
    birthdate: document.getElementById("birthdate").value.trim(),
    lived_place: document.getElementById("lived_place").value.trim(),
    details: document.getElementById("details").value.trim(),
    gender: document.getElementById("gender").value,
    language_style: document.getElementById("language_style").value,
  };

  if (payload.details.length < 10) {
    setPersonaFormError("Тайлбар хэтэрхий богино байна. Хамгийн багадаа 10 тэмдэгт оруулна уу.");
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/personas`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      if (data.detail) {
        if (Array.isArray(data.detail)) {
          const firstError = data.detail[0];
          setPersonaFormError(firstError.msg || "Оруулсан мэдээллийг шалгана уу.");
        } else {
          setPersonaFormError(data.detail);
        }
      } else {
        setPersonaFormError("Persona үүсгэж чадсангүй.");
      }
      return;
    }

    personaForm.reset();
    setPersonaFormError("");
    await loadPersonas();
    await loadSinglePersona(data.id);
    alert("Persona амжилттай үүслээ.");
  } catch (err) {
    setPersonaFormError(err.message);
  }
});

deletePersonaBtn.addEventListener("click", async () => {
  if (!selectedPersonaId) return;

  const ok = confirm(`"${selectedPersonaData.name}" persona-г устгах уу?`);
  if (!ok) return;

  try {
    const res = await fetch(`${API_BASE}/personas/${selectedPersonaId}`, {
      method: "DELETE",
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || "Устгаж чадсангүй.");
    }

    selectedPersonaId = null;
    selectedPersonaData = null;
    selectedPersonaNameEl.textContent = "Persona сонгоно уу";
    selectedPersonaMetaEl.textContent = "Чатлахын өмнө зүүн талаас persona сонго.";
    deletePersonaBtn.disabled = true;
    chatInput.disabled = true;
    sendBtn.disabled = true;

    chatMessagesEl.innerHTML = `
      <div class="empty-state">
        <h3>Чат эхлээгүй байна</h3>
        <p>Persona сонгоод мессеж бичээрэй.</p>
      </div>
    `;

    await loadPersonas();
    alert(data.message || "Устгалаа.");
  } catch (err) {
    alert(err.message);
  }
});

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const message = chatInput.value.trim();
  if (!message || !selectedPersonaId) return;

  addMessage("user", message);
  chatInput.value = "";

  const assistantBubble = addMessage("assistant", "");

  try {
    const res = await fetch(`${API_BASE}/personas/${selectedPersonaId}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    if (!res.ok || !res.body) {
      throw new Error("Chat response авч чадсангүй.");
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const parts = buffer.split("\n\n");
      buffer = parts.pop();

      for (const part of parts) {
        if (!part.startsWith("data: ")) continue;

        const text = part.replace(/^data:\s*/, "");

        if (text === "[DONE]") {
          continue;
        }

        if (text.startsWith("[ERROR]")) {
          assistantBubble.textContent = text;
          continue;
        }

        assistantBubble.textContent += text;
        chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
      }
    }
  } catch (err) {
    assistantBubble.textContent = `[ERROR] ${err.message}`;
  }
});

refreshBtn.addEventListener("click", loadPersonas);

loadPersonas();