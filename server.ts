import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type SupportedLang = 'ckb' | 'ar' | 'en';
type SpokenLang = 'auto' | SupportedLang;

const ALLOWED_LANGS = new Set<SupportedLang>(['ckb', 'ar', 'en']);
const LANG_NAMES: Record<SupportedLang, string> = {
  ckb: 'Kurdish Sorani (کوردی سۆرانی)',
  ar: 'Arabic (العربية)',
  en: 'English',
};

const MAX_VIDEO_SECONDS = 3600;
const MAX_SEGMENT_SECONDS = 600;
const MAX_TRANSLATE_CHARS = 120000;
const GEMINI_MODEL = 'gemini-helium';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
  });
}

function parseYouTubeUrl(input: string): {videoId: string; canonicalUrl: string} | null {
  if (!input || typeof input !== 'string') return null;
  let parsed: URL;
  try {
    parsed = new URL(input.trim());
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
  let videoId: string | null = null;

  if (host === 'youtu.be') {
    videoId = parsed.pathname.split('/').filter(Boolean)[0] ?? null;
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (parsed.pathname === '/watch') {
      videoId = parsed.searchParams.get('v');
    } else if (
      parsed.pathname.startsWith('/shorts/') ||
      parsed.pathname.startsWith('/live/') ||
      parsed.pathname.startsWith('/embed/')
    ) {
      videoId = parsed.pathname.split('/').filter(Boolean)[1] ?? null;
    }
  }

  if (!videoId || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) return null;

  return {
    videoId,
    canonicalUrl: `https://www.youtube.com/watch?v=${videoId}`,
  };
}

function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function extractJsonObject(raw: string): Record<string, unknown> {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  const parsed: unknown = JSON.parse(cleaned);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Model returned unexpected JSON format.');
  }
  return parsed as Record<string, unknown>;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /\b(429|500|502|503|504|RESOURCE_EXHAUSTED|UNAVAILABLE|DEADLINE_EXCEEDED)\b/i.test(msg);
}

function formatUserErrorMessage(err: unknown): {status: number; message: string} {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY')) {
    return {
      status: 500,
      message: 'API key is not configured on the server. Please check Settings > Secrets.',
    };
  }
  if (/API_KEY_INVALID|PERMISSION_DENIED|\b403\b/i.test(raw)) {
    return {
      status: 403,
      message: 'The Gemini API key appears invalid or lacks permission. Please verify it in Settings > Secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|\b429\b/i.test(raw)) {
    return {
      status: 429,
      message: 'Rate limit or quota reached. Please wait a moment and try again.',
    };
  }
  if (/not found|private|unavailable|unsupported/i.test(raw) && /video|youtube/i.test(raw)) {
    return {
      status: 400,
      message: 'Could not access this YouTube video. Make sure the link is public and playable.',
    };
  }
  return {status: 502, message: raw || 'Unexpected error communicating with Gemini API.'};
}

async function runWithRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt < retries && isRetryableError(err)) {
        await sleep(1400 * Math.pow(2, attempt));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

const TRANSCRIBE_SCHEMA = {
  type: 'object',
  properties: {
    endOfVideo: {type: 'boolean'},
    detectedLanguage: {type: 'string'},
    transcript: {type: 'string'},
    translations: {
      type: 'object',
      properties: {
        ckb: {type: 'string'},
        ar: {type: 'string'},
        en: {type: 'string'},
      },
      required: ['ckb', 'ar', 'en'],
    },
  },
  required: ['endOfVideo', 'detectedLanguage', 'transcript', 'translations'],
};

async function fetchYouTubeDurationSeconds(canonicalUrl: string): Promise<number | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(canonicalUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; YousifKurdi/1.0)',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const html = await res.text();
    const match = html.match(/"lengthSeconds":"(\d+)"/);
    if (!match) return null;
    const seconds = Number(match[1]);
    if (!Number.isFinite(seconds) || seconds <= 0 || seconds > 86400) return null;
    return seconds;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

const app = express();
app.use(express.json({limit: '1mb'}));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ok: true});
});

app.get('/api/download-project', (_req: Request, res: Response) => {
  const candidates = [
    path.resolve(__dirname, 'public', 'yousif-kurdi.zip'),
    path.resolve(__dirname, 'dist', 'yousif-kurdi.zip'),
    path.resolve(__dirname, 'yousif-kurdi.zip'),
  ];
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) {
    res.status(404).json({error: 'Project archive not found.'});
    return;
  }
  res.setHeader('Content-Type', 'application/zip');
  res.download(found, 'yousif-kurdi.zip');
});

