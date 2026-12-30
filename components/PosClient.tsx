'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

type Product = { id: number; name: string; barcode: string | null; price: number; stock: number; category: string };
type Customer = { id: number; name: string };

const fmt = (v: number) =>
  'Rs ' + v.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const round2 = (v: number) => Math.round(v * 100) / 100;

export default function PosClient({ products, customers }: { products: Product[]; customers: Customer[] }) {
  const router = useRouter();
  const searchRef = useRef<HTMLInputElement>(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState<Record<number, number>>({});
  const [discountPct, setDiscountPct] = useState(0);
  const [taxPct, setTaxPct] = useState(0);
  const [showAdjust, setShowAdjust] = useState(false);
  const [paidInput, setPaidInput] = useState('');
  const [method, setMethod] = useState<'cash' | 'card'>('cash');
  const [customerId, setCustomerId] = useState(0);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  /* Categories with counts */
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) counts.set(p.category, (counts.get(p.category) || 0) + 1);
    return [
      { name: 'All', count: products.length },
      ...Array.from(counts.entries()).map(([name, count]) => ({ name, count })),
    ];
  }, [products]);

  /* Filtered products */
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (p.name + ' ' + (p.barcode || '') + ' ' + p.category).toLowerCase().includes(q);
    });
  }, [products, category, search]);

  /* Cart calculations — exact same rounding as /api/checkout */
  const lines = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, qty]) => ({ p: products.find((x) => x.id === Number(id))!, qty }))
        .filter((x) => x.p && x.qty > 0),
    [cart, products],
  );

  const totalUnits = lines.reduce((s, l) => s + l.qty, 0);
  const subtotal = round2(lines.reduce((s, { p, qty }) => s + Number(p.price) * qty, 0));
  const discount = Math.round(subtotal * discountPct) / 100;
  const tax = Math.round((subtotal - discount) * taxPct) / 100;
  const total = Math.round((subtotal - discount + tax) * 100) / 100;

  const paid = method === 'card' ? total : Number(paidInput || 0);
  const isPaidShort = method === 'cash' && total > 0 && paid < total;
  const shortBy = round2(Math.max(0, total - paid));
  const change = round2(Math.max(0, paid - total));
  const canCheckout = lines.length > 0 && !busy && !isPaidShort;

  /* Smart PKR quick-cash note buttons */
  const quickCash = useMemo(() => {
    if (total <= 0) return [];
    const notes = [100, 500, 1000, 2000, 5000, 10000];
    const above = notes.filter((n) => n > total).slice(0, 3);
    const rounded500 = Math.ceil(total / 500) * 500;
    const set = new Set<number>();
    if (rounded500 > total) set.add(rounded500);
    for (const n of above) set.add(n);
    return Array.from(set).sort((a, b) => a - b).slice(0, 3);
  }, [total]);

  function flashNotice(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice((prev) => (prev === msg ? '' : prev)), 2200);
  }

  function add(p: Product) {
    if (p.stock <= 0) {
      setError(`${p.name} out of stock hai.`);
      return;
    }
    setError('');
    setCart((c) => {
      const q = (c[p.id] || 0) + 1;
      if (q > p.stock) {
        setError(`${p.name} ka stock sirf ${p.stock} available hai.`);
        return c;
      }
      return { ...c, [p.id]: q };
    });
  }

  function setQty(id: number, qty: number) {
    setError('');
    setCart((c) => {
      if (qty <= 0) {
        const next = { ...c };
        delete next[id];
        return next;
      }
      const p = products.find((x) => x.id === id);
      if (p && qty > p.stock) {
        setError(`${p.name} ka stock sirf ${p.stock} available hai.`);
        return c;
      }
      return { ...c, [id]: qty };
    });
  }

  function clearCart() {
    setCart({});
    setPaidInput('');
    setDiscountPct(0);
    setTaxPct(0);
    setError('');
    setNotice('');
  }

  function handleSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      setSearch('');
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const q = search.trim().toLowerCase();
      if (!q) return;
      const exactBarcode = products.find((p) => (p.barcode || '').toLowerCase() === q);
      if (exactBarcode) {
        add(exactBarcode);
        flashNotice(`Added: ${exactBarcode.name}`);
        setSearch('');
        return;
      }
      if (visible.length === 1) {
        add(visible[0]);
        flashNotice(`Added: ${visible[0].name}`);
        setSearch('');
      }
    }
  }

  async function checkout() {
    if (!canCheckout) return;
    setBusy(true);
    setError('');
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cart: lines.map(({ p, qty }) => ({ id: p.id, qty })),
        discountPct,
        taxPct,
        paid: method === 'card' ? total : paid,
        paymentMethod: method,
        customerId,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || 'Checkout fail');
      return;
    }
    router.push('/sales?receipt=' + data.saleId);
    router.refresh();
  }

  /* Keyboard shortcuts: / or F2 -> search, Ctrl+Enter -> checkout */
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isInput = target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName);
      if ((e.key === '/' && !isInput) || e.key === 'F2') {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && canCheckout) {
        e.preventDefault();
        void checkout();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="grid lg:grid-cols-12 gap-4 items-start lg:h-[calc(100vh-118px)]">
      {/* ---------- Left: Search, Categories & Product Grid ---------- */}
      <section className="card lg:col-span-7 xl:col-span-8 flex flex-col lg:h-full !p-4 min-h-0">
        {/* Search Bar */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <svg
              className="w-4 h-4 text-[#526b83] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
            </svg>
            <input
              ref={searchRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Scan barcode or search product name... (Enter to quick-add)"
              className="!mt-0 !pl-10 !pr-16 !py-2.5"
              autoFocus
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[12px] font-bold text-[#526b83] hover:text-[#102b49] px-1.5 py-0.5 rounded bg-[#f4f8fc]"
              >
                Clear
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#526b83] bg-[#f4f8fc] border border-[#dbe7f3] rounded px-1.5 py-0.5">
                /
              </kbd>
            )}
          </div>
          <span className="badge shrink-0">{visible.length} items</span>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto py-3 shrink-0">
          {categories.map((c) => {
            const active = category === c.name;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => setCategory(c.name)}
                className={`px-3 py-1.5 rounded-full text-[12.5px] font-semibold whitespace-nowrap border transition ${
                  active
                    ? 'bg-[#0c2948] border-[#0c2948] text-white shadow-sm'
                    : 'bg-[#f4f8fc] border-[#dbe7f3] text-[#526b83] hover:border-[#1769bb] hover:text-[#102b49]'
                }`}
              >
                {c.name}{' '}
                <span className={active ? 'text-[#b5d5f4] ml-0.5' : 'text-[#526b83]/70 ml-0.5'}>{c.count}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Product Grid */}
        <div className="flex-1 overflow-y-auto pr-1 min-h-[260px]">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {visible.map((p) => {
              const inCart = cart[p.id] || 0;
              const outOfStock = p.stock <= 0;
              const lowStock = p.stock > 0 && p.stock < 10;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={outOfStock}
                  onClick={() => add(p)}
                  className={`group text-left rounded-xl p-3 border transition relative flex flex-col justify-between min-h-[96px] ${
                    outOfStock
                      ? 'border-[#e6eff8] bg-[#f8fbff] opacity-50 cursor-not-allowed'
                      : inCart > 0
                        ? 'border-[#1769bb] bg-[#edf5ff] shadow-sm'
                        : 'border-[#dbe7f3] bg-white hover:border-[#1769bb] hover:shadow-card'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#526b83] truncate">
                      {p.category}
                    </span>
                    {inCart > 0 ? (
                      <span className="inline-flex items-center justify-center min-w-[24px] h-5 px-1.5 rounded-full text-[11px] font-extrabold bg-[#105ba8] text-white">
                        ×{inCart}
                      </span>
                    ) : p.barcode ? (
                      <span className="text-[10px] font-mono text-[#526b83]/75">{p.barcode}</span>
                    ) : null}
                  </div>

                  <strong className="block text-[13.5px] leading-snug text-[#102b49] mt-1 line-clamp-2">
                    {p.name}
                  </strong>

                  <div className="flex items-center justify-between gap-1 mt-2">
                    <span className="font-extrabold text-[14px] text-[#105ba8] tabular-nums">
                      {fmt(Number(p.price))}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-md ${
                        outOfStock
                          ? 'bg-red-100 text-red-700'
                          : lowStock
                            ? 'bg-amber-100 text-amber-800'
                            : 'text-[#526b83]'
                      }`}
                    >
                      {outOfStock ? 'Out' : lowStock ? `Low: ${p.stock}` : `Stock: ${p.stock}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
          {!visible.length && (
            <div className="text-center py-12 text-sm text-[#526b83]">
              Koi product match nahi hua. Search clear ya category <strong>All</strong> select karein.
            </div>
          )}
        </div>
      </section>

      {/* ---------- Right: Single-Screen Cashier Cart & Checkout ---------- */}
      <aside className="card lg:col-span-5 xl:col-span-4 flex flex-col lg:h-full !p-4 min-h-0">
        {/* Cart Header */}
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#e6eff8] shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="font-extrabold text-[16px] text-[#102b49]">Current Cart</h2>
            {totalUnits > 0 && <span className="badge !py-0.5 !px-2">{totalUnits}</span>}
          </div>
          {lines.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-[12px] font-bold text-red-600 hover:underline px-1.5 py-0.5 rounded hover:bg-red-50"
            >
              Clear all
            </button>
          )}
        </div>

        {/* Inline Feedback (no blocking alert popups) */}
        {error && (
          <div className="mt-2.5 rounded-lg border border-red-200 bg-red-50 text-red-800 px-3 py-2 text-[12.5px] font-medium shrink-0">
            {error}
          </div>
        )}
        {!error && notice && (
          <div className="mt-2.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 px-3 py-1.5 text-[12.5px] font-medium shrink-0">
            {notice}
          </div>
        )}

        {/* Cart Line Items */}
        <div className="flex-1 overflow-y-auto py-2 min-h-[110px] divide-y divide-[#eef4fa] pr-1">
          {!lines.length ? (
            <div className="h-full min-h-[100px] flex flex-col items-center justify-center text-center text-sm text-[#526b83] px-3">
              <div className="w-10 h-10 rounded-full bg-[#e4f0ff] text-[#105ba8] flex items-center justify-center mb-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17" />
                </svg>
              </div>
              <div className="font-semibold text-[#102b49]">Cart khaali hai</div>
              <div className="text-[12px] mt-0.5">Product click karein ya barcode scan karke Enter dabayein.</div>
            </div>
          ) : (
            lines.map(({ p, qty }) => (
              <div key={p.id} className="flex items-center gap-2 py-2 text-[13px]">
                <div className="flex-1 min-w-0">
                  <strong className="block truncate text-[#102b49]">{p.name}</strong>
                  <span className="text-[11.5px] text-[#526b83] tabular-nums">{fmt(Number(p.price))} each</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={`Decrease ${p.name}`}
                    className="w-7 h-7 rounded-lg bg-[#e6f0fb] hover:bg-[#d7e7f8] text-[#102b49] font-bold flex items-center justify-center"
                    onClick={() => setQty(p.id, qty - 1)}
                  >
                    −
                  </button>
                  <span className="w-6 text-center font-bold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    aria-label={`Increase ${p.name}`}
                    className="w-7 h-7 rounded-lg bg-[#e6f0fb] hover:bg-[#d7e7f8] text-[#102b49] font-bold flex items-center justify-center"
                    onClick={() => add(p)}
                  >
                    +
                  </button>
                </div>
                <strong className="w-[74px] text-right text-[#102b49] tabular-nums shrink-0">
                  {fmt(Number(p.price) * qty)}
                </strong>
                <button
                  type="button"
                  aria-label={`Remove ${p.name}`}
                  onClick={() => setQty(p.id, 0)}
                  className="text-[#526b83] hover:text-red-600 p-1 rounded shrink-0"
                  title="Remove item"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Compact Checkout Controls */}
        <div className="pt-2.5 border-t border-[#dbe7f3] space-y-2.5 shrink-0">
          {/* Customer + Discount/Tax toggle */}
          <div className="flex items-center gap-2">
            <select
              aria-label="Customer"
              value={customerId}
              onChange={(e) => setCustomerId(Number(e.target.value))}
              className="!mt-0 !py-1.5 !text-[13px] flex-1"
            >
              <option value={0}>Walk-in Customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setShowAdjust((v) => !v)}
              className={`btn !py-1.5 !px-2.5 !text-[12px] whitespace-nowrap shrink-0 ${
                showAdjust || discountPct > 0 || taxPct > 0 ? '!bg-[#e4f0ff] !border-[#1769bb] !text-[#105ba8]' : ''
              }`}
            >
              {discountPct > 0 || taxPct > 0 ? `D:${discountPct}% · T:${taxPct}%` : 'Disc / Tax'}
            </button>
          </div>

          {showAdjust && (
            <div className="grid grid-cols-2 gap-2.5 p-2.5 rounded-xl bg-[#f4f8fc] border border-[#dbe7f3]">
              <label className="!mb-0 !text-[11.5px]">
                Discount %
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.5"
                  value={discountPct}
                  onChange={(e) => setDiscountPct(Math.max(0, Math.min(100, Number(e.target.value))))}
                  className="!py-1.5 !text-[13px]"
                />
              </label>
              <label className="!mb-0 !text-[11.5px]">
                Tax %
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.5"
                  value={taxPct}
                  onChange={(e) => setTaxPct(Math.max(0, Math.min(100, Number(e.target.value))))}
                  className="!py-1.5 !text-[13px]"
                />
              </label>
            </div>
          )}

          {/* Totals Box */}
          <div className="rounded-xl bg-[#f4f8fc] border border-[#dbe7f3] px-3 py-2 text-[13px] space-y-1">
            {(discount > 0 || tax > 0) && (
              <>
                <div className="flex justify-between text-[#526b83]">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-medium">{fmt(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({discountPct}%)</span>
                    <span className="tabular-nums font-medium">− {fmt(discount)}</span>
                  </div>
                )}
                {tax > 0 && (
                  <div className="flex justify-between text-[#526b83]">
                    <span>Tax ({taxPct}%)</span>
                    <span className="tabular-nums font-medium">+ {fmt(tax)}</span>
                  </div>
                )}
              </>
            )}
            <div className={`flex justify-between items-baseline ${discount > 0 || tax > 0 ? 'border-t border-[#dbe7f3] pt-1.5 mt-1' : ''}`}>
              <span className="font-bold text-[#102b49]">Total Due</span>
              <strong className="text-[20px] font-extrabold text-[#105ba8] tabular-nums">{fmt(total)}</strong>
            </div>
          </div>

          {/* Segmented Payment Switch */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#e6f0fb] border border-[#dbe7f3]">
            <button
              type="button"
              onClick={() => {
                setMethod('cash');
                setError('');
              }}
              className={`py-1.5 rounded-lg text-[13px] font-bold transition ${
                method === 'cash' ? 'bg-white text-[#102b49] shadow-sm' : 'text-[#526b83] hover:text-[#102b49]'
              }`}
            >
              Cash
            </button>
            <button
              type="button"
              onClick={() => {
                setMethod('card');
                setError('');
              }}
              className={`py-1.5 rounded-lg text-[13px] font-bold transition ${
                method === 'card' ? 'bg-white text-[#102b49] shadow-sm' : 'text-[#526b83] hover:text-[#102b49]'
              }`}
            >
              Card
            </button>
          </div>

          {/* Cash Tendered + Smart Quick Chips */}
          {method === 'cash' ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  inputMode="decimal"
                  placeholder={total > 0 ? `Cash received (${total})` : 'Cash received'}
                  value={paidInput}
                  onChange={(e) => {
                    setPaidInput(e.target.value);
                    setError('');
                  }}
                  className="!mt-0 !py-2 font-bold tabular-nums flex-1"
                />
                {total > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPaidInput(String(total));
                      setError('');
                    }}
                    className="btn !py-2 !px-3 !text-[12.5px] !font-bold !bg-[#e4f0ff] !text-[#105ba8] !border-[#b5d5f4] shrink-0"
                  >
                    Exact
                  </button>
                )}
              </div>

              {quickCash.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {quickCash.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setPaidInput(String(amt));
                        setError('');
                      }}
                      className="px-2.5 py-1 rounded-lg text-[12px] font-bold border border-[#dbe7f3] bg-white text-[#102b49] hover:border-[#1769bb] hover:bg-[#f0f6ff] tabular-nums"
                    >
                      Rs {amt.toLocaleString('en-PK')}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex justify-between items-center text-[13px] px-0.5">
                {isPaidShort ? (
                  <>
                    <span className="text-amber-700 font-semibold">Remaining</span>
                    <strong className="text-amber-700 tabular-nums">{fmt(shortBy)}</strong>
                  </>
                ) : (
                  <>
                    <span className="text-[#526b83] font-medium">Change Due</span>
                    <strong className="text-[#166534] tabular-nums">{fmt(change)}</strong>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#eef6ff] border border-[#cde0f5] px-3 py-2 text-[12.5px] text-[#105ba8] font-medium flex items-center justify-between">
              <span>Exact total charged to card</span>
              <strong className="tabular-nums">{fmt(total)}</strong>
            </div>
          )}

          {/* Primary Pay CTA */}
          <button
            type="button"
            className="btn btn-primary w-full !py-3 !text-[15px] !font-bold"
            disabled={!canCheckout}
            onClick={checkout}
          >
            {busy
              ? 'Processing sale...'
              : !lines.length
                ? 'Add items to checkout'
                : isPaidShort
                  ? `Cash short by ${fmt(shortBy)}`
                  : `Complete Sale · ${fmt(total)} →`}
          </button>

          <div className="hidden sm:flex items-center justify-center gap-3 text-[11px] text-[#526b83]">
            <span><kbd className="font-mono font-bold">/</kbd> Search</span>
            <span>·</span>
            <span><kbd className="font-mono font-bold">Enter</kbd> Scan add</span>
            <span>·</span>
            <span><kbd className="font-mono font-bold">Ctrl+Enter</kbd> Pay</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
