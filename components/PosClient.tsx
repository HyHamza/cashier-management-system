'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Product = { id: number; name: string; barcode: string | null; price: number; stock: number; category: string };
type Customer = { id: number; name: string };

const fmt = (v: number) => 'Rs ' + v.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function PosClient({ products, customers }: { products: Product[]; customers: Customer[] }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<Record<number, number>>({});
  const [discountPct, setDiscountPct] = useState(0);
  const [taxPct, setTaxPct] = useState(0);
  const [paid, setPaid] = useState(0);
  const [method, setMethod] = useState('cash');
  const [customerId, setCustomerId] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const visible = products.filter((p) =>
    (p.name + ' ' + (p.barcode || '') + ' ' + p.category).toLowerCase().includes(search.toLowerCase()),
  );
  const lines = Object.entries(cart)
    .map(([id, qty]) => ({ p: products.find((x) => x.id === Number(id))!, qty }))
    .filter((x) => x.p && x.qty > 0);
  const subtotal = lines.reduce((s, { p, qty }) => s + Number(p.price) * qty, 0);
  const discount = (subtotal * discountPct) / 100;
  const tax = ((subtotal - discount) * taxPct) / 100;
  const total = subtotal - discount + tax;
  const change = (method === 'card' ? total : paid) - total;

  function add(p: Product) {
    setCart((c) => {
      const q = (c[p.id] || 0) + 1;
      if (q > p.stock) {
        alert(p.name + ' ka stock sirf ' + p.stock + ' hai');
        return c;
      }
      return { ...c, [p.id]: q };
    });
  }

  function setQty(id: number, qty: number) {
    setCart((c) => ({ ...c, [id]: Math.max(0, qty) }));
  }

  async function checkout() {
    setBusy(true);
    setError('');
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cart: lines.map(({ p, qty }) => ({ id: p.id, qty })),
        discountPct,
        taxPct,
        paid,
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

  return (
    <div className="grid lg:grid-cols-3 gap-5 items-start">
      {/* Product Grid */}
      <div className="card lg:col-span-2">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex-1">
            <input
              placeholder="Search product name, category, or barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="!mt-0"
            />
          </div>
          <span className="badge shrink-0">{visible.length} items</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {visible.map((p) => {
            const inCart = cart[p.id] || 0;
            return (
              <button
                key={p.id}
                type="button"
                disabled={p.stock <= 0}
                onClick={() => add(p)}
                className={`text-left border rounded-xl p-3.5 transition disabled:opacity-45 disabled:cursor-not-allowed ${
                  inCart > 0
                    ? 'border-[#1769bb] bg-[#f0f6ff] shadow-sm'
                    : 'border-[#dbe7f3] bg-white hover:border-[#1769bb] hover:shadow-card'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#526b83]">{p.category}</span>
                  {inCart > 0 && <span className="badge !py-0.5 !px-2 !text-[11px]">×{inCart}</span>}
                </div>
                <strong className="block text-[14px] text-[#102b49] mt-1">{p.name}</strong>
                <div className="flex items-center justify-between gap-2 mt-2 text-[13px]">
                  <span className="font-bold text-[#105ba8]">{fmt(Number(p.price))}</span>
                  <span className={p.stock < 10 ? 'text-amber-700 font-semibold text-[12px]' : 'text-[#526b83] text-[12px]'}>
                    Stock: {p.stock}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
        {!visible.length && (
          <div className="text-center py-8 text-sm text-[#526b83]">Koi product match nahi hua.</div>
        )}
      </div>

      {/* Cart & Checkout */}
      <div className="card lg:sticky lg:top-20">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-[17px] text-[#102b49]">Current Cart</h2>
          {lines.length > 0 && (
            <button
              type="button"
              onClick={() => setCart({})}
              className="text-[12px] font-semibold text-red-600 hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        {error && (
          <div className="mb-3 rounded-xl border border-red-200 bg-red-50 text-red-800 px-3 py-2 text-sm">
            {error}
          </div>
        )}

        {!lines.length ? (
          <div className="rounded-xl bg-[#f4f8fc] border border-[#dbe7f3] p-4 text-center text-sm text-[#526b83] mb-4">
            Product par click karke cart mein add karein.
          </div>
        ) : (
          <div className="divide-y divide-[#e6eff8] max-h-64 overflow-y-auto mb-3 pr-1">
            {lines.map(({ p, qty }) => (
              <div key={p.id} className="flex items-center gap-2 py-2.5 text-sm">
                <div className="flex-1 min-w-0">
                  <strong className="block truncate text-[#102b49]">{p.name}</strong>
                  <span className="text-[12px] text-[#526b83]">{fmt(Number(p.price))}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button type="button" className="btn !px-2 !py-1 !rounded-lg" onClick={() => setQty(p.id, qty - 1)}>
                    −
                  </button>
                  <span className="w-5 text-center font-semibold">{qty}</span>
                  <button type="button" className="btn !px-2 !py-1 !rounded-lg" onClick={() => add(p)}>
                    +
                  </button>
                </div>
                <strong className="w-20 text-right text-[#102b49] shrink-0">{fmt(Number(p.price) * qty)}</strong>
              </div>
            ))}
          </div>
        )}

        <label>
          Customer
          <select value={customerId} onChange={(e) => setCustomerId(Number(e.target.value))}>
            <option value={0}>Walk-in</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label>
            Discount %
            <input
              type="number"
              min={0}
              max={100}
              step="0.01"
              value={discountPct}
              onChange={(e) => setDiscountPct(Number(e.target.value))}
            />
          </label>
          <label>
            Tax %
            <input
              type="number"
              min={0}
              max={100}
              step="0.01"
              value={taxPct}
              onChange={(e) => setTaxPct(Number(e.target.value))}
            />
          </label>
        </div>

        <div className="rounded-xl bg-[#f4f8fc] border border-[#dbe7f3] p-3.5 text-sm space-y-1.5 my-3">
          <div className="flex justify-between text-[#526b83]">
            <span>Subtotal</span>
            <strong className="text-[#102b49]">{fmt(subtotal)}</strong>
          </div>
          <div className="flex justify-between text-[#526b83]">
            <span>Discount</span>
            <strong className="text-[#102b49]">− {fmt(discount)}</strong>
          </div>
          <div className="flex justify-between text-[#526b83]">
            <span>Tax</span>
            <strong className="text-[#102b49]">+ {fmt(tax)}</strong>
          </div>
          <div className="flex justify-between text-[17px] border-t border-[#dbe7f3] pt-2 mt-2 text-[#102b49]">
            <span className="font-bold">Total</span>
            <strong className="text-[#105ba8]">{fmt(total)}</strong>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label>
            Payment
            <select value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
            </select>
          </label>
          <label>
            Paid Amount
            <input
              type="number"
              min={0}
              step="0.01"
              value={paid}
              onChange={(e) => setPaid(Number(e.target.value))}
            />
          </label>
        </div>

        <div className="flex justify-between text-sm mb-3 px-1">
          <span className="text-[#526b83] font-medium">Change Due</span>
          <strong className={change < 0 ? 'text-red-600' : 'text-[#166534]'}>{fmt(change)}</strong>
        </div>

        <button className="btn btn-primary w-full !py-3 !text-[15px]" disabled={busy || !lines.length} onClick={checkout}>
          {busy ? 'Processing...' : 'Checkout / Bill Banayein →'}
        </button>
      </div>
    </div>
  );
}
