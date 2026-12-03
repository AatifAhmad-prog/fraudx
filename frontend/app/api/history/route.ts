import { cookies } from 'next/headers';
import { authConfig, sameOrigin } from '../../../lib/auth-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store' }
  });
}

async function database(path: string, method = 'GET', body?: unknown) {
  const cfg = authConfig();
  const token = (await cookies()).get('fraudx_access')?.value;

  if (!cfg || !token) {
    return json({ error: 'Sign in to access scan history.' }, 401);
  }

  try {
    const response = await fetch(
      `${cfg.base}/rest/v1/scan_history${path}`,
      {
        method,
        headers: {
          apikey: cfg.key,
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        cache: 'no-store',
        signal: AbortSignal.timeout(12000)
      }
    );

    if (response.status === 401 || response.status === 403) {
      return json({ error: 'Session expired. Sign in again.' }, 401);
    }

    if (!response.ok) {
      console.warn('[FraudX History]', response.status);
      return json({ error: 'Scan history is unavailable.' }, 502);
    }

    if (method === 'GET') {
      return json({ scans: await response.json() });
    }

    return json({ success: true });

  } catch {
    return json({ error: 'Unable to connect to scan history.' }, 503);
  }
}

export async function GET() {
  return database(
    '?select=id,mode,score,ai_risk,created_at&order=created_at.desc&limit=50'
  );
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) {
    return json({ error: 'Origin not allowed.' }, 403);
  }

  try {
    const reader = req.body?.getReader();

    if (!reader) {
      return json({ error: 'Empty request.' }, 400);
    }

    const chunks: Uint8Array[] = [];
    let total = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;

      if (total > 1024) {
        await reader.cancel();
        return json({ error: 'Request too large.' }, 413);
      }

      chunks.push(value);
    }

    const { mode, score, ai_risk } = JSON.parse(
      Buffer.concat(chunks).toString('utf8')
    );

    const modes = [
      'message', 'link', 'payment', 'job', 'call', 'image'
    ];

    const risks = [
      'High risk', 'Use caution', 'No strong indicators'
    ];

    if (
      !modes.includes(mode) ||
      !(score === null ||
        (Number.isInteger(score) && score >= 0 && score <= 100)) ||
      !(ai_risk === null || risks.includes(ai_risk)) ||
      (score === null && ai_risk === null)
    ) {
      return json({ error: 'Invalid scan result.' }, 400);
    }

    return database('', 'POST', {
      mode, score, ai_risk
    });

  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }
}

export async function DELETE(req: Request) {
  if (!sameOrigin(req)) {
    return json({ error: 'Origin not allowed.' }, 403);
  }

  const id = new URL(req.url).searchParams.get('id');

  if (!id || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id)) {
    return json({ error: 'Invalid scan ID.' }, 400);
  }

  return database(`?id=eq.${id}`, 'DELETE');
}
