import { currentUser } from '../../../lib/auth-server';
import { geminiConfig } from '../../../lib/gemini-server';
export const dynamic = 'force-dynamic';
export async function GET() {
  return Response.json({ aiEnabled: Boolean(geminiConfig() && await currentUser()) }, { headers: { 'Cache-Control': 'no-store' } });
}
