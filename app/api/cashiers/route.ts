import { NextResponse } from 'next/server';
import { execute, transaction } from '@/lib/db';
import { currentUser, hashPassword } from '@/lib/auth';

const dup = (e: any) => e?.code === 'ER_DUP_ENTRY' || String(e?.message).includes('UNIQUE');

export async function POST(req: Request) {
  const me = await currentUser();
  if (!me) return NextResponse.json({ error: 'Login karein.' }, { status: 401 });
  if (me.role !== 'admin') return NextResponse.json({ error: 'Sirf Admin.' }, { status: 403 });

  const b = await req.json().catch(() => ({}));
  try {
    if (b.action === 'toggle') {
      const id = Number(b.id);
      if (id === me.id) return NextResponse.json({ error: 'Khud ko deactivate nahi kar sakte.' }, { status: 400 });
      await execute('UPDATE users SET is_active = 1 - is_active WHERE id = ?', [id]);
    } else if (b.action === 'delete') {
      const id = Number(b.id);
      if (!Number.isInteger(id) || id <= 0) {
        return NextResponse.json({ error: 'Valid user ID zaroori hai.' }, { status: 400 });
      }
      if (id === me.id) {
        return NextResponse.json({ error: 'Khud ka account delete nahi kar sakte.' }, { status: 400 });
      }

      await transaction(async (tx) => {
        const rows = await tx.query<any>('SELECT id, name, username, role FROM users WHERE id = ?', [id]);
        const target = rows[0];
        if (!target) throw new Error('User nahi mila.');

        const salesRows = await tx.query<any>('SELECT COUNT(*) AS cnt FROM sales WHERE cashier_id = ?', [id]);
        const billsCount = Number(salesRows[0]?.cnt || 0);
        if (billsCount > 0) {
          throw new Error(
            `"${target.name}" ke ${billsCount} bill(s) maujood hain — sales history mehfooz rakhne ke liye isay Deactivate karein (ya pehle Sales History se bills delete karein).`,
          );
        }

        await tx.execute('UPDATE operation_logs SET user_id = NULL WHERE user_id = ?', [id]);
        await tx.execute('DELETE FROM users WHERE id = ?', [id]);
        await tx.execute(
          'INSERT INTO operation_logs(user_id, action, description) VALUES(?,?,?)',
          [me.id, 'DELETE_USER', `Deleted user "${target.name}" (@${target.username}, ${target.role})`],
        );
      });
    } else {
      const name = String(b.name || '').trim();
      const username = String(b.username || '').trim();
      const password = String(b.password || '');
      if (!name || !username || password.length < 6) {
        return NextResponse.json({ error: 'Naam, username aur 6+ characters password dein.' }, { status: 400 });
      }
      await execute('INSERT INTO users(name, username, password_hash, role) VALUES(?,?,?,?)', [
        name,
        username,
        hashPassword(password),
        b.role === 'admin' ? 'admin' : 'cashier',
      ]);
    }
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: dup(e) ? 'Ye username pehle se maujood hai.' : e.message }, { status: 400 });
  }
}
