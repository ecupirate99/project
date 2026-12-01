# Rivet: AI Sales Operations Assistant

## Run locally
```bash
npm install
cp .env.example .env   # set VITE_N8N_WEBHOOK_URL (optional; can also be set in Settings)
npm run dev
```

## Connect n8n
1. Import `n8n/rivet-sample-workflow.json` into n8n.
2. Attach your chat model and Supabase tools to the **Rivet AI Agent** node.
3. Activate the workflow and copy the Production webhook URL.
4. Paste it into `.env` as `VITE_N8N_WEBHOOK_URL`, or into Settings in the app.

## Deploy
- **Vercel:** import the repo, framework preset "Vite", add `VITE_N8N_WEBHOOK_URL` under Environment Variables, deploy.
- **Netlify:** build command `npm run build`, publish directory `dist`, add `VITE_N8N_WEBHOOK_URL` under Site settings → Environment variables.

## Security
Only the webhook URL is exposed to the browser. Supabase and service role keys stay in n8n.
