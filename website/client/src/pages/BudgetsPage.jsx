import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../lib/api';
import { AppShell } from '../components/AppShell';
import { SpotlightButton } from '../components/ui/SpotlightButton';

export function BudgetsPage() {
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [limitAmount, setLimitAmount] = useState('');

  const { data } = useQuery({
    queryKey: ['budgets'],
    queryFn: () => apiFetch('/budgets'),
  });

  const createBudget = useMutation({
    mutationFn: () =>
      apiFetch('/budgets', {
        method: 'POST',
        body: JSON.stringify({ name, limitAmount: Number(limitAmount) }),
      }),
    onSuccess: () => {
      setName('');
      setLimitAmount('');
      qc.invalidateQueries({ queryKey: ['budgets'] });
    },
  });

  return (
    <AppShell title="Budgets">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name && Number(limitAmount) > 0) createBudget.mutate();
        }}
        className="mb-6 flex flex-wrap gap-3 rounded-xl border border-neutral-800 bg-neutral-900 p-4"
      >
        <input
          placeholder="Budget name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
        />
        <input
          type="number"
          step="0.01"
          placeholder="Monthly limit"
          value={limitAmount}
          onChange={(e) => setLimitAmount(e.target.value)}
          className="w-40 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
        />
        <SpotlightButton type="submit">Add Budget</SpotlightButton>
      </form>

      <div className="grid gap-4 sm:grid-cols-2">
        {data?.budgets?.map((b) => {
          const limit = Number(b.limitAmount);
          const spent = Number(b.spent || 0);
          const pct = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
          const over = spent > limit;
          return (
            <div
              key={b.id}
              className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white">{b.name}</h3>
                <span
                  className={`text-xs font-semibold ${
                    over ? 'text-red-400' : 'text-brand-yellow'
                  }`}
                >
                  {over ? 'Over budget' : `${pct.toFixed(0)}% used`}
                </span>
              </div>
              <p className="mt-1 text-xs text-neutral-400">
                ${spent.toFixed(2)} spent of ${limit.toFixed(2)} • Remaining: $
                {Number(b.remaining || 0).toFixed(2)}
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-neutral-800">
                <div
                  className={`h-full ${
                    over ? 'bg-red-500' : 'bg-brand-yellow'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
