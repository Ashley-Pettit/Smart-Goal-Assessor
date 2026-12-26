// The small line at the end of the app: share it, add it to a phone, and see which version is running.
declare const __APP_VERSION__: string;
declare const __APP_NAME__: string;
type Install = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> };

export function strip(where: string = 'end') {
  if (typeof document !== 'undefined') nameButtons();
  if (where === 'none') return; // the app has its own menu for all this
  if (typeof document === 'undefined' || document.getElementById('app-strip') || window.top !== window.self) return;
  const host = document.createElement('div'); host.id = 'app-strip'; const corner = where !== 'end';
  const s = host.attachShadow({ mode: 'open' }), name = __APP_NAME__, version = __APP_VERSION__;
  const [v, h] = where.split('-');
  host.style.cssText = corner ? `position:fixed;z-index:60;${v}:max(8px,env(safe-area-inset-${v}));${h}:8px` : 'display:block;width:100%;position:relative;z-index:1';
  const buttons = '<button id="share" type="button">Share</button><button id="add" type="button" hidden>Add to phone</button><span title="Version of this app">Version ' + version + '</span>';
  s.innerHTML = `<style>
    :host{font:12px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:inherit}
    .row{display:flex;flex-wrap:wrap;gap:4px 14px;justify-content:center;align-items:center;padding:6px 12px calc(8px + env(safe-area-inset-bottom));opacity:.72}
    button{all:unset;cursor:pointer;padding:6px 4px;border-radius:6px;text-decoration:underline;text-underline-offset:3px;text-decoration-color:color-mix(in srgb,currentColor 35%,transparent)}
    button:hover{text-decoration-color:currentColor} button:focus-visible,summary:focus-visible{outline:2px solid currentColor;outline-offset:2px} button[hidden]{display:none}
    summary{list-style:none;cursor:pointer;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:rgba(127,127,127,.16);opacity:.75;backdrop-filter:blur(4px)} summary::-webkit-details-marker{display:none}
    .card{position:absolute;${v}:32px;${h}:0;background:#fff;color:#1f2937;border:1px solid rgba(0,0,0,.12);border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.14);padding:6px 12px;display:grid;gap:2px;white-space:nowrap;justify-items:start}
    .say{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#1f2937;color:#fff;padding:9px 14px;border-radius:9px;font-size:13px;max-width:min(320px,86vw);text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.25);z-index:99}
    @media print{:host{display:none!important}}
  </style>${corner ? `<details><summary aria-label="About ${name.replace(/"/g, '')}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 11v6M12 7h.01"/><circle cx="12" cy="12" r="10"/></svg></summary><div class="card">${buttons}</div></details>` : `<div class="row">${buttons}</div>`}`;
  const say = (t: string) => { s.querySelector('.say')?.remove(); const d = document.createElement('div'); d.className = 'say'; d.setAttribute('role', 'status'); d.textContent = t; s.append(d); setTimeout(() => d.remove(), 3600); };
  s.getElementById('share')!.onclick = async () => {
    const url = location.origin + location.pathname, title = document.title || name;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title, url }); } catch { /* closed the sheet */ } return; }
    try { await navigator.clipboard.writeText(url); say('Link copied'); } catch { say(url); }
  };
  const add = s.getElementById('add')!, on = matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone, ios = /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let ask: Install | null = null;
  if (!on) { if (ios) add.hidden = false; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e as Install; add.hidden = false; add.textContent = matchMedia('(pointer: coarse)').matches ? 'Add to phone' : 'Install app'; }); window.addEventListener('appinstalled', () => { add.hidden = true; }); }
  add.onclick = async () => { if (ask) { await ask.prompt(); ask = null; add.hidden = true; } else say('Tap your browser’s Share button, then "Add to Home Screen".'); };
  document.body.append(host);
  owner(say);
  if (corner) return;
  // On a page that already fits the screen the line sits over the empty bottom edge; otherwise it follows the content.
  const app = (document.getElementById('root') ?? [...document.body.children].find(e => e !== host && !/SCRIPT|STYLE|LINK|TEMPLATE/.test(e.tagName) && e.getBoundingClientRect().height > 100)) as HTMLElement | undefined;
  const place = () => {
    const H = 40, over = !!app && app.getBoundingClientRect().height <= innerHeight + 1 && clear(H);
    host.style.position = over ? 'fixed' : 'relative'; host.style.bottom = host.style.left = over ? '0' : ''; host.style.pointerEvents = over ? 'none' : '';
    (s.querySelector('.row') as HTMLElement).style.pointerEvents = 'auto'; (s.querySelector('.row') as HTMLElement).style.width = over ? 'fit-content' : ''; (s.querySelector('.row') as HTMLElement).style.margin = '0 auto';
  };
  const clear = (H: number) => { for (const x of [0.5, 0.3, 0.7]) for (const y of [H - 6, H / 2, 6]) for (const e of document.elementsFromPoint(innerWidth * x, innerHeight - y)) { if (e === host || e === document.body || e === document.documentElement) continue; const c = getComputedStyle(e); if (e.clientHeight < innerHeight * 0.8 && (c.borderBottomWidth !== '0px' || !/, 0\)$|^transparent$/.test(c.backgroundColor))) return false; /* the edge of a card */ if (e.matches('button,a,input,textarea,select,[role=button],svg,img,video,canvas') || [...e.childNodes].some(n => n.nodeType === 3 && n.textContent!.trim())) return false; } return true; };
  let t = 0, t2 = 0; const later = () => { t ||= window.setTimeout(() => { t = 0; place(); }, 120); clearTimeout(t2); t2 = window.setTimeout(place, 800); }; place(); // keeps up while things move, and looks again once they've settled
  addEventListener('resize', later); addEventListener('scroll', later, { capture: true, passive: true }); if (app) new ResizeObserver(later).observe(app); new MutationObserver(later).observe(app ?? document.body, { childList: true, subtree: true });
}

