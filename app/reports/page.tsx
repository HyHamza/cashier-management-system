import { redirect } from 'next/navigation';
import { currentUser, money } from '@/lib/auth';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

const REPORTS = [
  {
    title: 'Cashier Performance (JOIN + GROUP BY)',
    sql: 'SELECT u.name, COUNT(s.id) AS bills, SUM(s.total) AS amount\nFROM sales s JOIN users u ON u.id = s.cashier_id\nGROUP BY u.id, u.name ORDER BY amount DESC',
    run: 'SELECT u.name, COUNT(s.id) AS bills, SUM(s.total) AS amount FROM sales s JOIN users u ON u.id = s.cashier_id GROUP BY u.id, u.name ORDER BY amount DESC',
    moneyCols: ['amount'],
  },
  {
    title: 'Top Selling Products',
    sql: 'SELECT p.name, SUM(si.quantity) AS sold\nFROM sale_items si JOIN products p ON p.id = si.product_id\nGROUP BY p.id, p.name ORDER BY sold DESC LIMIT 5',
    run: 'SELECT p.name, SUM(si.quantity) AS sold FROM sale_items si JOIN products p ON p.id = si.product_id GROUP BY p.id, p.name ORDER BY sold DESC LIMIT 5',
    moneyCols: [],
  },
  {
    title: 'Category-wise Revenue (3-table JOIN)',
    sql: 'SELECT c.name, SUM(si.quantity * si.unit_price) AS revenue\nFROM sale_items si JOIN products p ON p.id = si.product_id\nJOIN categories c ON c.id = p.category_id\nGROUP BY c.id, c.name ORDER BY revenue DESC',
    run: 'SELECT c.name, SUM(si.quantity * si.unit_price) AS revenue FROM sale_items si JOIN products p ON p.id = si.product_id JOIN categories c ON c.id = p.category_id GROUP BY c.id, c.name ORDER BY revenue DESC',
    moneyCols: ['revenue'],
  },
  {
    title: 'Low Stock Alert',
    sql: 'SELECT name, stock FROM products\nWHERE is_active = 1 AND stock < 10 ORDER BY stock',
    run: 'SELECT name, stock FROM products WHERE is_active = 1 AND stock < 10 ORDER BY stock',
    moneyCols: [],
  },
];

export default async function Reports() {
  const me = await currentUser();
  if (!me) redirect('/login');
  const results = [];
  for (const r of REPORTS) results.push({ ...r, rows: await query<any>(r.run) });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title">SQL Reports</h1>
        <p className="page-sub">Har report ke neeche wohi raw SQL hai jo database par chalti hai (<code>db/queries.sql</code> mein bhi maujood hai).</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {results.map((r) => (
          <div key={r.title} className="card">
            <h2 className="font-bold text-[16px] text-[#102b49]">{r.title}</h2>
            <pre className="bg-[#0c2948] text-[#b5d5f4] text-[12px] leading-relaxed rounded-xl p-3.5 my-3 overflow-x-auto font-mono">
              {r.sql}
            </pre>
            {r.rows.length ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {Object.keys(r.rows[0]).map((k) => (
                        <th key={k}>{k}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {r.rows.map((row: any, i: number) => (
                      <tr key={i}>
                        {Object.entries(row).map(([k, v]) => (
                          <td key={k} className={r.moneyCols.includes(k) ? 'font-semibold text-[#102b49]' : ''}>
                            {r.moneyCols.includes(k) ? money(v) : String(v)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-xl bg-[#f4f8fc] border border-[#dbe7f3] p-4 text-sm text-[#526b83]">
                Abhi data nahi hai.
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
