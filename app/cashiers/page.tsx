import { redirect } from 'next/navigation';
import { currentUser, money } from '@/lib/auth';
import { query } from '@/lib/db';
import ApiForm, { ActionButton } from '@/components/ApiForm';

export const dynamic = 'force-dynamic';

export default async function Cashiers() {
  const me = await currentUser();
  if (!me) redirect('/login');
  if (me.role !== 'admin') redirect('/dashboard');

  const users = await query<any>(
    'SELECT u.id, u.name, u.username, u.role, u.is_active, COUNT(s.id) AS bills, COALESCE(SUM(s.total),0) AS amount FROM users u LEFT JOIN sales s ON s.cashier_id = u.id GROUP BY u.id, u.name, u.username, u.role, u.is_active ORDER BY u.id',
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title">Cashiers &amp; Users</h1>
        <p className="page-sub">Role-based access control aur cashier-wise billing totals (admin only).</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-5 items-start">
        <div className="card">
          <h2 className="font-bold text-[16px] text-[#102b49] mb-3">Add User</h2>
          <ApiForm endpoint="/api/cashiers" submitLabel="Add User">
            <label>
              Name
              <input name="name" required placeholder="Full name" />
            </label>
            <label>
              Username
              <input name="username" required placeholder="Unique username" />
            </label>
            <label>
              Password
              <input name="password" type="password" required minLength={6} placeholder="Min 6 characters" />
            </label>
            <label>
              Role
              <select name="role">
                <option value="cashier">Cashier</option>
                <option value="admin">Admin</option>
              </select>
            </label>
          </ApiForm>
        </div>

        <div className="card lg:col-span-2">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Bills</th>
                  <th className="text-right">Sale Amount</th>
                  <th>Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u: any) => (
                  <tr key={u.id}>
                    <td className="font-semibold text-[#102b49]">{u.name}</td>
                    <td className="font-mono text-[13px] text-[#526b83]">{u.username}</td>
                    <td>
                      <span className="badge capitalize">{u.role}</span>
                    </td>
                    <td>{u.bills}</td>
                    <td className="text-right font-semibold">{money(u.amount)}</td>
                    <td>
                      {u.is_active ? (
                        <span className="badge badge-ok">Active</span>
                      ) : (
                        <span className="badge badge-warn">Inactive</span>
                      )}
                    </td>
                    <td className="text-right">
                      <ActionButton
                        endpoint="/api/cashiers"
                        payload={{ action: 'toggle', id: u.id }}
                        label={u.is_active ? 'Deactivate' : 'Activate'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
