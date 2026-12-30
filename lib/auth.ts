import crypto from 'crypto';
import { cookies } from 'next/headers';

export type SessionUser = { id: number; name: string; username: string; role: 'admin' | 'cashier' };

const SECRET = process.env.AUTH_SECRET || 'dev-secret-change-me';

/* Password hashing: scrypt (Node built-in), format scrypt$saltHex$hashHex */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 32, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}
export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const salt = Buffer.from(parts[1], 'hex');
  const expected = Buffer.from(parts[2], 'hex');
  const actual = crypto.scryptSync(password, salt, 32, { N: 16384, r: 8, p: 1 });
  return crypto.timingSafeEqual(expected, actual);
}

/* Session cookie: base64(payload).HMAC signature */
function sign(payload: string): string {
  return crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
}
export async function createSession(user: SessionUser) {
  const payload = Buffer.from(JSON.stringify(user)).toString('base64url');
  const value = `${payload}.${sign(payload)}`;
  (await cookies()).set('session', value, { httpOnly: true, path: '/', maxAge: 60 * 60 * 12, sameSite: 'lax' });
}
export async function destroySession() {
  (await cookies()).delete('session');
}
export async function currentUser(): Promise<SessionUser | null> {
  const value = (await cookies()).get('session')?.value;
  if (!value) return null;
  const [payload, signature] = value.split('.');
  if (!payload || !signature || sign(payload) !== signature) return null;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString()) as SessionUser;
  } catch {
    return null;
  }
}
export const money = (v: unknown) => 'Rs ' + Number(v || 0).toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
