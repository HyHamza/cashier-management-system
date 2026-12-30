import './globals.css';
import { currentUser } from '@/lib/auth';
import { DEMO_MODE } from '@/lib/db';
import AppShell from '@/components/AppShell';

export const metadata = {
  title: 'Cashier Management System | DBMS Final Project',
  description: 'A database-driven retail billing and inventory management system built with Next.js + MySQL / TiDB.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  return (
    <html lang="en">
      <body>
        <AppShell user={user} demoMode={DEMO_MODE}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
