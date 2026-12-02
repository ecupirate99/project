# Rivet: AI Sales Operations Assistant

## Run locally
```bash
npm install
cp .env.example .env   # set VITE_N8N_WEBHOOK_URL (optional; can also be set in Settings)
npm run dev
```

Requires Node.js 18 or newer.

## Connect n8n
1. Import `n8n/rivet-sample-workflow.json` into n8n.
2. Attach your chat model and Supabase tools to the **Rivet AI Agent** node.
3. Activate the workflow and copy the Production webhook URL.
4. Paste it into `.env` as `VITE_N8N_WEBHOOK_URL`, or into Settings in the app.

## Deploy to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/rivet.git
git push -u origin main
```
`.env` is git-ignored, so no secrets are pushed. `.env.example` is committed as the template.

## Deploy to Vercel
1. Go to vercel.com → **Add New → Project** and import the GitHub repo.
2. Framework preset: **Vite** (auto-detected from `vercel.json`).
3. Build command `npm run build`, output directory `dist`.
4. Add Environment Variable `VITE_N8N_WEBHOOK_URL` = your n8n Production webhook URL.
5. Deploy. Every push to `main` redeploys automatically.

`vercel.json` rewrites all paths to `index.html` so React Router routes (/ask, /orders, …) work on refresh, and caches hashed assets in `/assets` for a year.

## Security
Only the webhook URL is exposed to the browser. Supabase and service role keys stay in n8n.