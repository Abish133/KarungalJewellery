import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion as _motion } from 'framer-motion';
import { GiDiamondRing, GiGoldBar } from 'react-icons/gi';
import { FiShield, FiZap, FiPrinter } from 'react-icons/fi';

const FEATURES = [
  { icon: GiGoldBar, title: 'Live metal rates', text: 'Daily gold and silver rates on every bill.' },
  { icon: FiZap, title: 'Fast billing', text: 'Sales, estimates and purchases in a few keys.' },
  { icon: FiPrinter, title: 'Clean invoices', text: 'Print or download a PDF in one click.' },
  { icon: FiShield, title: 'Role based access', text: 'Each person sees only their screens.' },
];

const AuthLayout = () => {
  const location = useLocation();
  const isSetup = location.pathname === '/setup';
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="flex min-h-screen bg-[#f6f6f7]">
      {/* brand panel */}
      <aside className="relative hidden w-[44%] max-w-2xl flex-col justify-between overflow-hidden bg-zinc-950 p-10 text-white lg:flex xl:p-14">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-white/[0.07] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-white/[0.04] blur-3xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '22px 22px' }}
        />
        <GiDiamondRing className="pointer-events-none absolute -bottom-10 -right-10 h-80 w-80 text-white/[0.03]" />

        <_motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-zinc-900">
            <GiDiamondRing className="h-6 w-6" />
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-semibold tracking-tight">Jewellery</span>
            <span className="block text-xs text-white/50">Management Suite</span>
          </span>
        </_motion.div>

        <_motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="relative">
          <h1 className="max-w-md text-4xl font-semibold leading-tight tracking-tight text-white xl:text-5xl">
            Run your jewellery shop, <span className="bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">beautifully.</span>
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/60">
            Billing, stock, rates and accounts in one place, built for the counter.
          </p>
          <div className="mt-10 grid max-w-lg grid-cols-2 gap-3">
            {FEATURES.map((f, i) => (
              <_motion.div
                key={f.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.25 + i * 0.08 }}
                className="rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm transition hover:border-white/20 hover:bg-white/[0.07]"
              >
                <f.icon className="h-5 w-5 text-white" />
                <p className="mt-3 text-sm font-semibold text-white">{f.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-white/50">{f.text}</p>
              </_motion.div>
            ))}
          </div>
        </_motion.div>

        <p className="num relative text-xs text-white/40">
          {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          {' · '}
          {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </aside>

      {/* form panel */}
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <_motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className={`w-full ${isSetup ? 'max-w-2xl' : 'max-w-md'}`}
        >
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-zinc-900">
              <GiDiamondRing className="h-5 w-5 text-white" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-zinc-900">Jewellery</span>
          </div>
          <div className="auth-card rounded-2xl border border-zinc-200/80 bg-white p-7 shadow-xl shadow-zinc-900/[0.04] sm:p-9">
            <Outlet />
          </div>
          <p className="mt-6 text-center text-xs text-zinc-400">© {now.getFullYear()} Jewellery Management</p>
        </_motion.div>
      </main>
    </div>
  );
};

export default AuthLayout;
