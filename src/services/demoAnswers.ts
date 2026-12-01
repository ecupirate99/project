import { customers, orders, invoices, inventory, products, demoTotals } from '../data/demoData';

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

/**
 * Hardcoded answers for a few supplied sample questions, used ONLY in demo mode.
 * Returns null for anything else, so the UI asks the user to connect n8n.
 */
export function getDemoAnswer(question: string): string | null {
  const q = question.toLowerCase();

  if (q.includes('contact information for becker')) {
    const c = customers[0];
    return `${c.company}\nContact: ${c.contact}\nCity: ${c.city}\nCustomer code: ${c.code}`;
  }
  if (q.includes('contact at carolina')) {
    const c = customers[1];
    return `The contact at ${c.company} is ${c.contact} in ${c.city}.`;
  }
  if (q.includes('contact information for atlantic')) {
    const c = customers[2];
    return `${c.company}\nContact: ${c.contact}\nCity: ${c.city}\nCustomer code: ${c.code}`;
  }
  if (q.includes('shipping status of order ord-1001')) {
    const o = orders[0];
    return `Order ${o.order} for ${o.customer} is ${o.status}. It shipped via ${o.carrier} (tracking ${o.tracking}), with expected delivery on December 2, 2026.`;
  }
  if (q.includes('expected delivery date for ord-1003')) {
    const o = orders[2];
    return `Order ${o.order} is expected December 4, 2026. It is currently marked Delayed. Carrier: ${o.carrier}, tracking ${o.tracking}.`;
  }
  if (q.includes('show me all orders for becker')) {
    const rows = orders.filter((o) => o.customer === 'Becker Industries');
    return rows.map((o) => `${o.order}: ${o.status}, ${money(o.total)}, expected ${o.expected}`).join('\n');
  }
  if (q.includes('which orders are delayed')) {
    const rows = orders.filter((o) => o.status === 'Delayed');
    return rows.map((o) => `${o.order} for ${o.customer}: ${money(o.total)}, expected ${o.expected}`).join('\n');
  }
  if (q.includes('still processing')) {
    const rows = orders.filter((o) => o.status === 'Processing');
    return rows.map((o) => `${o.order} for ${o.customer}: ${money(o.total)}, expected ${o.expected}`).join('\n');
  }
  if (q.includes('total outstanding balance') || q.includes('accounts receivable summary') || q.includes('summary of our accounts receivable')) {
    return `Total invoiced: ${money(demoTotals.totalInvoiced)}\nTotal paid: ${money(demoTotals.totalPaid)}\nOutstanding: ${money(demoTotals.outstanding)}\nOverdue as of November 30, 2026: ${money(demoTotals.overdue)}`;
  }
  if (q.includes('how much does becker') || q.includes('how much money is overdue')) {
    if (q.includes('becker')) {
      const rows = invoices.filter((i) => i.customer === 'Becker Industries');
      const owed = rows.reduce((s, i) => s + (i.amount - i.paid), 0);
      return `Becker Industries owes ${money(owed)} across ${rows.length} invoices:\n` +
        rows.map((i) => `${i.invoice}: ${money(i.amount - i.paid)} remaining (${i.status})`).join('\n');
    }
    return `Overdue balance as of November 30, 2026 is ${money(demoTotals.overdue)}.`;
  }
  if (q.includes('fully paid')) {
    const rows = invoices.filter((i) => i.status === 'Paid');
    return rows.map((i) => `${i.invoice} for ${i.customer}: ${money(i.amount)} paid in full`).join('\n');
  }
  if (q.includes('which customers owe us money')) {
    const rows = invoices.filter((i) => i.amount > i.paid);
    return [...new Set(rows.map((i) => i.customer))].join('\n');
  }
  if (q.includes('largest outstanding balance')) {
    return 'Becker Industries has the largest outstanding balance, with $4,700 remaining across INV-1001 and INV-1004.';
  }
  if (q.includes('scx75') && q.includes('charlotte')) {
    const r = inventory[0];
    return `SCX75 in Charlotte: ${r.available} available (${r.onHand} on hand, ${r.reserved} reserved).`;
  }
  if (q.includes('scx75') && q.includes('raleigh')) {
    const r = inventory[1];
    return `SCX75 in Raleigh: ${r.available} available (${r.onHand} on hand, ${r.reserved} reserved).`;
  }
  if (q.includes('scx75') && (q.includes('available') || q.includes('how many'))) {
    const total = inventory.reduce((s, i) => s + i.available, 0);
    return `${total} SCX75 valves are available in total: ${inventory[0].available} in Charlotte and ${inventory[1].available} in Raleigh.`;
  }
  if (q.includes('inventory locations for scx75')) {
    return inventory.map((i) => `${i.location}: ${i.available} available (${i.onHand} on hand, ${i.reserved} reserved)`).join('\n');
  }
  if (q.includes('industrial valves do we sell')) {
    return products.filter((p) => p.category === 'Valves').map((p) => `${p.sku}: ${p.product}, ${money(p.price)}`).join('\n');
  }
  if (q.includes('price of the mt200')) {
    return 'The MT200 Industrial Motor is priced at $2,450.';
  }
  if (q.includes('industrial motors')) {
    return products.filter((p) => p.category === 'Motors').map((p) => `${p.sku}: ${p.product}, ${money(p.price)}`).join('\n');
  }
  if (q.includes('compare scx75 and scx100')) {
    return 'SCX75: Industrial Valve, $425\nSCX100: Industrial Valve, $575\nThe SCX100 costs $150 more than the SCX75.';
  }
  if (q.includes('under $500')) {
    return products.filter((p) => p.price < 500).map((p) => `${p.sku}: ${p.product}, ${money(p.price)}`).join('\n');
  }
  if (q.includes('which customers are in our database')) {
    return customers.map((c) => `${c.company} (${c.code}), contact ${c.contact}, ${c.city}`).join('\n');
  }
  return null;
}
