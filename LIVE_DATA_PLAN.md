# Live Data Plan — Wiring the Data Pages to n8n

## Executive Summary

**Rivet** is a React web app (https://dashboard18.vercel.app) that serves as an
AI sales-operations assistant for Book Alts Industrial. It has two data surfaces:

**What works today:**

- **Ask Rivet (chat)** — natural-language questions ("Which orders are delayed?",
  "How much does Becker Industries owe us?", "How many SCX75 valves are available?")
  answered by an n8n AI Agent querying the live database. Fully live when the
  webhook is configured; falls back to pre-written demo answers otherwise.
  Answers are badged "Live n8n" or "Demo answer" so users always know the source.
- **Reference pages** — Dashboard (KPIs + recent orders), Customers, Orders,
  Invoices, Inventory, and Products tables, plus About and Sample Questions pages.
- **Settings** — save/clear the n8n webhook URL per browser, with live connection
  status shown in the header (Demo mode / Not tested / n8n connected / Error).
- **Light/dark mode**, responsive layout, sample dataset for the fictional
  Book Alts Industrial business baked into the bundle.

**The limitation:** the data pages always display hardcoded sample records —
even with n8n connected, they never query the database. Only the chat is live.

**What this plan adds:** by creating SQL views in the database and a second,
AI-free n8n workflow, the data pages will render real records with automatic
fallback to sample data on any failure. Estimated effort: ~1 working day
(~2–3 hrs for the cheaper Dashboard-KPI-only variant). Chat remains untouched.

---

**Goal:** Make Dashboard, Customers, Orders, Invoices, Inventory, and Products show real
records from the database (via n8n) instead of the hardcoded sample data in
`src/data/demoData.ts`, with automatic fallback to demo data if n8n is unavailable.

**Principle:** Keep the existing Ask Rivet chat workflow untouched. Add a _separate_,
AI-free data workflow with its own webhook URL.

---

## 1. Effort estimate

| Task                                                                | Owner | Time                                                                                |
| ------------------------------------------------------------------- | ----- | ----------------------------------------------------------------------------------- |
| Create 5 SQL views in Supabase/Postgres (Section 3)                 | You   | 45–90 min                                                                           |
| Create the n8n data workflow (Section 4)                            | You   | 30–45 min                                                                           |
| CORS + shared secret on the webhook                                 | You   | 15–30 min                                                                           |
| Add `VITE_N8N_DATA_URL` env var in Vercel + redeploy                | You   | 5 min                                                                               |
| App: data service layer (`src/services/dataApi.ts`)                 | Me    | ~1 hr                                                                               |
| App: `useLiveData` hook with demo fallback                          | Me    | ~1 hr                                                                               |
| App: swap imports in 5 pages + Dashboard KPIs, loading/error states | Me    | 1–2 hrs                                                                             |
| App: badge updates ("Live data" vs "Demo data: not live")           | Me    | 30 min                                                                              |
| Testing end-to-end (all pages, fallback path, Vercel deploy)        | Both  | 1 hr                                                                                |
| **Total**                                                           |       | **~1 working day** (best case ~4–5 hrs; add half a day if field mismatches surface) |

Cheaper middle path: wire **only the Dashboard KPI cards** to one summary view
(~2–3 hrs total) and leave detail tables as sample data.

---

## 2. Architecture

```
Ask Rivet chat  ──▶  EXISTING AI Agent webhook (unchanged)  ──▶ prose answers
Data pages      ──▶  NEW data webhook (no AI node)           ──▶ JSON rows
                          │
                          └─ falls back to src/data/demoData.ts on failure
```

Two separate workflows + two env vars = total isolation. Editing or breaking the
data workflow can never affect chat.

---

## 3. Database views (the schema)

Views are designed to output **exactly the field names the app already uses**
(from `src/data/demoData.ts`), so the frontend needs no field mapping.
Adjust the left-hand table/column names to match your real schema.

### 3.1 `vw_customers` — matches `{ code, company, contact, city }`

```sql
CREATE VIEW vw_customers AS
SELECT
  customer_code  AS code,
  company_name   AS company,
  contact_name   AS contact,
  city           AS city
FROM customers;
```

### 3.2 `vw_products` — matches `{ sku, product, category, price }`

```sql
CREATE VIEW vw_products AS
SELECT
  sku,
  product_name      AS product,
  category,
  unit_price        AS price
FROM products
WHERE active = true;
```

### 3.3 `vw_orders` — matches `{ order, customer, status, total, carrier, tracking, expected }`

`carrier`/`tracking` may be NULL — the app already renders empty cells for them.

```sql
CREATE VIEW vw_orders AS
SELECT
  o.order_number    AS "order",
  c.company_name    AS customer,
  o.status,                                   -- 'Shipped' | 'Processing' | 'Delayed'
  o.total_amount    AS total,
  o.carrier,
  o.tracking_number AS tracking,
  to_char(o.expected_delivery, 'YYYY-MM-DD') AS expected
FROM orders o
JOIN customers c ON c.customer_code = o.customer_code;
```

### 3.4 `vw_invoices` — matches `{ invoice, customer, amount, paid, status }`

Status must be one of `'Unpaid' | 'Paid' | 'Partially Paid'` (derived here):

```sql
CREATE VIEW vw_invoices AS
SELECT
  i.invoice_number AS invoice,
  c.company_name   AS customer,
  i.total_amount   AS amount,
  i.amount_paid    AS paid,
  CASE
    WHEN i.amount_paid >= i.total_amount THEN 'Paid'
    WHEN i.amount_paid > 0               THEN 'Partially Paid'
    ELSE 'Unpaid'
  END              AS status
FROM invoices i
JOIN customers c ON c.customer_code = i.customer_code;
```

### 3.5 `vw_inventory` — matches `{ sku, location, onHand, reserved, available }`

`available` is computed so it can never disagree with the math:

```sql
CREATE VIEW vw_inventory AS
SELECT
  sku,
  location,
  on_hand                AS "onHand",
  reserved_qty           AS reserved,
  on_hand - reserved_qty AS available
FROM inventory;
```

### 3.6 `vw_dashboard_summary` — matches the `demoTotals` object

`{ totalCustomers, activeProducts, totalOrders, totalInvoices, totalInvoiced, totalPaid, outstanding, overdue }`

```sql
CREATE VIEW vw_dashboard_summary AS
SELECT
  (SELECT COUNT(*) FROM customers)                      AS "totalCustomers",
  (SELECT COUNT(*) FROM products WHERE active = true)   AS "activeProducts",
  (SELECT COUNT(*) FROM orders)                         AS "totalOrders",
  (SELECT COUNT(*) FROM invoices)                       AS "totalInvoices",
  (SELECT COALESCE(SUM(total_amount), 0) FROM invoices) AS "totalInvoiced",
  (SELECT COALESCE(SUM(amount_paid), 0) FROM invoices)  AS "totalPaid",
  (SELECT COALESCE(SUM(total_amount - amount_paid), 0)
     FROM invoices)                                     AS outstanding,
  (SELECT COALESCE(SUM(total_amount - amount_paid), 0)
     FROM invoices
     WHERE due_date < CURRENT_DATE
       AND amount_paid < total_amount)                  AS overdue;
```

**Note:** quoted camelCase aliases (`"onHand"`, `"totalInvoiced"`) are required in
Postgres to preserve casing. Test each view with `SELECT * ... LIMIT 3` before moving on.

---

## 4. n8n data workflow

One workflow, **no AI node**:

```
Webhook (POST, path: rivet-data)
  → Switch (on body.type)
      ├─ "customers"  → Postgres: SELECT * FROM vw_customers
      ├─ "products"   → Postgres: SELECT * FROM vw_products
      ├─ "orders"     → Postgres: SELECT * FROM vw_orders
      ├─ "invoices"   → Postgres: SELECT * FROM vw_invoices
      ├─ "inventory"  → Postgres: SELECT * FROM vw_inventory
      └─ "summary"    → Postgres: SELECT * FROM vw_dashboard_summary
  → Respond to Webhook: { "ok": true, "type": <type>, "rows": [ ... ] }
```

- Add `LIMIT 500` to each query so a large table can't hang a page.
- **CORS**: set Allowed Origins on the Webhook node to your Vercel domain. Without
  this the browser blocks the call and pages silently fall back to demo.
- **Shared secret**: check `body.secret` against a value in an n8n credential; reject
  otherwise. Store it in Vercel as `VITE_N8N_DATA_SECRET`. For stronger security,
  prefer n8n basic auth or an IP allowlist.
- Activate the workflow and copy its **production URL**.

---

## 5. App changes (what I'll build when you say go)

1. **`src/services/dataApi.ts`** — `fetchRows(type)` + `fetchSummary()`:
   reads `VITE_N8N_DATA_URL` (localStorage override, same pattern as the chat
   webhook in `rivetApi.ts`), POSTs `{ type, secret }`, 10s timeout, normalizes rows.
2. **`src/hooks/useLiveData.ts`** — `useLiveData(type, demoFallback)` returns
   `{ data, source: 'live' | 'demo', loading, error }`; falls back to the demo
   arrays on any failure so pages never go blank; optional manual refresh button.
3. **Pages** — replace direct `import { ... } from '../data/demoData'` with the
   hook; add a lightweight loading skeleton; table components unchanged (rows
   keep the same shape).
4. **Dashboard** — KPI cards read `vw_dashboard_summary`; recent-orders table
   uses live orders.
5. **Badges** — `DemoBadge` gains a third state: teal `Live data` when
   `source === 'live'`, amber `Demo data: not live` when falling back
   (ConnectionStatus alone can't distinguish these, so the badge reads the hook).

---

## 6. Known risks

- **Field-name drift** between real tables and the views — mitigated by fixing it
  in SQL (Section 3), not in JS.
- **Status vocabularies**: must normalize to the app's exact strings
  (`Shipped`/`Processing`/`Delayed`, `Unpaid`/`Paid`/`Partially Paid`) — handled in the views.
- **CORS failures** present as silent demo fallback — verify via the badge saying "Live data".
- **Large tables**: add LIMIT/pagination beyond ~500 rows.
- **Public webhook exposure**: shared secret at minimum.

## 7. Rollout checklist

- [ ] Create + test 5 entity views and the summary view in Supabase (`n8n/views.sql`)
- [ ] Build, test (curl), and activate the n8n data workflow (`n8n/rivet-data-workflow.json`)
- [ ] Confirm CORS + secret work from a browser
- [ ] Add `VITE_N8N_DATA_URL` (+ secret) in Vercel, redeploy
- [x] App changes (Section 5) implemented (`dataApi.ts`, `useLiveData.ts`, pages, `DemoBadge`, `Settings`)
- [ ] Local test with real webhook URL
- [ ] Deploy to Vercel; verify each page shows "Live data" badge
- [ ] Pause the n8n workflow temporarily and confirm pages fall back to demo gracefully
