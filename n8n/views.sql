-- SQL views for Rivet Live Data (matched to customers1, products1, orders1, invoices1, inventory1).

CREATE OR REPLACE VIEW vw_customers AS
SELECT
  customer_code  AS code,
  company_name   AS company,
  contact_name   AS contact,
  city           AS city
FROM customers1;

CREATE OR REPLACE VIEW vw_products AS
SELECT
  sku,
  product_name   AS product,
  category,
  unit_price     AS price
FROM products1
WHERE is_active = true;

CREATE OR REPLACE VIEW vw_orders AS
SELECT
  o.order_number     AS "order",
  c.company_name     AS customer,
  o.order_status     AS status,
  o.total_amount     AS total,
  o.shipping_carrier AS carrier,
  o.tracking_number  AS tracking,
  to_char(o.expected_delivery, 'YYYY-MM-DD') AS expected
FROM orders1 o
JOIN customers1 c ON c.id = o.customer_id;

CREATE OR REPLACE VIEW vw_invoices AS
SELECT
  i.invoice_number AS invoice,
  c.company_name   AS customer,
  i.amount         AS amount,
  i.amount_paid    AS paid,
  CASE
    WHEN i.amount_paid >= i.amount THEN 'Paid'
    WHEN i.amount_paid > 0         THEN 'Partially Paid'
    ELSE 'Unpaid'
  END              AS status
FROM invoices1 i
JOIN customers1 c ON c.id = i.customer_id;

CREATE OR REPLACE VIEW vw_inventory AS
SELECT
  p.sku,
  inv.location,
  inv.quantity_on_hand                            AS "onHand",
  inv.quantity_reserved                           AS reserved,
  inv.quantity_on_hand - inv.quantity_reserved    AS available
FROM inventory1 inv
JOIN products1 p ON p.id = inv.product_id;

CREATE OR REPLACE VIEW vw_dashboard_summary AS
SELECT
  (SELECT COUNT(*) FROM customers1)                    AS "totalCustomers",
  (SELECT COUNT(*) FROM products1 WHERE is_active = true) AS "activeProducts",
  (SELECT COUNT(*) FROM orders1)                       AS "totalOrders",
  (SELECT COUNT(*) FROM invoices1)                     AS "totalInvoices",
  (SELECT COALESCE(SUM(amount), 0) FROM invoices1)     AS "totalInvoiced",
  (SELECT COALESCE(SUM(amount_paid), 0) FROM invoices1) AS "totalPaid",
  (SELECT COALESCE(SUM(amount - amount_paid), 0)
     FROM invoices1)                                   AS outstanding,
  (SELECT COALESCE(SUM(amount - amount_paid), 0)
     FROM invoices1
     WHERE due_date < CURRENT_DATE
       AND amount_paid < amount)                       AS overdue;
