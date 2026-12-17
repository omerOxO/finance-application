import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../lib/api';
import { AppShell } from '../components/AppShell';
import { SpotlightButton } from '../components/ui/SpotlightButton';

export function CategoriesTagsPage() {
  const qc = useQueryClient();
  const [catName, setCatName] = useState('');
  const [catType, setCatType] = useState('EXPENSE');
  const [tagName, setTagName] = useState('');

  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiFetch('/categories'),
  });
  const { data: tagData } = useQuery({
    queryKey: ['tags'],
    queryFn: () => apiFetch('/tags'),
  });

  const addCategory = useMutation({
    mutationFn: () =>
      apiFetch('/categories', {
        method: 'POST',
        body: JSON.stringify({ name: catName, type: catType }),
      }),
    onSuccess: () => {
      setCatName('');
      qc.invalidateQueries({ queryKey: ['categories'] });
    },
  });

  const addTag = useMutation({
    mutationFn: () =>
      apiFetch('/tags', {
        method: 'POST',
        body: JSON.stringify({ name: tagName }),
      }),
    onSuccess: () => {
      setTagName('');
      qc.invalidateQueries({ queryKey: ['tags'] });
    },
  });

  return (
    <AppShell title="Categories & Tags">
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-5">
          <h2 className="text-lg font-semibold">Categories</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (catName.trim()) addCategory.mutate();
            }}
            className="mt-4 flex gap-2"
          >
            <input
              placeholder="Category name"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              className="flex-1 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
            />
            <select
              value={catType}
              onChange={(e) => setCatType(e.target.value)}
              className="rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
            >
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </select>
            <SpotlightButton type="submit">Add</SpotlightButton>
          </form>
          <ul className="mt-4 divide-y divide-neutral-800 text-sm">
            {catData?.categories?.map((c) => (
              <li key={c.id} className="flex justify-between py-2.5">
                <span>{c.name}</span>
                <span className="text-xs text-neutral-400">{c.type}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-5">
          <h2 className="text-lg font-semibold">Tags</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (tagName.trim()) addTag.mutate();
            }}
            className="mt-4 flex gap-2"
          >
            <input
              placeholder="Tag name"
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              className="flex-1 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-white"
            />
            <SpotlightButton type="submit">Add</SpotlightButton>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            {tagData?.tags?.map((t) => (
              <span
                key={t.id}
                className="rounded-full border border-neutral-700 bg-neutral-900 px-3 py-1 text-xs text-neutral-200"
              >
                #{t.name}
              </span>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
