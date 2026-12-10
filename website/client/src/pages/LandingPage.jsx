import { Link } from 'react-router-dom';
import { FiArrowRight, FiShield, FiTrendingUp, FiLayers } from 'react-icons/fi';
import { BrandLogo } from '../components/BrandMark';
import { SpotlightButton } from '../components/ui/SpotlightButton';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="flex items-center gap-3">
          <BrandLogo className="h-9 w-9" />
          <span className="text-lg font-bold tracking-tight">FinApp</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="rounded-lg px-4 py-2 text-sm text-neutral-300 hover:text-white"
          >
            Sign in
          </Link>
          <Link to="/register">
            <SpotlightButton>Get Started</SpotlightButton>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-3xl">
          <span className="inline-block rounded-full border border-brand-yellow/30 bg-brand-yellow/10 px-3 py-1 text-xs font-semibold text-brand-yellow">
            Offline-First Mobile + PERN Web
          </span>
          <h1 className="mt-6 text-5xl font-black tracking-tight text-white sm:text-6xl">
            Track every cent.{' '}
            <span className="text-brand-yellow">Own your future.</span>
          </h1>
          <p className="mt-6 text-lg text-neutral-400">
            Accounts, budgets, goals, debts, multi-currency exchange rates, and
            cashflow insights — all in one fast, open-source personal finance
            workspace.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/register">
              <SpotlightButton className="flex items-center gap-2">
                <span>Create free account</span>
                <FiArrowRight className="inline" />
              </SpotlightButton>
            </Link>
            <Link
              to="/login"
              className="rounded-lg border border-neutral-800 px-5 py-2.5 text-sm font-semibold text-neutral-200 hover:border-neutral-600"
            >
              Demo sign in
            </Link>
          </div>
        </div>

        <div className="mt-20 grid gap-6 sm:grid-cols-3">
          {[
            {
              icon: FiLayers,
              title: 'Unified Accounts',
              desc: 'Checking, savings, credit cards, and atomic transfers.',
            },
            {
              icon: FiTrendingUp,
              title: 'Budgets & Insights',
              desc: 'Real-time spending limits, forecasts, and category rules.',
            },
            {
              icon: FiShield,
              title: 'Open Source (GPL-3.0)',
              desc: 'Transparent, self-hostable PostgreSQL + Express backend.',
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-6"
            >
              <f.icon className="text-2xl text-brand-yellow" />
              <h3 className="mt-4 font-semibold text-white">{f.title}</h3>
              <p className="mt-2 text-sm text-neutral-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-neutral-900 py-8 text-center text-xs text-neutral-500">
        FinApp — Open-source personal finance (GPL-3.0)
      </footer>
    </div>
  );
}
