import LoginForm from '@/components/LoginForm';
import { currentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function Login() {
  if (await currentUser()) redirect('/dashboard');
  return (
    <div className="max-w-7xl mx-auto px-5 py-14 md:py-20 flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <span className="kicker">Store Control Center</span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102b49]">Sign in to continue</h1>
          <p className="mt-1.5 text-sm text-[#526b83]">Admin ya Cashier account se login karke counter operations access karein.</p>
        </div>
        <div className="card !p-7">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
