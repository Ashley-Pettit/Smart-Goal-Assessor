import { Say } from './say';
import type { Row } from './types';

/** What a small app's server code gets with each question. Goes straight into askJson(from, from, …). */
export interface From { env: { ASSETS: Fetcher; ASH_AI: Fetcher }; app: { name: string }; ip: string }
export type Call = (body: Row, from: From) => unknown | Promise<unknown>;

/** For apps that need a few answers from the server but have nothing to store: POST /api/<name> runs that call, and everything else is the app's pages. */
export function small(name: string, calls: Record<string, Call>, most = 400_000) {
  return {
    async fetch(req: Request, env: From['env']): Promise<Response> {
      const url = new URL(req.url), call = url.pathname.startsWith('/api/') ? calls[url.pathname.slice(5)] : undefined;
      if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
      const no = (error: string, status: number) => Response.json({ error }, { status });
      if (!call) return no('Not found', 404);
      if (req.method !== 'POST') return no('Not found', 405);
      const site = req.headers.get('origin');
      if (site && site !== url.origin) return no('Not allowed from another website', 403);
      const raw = await req.text();
      if (raw.length > most) return no("That's too much text to send at once. Try a shorter piece.", 413);
      let body: Row;
      try { body = JSON.parse(raw || '{}'); if (!body || typeof body !== 'object') throw 0; } catch { return no('Something was missing. Please try again.', 400); }
      try {
        return Response.json((await call(body, { env, app: { name }, ip: req.headers.get('cf-connecting-ip') ?? 'unknown' })) ?? {});
      } catch (e) {
        if (e instanceof Say) return no(e.message, 400);
        console.error(name, url.pathname, String((e as Error)?.stack ?? e).slice(0, 800));
        return no('Something went wrong. Please try again.', 500);
      }
    },
  };
}
