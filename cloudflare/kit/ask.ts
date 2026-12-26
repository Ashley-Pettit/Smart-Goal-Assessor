import { Say } from './say';
import type { Row } from './types';

/** What it needs from the app: the way to the AI service, the app's name, and who is asking. */
type From = { env: { ASH_AI: { fetch: (url: string, init?: RequestInit) => Promise<Response> } }; app: { name: string } };
type Asker = { uid?: string; ip: string };

/** Asks Ash's shared AI service a question and gets JSON back. A plain message is thrown if it can't. */
export async function askJson(k: From, who: Asker, q: { system: string; prompt: string; careful?: boolean; max?: number; temperature?: number }): Promise<Row> {
  let why = 'The AI is busy right now. Give it a minute and try again.';
  for (let go = 0; go < 2; go++) {
    const res = await k.env.ASH_AI.fetch('https://ai.internal/v1/chat/completions', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-app': k.app.name, 'x-who': who.uid ?? who.ip },
      body: JSON.stringify({ model: q.careful ? 'careful' : 'quick', temperature: q.temperature ?? 0.3, max_tokens: q.max ?? 2000, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: q.system }, { role: 'user', content: q.prompt }] }),
    });
    const out = (await res.json().catch(() => null)) as Row | null;
    if (!res.ok) { why = out?.error?.message ?? why; if (res.status === 429) break; continue; }
    const said = String(out?.choices?.[0]?.message?.content ?? '');
    for (const t of [said, said.slice(said.indexOf('{'), said.lastIndexOf('}') + 1)]) try { const v = JSON.parse(t); if (v && typeof v === 'object' && !Array.isArray(v)) return v; } catch { /* try the next way */ }
    why = 'The AI gave an answer that couldn\'t be used. Please try again.';
  }
  throw new Say(why);
}

// AI answers don't always come in the shape that was asked for, so these settle them
export const text = (v: unknown, most = 2000): string => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : Array.isArray(v) ? v.map((x) => text(x)).filter(Boolean).join(', ') : v && typeof v === 'object' ? Object.values(v).map((x) => text(x)).filter(Boolean).join(', ') : '').slice(0, most);
export const list = (v: unknown, most = 12): string[] => (Array.isArray(v) ? v : typeof v === 'string' ? v.split(/\n+/) : []).map((x) => text(x, 600).replace(/^[-•*\d.)\s]+(?=\S)/, '')).filter(Boolean).slice(0, most);
export const num = (v: unknown, low: number, high: number, or = low): number => { const n = Number(typeof v === 'string' ? v.replace(/[^\d.-]/g, '') : v); return Number.isFinite(n) ? Math.round(Math.min(high, Math.max(low, n))) : or; };