app.get('/api/oembed', async (req: Request, res: Response) => {
  const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
  const parsed = parseYouTubeUrl(rawUrl);
  if (!parsed) {
    res.status(400).json({error: 'Invalid public YouTube URL.'});
    return;
  }

  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(parsed.canonicalUrl)}&format=json`;
    const [oembedRes, durationSeconds] = await Promise.all([
      fetch(oembedUrl, {signal: AbortSignal.timeout(5000)}),
      fetchYouTubeDurationSeconds(parsed.canonicalUrl),
    ]);

    if (!oembedRes.ok) {
      res.json({
        videoId: parsed.videoId,
        canonicalUrl: parsed.canonicalUrl,
        title: null,
        authorName: null,
        thumbnailUrl: `https://i.ytimg.com/vi/${parsed.videoId}/hqdefault.jpg`,
        durationSeconds,
      });
      return;
    }

    const data = (await oembedRes.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };

    res.json({
      videoId: parsed.videoId,
      canonicalUrl: parsed.canonicalUrl,
      title: data.title ?? null,
      authorName: data.author_name ?? null,
      thumbnailUrl: data.thumbnail_url ?? `https://i.ytimg.com/vi/${parsed.videoId}/hqdefault.jpg`,
      durationSeconds,
    });
  } catch {
    res.json({
      videoId: parsed.videoId,
      canonicalUrl: parsed.canonicalUrl,
      title: null,
      authorName: null,
      thumbnailUrl: `https://i.ytimg.com/vi/${parsed.videoId}/hqdefault.jpg`,
      durationSeconds: null,
    });
  }
});

app.post('/api/transcribe-segment', async (req: Request, res: Response) => {
  const body = req.body as {
    youtubeUrl?: unknown;
    startSec?: unknown;
    endSec?: unknown;
    spokenLang?: unknown;
    targetLangs?: unknown;
    includeTimestamps?: unknown;
  };

  const parsed = typeof body.youtubeUrl === 'string' ? parseYouTubeUrl(body.youtubeUrl) : null;
  if (!parsed) {
    res.status(400).json({error: 'Please provide a valid public YouTube URL.'});
    return;
  }

  const startSec = Number(body.startSec);
  const endSec = Number(body.endSec);
  if (
    !Number.isFinite(startSec) ||
    !Number.isFinite(endSec) ||
    startSec < 0 ||
    endSec <= startSec ||
    endSec > MAX_VIDEO_SECONDS ||
    endSec - startSec > MAX_SEGMENT_SECONDS
  ) {
    res.status(400).json({error: 'Invalid segment range. Videos up to 60 minutes are processed in 10-minute segments.'});
    return;
  }

  const spokenLang: SpokenLang =
    body.spokenLang === 'ckb' || body.spokenLang === 'ar' || body.spokenLang === 'en'
      ? body.spokenLang
      : 'auto';

  const rawTargets = Array.isArray(body.targetLangs) ? body.targetLangs : [];
  const targetLangs = Array.from(
    new Set(
      rawTargets.filter(
        (l): l is SupportedLang =>
          typeof l === 'string' &&
          ALLOWED_LANGS.has(l as SupportedLang) &&
          (spokenLang === 'auto' || l !== spokenLang)
      )
    )
  );

  const includeTimestamps = body.includeTimestamps !== false;

  const spokenInstruction =
    spokenLang === 'auto'
      ? 'Detect the primary spoken language among Kurdish Sorani (ckb), Arabic (ar), and English (en), and transcribe verbatim in that exact spoken language.'
      : `Transcribe the speech verbatim in ${LANG_NAMES[spokenLang]} (code: "${spokenLang}").`;

  const translationInstruction =
    targetLangs.length > 0
      ? `Also provide accurate, natural translations of your transcript into: ${targetLangs
          .map((l) => `${LANG_NAMES[l]} (field "${l}")`)
          .join(', ')}. Leave unrequested translation fields as empty strings "".`
      : 'Leave all translation fields ("ckb", "ar", "en") as empty strings "".';

  const timestampInstruction = includeTimestamps
    ? `Include [MM:SS] timestamps aligned to the full video timeline (this segment runs from ${formatTime(startSec)} to ${formatTime(endSec)}).`
    : 'Do not include timestamps; write clean readable paragraphs.';

  const prompt = `Video segment window: ${formatTime(startSec)} to ${formatTime(endSec)} (${startSec}s to ${endSec}s).

Rules:
1. If this time window is completely past the end of the video (no video frames or audio exist at all in this range), set "endOfVideo" to true, "transcript" to "", and all translations to "". Otherwise set "endOfVideo" to false.
2. ${spokenInstruction}
3. For Kurdish Sorani, always use standard Central Kurdish Arabic-script characters (ک، ی، ە، ێ، ۆ، ڵ، ڕ، گ، چ، پ، ژ، ڤ) — never substitute Persian ي or ك.
4. Set "detectedLanguage" to one of "ckb", "ar", or "en".
5. ${timestampInstruction}
6. ${translationInstruction}
7. If this segment is inside the video duration but only contains silence or music with no speech, set "endOfVideo" to false and "transcript" to "".
8. Return valid JSON matching the schema.`;

  try {
    const ai = getGeminiClient();
    const interaction = await runWithRetry(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction:
          'You are an accurate trilingual speech transcriber and translator specializing in Kurdish Sorani (Central Kurdish), Arabic, and English. Output strictly valid JSON conforming to the requested schema.',
        input: [
          {
            type: 'video',
            uri: parsed.canonicalUrl,
            mime_type: 'video/*',
            processing: {
              type: 'static',
              start_offset: `${startSec}s`,
              end_offset: `${endSec}s`,
            },
          },
          {
            type: 'text',
            text: prompt,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: TRANSCRIBE_SCHEMA,
        },
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      })
    );

    const outputText = interaction.output_text;
    if (!outputText) {
      res.status(502).json({error: 'Empty response received from Gemini.'});
      return;
    }

    const result = extractJsonObject(outputText);
    const detectedRaw = typeof result.detectedLanguage === 'string' ? result.detectedLanguage : '';
    const detectedLanguage: SupportedLang = ALLOWED_LANGS.has(detectedRaw as SupportedLang)
      ? (detectedRaw as SupportedLang)
      : spokenLang !== 'auto'
      ? spokenLang
      : 'ckb';

    const rawTrans =
      result.translations && typeof result.translations === 'object'
        ? (result.translations as Record<string, unknown>)
        : {};

    res.json({
      endOfVideo: Boolean(result.endOfVideo),
      detectedLanguage,
      transcript: typeof result.transcript === 'string' ? result.transcript.trim() : '',
      translations: {
        ckb: typeof rawTrans.ckb === 'string' ? rawTrans.ckb.trim() : '',
        ar: typeof rawTrans.ar === 'string' ? rawTrans.ar.trim() : '',
        en: typeof rawTrans.en === 'string' ? rawTrans.en.trim() : '',
      },
    });
  } catch (err) {
    const formatted = formatUserErrorMessage(err);
    res.status(formatted.status).json({error: formatted.message});
  }
});

