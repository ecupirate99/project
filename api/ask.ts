export async function POST(request: Request): Promise<Response> {
  const targetUrl = process.env.N8N_WEBHOOK_URL?.trim();
  if (!targetUrl) {
    return Response.json(
      { error: 'N8N_WEBHOOK_URL is not configured on the server.' },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  try {
    const upstream = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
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
      { error: 'Failed to reach upstream chat service.' },
      { status: 502 }
    );
  }
}
