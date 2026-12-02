
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const headers = {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    // Teste de funcionamento
    if (url.pathname === "/health" && request.method === "GET") {
      return Response.json({
        status: "online",
        app: "EXAM AI",
        version: "1.0.0",
        message: "Servidor a funcionar corretamente."
      }, { headers });
    }

    // Endpoint do Professor IA
    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const data = await request.json();

        const message = String(data.message || "").trim();
        const subject = String(data.subject || "Matemática");

        if (!message) {
          return Response.json({
            error: "Escreve uma pergunta."
          }, { status: 400, headers });
        }

        if (message.length > 5000) {
          return Response.json({
            error: "A pergunta é demasiado longa."
          }, { status: 413, headers });
        }

        return Response.json({
          reply: "O servidor EXAM AI está online. O motor de inteligência artificial ainda precisa de ser ligado.",
          subject: subject,
          connected: false
        }, { headers });

      } catch {
        return Response.json({
          error: "Não foi possível processar o pedido."
        }, { status: 400, headers });
      }
    }

    return Response.json({
      error: "Rota não encontrada."
    }, { status: 404, headers });
  }
};
