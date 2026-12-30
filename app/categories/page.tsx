import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { query } from '@/lib/db';
import ApiForm, { ActionButton } from '@/components/ApiForm';

export const dynamic = 'force-dynamic';

export default async function Categories() {
  const me = await currentUser();
  if (!me) redirect('/login');
  const cats = await query<any>(
    'SELECT c.*, COUNT(p.id) AS products FROM categories c LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1 GROUP BY c.id, c.name ORDER BY c.name',
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title">Categories</h1>
        <p className="page-sub">3NF normalized product categories — har product apni category se linked hai.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-5 items-start">
        <div className="card">
          <h2 className="font-bold text-[16px] text-[#102b49] mb-3">Add Category</h2>
          <ApiForm endpoint="/api/categories" submitLabel="Add Category">
            <label>
              Name
              <input name="name" required placeholder="e.g. Beverages" />
            </label>
          </ApiForm>
        </div>

        <div className="card md:col-span-2">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Products</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {cats.map((c: any) => (
                  <tr key={c.id}>
                    <td className="font-semibold text-[#102b49]">{c.name}</td>
                    <td>
                      <span className="badge">{c.products} items</span>
                    </td>
                    <td className="text-right">
                      <ActionButton
                        endpoint="/api/categories"
                        payload={{ action: 'delete', id: c.id }}
                        label="Delete"
                        confirmText="Delete karein?"
                        className="text-red-600 font-semibold hover:underline text-sm"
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
