
import express from "express";
import OpenAI from "openai";
import rateLimit from "express-rate-limit";

const app = express();

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.use(express.json({ limit: "20kb" }));

app.use(rateLimit({
  windowMs: 60 * 1000,
  limit: 10
}));

app.get("/", (req, res) => {
  res.json({
    name: "ChatGPT Server",
    status: "online"
  });
});

app.post("/chat", async (req, res) => {
  try {
    if (
      req.headers.authorization !==
      `Bearer ${process.env.APP_TOKEN}`
    ) {
      return res.status(401).json({
        error: "Acesso não autorizado"
      });
    }

    const messages = req.body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Mensagens inválidas"
      });
    }

    const history = messages.slice(-12);

    if (!history.every(m =>
      ["user", "assistant"].includes(m.role) &&
      typeof m.content === "string" &&
      m.content.length <= 4000
    )) {
      return res.status(400).json({
        error: "Formato inválido"
      });
    }

    const response = await ai.responses.create({
      model: "gpt-6-luna",
      instructions: "Você é o ChatGPT. Responda naturalmente em português.",
      input: history,
      max_output_tokens: 400,
      store: false
    });

    res.json({
      reply: response.output_text
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      error: "Erro ao conversar com a IA."
    });
  }
});

const PORT = process.env.PORT || 10000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("Servidor iniciado!");
});
