import { NextResponse } from 'next/server';
import { query, execute } from '@/lib/db';
import { currentUser, hashPassword } from '@/lib/auth';
const dup = (e:any) => e?.code === 'ER_DUP_ENTRY' || String(e?.message).includes('UNIQUE');

export async function POST(req: Request) {
  if (!(await currentUser())) return NextResponse.json({error:'Login karein.'},{status:401});
  const b = await req.json().catch(()=>({}));
  try {
    if (b.action === 'delete') {
      const rows = await query<any>('SELECT COUNT(*) AS n FROM products WHERE category_id = ?', [b.id]);
      if (Number(rows[0].n) > 0) return NextResponse.json({error:'Is category mein products hain.'},{status:400});
      await execute('DELETE FROM categories WHERE id = ?', [b.id]);
    } else if (b.id) { await execute('UPDATE categories SET name=? WHERE id=?', [b.name, b.id]); }
    else { await execute('INSERT INTO categories(name) VALUES(?)', [b.name]); }
    return NextResponse.json({ ok: true });
  } catch(e:any){ return NextResponse.json({error: dup(e)?'Ye category pehle se maujood hai.':e.message},{status:400}); }
}
