# SMART Goals on Cloudflare

Live at https://smart-goals.ashley-98e.workers.dev

This is the `cloudflare` branch. It runs without Lovable. `main` still syncs with the old Lovable project, so don't merge this branch into it.

## Publish a change

```
npm install
npx wrangler login     # once on each computer
npm run deploy
```

The version shown in the app matches the newest commit, so commit first.

## What's here

- `worker.ts`: the few questions the server answers. There is no database
- `about.json`: the name, description and colours used for the icon, the share card and "save to phone"
- `public/`: icons and the share card
- `kit/`: parts shared by all of Ash's apps. A change here only changes this app
- `../wrangler.jsonc`: the Cloudflare settings

## Keys

Kept as secrets, never in the code. Add one with `npx wrangler secret put NAME` (add `--name ash-ai` for the shared ones).

- ANTHROPIC_API_KEY on `ash-ai`: optional. Every app that uses AI then uses Claude instead of the free AI
- RESEND_API_KEY on `ash-ai`: optional. Switches on email for every app
