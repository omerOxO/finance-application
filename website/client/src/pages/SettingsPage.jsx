import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { AppShell } from '../components/AppShell';
import { SpotlightButton } from '../components/ui/SpotlightButton';

export function SettingsPage() {
  const { user } = useAuth();
  const { data: currenciesData } = useQuery({
    queryKey: ['currencies'],
    queryFn: () => apiFetch('/currencies'),
  });

  const handleExportJson = async () => {
    const data = await apiFetch('/export/json');
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'finapp-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell title="Settings">
      <div className="space-y-6">
        <section className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-5">
          <h2 className="text-lg font-semibold">Profile</h2>
          <p className="mt-2 text-sm text-neutral-300">Name: {user?.name}</p>
          <p className="text-sm text-neutral-400">Email: {user?.email}</p>
          <p className="text-sm text-neutral-400">
            Base Currency: {user?.baseCurrency}
          </p>
        </section>

        <section className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-5">
          <h2 className="text-lg font-semibold">Data Export</h2>
          <p className="mt-1 text-xs text-neutral-400">
            Download your accounts, transactions, budgets, goals, and debts.
          </p>
          <div className="mt-4 flex gap-3">
            <SpotlightButton onClick={handleExportJson}>
              Export JSON
            </SpotlightButton>
          </div>
        </section>

        <section className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-5">
          <h2 className="text-lg font-semibold">Supported Currencies</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {currenciesData?.currencies?.map((c) => (
              <span
                key={c.code}
                className="rounded-lg border border-neutral-800 px-3 py-1.5 text-xs"
              >
                {c.code} ({c.symbol}) — {c.name}
              </span>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
