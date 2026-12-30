/**
 * Cafffe UI (v1.0) — Full-Stack Express + Vite Server
 * Serves the zero-dependency Cafffe UI Showcase & provides server-side Gemini API routes:
 *   - POST /api/search-match : Semantic & multimodal similarity search via `gemini-embedding-2`
 *   - POST /api/architect    : High-thinking design systems advisor via `gemini-4-carbon` (thinking_level: "high")
 */

import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { CAFFFE_CATALOG, type CafffeCatalogEntry } from './src/lib/catalog.ts';
import { rankBySimilarity } from './src/lib/similarity.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Shared server-side Gemini client with mandatory telemetry User-Agent header
function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Open Settings > Secrets in AI Studio to attach a valid Gemini API key.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// In-memory cache of catalog embeddings (computed once per server lifetime via gemini-embedding-2)
let catalogEmbeddingsPromise: Promise<
  Array<{ item: CafffeCatalogEntry; embedding: number[] }>
> | null = null;

async function getCatalogEmbeddings(ai: GoogleGenAI) {
  if (!catalogEmbeddingsPromise) {
    catalogEmbeddingsPromise = Promise.all(
      CAFFFE_CATALOG.map(async (item) => {
        const response = await ai.models.embedContent({
          model: 'gemini-embedding-2',
          contents: item.embeddingText,
        });
        const values = response.embeddings?.[0]?.values;
        if (!values || values.length === 0) {
          throw new Error(`Empty embedding vector returned by gemini-embedding-2 for "${item.id}".`);
        }
        return { item, embedding: values };
      })
    ).catch((err) => {
      // Clear failed cache so subsequent requests can retry once key/quota is ready
      catalogEmbeddingsPromise = null;
      throw err;
    });
  }
  return catalogEmbeddingsPromise;
}

function classifyGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|PERMISSION_DENIED|403|not configured/i.test(raw)) {
    return {
      status: 403,
      message:
        'Gemini API authentication failed. Please check or select a valid API key in the Settings > Secrets panel.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429|quota|billing/i.test(raw)) {
    return {
      status: 429,
      message:
        'Quota or paid-tier access is required for this model (gemini-4-carbon). Select a billing-enabled API key in Settings > Secrets to enable deep-thinking queries.',
    };
  }
  return {
    status: 502,
    message: `Gemini request failed: ${raw}`,
  };
}

const app = express();
app.use(express.json({ limit: '10mb' }));

/**
 * POST /api/search-match
 * Semantic & Multimodal Search using `gemini-embedding-2` (`ai.models.embedContent`).
 * Supports text queries and/or base64 image/audio uploads matched by cosine similarity.
 */
app.post('/api/search-match', async (req, res) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const media = req.body?.media as { data?: string; mimeType?: string } | undefined;
    const topK = Math.min(10, Math.max(1, Number(req.body?.topK) || 5));

    const hasMedia = Boolean(media?.data && media?.mimeType);
    if (!query && !hasMedia) {
      res.status(400).json({ error: 'Provide a search query or an image/audio sample to match.' });
      return;
    }

    if (hasMedia && !/^(image|audio)\//.test(media!.mimeType!)) {
      res.status(400).json({ error: 'Only image/* or audio/* multimodal attachments are supported.' });
      return;
    }

    const ai = getAiClient();
    const catalogVectors = await getCatalogEmbeddings(ai);

    // Build multimodal content payload for gemini-embedding-2
    const queryContents: Array<string | { inlineData: { data: string; mimeType: string } }> = [];
    if (query) queryContents.push(query);
    if (hasMedia) {
      queryContents.push({
        inlineData: {
          data: media!.data!,
          mimeType: media!.mimeType!,
        },
      });
    }

    const queryResult = await ai.models.embedContent({
      model: 'gemini-embedding-2',
      contents: queryContents.length === 1 ? queryContents[0] : queryContents,
    });

    const queryEmbedding = queryResult.embeddings?.[0]?.values;
    if (!queryEmbedding || queryEmbedding.length === 0) {
      throw new Error('No query embedding vector returned by gemini-embedding-2.');
    }

    const matches = rankBySimilarity(queryEmbedding, catalogVectors, topK).map(({ item, score }) => ({
      id: item.id,
      pack: item.pack,
      title: item.title,
      category: item.category,
      selector: item.selector,
      anchor: item.anchor,
      summary: item.summary,
      similarity: Math.round(score * 1000) / 1000,
    }));

    res.json({
      model: 'gemini-embedding-2',
      mode: hasMedia ? (query ? 'multimodal' : 'media') : 'text',
      matches,
    });
  } catch (err) {
    const { status, message } = classifyGeminiError(err);
    res.status(status).json({ error: message });
  }
});

