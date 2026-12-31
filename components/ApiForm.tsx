'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

/* Generic form: fields JSON mein API ko bhejta hai, success par refresh */
export default function ApiForm({
  endpoint,
  extra = {},
  children,
  submitLabel,
  confirmText,
}: {
  endpoint: string;
  extra?: Record<string, unknown>;
  children: React.ReactNode;
  submitLabel: string;
  confirmText?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (confirmText && !confirm(confirmText)) return;
    setBusy(true);
    setError('');
    const fd = new FormData(e.currentTarget);
    const body: Record<string, unknown> = { ...extra };
    fd.forEach((v, k) => {
      body[k] = v;
    });
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || 'Error');
      return;
    }
    (e.target as HTMLFormElement).reset();
    router.refresh();
  }

  return (
    <form onSubmit={submit}>
      {error && (
        <div className="mb-3 rounded-xl border border-red-200 bg-red-50 text-red-800 px-3 py-2 text-sm">
          {error}
        </div>
      )}
      {children}
      <button className="btn btn-primary w-full mt-1" disabled={busy}>
        {busy ? 'Save ho raha hai...' : submitLabel}
      </button>
    </form>
  );
}

export function ActionButton({
  endpoint,
  payload,
  label,
  confirmText,
  className,
  redirectTo,
}: {
  endpoint: string;
  payload: Record<string, unknown>;
  label: string;
  confirmText?: string;
  className?: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function run() {
    if (busy) return;
    if (confirmText && !confirm(confirmText)) return;
    setBusy(true);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data.error || 'Error');
        return;
      }
      if (redirectTo) {
        router.push(redirectTo);
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={run}
      className={`${className || 'text-[#105ba8] font-semibold hover:underline text-sm'} disabled:opacity-50`}
    >
      {busy ? 'Processing...' : label}
    </button>
  );
}
