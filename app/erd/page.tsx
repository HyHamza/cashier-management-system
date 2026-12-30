import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const TABLES: [string, string[]][] = [
  ['users', ['id PK', 'name', 'username UNIQUE', 'password_hash', 'role', 'is_active']],
  ['categories', ['id PK', 'name UNIQUE']],
  ['products', ['id PK', 'category_id FK', 'name', 'barcode UNIQUE', 'price', 'stock']],
  ['customers', ['id PK', 'name', 'phone']],
  ['sales', ['id PK', 'cashier_id FK', 'customer_id FK', 'subtotal', 'discount', 'tax', 'total', 'paid', 'change_amount', 'payment_method']],
  ['sale_items', ['id PK', 'sale_id FK', 'product_id FK', 'quantity', 'unit_price']],
  ['operation_logs', ['id PK', 'user_id FK', 'action', 'description']],
];

const RELS = [
  'categories 1 ──< products',
  'users 1 ──< sales (cashier)',
  'customers 1 ──< sales',
  'sales 1 ──< sale_items',
  'products 1 ──< sale_items',
  'users 1 ──< operation_logs',
];

export default async function Erd() {
  const me = await currentUser();
  if (!me) redirect('/login');

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title">SQL Schema &amp; ERD</h1>
        <p className="page-sub">7 tables · 6 foreign keys · 3NF normalized schema (<code>db/schema.sql</code>)</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TABLES.map(([name, cols]) => (
          <div key={name} className="card !p-0 overflow-hidden">
            <div className="bg-[#0c2948] text-white font-bold px-4 py-2.5 flex items-center justify-between text-[14px]">
              <span className="font-mono">{name}</span>
              <span className="text-[11px] font-semibold text-[#b5d5f4]">{cols.length} cols</span>
            </div>
            <ul className="px-4 py-2 text-[13px] divide-y divide-[#e6eff8]">
              {cols.map((c) => {
                const isKey = c.includes('PK') || c.includes('FK') || c.includes('UNIQUE');
                return (
                  <li key={c} className={`py-1.5 font-mono ${isKey ? 'text-[#105ba8] font-semibold' : 'text-[#526b83]'}`}>
                    {c}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 className="font-bold text-[16px] text-[#102b49] mb-3">Relationships</h2>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {RELS.map((r) => (
            <div key={r} className="rounded-xl bg-[#f4f8fc] border border-[#dbe7f3] px-3.5 py-2.5 font-mono text-[13px] text-[#102b49]">
              {r}
            </div>
          ))}
        </div>
        <p className="text-[#526b83] text-sm mt-4">
          <code>sale_items.unit_price</code> alag rakha hai taake product ki price badalne par purani receipt na badle.{' '}
          <code>sale_items</code> par <code>ON DELETE CASCADE</code> hai; product delete (deactivate) karne se purani sales ka record nahi tootta.
        </p>
      </div>
    </div>
  );
}
