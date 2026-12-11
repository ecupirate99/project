# Rivet: AI Sales Operations Assistant

A React + Vite + Tailwind chat interface and sales-operations dashboard. The app **pulls live data at all times** — dashboard tables (Dashboard, Customers, Orders, Invoices, Inventory, Products) and the Ask Rivet chat both query a live, external secured database through an n8n AI agent. Created by **Quintin G**.

> **Note:** The business featured in the app, Book Alts Industrial, is entirely **fictional**. The purpose of this app is to demonstrate the capabilities of an AI-powered application to manage business data and answer questions about that data in natural language.

**Live:** https://dashboard18.vercel.app

## Run locally
```bash
npm install
cp .env.example .env   # set VITE_N8N_WEBHOOK_URL (optional; can also be set in Settings)
npm run dev
```

Requires Node.js 18 or newer.

## Connect n8n
1. Import `n8n/rivet-sample-workflow.json` into n8n.
2. Attach your chat model and database tools to the **Rivet AI Agent** node.
3. Activate the workflow and copy the Production webhook URL.
4. Paste it into `.env` as `VITE_N8N_WEBHOOK_URL`, or into Settings in the app.

### System message requirements
The agent's System Message (see `n8n/rivet-sample-workflow.json`) includes two rules the live workflow must also have:

- **Formatting:** currency amounts formatted as `$4,250.00`; multiple records presented as GitHub-flavored markdown pipe tables (`|`-separated, never tabs); end with a one-sentence summary.
- **Vocabulary:** never mention backend vendors or infrastructure (no Supabase, Postgres, n8n, webhook, API, table/schema names) — refer to the data source as "the database" or "our records".
- **Answer directly:** never ask clarifying or follow-up questions. For broad questions ("give me a summary of...", "give me an overview of..."), state reasonable assumptions (date range, scope) and answer with the most useful complete summary in one turn. This matters especially for the Business Intelligence sample questions.

The web app independently enforces these as a safety net: chat messages normalize tab-separated tables into markdown tables, strip vendor names, and render tables with styled headers/borders.

## Deploy to GitHub
Repository: https://github.com/ecupirate99/project

```bash
git add .
git commit -m "Your message"
git push
```
`.env` is git-ignored, so no secrets are pushed. `.env.example` is committed as the template.

## Deploy to Vercel
1. Go to vercel.com → **Add New → Project** and import the GitHub repo.
2. Framework preset: **Vite** (auto-detected from `vercel.json`).
3. Build command `npm run build`, output directory `dist`.
4. Add Environment Variable `VITE_N8N_WEBHOOK_URL` = your n8n Production webhook URL (Production environment, marked Sensitive).
5. Deploy. Every push to `main` redeploys automatically.

CLI equivalent:
```bash
vercel link --yes
Write-Output '<webhook-url>' | vercel env add VITE_N8N_WEBHOOK_URL production
vercel --prod --yes
```

`vercel.json` rewrites all paths to `index.html` so React Router routes (/ask, /orders, …) work on refresh, and caches hashed assets in `/assets` for a year.

## Security
Only the webhook URL is exposed to the browser. Database credentials and service role keys stay in n8n — never in the frontend, `.env`, or chat responses.