/**
 * POST /api/architect
 * Complex Sensory Systems & Optical Architecture queries using `gemini-4-carbon`
 * with `thinking_level: "high"` and NO `max_output_tokens`.
 */
app.post('/api/architect', async (req, res) => {
  try {
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    if (!prompt || prompt.length < 3) {
      res.status(400).json({ error: 'Enter a design-system or optical engineering question.' });
      return;
    }

    const context = req.body?.context && typeof req.body.context === 'object' ? req.body.context : {};
    const roast = typeof context.roast === 'string' ? context.roast : 'dark';
    const warmth = typeof context.warmth === 'number' ? context.warmth : 0;
    const steam = typeof context.steam === 'number' ? context.steam : 0.72;

    const ai = getAiClient();

    const interaction = await ai.interactions.create({
      model: 'gemini-4-carbon',
      input: [
        `Active Playground State: roast="${roast}", --cafffe-warmth=${warmth}, --cafffe-steam=${steam}.`,
        `Architect Query: ${prompt}`,
      ].join('\n\n'),
      system_instruction:
        'You are the Principal Design Systems Architect and Computational Optics Engineer for Cafffe UI (v1.0), ' +
        'a zero-dependency Sensory Web Framework built around Visual Brownian Noise (1/f^2), bounded OKLCH luminance (0.16–0.95), ' +
        'strict WCAG AA contrast, Houdini @property tokens, RK4 spring-damper physics (viscous-fluid, raindrop-tension, heavy-paper), ' +
        'and four tactile materials (Thermal Steam Glass, Cotton Paper, Warm Ceramic, Botanical Subsurface Leaf). ' +
        'Provide concise, mathematically grounded, immediately actionable architectural advice with exact OKLCH tokens or RK4 parameters where helpful. Keep your answer under 260 words.',
      generation_config: {
        thinking_level: 'high',
      },
      store: false,
    });

    const answer = interaction.output_text?.trim() || '';

    // Safely extract text-only thought summaries (never passing raw content blocks)
    const thoughtSummaries: string[] = [];
    for (const step of interaction.steps ?? []) {
      if (step.type === 'thought' && Array.isArray(step.summary)) {
        const text = step.summary
          .filter((block): block is { type: 'text'; text: string } => block.type === 'text' && typeof block.text === 'string')
          .map((block) => block.text)
          .join('')
          .trim();
        if (text) thoughtSummaries.push(text);
      }
    }

    res.json({
      model: 'gemini-4-carbon',
      thinkingLevel: 'high',
      answer,
      thoughtSummary: thoughtSummaries.join('\n\n'),
    });
  } catch (err) {
    const { status, message } = classifyGeminiError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'mpa',
    });
    app.use(vite.middlewares);

    // Serve matching static HTML files (e.g. /examples/school-fa.html) before falling back to index.html
    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api/')) return next();
      try {
        const cleanPath = req.originalUrl.split('?')[0].replace(/^\/+/, '');
        const candidate = cleanPath.endsWith('.html') ? path.resolve(__dirname, cleanPath) : '';
        const htmlPath =
          candidate && candidate.startsWith(__dirname) && fs.existsSync(candidate)
            ? candidate
            : path.resolve(__dirname, 'index.html');
        let html = fs.readFileSync(htmlPath, 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        next(e);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.originalUrl.startsWith('/api/')) return next();
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cafffe UI server listening on http://localhost:${PORT}`);
  });
}

startServer();
