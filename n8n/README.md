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
