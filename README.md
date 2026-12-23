# SMART Goal Assistant

Paste in a goal and AI tells you whether it's a good one and how to make it better.

SMART means Specific, Measurable, Achievable, Relevant and Time-bound. This checks all five.

## Get started

There's nothing to install.

1. [Open the app](https://ashley-pettit.github.io/Smart-Goal-Assessor/).
2. Type in your goal, or use **Goal Ideas** if you're stuck for one.
3. Read the feedback, fix your goal and check it again.

Keep private details out of your goal, because it's sent to an AI to be checked.

## Rather just ask Claude?

Paste this into [Claude](https://claude.ai) (or another AI):

```
Check my goal against SMART (Specific, Measurable, Achievable, Relevant, Time-bound).
Score each one out of 5, tell me what's missing, then rewrite the goal in one or two plain sentences.
My goal is: (put it here)
```

---

# The nerdy bit

Everything below is for people who want to know how it works or change it.

## How it works

- The app is Vite, TypeScript, React, shadcn-ui and Tailwind CSS. It was built with [Lovable](https://lovable.dev).
- Two Supabase functions do the AI part: `supabase/functions/analyze-goal` checks a goal and `supabase/functions/generate-goals` suggests some.
- It's published on GitHub Pages.

## Run it on your computer

You need [Node.js](https://nodejs.org).

```sh
git clone https://github.com/Ashley-Pettit/Smart-Goal-Assessor.git
cd Smart-Goal-Assessor
npm install
npm run dev
```

## Change it with Claude

Open the **Code** tab in the [Claude desktop app](https://claude.ai/download) and ask in plain words, for example: "Get https://github.com/Ashley-Pettit/Smart-Goal-Assessor running on this computer, then make the buttons bigger."
