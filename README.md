# FraudX — Unified Next.js update

The approved black/blue/violet design is preserved. This release replaces the brand mark with an X, adds scroll-direction navigation, a three-stage animated FX card, a login/register dialog, layered flowing light ribbons, drifting glitter and a gentle red facial light pulse. The portrait is stationary.

## Start everything with one command

Node.js 22 is recommended. Open the extracted `FraudX-updated` folder in VS Code. Install once:

```powershell
npm --prefix frontend install
```

Then run this single command from the project root:

```powershell
npm run dev
```

Open http://localhost:3000. All active backend endpoints now run on the **same Next.js server**, including http://localhost:3000/api/health. No port 4000 or second terminal is needed. The `backend/` directory retains the earlier optional Render adapter as reference only. Guest scanners work without any account or external keys. Use `npm run build` and `npm run typecheck` to verify locally after installing dependencies.

## Enable real accounts with Supabase

1. Create a Supabase project, then enable the Email/password provider under Authentication. Keep email confirmation enabled for public use.
2. From the project settings obtain the project URL and publishable key (or legacy anon key). Never use a service-role or secret key for this auth flow.
3. Copy `frontend/.env.example` to `frontend/.env.local`:

```powershell
Copy-Item frontend/.env.example frontend/.env.local
```

4. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in that file. Set the Auth Site URL and allowed redirect URL to your local or deployed website. A user who signs up should confirm their email, then return to sign in manually.
5. Restart `npm run dev`.

The server-side `/api/auth` route implements email/password registration, login, session validation and logout through Supabase Auth. Access tokens are stored in an HttpOnly SameSite cookie; Secure is enabled in production. The short-lived session expires within one hour; users sign in again after expiration. No password or fake account is stored locally. Guest access remains available. The standalone preview displays the account interface but disables credential submission. Live Supabase integration, email delivery and production session/security behavior require testing using your own project. Before public deployment configure CAPTCHA/abuse controls and test all auth flows; persistent refresh sessions, password recovery, MFA, database profiles and saved scan history are not implemented.

## Optional AI review

Local warning checks do not open suspicious links or send user content anywhere. OCR runs locally through Tesseract.js in Next.js (first use may download recognition assets). AI review is off by default. To test it privately, set `OPENAI_API_KEY` and `FRAUDX_ENABLE_AI=true` in `frontend/.env.local`, enable Supabase, and sign in. Reload the page after signing in if needed. API requests require a validated session and are limited in memory per user; this is not a production distributed quota. Before enabling paid AI publicly, implement durable quotas, stronger privacy review and abuse protection. Remove private information before sending content; redaction is incomplete. No guarantee of fraud detection or safety is provided.

## Deployment after local verification

- Vercel: import GitHub repo, choose `frontend` as Root Directory and Next.js as framework. Set server-only environment variables in the project settings. Both frontend and API routes deploy together. Update Supabase Auth Site URL to the Vercel URL. Render is not needed for this architecture.
- The `backend/` adapter is retained if an independent Render service becomes necessary later; it is not connected to the updated app.
- No GitHub push or public deployment was performed in this update.

## Preview and verification

Open `preview/index.html` in Chrome or Edge for a self-contained offline demo of the actual markup, animation and local scanner. OCR and real accounts are available only in the Next.js app with appropriate configuration. `npm test` runs scanner unit tests. `python preview/build.py` rebuilds the preview (requires `tsc` on PATH). `python tests/preview_test.py` runs browser tests (requires Python Playwright and Chromium). The 9 unit tests, preview compilation and Chromium interactions at 390, 768 and 1440 px passed, including header hide/reveal, FX stage cycling, account dialog, wave motion, pause/resume, all six scanner modes, upload preview and reduced motion. Next.js dependencies are not installed in the authoring container, so the complete Next.js production build and live Supabase/AI/OCR tests have not been verified.
