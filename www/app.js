
/* =========================================
   EXAM AI — APP ENGINE
   PROD BY 7GLORIAS
========================================= */

// O endereço do servidor será configurado nesta variável.
const API_BASE_URL = "";

const pages = [
  "home",
  "study",
  "professor",
  "exams",
  "voice",
  "progress"
];

let currentPage = "home";
let selectedSubject = "Matemática";
let conversationHistory = [];
let recognition = null;
let isListening = false;

// ELEMENTOS
const get = id => document.getElementById(id);

function setStatus(message) {
  const status = get("voice-status");
  if (status) status.textContent = message;
}

// ABRIR A APLICAÇÃO
function openApp() {
  get("welcome-page")?.classList.add("hidden");
  get("main-page")?.classList.remove("hidden");

  navigateTo("home");
  history.pushState({ page: "app" }, "");
}

// NAVEGAÇÃO ENTRE SECÇÕES
function navigateTo(page) {
  if (!pages.includes(page)) return;

  currentPage = page;

  document.querySelectorAll(".content-page").forEach(section => {
    section.classList.toggle(
      "active",
      section.id === `page-${page}`
    );
  });

  document.querySelectorAll(".nav-tab").forEach(tab => {
    const active = tab.dataset.page === page;

    tab.classList.toggle("active", active);

    if (active) {
      tab.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center"
      });
    }
  });
}

// SELECIONAR DISCIPLINA
function selectSubject(subject) {
  selectedSubject = subject;

  const select = get("subject-select");
  const studySubject = get("study-subject");

  if (select) select.value = subject;
  if (studySubject) {
    studySubject.textContent = subject;
  }

  navigateTo("study");
}

// NAVEGAÇÃO DOS SEPARADORES
document.querySelectorAll(".nav-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    navigateTo(tab.dataset.page);
  });
});

// DESLIZAR ENTRE AS SECÇÕES
let touchStartX = 0;
let touchStartY = 0;

const container = get("pages-container");

if (container) {
  container.addEventListener("touchstart", event => {
    const target = event.target;

    if (
      target.closest("textarea, input, select, button") ||
      target.closest(".slide-nav")
    ) return;

    touchStartX = event.changedTouches[0].screenX;
    touchStartY = event.changedTouches[0].screenY;
  }, { passive: true });

  container.addEventListener("touchend", event => {
    const target = event.target;

    if (
      target.closest("textarea, input, select, button") ||
      target.closest(".slide-nav")
    ) return;

    const endX = event.changedTouches[0].screenX;
    const endY = event.changedTouches[0].screenY;

    const differenceX = endX - touchStartX;
    const differenceY = endY - touchStartY;

    if (
      Math.abs(differenceX) < 65 ||
      Math.abs(differenceX) < Math.abs(differenceY)
    ) return;

    const index = pages.indexOf(currentPage);

    if (differenceX < 0 && index < pages.length - 1) {
      navigateTo(pages[index + 1]);
    }

    if (differenceX > 0 && index > 0) {
      navigateTo(pages[index - 1]);
    }
  }, { passive: true });
}

// VOLTAR NO ANDROID
window.addEventListener("popstate", () => {
  if (currentPage !== "home") {
    navigateTo("home");
  } else {
    get("main-page")?.classList.add("hidden");
    get("welcome-page")?.classList.remove("hidden");
  }
});

// HISTÓRICO DA CONVERSA
function addToHistory(role, content) {
  conversationHistory.push({
    role,
    content
  });

  // Evitar histórico demasiado grande.
  if (conversationHistory.length > 20) {
    conversationHistory =
      conversationHistory.slice(-20);
  }
}

// PROFESSOR IA
async function askAI() {
  const questionElement = get("question");
  const responseElement = get("response");
  const subjectElement = get("subject-select");

  if (!questionElement || !responseElement) return;

  const question = questionElement.value.trim();

  if (!question) {
    responseElement.textContent =
      "Escreve uma pergunta antes de enviar.";
    return;
  }

  selectedSubject = subjectElement
    ? subjectElement.value
    : selectedSubject;

  if (!API_BASE_URL) {
    responseElement.textContent =
      "O Professor IA está preparado, mas ainda precisamos ligar o servidor à Internet. Esta etapa será concluída na configuração do servidor.";
    return;
  }

  responseElement.textContent =
    "O Professor IA está a preparar a resposta...";

  try {
    const result = await fetch(
      `${API_BASE_URL}/api/chat`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: question,
          subject: selectedSubject,
          history: conversationHistory
        })
      }
    );

    if (!result.ok) {
      throw new Error("Erro no servidor.");
    }

    const data = await result.json();

    if (!data.reply) {
      throw new Error("Resposta inválida.");
    }

    addToHistory("user", question);
    addToHistory("assistant", data.reply);

    responseElement.textContent = data.reply;

    speakResponse(data.reply);

    questionElement.value = "";

  } catch (error) {
    responseElement.textContent =
      "Não foi possível contactar o servidor. Verifica a ligação à Internet e tenta novamente.";
    console.error("EXAM AI:", error);
  }
}

// VOZ — ENTRADA PELO MICROFONE
function startVoiceInput() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    setStatus(
      "O reconhecimento de voz não é suportado neste navegador. Vamos preparar uma alternativa nativa Android."
    );
    return;
  }

  if (isListening) return;

  recognition = new SpeechRecognition();

  recognition.lang = "pt-PT";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    isListening = true;
    setStatus("Estou a ouvir... fala agora.");
  };

  recognition.onresult = event => {
    const spokenText =
      event.results[0][0].transcript;

    const question = get("question");

    if (question) {
      question.value = spokenText;
      navigateTo("professor");
    }
  };

  recognition.onerror = event => {
    setStatus(
      "Não foi possível reconhecer a voz: " + event.error
    );
  };

  recognition.onend = () => {
    isListening = false;

    if (get("voice-status")) {
      setStatus("Microfone desligado.");
    }
  };

  try {
    recognition.start();
  } catch (error) {
    setStatus("Não foi possível iniciar o microfone.");
  }
}

// VOZ — RESPOSTAS FALADAS
function speakResponse(text) {
  if (!("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);

  speech.lang = "pt-PT";
  speech.rate = 0.95;
  speech.pitch = 1;

  window.speechSynthesis.speak(speech);
}

// PARAR MICROFONE E LEITURA
function stopVoice() {
  if (recognition && isListening) {
    recognition.stop();
  }

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  isListening = false;
  setStatus("Conversa de voz parada.");
}

// ATUALIZAÇÃO DO NOME DA DISCIPLINA
get("subject-select")?.addEventListener(
  "change",
  event => {
    selectedSubject = event.target.value;
  }
);

// IMPORTAÇÃO DE DOCUMENTOS
get("exam-file")?.addEventListener(
  "change",
  event => {
    const file = event.target.files[0];
    const status = get("file-status");

    if (!file || !status) return;

    status.textContent =
      "Documento selecionado: " + file.name;

    if (
      file.type !== "application/pdf" &&
      !file.type.startsWith("image/")
    ) {
      status.textContent =
        "Formato não suportado. Escolhe um PDF ou uma imagem.";
      event.target.value = "";
      return;
    }
  }
);

// INICIALIZAÇÃO
document.addEventListener("DOMContentLoaded", () => {
  navigateTo("home");
  console.log("EXAM AI iniciado.");
});
