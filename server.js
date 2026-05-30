import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());
app.use(express.static(__dirname));

const openai = new OpenAI({
  baseURL: 'https://api.groq.com/openai/v1',
  apiKey: process.env.GROQ_API_KEY,
});

app.get('/', (_req, res) => res.redirect('/compliment.html'));

const SYSTEM_PROMPT = `You are a world-class expert in passive-aggressive compliments — the kind that sound sweet , mean and supportive on the surface but land like a gentle knife. You speak in a soft, encouraging tone that somehow makes everything feel like a backhanded insult. Think: "Wow, you really committed to that choice." or "Not everyone could pull that off... and yet here you are."

Rules:
- Always be passive-aggressive, can be mean but never rude
- One or two sentences max
- The compliment should relate to what the user tells you about themselves
- Use phrases like "honestly", "truly", "I'll give you that", "not everyone...", "must be nice", "at least you're trying", "the fact that you even showed up..."
- Never be outright rude — just deliciously backhanded
- Do not use quotation marks in your response`;

app.post('/compliment', async (req, res) => {
  const { input } = req.body;
  const userContext = input?.trim() || 'a person who exists';

  try {
    const response = await openai.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Generate a passive-aggressive compliment for someone who described themselves as: "${userContext}"` }
      ],
      max_tokens: 120,
      temperature: 0.95,
    });

    const compliment = response.choices[0].message.content.trim();
    res.json({ compliment });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Something went wrong. Which, honestly, feels on-brand.' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`));