app.post('/api/translate', async (req: Request, res: Response) => {
  const body = req.body as {
    text?: unknown;
    sourceLang?: unknown;
    targetLangs?: unknown;
  };

  const text = typeof body.text === 'string' ? body.text.trim() : '';
  if (!text) {
    res.status(400).json({error: 'Please enter some text to translate.'});
    return;
  }
  if (text.length > MAX_TRANSLATE_CHARS) {
    res.status(400).json({error: 'Text is too long to translate in a single request. Please split it into smaller sections.'});
    return;
  }

  const sourceLang: SupportedLang | null =
    body.sourceLang === 'ckb' || body.sourceLang === 'ar' || body.sourceLang === 'en'
      ? body.sourceLang
      : null;

  if (!sourceLang) {
    res.status(400).json({error: 'Invalid source language.'});
    return;
  }

  const rawTargets = Array.isArray(body.targetLangs) ? body.targetLangs : [];
  const targetLangs = Array.from(
    new Set(
      rawTargets.filter(
        (l): l is SupportedLang =>
          typeof l === 'string' && ALLOWED_LANGS.has(l as SupportedLang) && l !== sourceLang
      )
    )
  );

  if (targetLangs.length === 0) {
    res.status(400).json({error: 'Please specify at least one target language.'});
    return;
  }

  const schemaProps: Record<string, {type: 'string'}> = {};
  for (const lang of targetLangs) {
    schemaProps[lang] = {type: 'string'};
  }

  const prompt = `Translate the following ${LANG_NAMES[sourceLang]} text accurately and naturally into ${targetLangs
    .map((l) => `${LANG_NAMES[l]} (key "${l}")`)
    .join(' and ')}.

Rules:
- Preserve paragraph breaks and any [MM:SS] timestamps verbatim.
- For Kurdish Sorani, always use proper Central Kurdish Arabic-script orthography (ک، ی، ە، ێ، ۆ، ڵ، ڕ، گ، چ، پ، ژ، ڤ) — never substitute Persian ي or ك.
- Keep proper nouns clear and natural in the target script.
- Return only valid JSON matching the schema.

Source text:
${text}`;

  try {
    const ai = getGeminiClient();
    const interaction = await runWithRetry(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction:
          'You are an expert trilingual translator fluent in Kurdish Sorani (Central Kurdish), Arabic, and English. Output strictly valid JSON conforming to the requested schema.',
        input: prompt,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: schemaProps,
            required: targetLangs,
          },
        },
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      })
    );

    const outputText = interaction.output_text;
    if (!outputText) {
      res.status(502).json({error: 'Empty response received from Gemini.'});
      return;
    }

    const parsed = extractJsonObject(outputText);
    const translations: Partial<Record<SupportedLang, string>> = {};
    for (const lang of targetLangs) {
      if (typeof parsed[lang] === 'string') {
        translations[lang] = (parsed[lang] as string).trim();
      }
    }

    res.json({translations});
  } catch (err) {
    const formatted = formatUserErrorMessage(err);
    res.status(formatted.status).json({error: formatted.message});
  }
});

async function startServer(): Promise<void> {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
