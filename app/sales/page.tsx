import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser, money } from '@/lib/auth';
import { query } from '@/lib/db';
import { ActionButton } from '@/components/ApiForm';

export const dynamic = 'force-dynamic';

function formatDateTime(value: unknown): string {
  const d = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(d.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-PK', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Karachi',
  }).format(d);
}

export default async function Sales({ searchParams }: { searchParams: Promise<{ from?: string; to?: string; receipt?: string }> }) {
  const me = await currentUser();
  if (!me) redirect('/login');
  const isAdmin = me.role === 'admin';
  const sp = await searchParams;

  if (sp.receipt) {
    const sale = (
      await query<any>(
        'SELECT s.*, u.name AS cashier, cu.name AS customer FROM sales s JOIN users u ON u.id = s.cashier_id LEFT JOIN customers cu ON cu.id = s.customer_id WHERE s.id = ?',
        [Number(sp.receipt)],
      )
    )[0];
    if (!sale) {
      return (
        <div className="card max-w-md mx-auto text-center">
          <h1 className="font-bold text-lg text-[#102b49]">Receipt nahi mila</h1>
          <Link href="/sales" className="btn mt-4">
            ← Back to Sales
          </Link>
        </div>
      );
    }
    const items = await query<any>(
      'SELECT si.quantity, si.unit_price, p.name FROM sale_items si JOIN products p ON p.id = si.product_id WHERE si.sale_id = ?',
      [sale.id],
    );
    const rows: [string, unknown][] = [
      ['Subtotal', sale.subtotal],
      ['Discount', sale.discount],
      ['Tax', sale.tax],
      ['Total', sale.total],
      [`Paid (${sale.payment_method})`, sale.paid],
      ['Change', sale.change_amount],
    ];

    return (
      <div className="card max-w-xl mx-auto !p-7">
        <div className="flex items-start justify-between gap-4 border-b border-[#dbe7f3] pb-4">
          <div>
            <span className="kicker">Official Receipt</span>
            <h1 className="text-2xl font-extrabold text-[#102b49] mt-1">Cashier Management Store</h1>
            <p className="text-sm text-[#526b83] mt-1">
              Bill #{sale.id} · {formatDateTime(sale.created_at)}
              <br />
              Cashier: {sale.cashier} · Customer: {sale.customer || 'Walk-in'}
            </p>
          </div>
          <span className="badge capitalize">{sale.payment_method}</span>
        </div>

        <div className="table-wrap my-5">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th className="text-right">Price</th>
                <th className="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i: any, idx: number) => (
                <tr key={idx}>
                  <td className="font-medium text-[#102b49]">{i.name}</td>
                  <td>{i.quantity}</td>
                  <td className="text-right">{money(i.unit_price)}</td>
                  <td className="text-right font-semibold">{money(i.quantity * i.unit_price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl bg-[#f4f8fc] border border-[#dbe7f3] p-4 text-sm space-y-1.5">
          {rows.map(([l, v]) => (
            <div
              key={l}
              className={`flex justify-between ${l === 'Total' ? 'text-[17px] border-t border-[#dbe7f3] pt-2 mt-2 text-[#102b49]' : 'text-[#526b83]'}`}
            >
              <span className={l === 'Total' ? 'font-bold' : ''}>{l}</span>
              <strong className={l === 'Total' ? 'text-[#105ba8]' : 'text-[#102b49]'}>{money(v)}</strong>
            </div>
          ))}
        </div>

        <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap gap-2.5">
            <Link className="btn btn-primary" href="/pos">
              + New Bill
            </Link>
            <Link className="btn" href="/sales">
              Sales History
            </Link>
          </div>
          {isAdmin && (
            <ActionButton
              endpoint="/api/sales"
              payload={{ action: 'delete', id: sale.id }}
              label="Delete Bill"
              redirectTo="/sales"
              confirmText={`Bill #${sale.id} delete karein? Is bill ka stock automatically products mein wapas restore ho jayega.`}
              className="btn !bg-red-50 !border-red-200 !text-red-700 hover:!bg-red-100 text-sm"
            />
          )}
        </div>
        <p className="no-print text-xs text-[#526b83] mt-3">Print ke liye browser ka Ctrl+P use karein.</p>
      </div>
    );
  }

  let sql =
    'SELECT s.*, u.name AS cashier, cu.name AS customer FROM sales s JOIN users u ON u.id = s.cashier_id LEFT JOIN customers cu ON cu.id = s.customer_id WHERE 1=1';
  const params: unknown[] = [];
  if (!isAdmin) {
    sql += ' AND s.cashier_id = ?';
    params.push(me.id);
  }
  if (sp.from) {
    sql += ' AND DATE(s.created_at) >= ?';
    params.push(sp.from);
  }
  if (sp.to) {
    sql += ' AND DATE(s.created_at) <= ?';
    params.push(sp.to);
  }
  sql += ' ORDER BY s.id DESC LIMIT 200';
  const sales = await query<any>(sql, params);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title">Sales History</h1>
        <p className="page-sub">
          Date filter laga kar purani receipts aur payment records dekhein.
          {isAdmin ? ' Admin kisi bhi bill ko delete karke stock restore kar sakta hai.' : ''}
        </p>
      </div>

      <div className="card">
        <form className="flex flex-wrap gap-3 items-end mb-4">
          <label className="!mb-0">
            From
            <input type="date" name="from" defaultValue={sp.from || ''} />
          </label>
          <label className="!mb-0">
            To
            <input type="date" name="to" defaultValue={sp.to || ''} />
          </label>
          <button className="btn btn-primary">Filter</button>
          {(sp.from || sp.to) && (
            <Link href="/sales" className="btn">
              Reset
            </Link>
          )}
        </form>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Bill</th>
                <th>Date</th>
                <th>Cashier</th>
                <th>Customer</th>
                <th>Payment</th>
                <th className="text-right">Discount</th>
                <th className="text-right">Tax</th>
                <th className="text-right">Total</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((r: any) => (
                <tr key={r.id}>
                  <td className="font-semibold text-[#102b49]">#{r.id}</td>
                  <td className="text-[13px] text-[#526b83] whitespace-nowrap">{formatDateTime(r.created_at)}</td>
                  <td>{r.cashier}</td>
                  <td>{r.customer || 'Walk-in'}</td>
                  <td>
                    <span className="badge badge-muted capitalize">{r.payment_method}</span>
                  </td>
                  <td className="text-right tabular-nums">{money(r.discount)}</td>
                  <td className="text-right tabular-nums">{money(r.tax)}</td>
                  <td className="text-right font-semibold text-[#102b49] tabular-nums">{money(r.total)}</td>
                  <td className="text-right whitespace-nowrap">
                    <Link className="text-[#105ba8] font-semibold hover:underline text-sm" href={`/sales?receipt=${r.id}`}>
                      View
                    </Link>
                    {isAdmin && (
                      <ActionButton
                        endpoint="/api/sales"
                        payload={{ action: 'delete', id: r.id }}
                        label="Delete"
                        confirmText={`Bill #${r.id} delete karein? Is bill ka stock automatically products mein wapas restore ho jayega.`}
                        className="ml-3 text-red-600 font-semibold hover:underline text-sm"
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!sales.length && <p className="text-[#526b83] text-sm text-center py-6">Koi sale nahi mili.</p>}
      </div>
    </div>
  );
}
