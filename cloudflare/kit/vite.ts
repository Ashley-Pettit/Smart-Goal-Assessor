// Build steps shared by every app: points the app at its own server, and adds its name, icon, share card, version and "save to phone" details.
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

export interface About { slug: string; name: string; title: string; description: string; theme: string; background?: string; url?: string; robots?: string; /** 'end' = a line under the app; or a corner such as 'top-right' for apps that fill the screen; or 'none' if the app has its own */ strip?: string }
const root = process.cwd(), home = join(root, 'cloudflare');
export const about: About = JSON.parse(readFileSync(join(home, 'about.json'), 'utf8'));
about.url ??= `https://${about.slug}.ashley-98e.workers.dev`;
const git = (c: string) => { try { return execSync(`git ${c}`, { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };
export const version = process.env.APP_VERSION || git('rev-parse --short=7 HEAD') || 'dev';
const esc = (s: string) => s.replace(/&(?!amp;|lt;|gt;|quot;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** For the newer apps, whose page details live in code rather than in index.html. */
export const headTags = () => [
  `<title>${esc(about.title)}</title>`,
  `<meta name="description" content="${esc(about.description)}">`,
  `<meta property="og:type" content="website">`, `<meta property="og:site_name" content="${esc(about.name)}">`,
  `<meta property="og:title" content="${esc(about.title)}">`, `<meta property="og:description" content="${esc(about.description)}">`,
  `<meta property="og:url" content="${about.url}/">`, `<meta property="og:image" content="${about.url}/share.jpg">`, `<meta property="og:image:width" content="1200">`, `<meta property="og:image:height" content="630">`,
  `<meta name="twitter:card" content="summary_large_image">`, `<meta name="twitter:title" content="${esc(about.title)}">`, `<meta name="twitter:description" content="${esc(about.description)}">`, `<meta name="twitter:image" content="${about.url}/share.jpg">`,
  `<meta name="theme-color" content="${about.theme}">`, `<meta name="mobile-web-app-capable" content="yes">`, `<meta name="apple-mobile-web-app-capable" content="yes">`, `<meta name="apple-mobile-web-app-title" content="${esc(about.name)}">`,
  ...(existsSync(join(home, 'public/icon.svg')) ? [`<link rel="icon" href="/icon.svg" type="image/svg+xml">`] : []), `<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192">`, `<link rel="apple-touch-icon" href="/apple-touch-icon.png">`, `<link rel="manifest" href="/manifest.webmanifest">`,
  ...(about.robots ? [`<meta name="robots" content="${about.robots}">`] : []),
];
const manifest = () => JSON.stringify({ name: about.title.length <= 45 ? about.title : about.name, short_name: about.name, description: about.description, start_url: '/', scope: '/', display: 'standalone', theme_color: about.theme, background_color: about.background ?? '#ffffff', lang: 'en-AU', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 1);

export function kit(): Plugin {
  const here = `(globalThis.location?.origin||${JSON.stringify(about.url)})`;
  return {
    name: 'ash-kit',
    enforce: 'pre',
    config: () => ({ base: '/', define: { __APP_VERSION__: JSON.stringify(version), __BUILD_VERSION__: JSON.stringify(version), __APP_NAME__: JSON.stringify(about.name) } }),
    resolveId: id => (id === '/@strip' || id === 'virtual:strip' ? '\0strip' : null),
    load: id => (id === '\0strip' ? `import { openAtTop, strip } from ${JSON.stringify(join(home, 'kit/strip.ts'))}; openAtTop(); addEventListener('vite:preloadError', e => { try { if (Date.now() - (Number(sessionStorage.getItem('refreshed')) || 0) < 20000) return; sessionStorage.setItem('refreshed', String(Date.now())); e.preventDefault(); location.reload(); } catch {} }); /* a newer version replaced this page's files: load it once */ const go = () => strip(${JSON.stringify(about.strip ?? 'end')}); if (document.readyState === 'complete') setTimeout(go, 60); else addEventListener('load', () => setTimeout(go, 60));` : null),
    transform(code, id) {
      if (id.includes('node_modules') || !/\/src\/.*\.[jt]sx?(\?|$)/.test(id)) return;
      // the app's backend is wherever the app itself is
      let out = code.replace(/import\.meta\.env(?:\.VITE_SUPABASE_URL\b|\[(['"])VITE_SUPABASE_URL\1\])/g, here).replace(/import\.meta\.env(?:\.VITE_SUPABASE_(?:PUBLISHABLE|ANON)_KEY\b|\[(['"])VITE_SUPABASE_(?:PUBLISHABLE|ANON)_KEY\1\])/g, '"sb_publishable_app"');
      if (/\/src\/main\.tsx?$/.test(id)) out += `\nimport 'virtual:strip';\n`; // the small line loads with the app itself
      // show people the reason a request failed, not just "non-2xx status code"
      if (/\/integrations\/supabase\/client\.ts$/.test(id) && /export const supabase\b/.test(out)) out += `\n{ const p = Object.getPrototypeOf(supabase.functions), run = p.invoke; if (!p.__plain) { p.__plain = true; p.invoke = async function (...a) { const r = await run.apply(this, a); if (r.error?.context?.clone) { try { const j = await r.error.context.clone().json(); const m = j.error ?? j.message; if (typeof m === 'string' && m) r.error.message = m; } catch {} } return r; }; } }\n`;
      return out === code ? undefined : { code: out, map: null };
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/\s*<link\s+[^>]*href="https:\/\/[a-z0-9]{20}\.supabase\.co[^"]*"[^>]*>/gi, '').replace(/<title>[\s\S]*?<\/title>/gi, '').replace(/<meta\s+[^>]*(?:name|property)="(?:description|author|keywords|theme-color|robots|og:[^"]*|twitter:[^"]*|apple-mobile-web-app[^"]*|mobile-web-app-capable)"[^>]*>/gi, '').replace(/<link\s+[^>]*rel="(?:icon|shortcut icon|apple-touch-icon|manifest|canonical)"[^>]*>/gi, '').replace(/<html([^>]*)\slang="[^"]*"/i, '<html$1 lang="en-AU"');
        // if a newer version has just replaced this page's files, load it again once instead of showing nothing
        const again = `<script>addEventListener('error',function(e){var t=e.target;if(!t||t.tagName!=='SCRIPT'||(t.src||'').indexOf(location.origin)!==0||!navigator.onLine)return;try{if(Date.now()-(+sessionStorage.getItem('refreshed')||0)<15000)return;sessionStorage.setItem('refreshed',Date.now())}catch(_){return}setTimeout(function(){location.reload()},1500)},true)</script>`;
        html = html.replace(/(<head[^>]*>)/i, `$1\n    ${html.includes('app-reloaded') ? '' : again}`).replace(/<\/head>/i, `    ${headTags().join('\n    ')}\n  </head>`);
        return html.replace(/\n\s*\n+/g, '\n');
      },
    },
    generateBundle() {
      if (this.environment && this.environment.name !== 'client') return;
      const put = (fileName: string, source: string | Uint8Array) => this.emitFile({ type: 'asset', fileName, source });
      put('manifest.webmanifest', manifest()); put('version.json', JSON.stringify({ app: about.slug, version, built: new Date().toISOString() }));
      put('_headers', `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n`);
      const pub = join(home, 'public'); const add = (d: string, at = '') => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) add(p, at + f + '/'); else put(at + f, readFileSync(p)); } }; if (existsSync(pub)) add(pub);
    },
  };
}
