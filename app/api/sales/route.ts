import { NextResponse } from 'next/server';
import { transaction } from '@/lib/db';
import { currentUser } from '@/lib/auth';

export async function POST(req: Request) {
  const me = await currentUser();
  if (!me) return NextResponse.json({ error: 'Login karein.' }, { status: 401 });
  if (me.role !== 'admin') {
    return NextResponse.json({ error: 'Sirf admin sale delete kar sakta hai.' }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  if (body.action !== 'delete') {
    return NextResponse.json({ error: 'Invalid action.' }, { status: 400 });
  }

  const saleId = Number(body.id);
  if (!Number.isInteger(saleId) || saleId <= 0) {
    return NextResponse.json({ error: 'Valid sale ID zaroori hai.' }, { status: 400 });
  }

  try {
    const restoredItems = await transaction(async (tx) => {
      const existing = await tx.query<any>('SELECT id, total FROM sales WHERE id = ?', [saleId]);
      const sale = existing[0];
      if (!sale) throw new Error('Sale record nahi mila.');

      const items = await tx.query<any>(
        'SELECT product_id, quantity FROM sale_items WHERE sale_id = ?',
        [saleId],
      );

      for (const item of items) {
        await tx.execute('UPDATE products SET stock = stock + ? WHERE id = ?', [
          Number(item.quantity),
          Number(item.product_id),
        ]);
      }

      await tx.execute('DELETE FROM sales WHERE id = ?', [saleId]);
      await tx.execute(
        'INSERT INTO operation_logs(user_id, action, description) VALUES(?,?,?)',
        [
          me.id,
          'DELETE_SALE',
          `Deleted Sale #${saleId} (total Rs ${sale.total}), stock restored for ${items.length} line(s)`,
        ],
      );

      return items.length;
    });

    return NextResponse.json({ ok: true, saleId, restoredItems });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Sale delete fail.' }, { status: 400 });
  }
}
