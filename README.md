# Challenge Generator

AI-powered challenge idea generator for content creators (YouTube, TikTok, Instagram, Facebook, Shorts, Reels). Built with Next.js App Router, TypeScript, Tailwind, shadcn/ui-style components, Prisma + PostgreSQL, Auth.js, and the OpenAI Agents SDK.

## Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui-style primitives, React Hook Form + Zod
- **Backend:** Route Handlers + Server Actions, Prisma ORM, PostgreSQL
- **Auth:** Auth.js (NextAuth) — Google OAuth + optional Email login
- **AI:** OpenAI Agents SDK (`@openai/agents`) with a dedicated `ChallengeGeneratorAgent`

## Project Structure

```
prisma/schema.prisma          Database models (User, Challenge, Favorite, Auth tables)
src/
  app/
    page.tsx                  Landing page
    dashboard/                Generate + recent challenges
    history/                  Search + manage all past challenges
    favorites/                Saved challenges
    challenge/[id]/           Full challenge detail view
    api/
      auth/[...nextauth]/     Auth.js route handler
      challenges/generate/    HTTP endpoint mirroring the generate Server Action
      challenges/[id]/        Get / delete a single challenge
      favorites/              Toggle favorite via HTTP
  actions/
    challenge.actions.ts      createChallengeAction, regenerate, delete, history search
    favorite.actions.ts       toggleFavoriteAction, getFavoritesAction
  components/
    challenge-form.tsx        The 3-question generation form
    challenge-card.tsx        Challenge output card (copy/favorite/regenerate/delete)
    site-header.tsx           Nav + theme toggle + sign in/out
    ui/                       Button, Card, Input, Select, Checkbox, Label
  lib/
    agents/challengeGeneratorAgent.ts   OpenAI Agents SDK agent + generateChallenge()
    zod/challenge.ts          Input + structured-output Zod schemas
    auth.ts                   NextAuth config (Prisma adapter, Google/Email providers)
    db.ts                     Prisma client singleton
    rate-limit.ts             In-memory rate limiter for AI generation
    constants.ts               Category/area/participant option lists
  middleware.ts               Route protection for dashboard/history/favorites/challenge
```

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables** — copy `.env.example` to `.env` and fill in:

   ```bash
   cp .env.example .env
   ```

   - `DATABASE_URL` — your PostgreSQL connection string
   - `NEXTAUTH_URL` / `NEXTAUTH_SECRET` — `openssl rand -base64 32` for the secret
   - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — from Google Cloud Console (OAuth consent screen + credentials, redirect URI `<your-url>/api/auth/callback/google`)
   - `EMAIL_SERVER` / `EMAIL_FROM` — optional, only needed if you want email magic-link login (e.g. via Resend SMTP or any SMTP provider). Leave blank to disable email login.
   - `OPENAI_API_KEY` — your OpenAI API key

3. **Set up the database**

   ```bash
   npm run db:push     # or: npm run db:migrate
   ```

4. **Run the dev server**

   ```bash
   npm run dev
   ```

   App runs at `http://localhost:3000`.

## How generation works

1. User fills out the 3-question form (location, participants, challenge categories) on `/dashboard`.
2. `createChallengeAction` (Server Action) validates input with Zod, checks a per-user rate limit (5 generations/minute), and calls `generateChallenge()`.
3. `generateChallenge()` runs the `ChallengeGeneratorAgent` (OpenAI Agents SDK) with `outputType` set to the `ChallengeOutputSchema` Zod schema, so the model's structured JSON output is enforced and validated automatically. The agent is also given the user's recent challenge titles so it avoids repeats.
4. The validated result is saved to the `Challenge` table and rendered in a `ChallengeCard`, with Copy / Favorite / Regenerate / Delete actions.

## Rate limiting

`src/lib/rate-limit.ts` implements a simple in-memory sliding-window limiter (5 requests/minute per user). This is fine for a single serverless instance under light load, but **is not distributed** — for production traffic, swap it for a Redis-backed limiter (e.g. Upstash Ratelimit) using the same `checkRateLimit(key)` interface.

## Deploying to Vercel

1. Push this repo to GitHub.
2. Import the project in Vercel.
3. Add all variables from `.env.example` to the Vercel project's Environment Variables (use your production PostgreSQL URL — e.g. Neon, Supabase, or Vercel Postgres).
4. Vercel will run `prisma generate && next build` automatically (configured in `vercel.json` and the `build` script).
5. After the first deploy, run `npx prisma migrate deploy` (or `db push`) against the production database, either locally with the prod `DATABASE_URL` or via a Vercel deployment hook.
6. Update the Google OAuth redirect URI to `https://<your-domain>/api/auth/callback/google`.

## Notes / things to double check before shipping

- The `@openai/agents` package API is evolving quickly — verify the exact import names (`Agent`, `run`, `outputType`) against the current SDK version in `package.json` before deploying, and adjust `src/lib/agents/challengeGeneratorAgent.ts` if the SDK's API has changed.
- The UI primitives in `src/components/ui/` are hand-written, shadcn-compatible equivalents (Button, Card, Input, Select, Checkbox, Label) rather than files generated via `npx shadcn-ui add`. If you want the full shadcn/ui CLI-managed setup (with `components.json`), run `npx shadcn-ui@latest init` and re-add components — this project's Tailwind CSS variables are already set up to match.
- Email login is optional and only activates when `EMAIL_SERVER`/`EMAIL_FROM` are set.
