import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser, money } from '@/lib/auth';
import { query } from '@/lib/db';
import ApiForm, { ActionButton } from '@/components/ApiForm';

export const dynamic = 'force-dynamic';

export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string; edit?: string }> }) {
  const me = await currentUser();
  if (!me) redirect('/login');
  const sp = await searchParams;
  const q = (sp.q || '').trim();
  const products = await query<any>(
    'SELECT p.*, c.name AS category FROM products p JOIN categories c ON c.id = p.category_id WHERE p.is_active = 1' +
      (q ? ' AND (p.name LIKE ? OR p.barcode LIKE ?)' : '') +
      ' ORDER BY p.name',
    q ? [`%${q}%`, `%${q}%`] : [],
  );
  const cats = await query<any>('SELECT * FROM categories ORDER BY name');
  const edit = sp.edit ? (await query<any>('SELECT * FROM products WHERE id = ?', [Number(sp.edit)]))[0] : null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title">Products</h1>
        <p className="page-sub">Catalog items, pricing, barcode aur live stock management.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-5 items-start">
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-[16px] text-[#102b49]">{edit ? 'Edit Product' : 'Add Product'}</h2>
            {edit && (
              <Link href="/products" className="text-[12px] font-semibold text-[#526b83] hover:underline">
                Cancel
              </Link>
            )}
          </div>
          <ApiForm endpoint="/api/products" extra={edit ? { id: edit.id } : {}} submitLabel={edit ? 'Update Product' : 'Save Product'}>
            <label>
              Name
              <input name="name" required defaultValue={edit?.name || ''} placeholder="e.g. Milk 1L" />
            </label>
            <label>
              Category
              <select name="categoryId" defaultValue={edit?.category_id}>
                {cats.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Barcode
              <input name="barcode" defaultValue={edit?.barcode || ''} placeholder="Optional barcode" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label>
                Price
                <input name="price" type="number" step="0.01" min="0" required defaultValue={edit?.price || ''} />
              </label>
              <label>
                Stock
                <input name="stock" type="number" min="0" required defaultValue={edit?.stock ?? 0} />
              </label>
            </div>
          </ApiForm>
        </div>

        <div className="card lg:col-span-2">
          <form className="flex flex-wrap gap-2 mb-4">
            <input
              name="q"
              placeholder="Search name or barcode..."
              defaultValue={q}
              className="!mt-0 flex-1 min-w-[180px]"
            />
            <button className="btn btn-primary">Search</button>
            {q && (
              <Link href="/products" className="btn">
                Reset
              </Link>
            )}
          </form>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Barcode</th>
                  <th className="text-right">Price</th>
                  <th>Stock</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p: any) => (
                  <tr key={p.id}>
                    <td className="font-semibold text-[#102b49]">{p.name}</td>
                    <td>
                      <span className="badge badge-muted">{p.category}</span>
                    </td>
                    <td className="font-mono text-[13px] text-[#526b83]">{p.barcode || '—'}</td>
                    <td className="text-right font-semibold">{money(p.price)}</td>
                    <td>
                      {p.stock < 10 ? (
                        <span className="badge badge-warn">{p.stock} low</span>
                      ) : (
                        <span className="badge badge-ok">{p.stock}</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap text-right">
                      <Link className="text-[#105ba8] font-semibold hover:underline text-sm mr-3" href={`/products?edit=${p.id}`}>
                        Edit
                      </Link>
                      <ActionButton
                        endpoint="/api/products"
                        payload={{ action: 'delete', id: p.id }}
                        label="Delete"
                        confirmText="Delete karein? Purani sales mehfooz rahengi."
                        className="text-red-600 font-semibold hover:underline text-sm"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!products.length && <p className="text-sm text-[#526b83] text-center py-6">Koi product nahi mila.</p>}
        </div>
      </div>
    </div>
  );
}
