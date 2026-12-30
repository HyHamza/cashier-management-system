import { NextResponse } from 'next/server';
import { query, execute } from '@/lib/db';
import { currentUser, hashPassword } from '@/lib/auth';
const dup = (e:any) => e?.code === 'ER_DUP_ENTRY' || String(e?.message).includes('UNIQUE');

export async function POST(req: Request) {
  const me = await currentUser();
  if (!me || me.role !== 'admin') return NextResponse.json({error:'Sirf Admin.'},{status:403});
  const b = await req.json().catch(()=>({}));
  try {
    if (b.action === 'toggle') {
      if (Number(b.id) === me.id) return NextResponse.json({error:'Khud ko deactivate nahi kar sakte.'},{status:400});
      await execute('UPDATE users SET is_active = 1 - is_active WHERE id = ?', [b.id]);
    } else {
      if (!b.name || !b.username || String(b.password||'').length < 6) return NextResponse.json({error:'Naam, username aur 6+ characters password dein.'},{status:400});
      await execute('INSERT INTO users(name, username, password_hash, role) VALUES(?,?,?,?)',
        [b.name, b.username, hashPassword(String(b.password)), b.role === 'admin' ? 'admin' : 'cashier']);
    }
    return NextResponse.json({ ok: true });
  } catch(e:any){ return NextResponse.json({error: dup(e)?'Ye username pehle se maujood hai.':e.message},{status:400}); }
}
