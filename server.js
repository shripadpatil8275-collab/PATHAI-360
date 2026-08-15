import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("."));

const hasApiKey = Boolean(process.env.OPENAI_API_KEY);

const client = hasApiKey
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

function demoReply(message, mode = "rural") {
  const text = String(message || "").toLowerCase();

  if (text.includes("fraction")) {
    return "A fraction shows a part of a whole. For example, 3/4 means 3 equal parts out of 4.";
  }

  if (text.includes("photosynthesis")) {
    return "Photosynthesis is the process where green plants use sunlight, water and carbon dioxide to make food and release oxygen.";
  }

  if (text.includes("study plan")) {
    return mode === "rural"
      ? "Aaj ka simple 30-minute plan: 10 min concept, 10 min examples, aur 10 min practice. Low-data resources ko priority do."
      : "Aaj ka 45-minute plan: 15 min concept, 15 min examples, aur 15 min practice.";
  }

  if (text.includes("practice") || text.includes("question")) {
    return "Practice question: Ek class mein 20 students hain aur 5 absent hain. Kitne percent students absent hain? Hint: (5 ÷ 20) × 100.";
  }

  return `Main PATHAI Demo Mentor hoon 🤖. Tumne poocha: "${message}". Abhi hum API key ke bina Demo Mode mein hain.`;
}

app.post("/api/chat", async (req, res) => {
  try {
    const { message, mode } = req.body || {};

    if (!message) {
      return res.status(400).json({
        error: "Message is required."
      });
    }

    // API KEY NA HO TO DEMO AI
    if (!hasApiKey) {
      return res.json({
        reply: demoReply(message, mode)
      });
    }

    // API KEY HO TO REAL AI
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5",
      instructions:
        "You are PATHAI 360, an empathetic AI learning mentor. Explain concepts simply and help students learn step by step.",
      input: message,
      store: false
    });

    res.json({
      reply: response.output_text
    });

  } catch (error) {
    console.error(error);

    // Error hone par bhi demo response
    res.json({
      reply: demoReply(req.body?.message, req.body?.mode)
    });
  }
});

app.listen(PORT, () => {
  console.log(`PATHAI 360 running on port ${PORT}`);

  if (hasApiKey) {
    console.log("Mode: REAL AI");
  } else {
    console.log("Mode: DEMO AI (No API key required)");
  }
});
