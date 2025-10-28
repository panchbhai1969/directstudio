# Repository Guidelines

## Project Structure & Module Organization
This Next.js App Router codebase groups UI and routes under `app/`, with feature folders such as `app/dashboard`, `app/editor`, and `app/api` exposing server handlers. Shared UI lives in `components/`, where `components/ui` contains shadcn-styled primitives and domain widgets (e.g., `components/video-editor`). Cross-cutting logic stays inside `lib/` (Supabase, S3, Redis helpers), while stateful contexts come from `context/` and reusable hooks from `hooks/`. Static assets and translations live under `public/`, deployment assets under `docs/`, and infrastructure helpers under `scripts/` and `supabase/`. Keep new modules co-located with their feature folder and hoist only broadly reused utilities into `lib/`.

## Build, Test, and Development Commands
- `npm run dev` — launches the Next.js dev server with HMR at `http://localhost:3000`.
- `npm run build` — compiles production assets; fails on type or lint issues.
- `npm run start` — serves the compiled `.next` output locally.
- `npm run lint` — runs the ESLint suite configured in `eslint.config.mjs`.
- `npm run sync-env` — regenerates `amplify.yml` from `.env`; run after editing secrets before deploying.

## Coding Style & Naming Conventions
Use TypeScript with 2-space indentation and Prettier-compatible formatting (prefer double quotes only when required). Components and contexts use `PascalCase`, hooks start with `use`, and utility helpers remain `camelCase`. Co-locate component styles in the same file using Tailwind classes; prefer enums and types declared in `types/` for shared contracts. Run `npm run lint` before committing to catch style and accessibility rules.

## Testing Guidelines
Automated tests are still thin; favor adding React Testing Library or Playwright coverage alongside new features. Place component tests in `__tests__` directories adjacent to the code (`app/editor/__tests__/timeline.test.tsx`). Name files with `.test.ts[x]` and stub network calls via the `lib/` clients. Document any manual QA steps in your pull request until CI coverage expands.

## Commit & Pull Request Guidelines
Aim for small, cohesive commits with imperative subject lines (`Fix recorder sidebar drag`) and optional context in the body. Reference relevant routes or modules early in the message. Pull requests should outline changes, include screenshots or screen recordings for UI updates, list manual/automated test results, and link to Supabase or Amplify tickets where applicable.

## Environment & Configuration Notes
Keep secrets in `.env.local`; never commit credentials. Use `npm run sync-env` to mirror variables to Amplify and verify Supabase keys inside `supabase/functions`. When handling media uploads, confirm S3 buckets referenced in `lib/s3.ts` exist in your environment before running background workers or video processing scripts.
