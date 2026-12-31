import { redirect } from 'next/navigation';
import { currentUser, money } from '@/lib/auth';
import { query } from '@/lib/db';
import ApiForm, { ActionButton } from '@/components/ApiForm';

export const dynamic = 'force-dynamic';

export default async function Customers() {
  const me = await currentUser();
  if (!me) redirect('/login');
  const isAdmin = me.role === 'admin';
  const customers = await query<any>(
    'SELECT cu.*, COUNT(s.id) AS bills, COALESCE(SUM(s.total),0) AS spent FROM customers cu LEFT JOIN sales s ON s.customer_id = cu.id GROUP BY cu.id, cu.name, cu.phone ORDER BY cu.id',
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title">Customers</h1>
        <p className="page-sub">
          Regular customers record aur total purchase summary.
          {isAdmin ? ' Delete karne par linked purani bills safe rahengi (Walk-in par shift ho jayengi).' : ''}
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-5 items-start">
        <div className="card">
          <h2 className="font-bold text-[16px] text-[#102b49] mb-3">Add Customer</h2>
          <ApiForm endpoint="/api/customers" submitLabel="Add Customer">
            <label>
              Name
              <input name="name" required placeholder="Customer full name" />
            </label>
            <label>
              Phone
              <input name="phone" placeholder="0300-1234567" />
            </label>
          </ApiForm>
        </div>

        <div className="card md:col-span-2">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Bills</th>
                  <th className="text-right">Total Spent</th>
                  {isAdmin && <th className="text-right">Action</th>}
                </tr>
              </thead>
              <tbody>
                {customers.map((c: any) => (
                  <tr key={c.id}>
                    <td className="font-semibold text-[#102b49]">{c.name}</td>
                    <td className="font-mono text-[13px] text-[#526b83]">{c.phone || '—'}</td>
                    <td>
                      <span className="badge badge-muted">{c.bills}</span>
                    </td>
                    <td className="text-right font-semibold text-[#102b49] tabular-nums">{money(c.spent)}</td>
                    {isAdmin && (
                      <td className="text-right whitespace-nowrap">
                        <ActionButton
                          endpoint="/api/customers"
                          payload={{ action: 'delete', id: c.id }}
                          label="Delete"
                          confirmText={
                            Number(c.bills) > 0
                              ? `"${c.name}" delete karein? Is customer ke ${c.bills} bill(s) mehfooz rahenge (Walk-in par shift ho jayenge).`
                              : `"${c.name}" delete karein?`
                          }
                          className="text-red-600 font-semibold hover:underline text-sm"
                        />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!customers.length && <p className="text-sm text-[#526b83] text-center py-6">Koi customer record nahi hai.</p>}
        </div>
      </div>
    </div>
  );
}
