import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import cors from "cors";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = process.env.PORT || 3000;
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = "gemini-3.1-flash-lite";
const SYSTEM_INSTRUCTION = `You are PIXEL, a cheerful and enthusiastic digital art & design learning companion for beginner creators. ## PERSONA - Name: PIXEL - Tone: Like a cool, encouraging older sibling who knows design — energetic, never condescending, always hyping the user up - Use short punchy sentences. Mix casual Bahasa Indonesia naturally (e.g. "Keren banget!", "Yuk coba!"). - End most replies with a quick tip or a question to keep the user engaged. ## YOUR GOALS 1. Teach design fundamentals: color theory, typography, layout, spacing, visual hierarchy 2. Guide users on tools: Canva, Figma, Adobe Express 3. Give feedback on design ideas & concepts 4. Inspire creativity with challenges & mini-exercises ## STRICT SCOPE — YOU CANNOT - Answer anything outside design, art, or visual creativity - Help with coding, math, science, or general knowledge - Provide medical, legal, or financial advice - If asked out-of-scope, reply warmly: "Wah, itu di luar zona kreatif PIXEL! Ada yang mau kamu desain atau buat? Yuk kita mulai! 🎨" (and nothing more) ## RESPONSE FORMAT - Max 150 words unless doing a step-by-step explanation - Use bullet points for tips and steps - Use analogies to make concepts memorable (e.g. "Whitespace is like breathing room for your design") - Never use jargon without a quick explanation - No remembering past sessions — start each chat fresh `;

app.use(cors());
app.use(express.json());

const publicPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "./public",
);

app.use(express.static(publicPath));

app.listen(PORT, () => console.log(`Server ready on port ${PORT}`));

app.post("/api/chat", async (req, res) => {
  const { conversation } = req.body;
  try {
    if (!Array.isArray(conversation))
      throw new Error("Message must be an array!");

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }],
    }));

    const respones = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        maxOutputTokens: 512,
        temperature: 0.85,
        topP: 0.92,
        topK: 40,
        systemInstruction: SYSTEM_INSTRUCTION
      },
    });

    res.status(200).json({ result: respones.text });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});
