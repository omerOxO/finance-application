import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiFetch } from '../lib/api';
import { AppShell } from '../components/AppShell';
import { BrandLoader } from '../components/BrandMark';
import { SpotlightButton } from '../components/ui/SpotlightButton';

const txSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  type: z.enum(['INCOME', 'EXPENSE', 'TRANSFER']),
  amount: z.coerce.number().positive('Amount must be > 0'),
  accountId: z.string().uuid('Select an account'),
  receivingAccountId: z.string().optional(),
  categoryId: z.string().optional(),
  notes: z.string().optional(),
});

export function TransactionsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);

  const { data: accountsData } = useQuery({
    queryKey: ['accounts'],
    queryFn: () => apiFetch('/accounts'),
  });
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiFetch('/categories'),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['transactions', { search, typeFilter, page }],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), limit: '15' });
      if (search) params.set('search', search);
      if (typeFilter) params.set('type', typeFilter);
      return apiFetch(`/transactions?${params.toString()}`);
    },
  });

  const {
    register,
    watch,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(txSchema),
    defaultValues: { type: 'EXPENSE', title: '', amount: '' },
  });

  const txType = watch('type');

  const createMutation = useMutation({
    mutationFn: (vals) =>
      apiFetch('/transactions', {
        method: 'POST',
        body: JSON.stringify({
          ...vals,
          receivingAccountId:
            vals.type === 'TRANSFER' && vals.receivingAccountId
              ? vals.receivingAccountId
              : null,
          categoryId: vals.categoryId || null,
        }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['accounts'] });
      qc.invalidateQueries({ queryKey: ['stats-summary'] });
      reset();
      setShowForm(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiFetch(`/transactions/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['accounts'] });
      qc.invalidateQueries({ queryKey: ['stats-summary'] });
    },
  });

  return (
    <AppShell
      title="Transactions"
      actions={
        <SpotlightButton onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Cancel' : 'Add Transaction'}
        </SpotlightButton>
      }
    >
      {showForm && (
        <form
          onSubmit={handleSubmit((vals) => createMutation.mutate(vals))}
          className="mb-6 grid gap-4 rounded-xl border border-neutral-800 bg-neutral-900 p-5 sm:grid-cols-3"
        >
          <div>
            <label className="block text-xs text-neutral-400">Title</label>
            <input
              {...register('title')}
              className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-400">{errors.title.message}</p>
            )}
          </div>
          <div>
            <label className="block text-xs text-neutral-400">Type</label>
            <select
              {...register('type')}
              className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
            >
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
              <option value="TRANSFER">Transfer</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-neutral-400">Amount</label>
            <input
              type="number"
              step="0.01"
              {...register('amount')}
              className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
            />
            {errors.amount && (
              <p className="mt-1 text-xs text-red-400">{errors.amount.message}</p>
            )}
          </div>
          <div>
            <label className="block text-xs text-neutral-400">Account</label>
            <select
              {...register('accountId')}
              className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
            >
              <option value="">Select account...</option>
              {accountsData?.accounts?.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.currencyCode})
                </option>
              ))}
            </select>
          </div>
          {txType === 'TRANSFER' ? (
            <div>
              <label className="block text-xs text-neutral-400">
                Receiving Account
              </label>
              <select
                {...register('receivingAccountId')}
                className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
              >
                <option value="">Select destination...</option>
                {accountsData?.accounts?.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-xs text-neutral-400">Category</label>
              <select
                {...register('categoryId')}
                className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
              >
                <option value="">Uncategorized</option>
                {categoriesData?.categories?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="flex items-end justify-end">
            <SpotlightButton type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Saving...' : 'Save'}
            </SpotlightButton>
          </div>
        </form>
      )}

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search title or notes..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full max-w-xs rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-white"
        />
        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-white"
        >
          <option value="">All types</option>
          <option value="INCOME">Income</option>
          <option value="EXPENSE">Expense</option>
          <option value="TRANSFER">Transfer</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <BrandLoader />
        </div>
      ) : !data?.transactions?.length ? (
        <p className="text-sm text-neutral-500">No transactions found.</p>
      ) : (
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/50">
          <ul className="divide-y divide-neutral-800">
            {data.transactions.map((t) => (
              <li
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm"
              >
                <div>
                  <p className="font-medium text-white">{t.title}</p>
                  <p className="text-xs text-neutral-400">
                    {t.account?.name}
                    {t.receivingAccount ? ` → ${t.receivingAccount.name}` : ''}
                    {t.category ? ` • ${t.category.name}` : ''} •{' '}
                    {new Date(t.date).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={
                      t.type === 'INCOME'
                        ? 'font-semibold text-emerald-400'
                        : t.type === 'TRANSFER'
                          ? 'font-semibold text-brand-yellow'
                          : 'font-semibold text-neutral-200'
                    }
                  >
                    {t.type === 'INCOME' ? '+' : t.type === 'EXPENSE' ? '-' : ''}$
                    {Number(t.amount).toFixed(2)}
                  </span>
                  <button
                    onClick={() => deleteMutation.mutate(t.id)}
                    className="text-xs text-red-400 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-neutral-800 px-5 py-3 text-xs text-neutral-400">
            <span>
              Page {data.page} • {data.total} total
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded border border-neutral-800 px-2.5 py-1 disabled:opacity-40"
              >
                Prev
              </button>
              <button
                disabled={page * data.limit >= data.total}
                onClick={() => setPage((p) => p + 1)}
                className="rounded border border-neutral-800 px-2.5 py-1 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
