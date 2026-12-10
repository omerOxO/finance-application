import { motion } from 'motion/react';
import { useEffect, useRef } from 'react';

export function SpotlightButton({
  children,
  onClick,
  type = 'button',
  className = '',
  disabled = false,
}) {
  const btnRef = useRef(null);
  const spanRef = useRef(null);

  useEffect(() => {
    const btn = btnRef.current;
    if (!btn) return;

    const handleMouseMove = (e) => {
      const { width } = e.currentTarget.getBoundingClientRect();
      const left = `${(e.offsetX / width) * 100}%`;
      spanRef.current?.animate({ left }, { duration: 250, fill: 'forwards' });
    };

    const handleMouseLeave = () => {
      spanRef.current?.animate(
        { left: '50%' },
        { duration: 100, fill: 'forwards' },
      );
    };

    btn.addEventListener('mousemove', handleMouseMove);
    btn.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      btn.removeEventListener('mousemove', handleMouseMove);
      btn.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <motion.button
      whileTap={{ scale: 0.985 }}
      ref={btnRef}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`relative overflow-hidden rounded-lg bg-brand-yellow px-5 py-2.5 text-sm font-semibold text-brand-ink transition hover:brightness-95 disabled:opacity-50 ${className}`}
    >
      <span className="relative z-10">{children}</span>
      <span
        ref={spanRef}
        className="pointer-events-none absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/30"
      />
    </motion.button>
  );
}
