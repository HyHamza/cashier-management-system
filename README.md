# Cashier Management System — DBMS Final Project
Next.js (App Router) + TypeScript + Tailwind CSS + MySQL (mysql2, raw SQL)

## Demo logins
- Admin: `admin` / `admin123`
- Cashier: `cashier` / `cashier123`

## Folder structure
- `app/` — pages (landing, login, dashboard, POS, products, categories, customers, sales, reports, cashiers, ERD) aur API routes
- `components/` — POS cart, forms
- `lib/db.ts` — database layer (MySQL + demo fallback), `lib/auth.ts` — login/session
- `db/schema.sql` — MySQL tables (pehle ye run karein)
- `db/seed.sql` — demo data (schema ke baad run karein)
- `db/queries.sql` — report queries (viva ke liye)
- `db/schema.sqlite.sql` — sirf demo fallback ke liye

## Local run (baghair MySQL — demo mode)
```bash
npm install
npm run dev
```
Browser mein http://localhost:3000 kholein. DB_HOST set na ho to SQLite demo
database khud ban jata hai seed data ke saath.

## Local run (MySQL / XAMPP ke saath)
1. XAMPP mein MySQL start karein, phpMyAdmin kholein.
2. Import tab se pehle `db/schema.sql`, phir `db/seed.sql` import karein.
3. `.env.example` ko `.env.local` copy karke bharein:
   DB_HOST=localhost, DB_USER=root, DB_PASSWORD=, DB_NAME=cashier_db
4. `npm install && npm run dev`

## Vercel deploy + TiDB Cloud (MySQL)
Vercel par MySQL host nahi hota, database TiDB Cloud (free, MySQL-compatible)
par rakhein:
1. tidbcloud.com par free cluster banayein, database `cashier_db` banayein.
2. TiDB ke SQL editor / MySQL client se `db/schema.sql` phir `db/seed.sql` run karein.
3. Project GitHub par push karein, Vercel par import karein.
4. Vercel Environment Variables: DB_HOST, DB_PORT=4000, DB_USER, DB_PASSWORD,
   DB_NAME=cashier_db, DB_SSL=true, AUTH_SECRET=(koi lambi random string)
5. Deploy — jo link mile wahi teacher ko dikhayein.

## Features
Login (admin/cashier roles), dashboard stats, POS billing (cart, search/barcode,
discount, tax, cash/card, change, receipt), products/categories/customers CRUD,
stock auto-deduct (transaction), sales history + date filter, SQL reports
(JOIN/GROUP BY), cashier management, ERD page, operation logs.

## Viva points
- 3NF normalization: category alag table, product mein sirf category_id.
- sale_items.unit_price: price history mehfooz, purani receipt nahi badalti.
- Checkout transaction: ya poori sale save, ya rollback. stock >= ? overselling rokta hai.
- Parameterized queries (? placeholders): SQL injection se hifazat.
- Passwords scrypt hash mein store hote hain, plain text kabhi nahi.
