import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyPassword, createSession } from '@/lib/auth';
export async function POST(req: Request) {
  const { username, password } = await req.json().catch(() => ({}));
  const rows = await query<any>('SELECT * FROM users WHERE username = ? AND is_active = 1', [String(username || '').trim()]);
  const user = rows[0];
  if (!user || !verifyPassword(String(password || ''), user.password_hash)) {
    return NextResponse.json({ error: 'Username ya password ghalat hai.' }, { status: 401 });
  }
  await createSession({ id: user.id, name: user.name, username: user.username, role: user.role });
  return NextResponse.json({ ok: true });
}
