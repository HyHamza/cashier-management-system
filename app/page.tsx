import Link from 'next/link';

const FEATURES = [
  {
    title: 'POS Billing',
    desc: 'Fast cart, barcode search, discount, tax, change calculation aur instant printable receipt.',
    icon: 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z',
  },
  {
    title: 'Products & Stock',
    desc: 'Full CRUD management, barcode lookup, category mapping aur real-time low-stock alerts.',
    icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
  },
  {
    title: 'Cashier Roles',
    desc: 'Role-based access control — admin users management aur cashier counter billing alag.',
    icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
  },
  {
    title: 'SQL Reports',
    desc: 'Live JOIN aur GROUP BY queries se cashier performance, top products aur category revenue.',
    icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  },
  {
    title: '3NF Database',
    desc: '7 normalized relational tables, strict foreign keys, transactions aur price history safety.',
    icon: 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4',
  },
  {
    title: 'Secure Login',
    desc: 'Scrypt password hashing, HMAC-signed HTTP-only session cookies aur parameterized SQL.',
    icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
  },
];

const MEMBERS = [
  'Student Name 1 — Roll No.',
  'Student Name 2 — Roll No.',
  'Student Name 3 — Roll No.',
  'Student Name 4 — Roll No.',
];

export default function Home() {
  return (
    <div>
      {/* Hero Band */}
      <section className="hero-surface">
        <div className="max-w-7xl mx-auto px-5 py-14 md:py-20 grid md:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div>
            <span className="kicker">DBMS · Semester Final Project</span>
            <h1 className="mt-3 font-extrabold text-[clamp(36px,4.5vw,64px)] leading-[1.06] tracking-[-0.04em] text-[#102b49]">
              Cashier Management
              <span className="block text-[#1769bb]">System</span>
            </h1>
            <p className="mt-5 text-[16px] md:text-[17px] leading-relaxed text-[#526b83] max-w-xl">
              A database-driven solution for fast, reliable store billing. Manage products, stock,
              cashiers, customers, and sales in one connected system powered by Next.js and MySQL / TiDB.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/dashboard" className="btn btn-primary !rounded-xl !px-7 !py-3.5 !text-[15px] !font-bold">
                Explore dashboard <span aria-hidden="true">→</span>
              </Link>
              <Link href="/login" className="btn !rounded-xl !px-6 !py-3.5 !text-[15px] bg-white">
                Cashier Login
              </Link>
            </div>
            <div className="mt-5 text-[13px] text-[#526b83]">
              Next.js + MySQL / TiDB Cloud · Smart store billing &amp; inventory
            </div>
          </div>

          <div className="relative rounded-[26px] overflow-hidden shadow-hero border border-[#dbe7f3] aspect-[1.35/1] bg-[#0c2948]">
            <img
              src="/hero-pos.jpg"
              alt="Modern retail checkout counter with touchscreen POS terminal"
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 flex flex-col justify-end p-6 md:p-7"
              style={{ background: 'linear-gradient(transparent 42%, rgba(7, 30, 54, 0.9) 100%)' }}
            >
              <div className="text-[12px] font-extrabold uppercase tracking-[1.4px] text-[#b5d5f4]">
                Store Operations
              </div>
              <div className="text-[20px] md:text-[22px] font-bold text-white tracking-tight mt-0.5">
                Fast · Accurate · Secure
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Project Overview */}
      <section className="max-w-7xl mx-auto px-5 py-16 md:py-20">
        <div className="max-w-2xl">
          <span className="kicker">Project Overview</span>
          <h2 className="mt-2 font-extrabold text-[clamp(26px,3vw,38px)] leading-[1.2] tracking-[-0.03em] text-[#102b49]">
            One system. Every counter operation.
          </h2>
          <p className="mt-3 text-[#526b83] text-[15px] md:text-[16px]">
            Built using core DBMS concepts — 3NF normalization, foreign keys, transactional checkout,
            and parameterized SQL queries — wrapped in a clean interface for busy cashiers.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
          {FEATURES.map((f) => (
            <div key={f.title} className="card card-hover">
              <div className="w-11 h-11 rounded-xl bg-[#e4f0ff] text-[#1263b5] flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={f.icon} />
                </svg>
              </div>
              <h3 className="mt-4 font-bold text-[16px] text-[#102b49]">{f.title}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#526b83]">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Project Members */}
      <section className="bg-[#e6f0fb] border-t border-[#dbe7f3]">
        <div className="max-w-7xl mx-auto px-5 py-14 grid md:grid-cols-3 gap-8 items-center">
          <div>
            <span className="kicker">Our Team</span>
            <h2 className="mt-2 font-extrabold text-[clamp(24px,2.6vw,32px)] leading-tight tracking-[-0.025em] text-[#102b49]">
              Project members
            </h2>
            <p className="mt-2 text-[14px] text-[#526b83]">
              DBMS Final Project — update member names and roll numbers in <code>app/page.tsx</code>.
            </p>
          </div>
          <div className="md:col-span-2 grid sm:grid-cols-2 gap-3.5">
            {MEMBERS.map((name) => (
              <div
                key={name}
                className="bg-white border border-[#dbe7f3] rounded-[12px] px-4 py-3.5 flex items-center gap-3 font-semibold text-[14px] text-[#102b49] shadow-sm"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#1976d2] shrink-0" />
                <span className="truncate">{name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
