// Minimal Gemini REST client used by the public GitHub Pages builds.
// Reads the visitor's key at call time (saved by public/byok.js in localStorage),
// uses a current model (picked when the key was tested), falls back across model
// names if Google says one is unavailable, and turns API errors into readable messages.

declare global {
  interface Window {
    getGeminiKey?: () => string;
    getGeminiModel?: () => string;
    openGeminiKeyPanel?: () => void;
    GEMINI_PREFERRED_MODELS?: string[];
  }
}

const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-flash-latest', 'gemini-3.6-flash', 'gemini-3.1-flash-lite', 'gemini-2.5-flash-lite'];
const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/';

export class GeminiError extends Error {
  code: 'NO_KEY' | 'BAD_KEY' | 'QUOTA' | 'MODEL' | 'BLOCKED' | 'NETWORK' | 'API' | 'PARSE';
  constructor(code: GeminiError['code'], message: string) { super(message); this.code = code; this.name = 'GeminiError'; }
}

export function getGeminiKey(): string {
  try {
    return ((window.getGeminiKey && window.getGeminiKey()) || localStorage.getItem('GEMINI_API_KEY') || '').trim();
  } catch { return ''; }
}
export const hasGeminiKey = () => !!getGeminiKey();
export const openKeyPanel = () => window.openGeminiKeyPanel && window.openGeminiKeyPanel();

function models(): string[] {
  let first = '';
  try { first = (window.getGeminiModel && window.getGeminiModel()) || localStorage.getItem('GEMINI_MODEL') || ''; } catch { /* */ }
  return [...new Set([first, ...FALLBACK_MODELS].filter(Boolean))];
}

export interface GenOptions {
  system?: string;
  json?: boolean;
  schema?: object;          // OpenAPI-style schema (type: 'OBJECT' etc.)
  temperature?: number;
  maxOutputTokens?: number;
  history?: { role: 'user' | 'model'; text: string }[];
}

/** Generate text. Throws GeminiError with a user-readable message. */
export async function geminiText(prompt: string, opts: GenOptions = {}): Promise<string> {
  const key = getGeminiKey();
  if (!key) throw new GeminiError('NO_KEY', 'No Gemini API key saved. Tap "🔑 Add AI key" (bottom-right) to add one, or use the demo output.');
  const contents = [
    ...(opts.history || []).map(h => ({ role: h.role, parts: [{ text: h.text }] })),
    { role: 'user', parts: [{ text: prompt }] },
  ];
  const generationConfig: Record<string, unknown> = { temperature: opts.temperature ?? 0.8 };
  if (opts.maxOutputTokens) generationConfig.maxOutputTokens = opts.maxOutputTokens;
  if (opts.json || opts.schema) generationConfig.responseMimeType = 'application/json';
  if (opts.schema) generationConfig.responseSchema = opts.schema;
  const body: Record<string, unknown> = { contents, generationConfig };
  if (opts.system) body.systemInstruction = { parts: [{ text: opts.system }] };

  let lastErr: GeminiError | null = null;
  for (const model of models()) {
    let res: Response;
    try {
      res = await fetch(`${ENDPOINT}${model}:generateContent?key=${encodeURIComponent(key)}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
    } catch {
      throw new GeminiError('NETWORK', 'Could not reach Google (network error or blocked by the browser). Check your connection and try again.');
    }
    let data: any = {};
    try { data = await res.json(); } catch { /* */ }
    if (!res.ok) {
      const msg: string = data?.error?.message || `HTTP ${res.status}`;
      const reason: string = JSON.stringify(data?.error?.details || '');
      if (res.status === 404 || /not found|is not supported|no longer available|deprecated/i.test(msg)) { lastErr = new GeminiError('MODEL', `Model ${model} unavailable for this key: ${msg}`); continue; }
      if (/API_KEY_INVALID|API key not valid|API_KEY/i.test(msg + reason)) throw new GeminiError('BAD_KEY', 'Google rejected the API key ("' + msg + '"). Open "🔑 AI key" and paste a valid key from aistudio.google.com.');
      if (res.status === 429) throw new GeminiError('QUOTA', 'Gemini quota or rate limit reached for this key: ' + msg + ' Wait a minute and try again.');
      if (res.status === 403) throw new GeminiError('BAD_KEY', 'This key is not allowed to use the Gemini API: ' + msg);
      if (res.status === 400 && /model/i.test(msg)) { lastErr = new GeminiError('MODEL', msg); continue; }
      throw new GeminiError('API', `Gemini error ${res.status}: ${msg}`);
    }
    const cand = data?.candidates?.[0];
    const text = (cand?.content?.parts || []).map((p: any) => p.text || '').join('');
    if (!text) {
      const why = data?.promptFeedback?.blockReason || cand?.finishReason || 'empty response';
      throw new GeminiError('BLOCKED', `Gemini returned no text (${why}). Try rephrasing.`);
    }
    try { localStorage.setItem('GEMINI_MODEL', model); } catch { /* */ }
    return text;
  }
  throw lastErr || new GeminiError('MODEL', 'No usable Gemini model found for this key.');
}

/** Generate JSON and parse it (strips ``` fences if a model adds them). */
export async function geminiJSON<T = any>(prompt: string, opts: GenOptions = {}): Promise<T> {
  const txt = await geminiText(prompt, { ...opts, json: true });
  const clean = txt.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  try { return JSON.parse(clean) as T; }
  catch { throw new GeminiError('PARSE', 'Gemini answered, but not in the expected format. Try again.'); }
}

export function errorText(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}
