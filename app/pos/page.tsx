import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { query } from '@/lib/db';
import PosClient from '@/components/PosClient';

export const dynamic = 'force-dynamic';

export default async function Pos() {
  const me = await currentUser();
  if (!me) redirect('/login');

  const products = await query<any>(
    'SELECT p.id, p.name, p.barcode, p.price, p.stock, c.name AS category FROM products p JOIN categories c ON c.id = p.category_id WHERE p.is_active = 1 ORDER BY c.name, p.name',
  );
  const customers = await query<any>('SELECT id, name FROM customers ORDER BY id');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="page-title">POS Billing</h1>
        <p className="page-sub">Product click ya barcode search se cart banayein — checkout transactional hai.</p>
      </div>
      <PosClient
        products={JSON.parse(JSON.stringify(products))}
        customers={JSON.parse(JSON.stringify(customers))}
      />
    </div>
  );
}
