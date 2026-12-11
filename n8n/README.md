# Sample n8n Webhook

File: `n8n/rivet-sample-workflow.json`

## Import
1. In n8n, open **Workflows → Import from File** and select `rivet-sample-workflow.json`.
2. Open the **Rivet AI Agent** node and attach your existing chat model (e.g., OpenAI) and your database tools. This sample has no model or tools attached yet.
3. Activate the workflow.
4. Copy the **Production** webhook URL from the **Rivet Webhook** node. It looks like:
   `https://YOUR-N8N-DOMAIN/webhook/rivet-sales-assistant`

## Expected request
```json
{ "chatInput": "How much does Becker Industries owe us?", "sessionId": "rivet-abc123" }
```

## Expected response
```json
{ "output": "Becker Industries owes $7,150 ...", "sessionId": "rivet-abc123" }
```

## CORS
If the browser reports a network error, enable CORS for your app's domain in n8n (set `N8N_CORS_ALLOWED_ORIGINS` or use a reverse proxy).

---

# Live Data Webhook (Dashboard & Tables)

Files:
- `n8n/views.sql` — SQL views matching the frontend data shapes
- `n8n/rivet-data-workflow.json` — AI-free n8n workflow serving live table & KPI rows

## Setup
1. Run `n8n/views.sql` in Supabase/Postgres (adjust source table/column names to match your schema).
2. Import `n8n/rivet-data-workflow.json` into n8n and attach your Postgres credentials to the 6 query nodes.
3. Optional: add an **IF** node right after **Rivet Data Webhook** to validate `$json.body.secret` if you use `VITE_N8N_DATA_SECRET`.
4. Activate the workflow and set its Production URL as `VITE_N8N_DATA_URL` (or paste it in **Settings → n8n Live Data Webhook**).
