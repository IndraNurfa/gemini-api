import { GoogleGenAI } from '@google/genai';
import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import multer from 'multer';

const app = express();
const PORT = process.env.PORT || 3000;
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = 'gemini-3.1-flash-lite';

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

app.use(cors());
app.use(express.json());

app.listen(PORT, () => console.log(`Server ready on port :${PORT}`));

app.post('/generate-text', async (req, res) => {
  const { prompt } = req.body;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
    });
    const responseText = response.text;
    res.status(200).json({ result: responseText });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});

app.post('/generate-from-image', upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'File gambar tidak ditemukan!' });
  }

  const { prompt } = req.body;
  const base64Image = req.file.buffer.toString('base64');

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        { text: prompt, type: 'text' },
        { inlineData: { data: base64Image, mimeType: req.file.mimetype } },
      ],
    });

    const responseText = response.text;

    res.status(200).json({ result: responseText });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});

app.post('/generate-from-document', upload.single('document'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'File document tidak ditemukan!' });
  }

  const { prompt } = req.body;
  const base64Image = req.file.buffer.toString('base64');

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        { text: prompt ?? 'Tolong buat ringkasan dari dokumen berikut.', type: 'text' },
        { inlineData: { data: base64Image, mimeType: req.file.mimetype } },
      ],
    });

    const responseText = response.text;

    res.status(200).json({ result: responseText });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});

app.post('/generate-from-audio', upload.single('audio'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'File audio tidak ditemukan!' });
  }

  const { prompt } = req.body;
  const base64Image = req.file.buffer.toString('base64');

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        { text: prompt ?? 'Tolong buat transkrip dari file berikut.', type: 'text' },
        { inlineData: { data: base64Image, mimeType: req.file.mimetype } },
      ],
    });

    const responseText = response.text;

    res.status(200).json({ result: responseText });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});
