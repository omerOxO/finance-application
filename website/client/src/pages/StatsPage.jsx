import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiFetch } from '../lib/api';
import { AppShell } from '../components/AppShell';

export function StatsPage() {
  const { data: summary } = useQuery({
    queryKey: ['stats-summary'],
    queryFn: () => apiFetch('/stats/summary'),
  });

  const chartData = [
    { name: 'Income', amount: Number(summary?.totalIncome || 0) },
    { name: 'Expenses', amount: Number(summary?.totalExpense || 0) },
    { name: 'Cashflow', amount: Number(summary?.cashflow || 0) },
  ];

  return (
    <AppShell title="Stats & Reports">
      <div className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-6">
        <h2 className="text-lg font-semibold">Cashflow Overview</h2>
        <div className="mt-6 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" stroke="#a3a3a3" fontSize={12} />
              <YAxis stroke="#a3a3a3" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#171717',
                  border: '1px solid #262626',
                  borderRadius: '8px',
                }}
              />
              <Bar dataKey="amount" fill="#FFE733" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AppShell>
  );
}
