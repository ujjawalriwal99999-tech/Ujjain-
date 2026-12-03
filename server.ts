import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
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

const NUTRITION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    foodName: {
      type: Type.STRING,
      description: 'Concise dish or food item name.',
    },
    portionDescription: {
      type: Type.STRING,
      description: 'Estimated serving size or portion weight in grams/bowls/pieces.',
    },
    calories: {
      type: Type.INTEGER,
      description: 'Total estimated calories in kcal.',
    },
    proteinGrams: {
      type: Type.NUMBER,
      description: 'Estimated protein in grams.',
    },
    carbsGrams: {
      type: Type.NUMBER,
      description: 'Estimated carbohydrates in grams.',
    },
    fatGrams: {
      type: Type.NUMBER,
      description: 'Estimated dietary fat in grams.',
    },
    fiberGrams: {
      type: Type.NUMBER,
      description: 'Estimated dietary fiber in grams.',
    },
    itemsBreakdown: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Short list of visible or described food components with portion estimates.',
    },
    nutritionNote: {
      type: Type.STRING,
      description: 'One-sentence factual nutrition note about protein, balance, or portion.',
    },
  },
  required: [
    'foodName',
    'portionDescription',
    'calories',
    'proteinGrams',
    'carbsGrams',
    'fatGrams',
    'fiberGrams',
    'itemsBreakdown',
    'nutritionNote',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({ status: 'ok', nutritionAiReady: hasKey });
  });

  app.post('/api/analyze-food-photo', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Food nutrition AI is not configured yet. Please ensure your GEMINI_API_KEY secret is attached in Settings > Secrets.',
      });
      return;
    }

    const { imageBase64, mimeType, portionHint } = req.body ?? {};
    if (typeof imageBase64 !== 'string' || imageBase64.length < 20) {
      res.status(400).json({ error: 'Please select or capture a valid food photo.' });
      return;
    }

    const safeMime =
      typeof mimeType === 'string' && mimeType.startsWith('image/')
        ? mimeType
        : 'image/jpeg';
    const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: safeMime,
                data: cleanBase64,
              },
            },
            {
              text:
                `Identify all foods in this photo (including Indian dishes like dal, chawal, roti, sabzi, paneer, eggs, chicken, snacks, shakes, or packaged foods) and estimate realistic calories and macronutrients using IFCT / USDA nutrition data.` +
                (typeof portionHint === 'string' && portionHint.trim()
                  ? ` User portion context: ${portionHint.trim()}.`
                  : ''),
            },
          ],
        },
        config: {
          systemInstruction:
            'You are a precise nutrition analyst. Provide accurate, realistic calorie and macronutrient estimates for the food visible in the image. Never exaggerate or invent hidden ingredients. Keep strings concise.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: NUTRITION_SCHEMA,
        },
      });

      const rawText = (response.text ?? '').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to analyze food photo.';
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/analyze-food-text', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Food nutrition AI is not configured yet. Please ensure your GEMINI_API_KEY secret is attached in Settings > Secrets.',
      });
      return;
    }

    const { description } = req.body ?? {};
    if (typeof description !== 'string' || description.trim().length < 2) {
      res.status(400).json({ error: 'Please enter a food name and quantity.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Estimate realistic calories, protein, carbohydrates, fat, and fiber for: "${description.trim()}" using standard IFCT (Indian Food Composition Tables) and USDA values.`,
        config: {
          systemInstruction:
            'You are a precise Indian & general nutrition calculator. Return realistic calorie and macro numbers for the requested food and portion.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: NUTRITION_SCHEMA,
        },
      });

      const rawText = (response.text ?? '').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to calculate food nutrition.';
      res.status(502).json({ error: msg });
    }
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FitPro server listening on http://localhost:${PORT}`);
  });
}

startServer();
