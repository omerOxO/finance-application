import { useRef, useState } from 'react';
import { motion } from 'motion/react';

export function SlideTabs({ items, selected, onChange }) {
  const [position, setPosition] = useState({ left: 0, width: 0, opacity: 0 });

  return (
    <ul
      onMouseLeave={() => setPosition((pv) => ({ ...pv, opacity: 0 }))}
      className="relative flex w-fit rounded-full border border-neutral-800 bg-neutral-900 p-1"
    >
      {items.map((item) => (
        <Tab
          key={item}
          active={selected === item}
          setPosition={setPosition}
          onClick={() => onChange(item)}
        >
          {item}
        </Tab>
      ))}
      <motion.li
        animate={position}
        className="absolute z-0 h-8 rounded-full bg-brand-yellow"
      />
    </ul>
  );
}

function Tab({ children, active, setPosition, onClick }) {
  const ref = useRef(null);
  return (
    <li
      ref={ref}
      onClick={onClick}
      onMouseEnter={() => {
        if (!ref.current) return;
        const { width } = ref.current.getBoundingClientRect();
        setPosition({ left: ref.current.offsetLeft, width, opacity: 1 });
      }}
      className={`relative z-10 cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors ${
        active
          ? 'bg-brand-yellow text-brand-ink'
          : 'text-neutral-300 hover:text-white'
      }`}
    >
      {children}
    </li>
  );
}
