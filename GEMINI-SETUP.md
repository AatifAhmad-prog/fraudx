# FraudX Gemini integration
Extract into the existing FraudX root. Existing scanner.ts, authentication routes, environment files and dependencies are not replaced. The Home component comes from the previous single-line logo fix and only changes Gemini button wording and privacy notice.

Append or update these variables in frontend/.env.local, leaving Supabase credentials intact:

FRAUDX_ENABLE_AI=true
GEMINI_API_KEY=YOUR_KEY
GEMINI_MODEL=gemini-3.1-flash-lite

No SDK installation is required. Restart using npm run dev. Check /api/health and sign in, then refresh the page. Run a local scan with synthetic content and click Request Gemini AI review. A true health flag indicates configuration, not verified provider access. Never send sensitive data to the free tier; redaction is best effort. Screenshot review uses extracted text, not image uploads. Local warning index remains independent of the AI review. Rate limiting is per process only; production hardening remains pending.
