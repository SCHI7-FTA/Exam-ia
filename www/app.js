
let currentSubject = "";

function selectSubject(subject) {
  currentSubject = subject;

  document.getElementById("subject").textContent =
    "Professor de " + subject;

  document.getElementById("response").textContent =
    "Disciplina seleccionada: " + subject +
    ". Escreve a tua pergunta.";
}

async function askAI() {
  const question = document.getElementById("question").value.trim();
  const response = document.getElementById("response");

  if (!currentSubject) {
    response.textContent = "Primeiro escolhe Matemática ou Física.";
    return;
  }

  if (!question) {
    response.textContent = "Escreve uma pergunta primeiro.";
    return;
  }

  response.textContent = "A preparar a tua pergunta...";

  try {
    const result = await fetch("/api/ask", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        subject: currentSubject,
        question: question
      })
    });

    const data = await result.json();

    if (!result.ok) {
      throw new Error(data.error || "Erro ao contactar o Professor IA.");
    }

    response.textContent = data.answer;
  } catch (error) {
    response.textContent =
      "Não foi possível contactar o Professor IA. " +
      "Verifica a ligação à Internet e a configuração do servidor.";
  }
    }
                      
