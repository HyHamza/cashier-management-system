import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser, money } from '@/lib/auth';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const me = await currentUser();
  if (!me) redirect('/login');

  const today = new Date().toISOString().slice(0, 10);
  const one = async (sql: string, p: unknown[] = []) => Number((await query<any>(sql, p))[0]?.v || 0);

  const todaySales = await one('SELECT COALESCE(SUM(total),0) AS v FROM sales WHERE DATE(created_at) = ?', [today]);
  const todayBills = await one('SELECT COUNT(*) AS v FROM sales WHERE DATE(created_at) = ?', [today]);
  const products = await one('SELECT COUNT(*) AS v FROM products WHERE is_active = 1');
  const lowStock = await one('SELECT COUNT(*) AS v FROM products WHERE is_active = 1 AND stock < 10');

  const recent = await query<any>(
    'SELECT s.id, s.total, s.payment_method, s.created_at, u.name AS cashier FROM sales s JOIN users u ON u.id = s.cashier_id ORDER BY s.id DESC LIMIT 8',
  );
  const top = await query<any>(
    'SELECT p.name, SUM(si.quantity) AS sold FROM sale_items si JOIN products p ON p.id = si.product_id GROUP BY p.id, p.name ORDER BY sold DESC LIMIT 5',
  );

  const stats = [
    { label: 'Aaj ki Sale', value: money(todaySales), hint: 'Today revenue', tone: 'bg-[#e4f0ff] text-[#105ba8]', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
    { label: 'Aaj ke Bills', value: String(todayBills), hint: 'Completed receipts', tone: 'bg-[#e4f0ff] text-[#1263b5]', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    { label: 'Total Products', value: String(products), hint: 'Active catalog items', tone: 'bg-[#dcfce7] text-[#166534]', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
    { label: 'Low Stock Items', value: String(lowStock), hint: 'Below 10 units', tone: lowStock > 0 ? 'bg-[#fef3c7] text-[#92400e]' : 'bg-[#e4f0ff] text-[#105ba8]', icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner (unified navy-blue palette) */}
      <section className="navy-banner rounded-2xl p-6 md:p-7 text-white shadow-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-[1.4px] text-[#b5d5f4]">
            Welcome back · {me.role}
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mt-1">
            {me.name}, Store Control Center ready hai
          </h1>
          <p className="text-sm text-[#d6e6f7] mt-1 max-w-xl">
            Live counter sales, low-stock alerts aur top products ek nazar mein dekhein.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/pos" className="btn !bg-white !text-[#0c2948] !border-white hover:!bg-[#e4f0ff] !font-bold">
            Open POS Billing →
          </Link>
          <Link href="/reports" className="btn btn-outline-light">
            SQL Reports
          </Link>
        </div>
      </section>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="card flex items-start justify-between gap-3">
            <div>
              <span className="text-[13px] font-semibold text-[#526b83]">{s.label}</span>
              <strong className="block text-2xl font-extrabold text-[#102b49] tracking-tight mt-1">{s.value}</strong>
              <span className="block text-[12px] text-[#526b83] mt-1">{s.hint}</span>
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${s.tone}`}>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d={s.icon} />
              </svg>
            </div>
          </div>
        ))}
      </div>

      {/* Data Tables */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-bold text-[16px] text-[#102b49]">Recent Sales</h2>
              <p className="text-[12px] text-[#526b83]">Latest 8 bills recorded</p>
            </div>
            <Link href="/sales" className="text-[13px] font-semibold text-[#105ba8] hover:underline">
              View all →
            </Link>
          </div>
          {!recent.length ? (
            <div className="rounded-xl bg-[#f4f8fc] border border-[#dbe7f3] p-5 text-center text-sm text-[#526b83]">
              Abhi koi sale nahi. <Link href="/pos" className="text-[#105ba8] font-semibold underline">POS Billing</Link> se pehla bill banayein.
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Bill</th>
                    <th>Cashier</th>
                    <th>Payment</th>
                    <th className="text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((r: any) => (
                    <tr key={r.id}>
                      <td>
                        <Link className="font-semibold text-[#105ba8] hover:underline" href={`/sales?receipt=${r.id}`}>
                          #{r.id}
                        </Link>
                      </td>
                      <td>{r.cashier}</td>
                      <td>
                        <span className="badge badge-muted capitalize">{r.payment_method}</span>
                      </td>
                      <td className="text-right font-semibold text-[#102b49]">{money(r.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-bold text-[16px] text-[#102b49]">Top Selling Products</h2>
              <p className="text-[12px] text-[#526b83]">Ranked by quantity sold</p>
            </div>
            <Link href="/products" className="text-[13px] font-semibold text-[#105ba8] hover:underline">
              Manage stock →
            </Link>
          </div>
          {!top.length ? (
            <div className="rounded-xl bg-[#f4f8fc] border border-[#dbe7f3] p-5 text-center text-sm text-[#526b83]">
              Data abhi nahi hai — sales record hote hi yahan top items show honge.
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th className="text-right">Sold Qty</th>
                  </tr>
                </thead>
                <tbody>
                  {top.map((r: any) => (
                    <tr key={r.name}>
                      <td className="font-medium text-[#102b49]">{r.name}</td>
                      <td className="text-right">
                        <span className="badge">{r.sold}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
