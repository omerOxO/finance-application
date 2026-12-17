import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../lib/api';
import { AppShell } from '../components/AppShell';
import { SpotlightButton } from '../components/ui/SpotlightButton';

export function GoalsDebtsPage() {
  const qc = useQueryClient();
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [personName, setPersonName] = useState('');
  const [debtAmount, setDebtAmount] = useState('');
  const [direction, setDirection] = useState('LENT');

  const { data: goalsData } = useQuery({
    queryKey: ['goals'],
    queryFn: () => apiFetch('/goals'),
  });
  const { data: debtsData } = useQuery({
    queryKey: ['debts'],
    queryFn: () => apiFetch('/debts'),
  });

  const addGoal = useMutation({
    mutationFn: () =>
      apiFetch('/goals', {
        method: 'POST',
        body: JSON.stringify({
          name: goalName,
          targetAmount: Number(goalTarget),
        }),
      }),
    onSuccess: () => {
      setGoalName('');
      setGoalTarget('');
      qc.invalidateQueries({ queryKey: ['goals'] });
    },
  });

  const addDebt = useMutation({
    mutationFn: () =>
      apiFetch('/debts', {
        method: 'POST',
        body: JSON.stringify({
          personName,
          direction,
          amount: Number(debtAmount),
        }),
      }),
    onSuccess: () => {
      setPersonName('');
      setDebtAmount('');
      qc.invalidateQueries({ queryKey: ['debts'] });
    },
  });

  return (
    <AppShell title="Goals & Debts">
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-5">
          <h2 className="text-lg font-semibold">Savings Goals</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (goalName && Number(goalTarget) > 0) addGoal.mutate();
            }}
            className="mt-4 flex gap-2"
          >
            <input
              placeholder="Goal name"
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              className="flex-1 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
            />
            <input
              type="number"
              placeholder="Target"
              value={goalTarget}
              onChange={(e) => setGoalTarget(e.target.value)}
              className="w-28 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
            />
            <SpotlightButton type="submit">Add</SpotlightButton>
          </form>
          <ul className="mt-4 space-y-3">
            {goalsData?.goals?.map((g) => {
              const pct = Math.min(
                (Number(g.currentAmount) / Number(g.targetAmount)) * 100,
                100,
              );
              return (
                <li
                  key={g.id}
                  className="rounded-lg border border-neutral-800 p-3 text-sm"
                >
                  <div className="flex justify-between font-medium">
                    <span>{g.name}</span>
                    <span className="text-brand-yellow">{pct.toFixed(0)}%</span>
                  </div>
                  <p className="mt-1 text-xs text-neutral-400">
                    ${Number(g.currentAmount).toFixed(2)} / $
                    {Number(g.targetAmount).toFixed(2)}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-5">
          <h2 className="text-lg font-semibold">Debts</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (personName && Number(debtAmount) > 0) addDebt.mutate();
            }}
            className="mt-4 flex flex-wrap gap-2"
          >
            <input
              placeholder="Person"
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              className="flex-1 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
            />
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              className="rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
            >
              <option value="LENT">Lent</option>
              <option value="BORROWED">Borrowed</option>
            </select>
            <input
              type="number"
              placeholder="Amount"
              value={debtAmount}
              onChange={(e) => setDebtAmount(e.target.value)}
              className="w-24 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
            />
            <SpotlightButton type="submit">Add</SpotlightButton>
          </form>
          <ul className="mt-4 divide-y divide-neutral-800 text-sm">
            {debtsData?.debts?.map((d) => (
              <li key={d.id} className="flex justify-between py-2.5">
                <div>
                  <p className="font-medium">{d.personName}</p>
                  <p className="text-xs text-neutral-400">{d.direction}</p>
                </div>
                <span className="font-semibold">
                  ${Number(d.amount).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </AppShell>
  );
}
