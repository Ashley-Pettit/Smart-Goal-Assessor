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

## Use your own web address

1. Add the domain to your Cloudflare account.
2. In the dashboard, open Workers & Pages, choose `smart-goals`, then Settings, Domains & Routes, Add, Custom domain.
3. Add `"url": "https://your-address"` to `about.json` and publish, so shared links show the new address.

## What's here

- `worker.ts`: the few questions the server answers. There is no database
- `about.json`: the name, description and colours used for the icon, the share card and "save to phone"
- `public/`: icons and the share card
- `kit/`: parts shared by all of Ash's apps. A change here only changes this app
- `../wrangler.jsonc`: the Cloudflare settings

## Keys

Kept as secrets, never in the code. Add one with `npx wrangler secret put NAME` (add `--name ash-ai` for the shared ones).

- ANTHROPIC_API_KEY on `ash-ai`: optional. Every app that uses AI then uses Claude instead of the free AI
- RESEND_API_KEY on `ash-ai`: optional. Switches on email for every app. To reach people other than you, also add MAIL_FROM: an address on a domain you have verified in Resend
