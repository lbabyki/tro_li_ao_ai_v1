import { VertexAI } from '@google-cloud/vertexai';
import { env } from './env.js';

let client;
function getClient() {
  if (!client) {
    client = new VertexAI({ project: process.env.GCP_PROJECT, location: env.GEMINI_LOCATION });
  }
  return client;
}

export async function geminiJSON(prompt, schema)() { }

export async function geminiJSON(prompt, schema) {
  const model = getClient().getGenerativeModel({
    model: env.GEMINI_MODEL,
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: schema || undefined
    }
  });
  const resp = await model.generateContent({ contents: [{ role: 'user', parts: [{ text: prompt }] }] });
  const text = resp.response?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

