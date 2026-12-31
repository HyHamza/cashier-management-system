import { NextResponse } from 'next/server';
import { execute, transaction } from '@/lib/db';
import { currentUser } from '@/lib/auth';

export async function POST(req: Request) {
  const me = await currentUser();
  if (!me) return NextResponse.json({ error: 'Login karein.' }, { status: 401 });

  const b = await req.json().catch(() => ({}));

  if (b.action === 'delete') {
    if (me.role !== 'admin') {
      return NextResponse.json({ error: 'Sirf admin customer delete kar sakta hai.' }, { status: 403 });
    }
    const id = Number(b.id);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Valid customer ID zaroori hai.' }, { status: 400 });
    }

    try {
      const detachedSales = await transaction(async (tx) => {
        const rows = await tx.query<any>('SELECT id, name FROM customers WHERE id = ?', [id]);
        const customer = rows[0];
        if (!customer) throw new Error('Customer nahi mila.');

        const upd = await tx.execute('UPDATE sales SET customer_id = NULL WHERE customer_id = ?', [id]);
        await tx.execute('DELETE FROM customers WHERE id = ?', [id]);
        await tx.execute(
          'INSERT INTO operation_logs(user_id, action, description) VALUES(?,?,?)',
          [
            me.id,
            'DELETE_CUSTOMER',
            `Deleted customer "${customer.name}" (#${id}), ${upd.affectedRows} sale(s) detached to Walk-in`,
          ],
        );
        return upd.affectedRows;
      });
      return NextResponse.json({ ok: true, id, detachedSales });
    } catch (e: any) {
      return NextResponse.json({ error: e.message || 'Customer delete fail.' }, { status: 400 });
    }
  }

  const name = String(b.name || '').trim();
  if (!name) return NextResponse.json({ error: 'Naam likhein.' }, { status: 400 });
  const phone = String(b.phone || '').trim() || null;
  await execute('INSERT INTO customers(name, phone) VALUES(?,?)', [name, phone]);
  return NextResponse.json({ ok: true });
}