/** Buttons that are only a picture get a name from it, so screen readers can say what they do. */
const icons: Record<string, string> = {
  trash: 'Remove', x: 'Close', menu: 'Menu', plus: 'Add', minus: 'Less', pencil: 'Edit', edit: 'Edit', pen: 'Edit', 'square-pen': 'Edit', 'pen-line': 'Edit', 'pen-square': 'Edit', check: 'Done', 'clipboard-copy': 'Copy', 'sliders-horizontal': 'Settings', 'settings-2': 'Settings',
  'refresh-cw': 'Refresh', 'rotate-ccw': 'Start again', 'rotate-cw': 'Refresh', 'arrow-left': 'Back', 'chevron-left': 'Previous', 'arrow-right': 'Next', 'chevron-right': 'Next', 'chevron-down': 'Show more', 'chevron-up': 'Show less', 'chevrons-up-down': 'Choose', 'arrow-up': 'Up', 'arrow-down': 'Down', eye: 'Show', 'eye-off': 'Hide',
  mic: 'Speak', 'mic-off': 'Stop speaking', square: 'Stop', volume: 'Sound', 'volume-x': 'Sound', house: 'Home', user: 'Account', 'circle-user': 'Account', 'log-out': 'Sign out', 'log-in': 'Sign in', info: 'More about this', 'circle-help': 'Help', 'help-circle': 'Help', 'circle-question-mark': 'Help',
  'more-vertical': 'More', 'more-horizontal': 'More', 'ellipsis-vertical': 'More', ellipsis: 'More', 'external-link': 'Open', heart: 'Like', star: 'Favourite', 'thumbs-up': 'Helpful', 'thumbs-down': 'Not helpful', maximize: 'Full screen', expand: 'Full screen', minimize: 'Smaller', printer: 'Print', bell: 'Notifications', 'grip-vertical': 'Move',
  link: 'Copy link', 'message-circle': 'Chat', 'message-square': 'Chat', camera: 'Take a photo', image: 'Picture', sparkles: 'Ask the AI', lightbulb: 'Hint', palette: 'Colours', bot: 'Chat', 'loader-circle': 'Loading', loader: 'Loading',
};
/** A switch with no label is named by the words beside it. */
const beside = (b: Element) => {
  for (let p = b.parentElement, i = 0; p && i < 5; p = p.parentElement, i++) {
    if (p.querySelectorAll('[role=switch],[role=checkbox]').length > 1) return '';
    const words = p.innerText.trim().split('\n')[0]; if (words) return words.slice(0, 80);
  }
  return '';
};
function nameButtons() {
  const look = () => {
    for (const b of document.querySelectorAll<HTMLButtonElement>('button:not([aria-label]),a[href]:not([aria-label]),[data-named]')) {
      if (!b.dataset.named && (b.innerText.trim() || b.title || b.getAttribute('aria-labelledby') || b.labels?.length || b.querySelector('img[alt]:not([alt=""]),svg title,[aria-label]'))) continue;
      if (b.matches('[role=switch],[role=checkbox]')) { const words = beside(b); if (words && b.getAttribute('aria-label') !== words) { b.setAttribute('aria-label', words); b.dataset.named = '1'; } continue; }
      const hidden = (b.textContent ?? '').trim(); if (hidden && !b.innerText.trim()) { b.setAttribute('aria-label', hidden.slice(0, 80)); continue; } // its words only show on a wider screen
      const icon = /\blucide-([a-z][a-z-]*?)-?\d*(?:\s|$)/.exec(b.querySelector('svg')?.getAttribute('class') ?? '')?.[1];
      const name = icon && (icons[icon] ?? icon[0].toUpperCase() + icon.slice(1).replace(/-/g, ' ')); if (!name || b.getAttribute('aria-label') === name) continue;
      b.setAttribute('aria-label', name); b.dataset.named = '1';
    }
  };
  let t = 0; const soon = () => { t ||= window.setTimeout(() => { t = 0; look(); }, 400); };
  look(); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
}

