export async function POST(request: Request): Promise<Response> {
  const targetUrl = process.env.N8N_DATA_URL?.trim();
  if (!targetUrl) {
    return Response.json(
      { ok: false, error: 'N8N_DATA_URL is not configured on the server.' },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    body = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return Response.json({ ok: false, error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const secret = process.env.N8N_DATA_SECRET?.trim();
  const payload = secret ? { ...body, secret } : body;

  try {
    const upstream = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: {
        'Content-Type': upstream.headers.get('content-type') || 'application/json',
      },
    });
  } catch {
    return Response.json(
      { ok: false, error: 'Failed to reach upstream data service.' },
      { status: 502 }
    );
  }
}
