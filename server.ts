import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractGeminiErrorInfo(error: any): { status: number; message: string; code?: string } {
  let status = typeof error?.status === 'number' ? error.status : 500;
  let message = typeof error?.message === 'string' ? error.message : 'Failed to analyze vehicle problem. Please try again.';
  let code: string | undefined = typeof error?.code === 'string' ? error.code : undefined;

  if (typeof message === 'string' && message.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(message);
      const inner = parsed?.error ?? parsed;
      if (typeof inner?.code === 'number') {
        status = inner.code;
      }
      if (typeof inner?.status === 'string') {
        code = inner.status;
      }
      if (typeof inner?.message === 'string' && inner.message.trim()) {
        message = inner.message.trim();
      }
    } catch {
      // Keep original message if not valid JSON
    }
  }

  return { status, message, code };
}

function isTransientError(info: { status: number; message: string; code?: string }): boolean {
  if ([429, 500, 502, 503, 504].includes(info.status)) {
    return true;
  }
  if (info.code && ['UNAVAILABLE', 'RESOURCE_EXHAUSTED', 'INTERNAL', 'DEADLINE_EXCEEDED'].includes(info.code)) {
    return true;
  }
  const lower = info.message.toLowerCase();
  return (
    lower.includes('high demand') ||
    lower.includes('unavailable') ||
    lower.includes('temporarily') ||
    lower.includes('econnreset') ||
    lower.includes('etimedout') ||
    lower.includes('fetch failed')
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateWithRetry(
  ai: GoogleGenAI,
  model: string,
  promptText: string,
  maxRetries = 2
) {
  let lastError: any;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts: [{ text: promptText }],
          },
        ],
      });
    } catch (error: any) {
      lastError = error;
      const info = extractGeminiErrorInfo(error);
      if (!isTransientError(info) || attempt === maxRetries) {
        throw error;
      }
      const delayMs = 600 * Math.pow(2, attempt) + Math.floor(Math.random() * 200);
      console.warn(`Transient Gemini error on ${model} (attempt ${attempt + 1}/${maxRetries + 1}, status ${info.status}). Retrying in ${delayMs}ms...`);
      await sleep(delayMs);
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/gemini/diagnose', async (req: Request, res: Response) => {
    try {
      const { message } = req.body ?? {};
      if (typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'A breakdown description message is required.' });
        return;
      }

      const trimmedMessage = message.trim().slice(0, 4000);
      const ai = getGeminiClient();

      const promptText = `You are a professional automotive diagnostic assistant for Kenyan motorists. 
            The user is stranded on a road. 
            Analyze this problem: "${trimmedMessage}". 
            Provide:
            1. Potential Cause: What might be wrong.
            2. Safety Advice: Immediate steps to stay safe.
            3. Mechanic Brief: A short summary the user can tell a mechanic.
            
            CRITICAL: At the very end of your response, add a single line in this format: [SPECIALTY: <one word specialty like Battery, Engine, Tires, Electrical, Fuel>]
            Keep it concise and practical.`;

      const modelsToTry = [
        'gemini-4-hydrogen',
        'gemini-3.5-flash-lite',
        'gemini-3.1-flash-lite',
        'gemini-3-flash-preview',
      ];

      let response;
      let lastError: any;

      for (let i = 0; i < modelsToTry.length; i++) {
        const model = modelsToTry[i];
        try {
          // Retry primary model once with short backoff; try fallbacks directly on 503
          response = await generateWithRetry(ai, model, promptText, i === 0 ? 1 : 0);
          break;
        } catch (err: any) {
          lastError = err;
          const info = extractGeminiErrorInfo(err);
          const isRecoverable = info.status === 503 || info.status === 429 || info.status === 404 || info.code === 'UNAVAILABLE';
          if (!isRecoverable || i === modelsToTry.length - 1) {
            throw err;
          }
          console.warn(`Model ${model} returned ${info.status} (${info.code || 'ERROR'}). Trying next model...`);
        }
      }

      if (!response) {
        throw lastError || new Error('No response from Gemini API.');
      }

      res.json({
        text: response.text || "I'm sorry, I couldn't process that.",
      });
    } catch (error: any) {
      console.error('Gemini API error:', error);
      const info = extractGeminiErrorInfo(error);
      res.status(info.status).json({
        error: info.message,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
