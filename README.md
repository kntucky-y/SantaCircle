<div align="center">

<img src=".github/readme/banner.webp" width="100%" alt="SantaCircle: run your Secret Santa from the group chat. One link, one draw, and nobody peeks" />

<br />

<a href="https://santacircle.vercel.app"><img alt="Live site" src="https://img.shields.io/badge/live-santacircle.vercel.app-ebd5a3?style=flat-square&labelColor=264a3d&logo=vercel&logoColor=white" /></a>
<img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-ffffff?style=flat-square&labelColor=264a3d&logo=nextdotjs&logoColor=white" />
<img alt="React 19" src="https://img.shields.io/badge/React-19-61dafb?style=flat-square&labelColor=264a3d&logo=react&logoColor=white" />
<img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&labelColor=264a3d&logo=typescript&logoColor=white" />
<img alt="Supabase" src="https://img.shields.io/badge/Supabase-Postgres-3fcf8e?style=flat-square&labelColor=264a3d&logo=supabase&logoColor=white" />

</div>

<br />

**SantaCircle** runs a Secret Santa from your group chat. The organizer shares one link, everyone
picks a character and adds a wishlist, and a single tap draws the names. People come back to the
same link, enter their PIN and unwrap the person they're giving to.

Only the organizer needs an account, and even they **can't see who drew whom** in the app.

## Screenshots

<img src=".github/readme/screens.webp" width="100%" alt="Joining a circle, waiting for the draw, the wrapped present, and the person inside it" />

<p align="center">
  <img src=".github/readme/organizer.webp" width="50%" alt="The organizer's page in the light theme, with nine people in the circle" /><!--
  --><img src=".github/readme/drawn.webp" width="50%" alt="The organizer's page in the dark theme, after names are drawn" />
</p>

## Features

| For the organizer | For everyone else | All around |
| --- | --- | --- |
| Sign in with Google, name the circle, set a date and budget | Join from one link with a name, a character and a 6-digit PIN | Nine hand-drawn characters, from Santa to a parol |
| Watch the circle fill up as people join | Come back on any phone with the same PIN | Light and dark themes. Tap the string of lights to switch |
| Keep couples or housemates from drawing each other | Add a wishlist with notes and links, and change it any time | Present boxes to unwrap, a sleigh that drops gifts, and a Santa who hides in chimneys |
| Draw names in one tap, or undo it when someone drops out | Unwrap your person along with their wishlist | Still versions of every animation for reduced motion |
| Reset a forgotten PIN | See when your PIN was last reset | |

**How the draw works.** Names are shuffled until everyone has someone they're allowed to have, so
every valid result is equally likely. If the rules are too tight for shuffling, an exact search
takes over. It either finds a match or proves there isn't one, and the organizer is told whose
rules to loosen.

**How the secret is kept.**

- A match reaches your browser only when you unwrap it, and leaves the page when you wrap it up.
- The threads in the circle are decoration. They never follow real matches.
- PINs are hashed with bcrypt, and five wrong tries lock that name for 15 minutes.
- Database rules stop organizers from reading matches or PINs, even outside the app.

> [!NOTE]
> Anyone with a circle's link can see the names in it, and whoever runs the database can read the
> matches. Share the link with your group only.

## Tech stack

| Layer | Tools |
| --- | --- |
| App | Next.js 16 (App Router, Server Actions), React 19, TypeScript |
| UI | Tailwind CSS 4, Motion, inline SVG illustrations, Gabarito |
| Data | Supabase Postgres with row-level security, Zod |
| Auth | Google sign-in for organizers, name and PIN for everyone else |
| Tests | Vitest, Playwright |
| Hosting | Vercel |

## Getting started

You need **Node.js 24** and **Docker**.

```bash
npm ci
npx supabase start   # local database on :54322
npm run env:local    # writes .env.local for it
npm run dev          # http://localhost:3000
```

Google sign-in needs a real Supabase project. Without one, `npm run test:e2e` walks through the
organizer's side with a throwaway account.

<details>
<summary><b>Environment variables and scripts</b></summary>

<br />

| Variable | What it is |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | The site's address, with no trailing slash |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key, from Project Settings, API Keys |
| `SUPABASE_SECRET_KEY` | Secret key, from the same page. Server only |

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm run start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Matching, input rules and the circle's geometry |
| `npm run test:db` | Who can read and change what. Needs the local database |
| `npm run test:e2e` | A full draw in real browsers. Needs `npx playwright install chromium` |

</details>

<details>
<summary><b>Putting it online</b></summary>

<br />

1. **Supabase.** Create a project in Tokyo, then run `npx supabase login` and
   `npx supabase db push --remote=<project>`.
2. **Google Cloud.** Create a web OAuth client with
   `https://<project>.supabase.co/auth/v1/callback` as its redirect address. Paste the client ID
   and secret into Supabase, under Authentication, Google.
3. **Supabase again.** Set the Site URL to the site's address, add `<address>/auth/callback` as a
   redirect URL, and turn the Email provider off.
4. **Vercel.** Import the repo and add the four variables above. [`vercel.json`](vercel.json) runs
   the server in Tokyo, next to the database. If your project is elsewhere, change the region.

</details>

> [!WARNING]
> `SUPABASE_SECRET_KEY` skips every database rule. Never commit it or give it a `NEXT_PUBLIC_`
> prefix.

## Project structure

```text
src/app/                 pages: landing, login, circles, the group link, privacy, terms
src/actions/             everything a form or button can ask the server to do
src/server/              sessions, participant data and rate limits, never sent to the browser
src/lib/matching/        the draw: generate, validate, and explain why rules can't work
src/components/art/      characters, presents, lights, sleigh and village
src/components/circle/   the ring of people and its threads
supabase/migrations/     tables, access rules and database functions
tests/                   unit, database and browser tests
```

See [`docs/PLAN.md`](docs/PLAN.md) for the decisions behind it.

## License

SantaCircle is not open source. You may read the code and run an unmodified copy to evaluate it.
Any other use needs written permission from [kntucky-y](https://github.com/kntucky-y). See [LICENSE](LICENSE).

<br />

<p align="center"><sub>Built in Cebu by <a href="https://github.com/kntucky-y">Kent Jester Gatchalian</a></sub></p>