/** Going to another page of the app opens it at the top, not part way down. Back and forward keep their place. */
export function openAtTop() {
  const push = history.pushState;
  history.pushState = function (...a: Parameters<History['pushState']>) {
    const from = location.pathname; push.apply(this, a);
    if (location.pathname !== from && !location.hash) requestAnimationFrame(() => scrollTo({ top: 0, behavior: 'instant' }));
  };
}

/** The app's owner link (#owner=…): once they sign up or sign in, they're made the owner. It works once. */
function owner(say: (t: string) => void) {
  let code = /[#&]owner=([\w-]{20,})/.exec(location.hash)?.[1] ?? '';
  try { if (code) { sessionStorage.setItem('owner-code', code); history.replaceState(history.state, '', location.pathname + location.search); } else code = /^[\w-]{20,}$/.exec(sessionStorage.getItem('owner-code') ?? '')?.[0] ?? ''; } catch { /* private window */ }
  if (!code) return;
  const bar = document.createElement('div'); bar.setAttribute('role', 'status'); bar.textContent = 'You’re setting this app up as its owner. Create your account, or sign in, to finish.';
  bar.style.cssText = 'position:fixed;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);z-index:9999;background:#1f2937;color:#fff;padding:10px 16px;border-radius:10px;font:14px/1.4 system-ui,sans-serif;max-width:min(420px,90vw);width:max-content;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.3)'; document.body.append(bar);
  const end = () => { clearInterval(timer); bar.remove(); try { sessionStorage.removeItem('owner-code'); } catch { /* private window */ } };
  let busy = false;
  const timer = setInterval(async () => {
    if (busy) return; let token = '';
    try { const now = sessionStorage.getItem('owner-code'); if (now === 'wait') return; if (now === 'done') { end(); say('Done. You’re the owner of this app now.'); return; } } catch { /* private window */ } // the page makes the owner's login itself (owner.ts)
    try { for (const k of Object.keys(localStorage)) if (/^sb-.*-auth-token$/.test(k)) token = JSON.parse(localStorage.getItem(k) ?? 'null')?.access_token ?? token; } catch { /* not signed in yet */ }
    if (!token) return; busy = true;
    try {
      const r = await fetch('/rest/v1/rpc/claim_owner', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify({ code }) });
      end(); say(r.ok ? 'Done. You’re the owner of this app now.' : ((await r.json().catch(() => null)) as { message?: string } | null)?.message ?? 'That didn’t work. Try the link again.'); if (r.ok) setTimeout(() => location.reload(), 1600);
    } catch { busy = false; }
  }, 1200);
}
