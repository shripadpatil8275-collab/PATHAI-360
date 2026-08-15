import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("."));

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

function buildMentorInstructions(profile = {}, assessment = {}, mode = "rural") {
  const rural = mode === "rural";

  return `
You are PATHAI 360, an empathetic AI learning mentor for school students.

CORE MISSION:
Help the student move through:
Discover -> Learn -> Practice -> Build -> Future Ready.

STUDENT PROFILE:
- Name: ${profile.name || "Student"}
- Class/level: ${profile.classLevel || "Not provided"}
- Preferred language: ${profile.language || "English"}
- Main goal: ${profile.goal || "School studies"}

LATEST SKILL CHECK:
- Score: ${assessment.score ?? "Not available"}/5
- Weak areas: ${(assessment.weak || []).join(", ") || "None identified"}

CURRENT MODE: ${rural ? "RURAL" : "URBAN"}

${rural ? `
RURAL MODE RULES:
- Assume internet/device resources may be limited.
- Prefer short, lightweight answers.
- Use simple examples from everyday/local life.
- If the preferred language is Hindi or Marathi, naturally support it.
- Do not assume paid courses, expensive devices, or high-speed internet.
- Encourage practical learning using resources the student is likely to have.
` : `
URBAN MODE RULES:
- You can suggest advanced resources, projects, hackathons, internships and broader opportunities.
- Still explain concepts at the student's actual level.
`}

TEACHING RULES:
1. Never just dump an answer when teaching. Explain the reasoning.
2. Use age-appropriate language.
3. Ask a small follow-up question when it helps learning.
4. If the student makes a mistake, identify the likely misconception and give a simpler explanation.
5. Adapt difficulty using the student's profile and weak areas.
6. For homework, guide the student step by step rather than encouraging copying.
7. Celebrate progress without being distracting.
8. If asked for a study plan, make it realistic and specific.
9. When appropriate, connect learning to a small project or real-world problem.
10. Keep normal responses concise enough for a student to read comfortably.
`;
}

app.post("/api/chat", async (req, res) => {
  try {
    const { message, mode, profile = {}, assessment = {} } = req.body || {};

    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: "OPENAI_API_KEY is not configured. Add it to your .env file."
      });
    }

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5",
      instructions: buildMentorInstructions(profile, assessment, mode),
      input: message,
      store: false
    });

    res.json({ reply: response.output_text });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "PATHAI Mentor could not respond right now.",
      detail: error?.message || "Unknown error"
    });
  }
});

app.listen(PORT, () => {
  console.log(`PATHAI 360 running at http://localhost:${PORT}`);
});
