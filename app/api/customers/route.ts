import { NextResponse } from 'next/server';
import { query, execute } from '@/lib/db';
import { currentUser, hashPassword } from '@/lib/auth';
const dup = (e:any) => e?.code === 'ER_DUP_ENTRY' || String(e?.message).includes('UNIQUE');

export async function POST(req: Request) {
  if (!(await currentUser())) return NextResponse.json({error:'Login karein.'},{status:401});
  const b = await req.json().catch(()=>({}));
  if (!String(b.name||'').trim()) return NextResponse.json({error:'Naam likhein.'},{status:400});
  await execute('INSERT INTO customers(name, phone) VALUES(?,?)', [b.name, b.phone || null]);
  return NextResponse.json({ ok: true });
}
