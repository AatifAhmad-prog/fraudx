import { authConfig } from '../../../lib/auth-server';
import { geminiConfig } from '../../../lib/gemini-server';
export const dynamic = 'force-dynamic';
export function GET() {
  const config = geminiConfig();
  return Response.json({ status: 'ok', authConfigured: Boolean(authConfig()), aiConfigured: Boolean(config), aiProvider: 'gemini', aiModel: config?.model ?? null, server: 'Next.js integrated API' }, { headers: { 'Cache-Control': 'no-store' } });
}
