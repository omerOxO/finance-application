import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { BrandLogo, BrandLoader } from '../components/BrandMark';
import { OutlineCards } from '../components/ui/OutlineCards';
import { SlideTabs } from '../components/ui/SlideTabs';

export function DashboardPage() {
  const { user, logout } = useAuth();
  const [period, setPeriod] = useState('Month');

  const { data: summary, isLoading } = useQuery({
    queryKey: ['stats-summary'],
    queryFn: () => apiFetch('/stats/summary'),
  });

  const { data: accountsData } = useQuery({
    queryKey: ['accounts'],
    queryFn: () => apiFetch('/accounts'),
  });

  const { data: txData } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => apiFetch('/transactions?limit=10'),
  });

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="border-b border-neutral-900 px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo className="h-8 w-8" />
            <span className="font-bold">FinApp</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-neutral-400">{user?.name}</span>
            <button
              onClick={logout}
              className="rounded-lg border border-neutral-800 px-3 py-1.5 text-xs hover:border-neutral-600"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <SlideTabs
            items={['Week', 'Month', 'Year']}
            selected={period}
            onChange={setPeriod}
          />
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <BrandLoader />
          </div>
        ) : (
          <OutlineCards
            items={[
              {
                title: 'Net Worth',
                value: `$${Number(summary?.netWorth || 0).toFixed(2)}`,
                subtitle: `${accountsData?.accounts?.length || 0} accounts`,
              },
              {
                title: 'Income',
                value: `$${Number(summary?.totalIncome || 0).toFixed(2)}`,
                subtitle: period,
              },
              {
                title: 'Expenses',
                value: `$${Number(summary?.totalExpense || 0).toFixed(2)}`,
                subtitle: period,
              },
            ]}
          />
        )}

        <section className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-6">
          <h2 className="text-lg font-semibold">Recent Transactions</h2>
          {!txData?.transactions?.length ? (
            <p className="mt-4 text-sm text-neutral-500">
              No transactions yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-neutral-800">
              {txData.transactions.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-white">{t.title}</p>
                    <p className="text-xs text-neutral-400">
                      {t.account?.name} • {t.type}
                    </p>
                  </div>
                  <span
                    className={
                      t.type === 'INCOME'
                        ? 'font-semibold text-emerald-400'
                        : 'font-semibold text-neutral-200'
                    }
                  >
                    {t.type === 'INCOME' ? '+' : '-'}$
                    {Number(t.amount).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
