import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiFetch } from '../lib/api';
import { AppShell } from '../components/AppShell';
import { BrandLoader } from '../components/BrandMark';
import { SpotlightButton } from '../components/ui/SpotlightButton';

const accountSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  type: z.enum(['NORMAL', 'SAVING', 'INVESTMENT', 'CREDIT_CARD']),
  currencyCode: z.string().length(3),
  balance: z.coerce.number(),
});

export function AccountsPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['accounts'],
    queryFn: () => apiFetch('/accounts'),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(accountSchema),
    defaultValues: { name: '', type: 'NORMAL', currencyCode: 'USD', balance: 0 },
  });

  const createMutation = useMutation({
    mutationFn: (payload) =>
      apiFetch('/accounts', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounts'] });
      qc.invalidateQueries({ queryKey: ['stats-summary'] });
      reset();
      setShowForm(false);
    },
  });

  const archiveMutation = useMutation({
    mutationFn: ({ id, isArchived }) =>
      apiFetch(`/accounts/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isArchived }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['accounts'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiFetch(`/accounts/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounts'] });
      qc.invalidateQueries({ queryKey: ['stats-summary'] });
    },
  });

  return (
    <AppShell
      title="Accounts"
      actions={
        <SpotlightButton onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Cancel' : 'Add Account'}
        </SpotlightButton>
      }
    >
      {showForm && (
        <form
          onSubmit={handleSubmit((vals) => createMutation.mutate(vals))}
          className="mb-6 grid gap-4 rounded-xl border border-neutral-800 bg-neutral-900 p-5 sm:grid-cols-4"
        >
          <div>
            <label className="block text-xs text-neutral-400">Name</label>
            <input
              {...register('name')}
              className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>
            )}
          </div>
          <div>
            <label className="block text-xs text-neutral-400">Type</label>
            <select
              {...register('type')}
              className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
            >
              <option value="NORMAL">Normal</option>
              <option value="SAVING">Saving</option>
              <option value="INVESTMENT">Investment</option>
              <option value="CREDIT_CARD">Credit Card</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-neutral-400">Currency</label>
            <input
              {...register('currencyCode')}
              maxLength={3}
              className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm uppercase text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-400">Initial Balance</label>
            <input
              type="number"
              step="0.01"
              {...register('balance')}
              className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="sm:col-span-4 flex justify-end">
            <SpotlightButton type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Saving...' : 'Save Account'}
            </SpotlightButton>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <BrandLoader />
        </div>
      ) : error ? (
        <p className="text-sm text-red-400">{error.message}</p>
      ) : !data?.accounts?.length ? (
        <p className="text-sm text-neutral-500">No accounts yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.accounts.map((acc) => (
            <div
              key={acc.id}
              className="flex flex-col justify-between rounded-xl border border-neutral-800 bg-neutral-900/60 p-5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand-yellow">
                    {acc.type}
                  </span>
                  {acc.isArchived && (
                    <span className="rounded bg-neutral-800 px-2 py-0.5 text-[10px] text-neutral-400">
                      Archived
                    </span>
                  )}
                </div>
                <h2 className="mt-2 text-lg font-bold text-white">{acc.name}</h2>
                <p className="mt-1 text-2xl font-bold text-neutral-100">
                  {acc.currencyCode} {Number(acc.balance).toFixed(2)}
                </p>
              </div>
              <div className="mt-4 flex gap-2 border-t border-neutral-800 pt-3 text-xs">
                <button
                  onClick={() =>
                    archiveMutation.mutate({
                      id: acc.id,
                      isArchived: !acc.isArchived,
                    })
                  }
                  className="rounded border border-neutral-800 px-2.5 py-1 text-neutral-300 hover:border-neutral-600"
                >
                  {acc.isArchived ? 'Unarchive' : 'Archive'}
                </button>
                <button
                  onClick={() => deleteMutation.mutate(acc.id)}
                  className="rounded border border-red-500/30 px-2.5 py-1 text-red-400 hover:bg-red-500/10"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
