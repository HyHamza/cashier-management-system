import { NextResponse } from 'next/server';
import { query, execute } from '@/lib/db';
import { currentUser, hashPassword } from '@/lib/auth';
const dup = (e:any) => e?.code === 'ER_DUP_ENTRY' || String(e?.message).includes('UNIQUE');

export async function POST(req: Request) {
  if (!(await currentUser())) return NextResponse.json({error:'Login karein.'},{status:401});
  const b = await req.json().catch(()=>({}));
  try {
    if (b.action === 'delete') { await execute('UPDATE products SET is_active = 0 WHERE id = ?', [b.id]); }
    else if (b.id) { await execute('UPDATE products SET name=?, category_id=?, barcode=?, price=?, stock=? WHERE id=?', [b.name, b.categoryId, b.barcode || null, b.price, b.stock, b.id]); }
    else { await execute('INSERT INTO products(name, category_id, barcode, price, stock) VALUES(?,?,?,?,?)', [b.name, b.categoryId, b.barcode || null, b.price, b.stock]); }
    return NextResponse.json({ ok: true });
  } catch(e:any){ return NextResponse.json({error: dup(e)?'Ye barcode pehle se maujood hai.':e.message},{status:400}); }
}
