import { useState } from 'react';

export function OutlineCards({ items }) {
  const [active, setActive] = useState(null);

  return (
    <div
      className="grid gap-4 sm:grid-cols-3"
      onMouseLeave={() => setActive(null)}
    >
      {items.map((item, idx) => (
        <div
          key={item.title}
          onMouseEnter={() => setActive(idx)}
          className={`rounded-xl border p-5 transition-all duration-200 ${
            active === idx
              ? 'border-brand-yellow bg-neutral-900 shadow-lg shadow-brand-yellow/5'
              : 'border-neutral-800 bg-neutral-900/70'
          }`}
        >
          <p className="text-xs font-medium uppercase tracking-wider text-neutral-400">
            {item.title}
          </p>
          <p className="mt-2 text-2xl font-bold text-white">{item.value}</p>
          {item.subtitle && (
            <p className="mt-1 text-xs text-brand-yellow">{item.subtitle}</p>
          )}
        </div>
      ))}
    </div>
  );
}
