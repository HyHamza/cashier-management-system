import { NextResponse } from 'next/server';
import { transaction } from '@/lib/db';
import { currentUser } from '@/lib/auth';
export async function POST(req: Request) {
  const me = await currentUser();
  if (!me) return NextResponse.json({ error: 'Login karein.' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const cart: { id: number; qty: number }[] = Array.isArray(body.cart) ? body.cart : [];
  if (!cart.length) return NextResponse.json({ error: 'Cart khaali hai.' }, { status: 400 });
  const discountPct = Math.max(0, Math.min(100, Number(body.discountPct || 0)));
  const taxPct = Math.max(0, Math.min(100, Number(body.taxPct || 0)));
  const method = body.paymentMethod === 'card' ? 'card' : 'cash';
  let paid = Number(body.paid || 0);
  const customerId = Number(body.customerId || 0) || null;
  try {
    const saleId = await transaction(async (tx) => {
      let subtotal = 0; const lines: [number, number, number][] = [];
      for (const item of cart) {
        const rows = await tx.query<any>('SELECT id, name, price, stock FROM products WHERE id = ? AND is_active = 1', [item.id]);
        const p = rows[0];
        if (!p) throw new Error('Ek product database mein nahi mila.');
        if (Number(p.stock) < item.qty) throw new Error(`${p.name} ka stock sirf ${p.stock} hai.`);
        subtotal += Number(p.price) * item.qty;
        lines.push([p.id, item.qty, Number(p.price)]);
      }
      const discount = Math.round(subtotal * discountPct) / 100;
      const tax = Math.round((subtotal - discount) * taxPct) / 100;
      const total = Math.round((subtotal - discount + tax) * 100) / 100;
      if (method === 'cash' && paid < total) throw new Error(`Paid amount total se kam hai. Total: Rs ${total}`);
      if (method === 'card') paid = total;
      const change = Math.round((paid - total) * 100) / 100;
      const r = await tx.execute(
        'INSERT INTO sales(cashier_id, customer_id, subtotal, discount, tax, total, paid, change_amount, payment_method) VALUES(?,?,?,?,?,?,?,?,?)',
        [me.id, customerId, subtotal, discount, tax, total, paid, change, method]);
      for (const [pid, qty, price] of lines) {
        await tx.execute('INSERT INTO sale_items(sale_id, product_id, quantity, unit_price) VALUES(?,?,?,?)', [r.insertId, pid, qty, price]);
        const dec = await tx.execute('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?', [qty, pid, qty]);
        if (dec.affectedRows === 0) throw new Error('Stock update fail — sale cancel kar di gayi.');
      }
      await tx.execute('INSERT INTO operation_logs(user_id, action, description) VALUES(?,?,?)', [me.id, 'SALE', `Sale #${r.insertId} total Rs ${total}`]);
      return r.insertId;
    });
    return NextResponse.json({ ok: true, saleId });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Checkout fail' }, { status: 400 });
  }
}
