'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const fd = new FormData(e.currentTarget);
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: fd.get('username'), password: fd.get('password') }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || 'Login fail');
      return;
    }
    router.push('/dashboard');
    router.refresh();
  }

  return (
    <form onSubmit={submit}>
      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-800 px-3.5 py-2.5 text-sm font-medium">
          {error}
        </div>
      )}
      <label>
        Username
        <input name="username" required autoComplete="username" placeholder="Enter username" />
      </label>
      <label>
        Password
        <input name="password" type="password" required autoComplete="current-password" placeholder="Enter password" />
      </label>
      <button className="btn btn-primary w-full !py-2.5 mt-1" disabled={busy}>
        {busy ? 'Signing in...' : 'Sign in →'}
      </button>

      <div className="mt-5 rounded-xl bg-[#f4f8fc] border border-[#dbe7f3] p-3.5 text-[13px] text-[#526b83]">
        <div className="font-bold text-[#102b49] mb-1.5">Demo Accounts</div>
        <div className="flex items-center justify-between py-1 border-b border-[#e4edf6]">
          <span>Admin</span>
          <span className="font-mono text-[#105ba8] font-semibold">admin / admin123</span>
        </div>
        <div className="flex items-center justify-between pt-1">
          <span>Cashier</span>
          <span className="font-mono text-[#105ba8] font-semibold">cashier / cashier123</span>
        </div>
      </div>
    </form>
  );
}
