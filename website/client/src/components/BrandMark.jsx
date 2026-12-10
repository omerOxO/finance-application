export function BrandLogo({ className = 'h-9 w-9' }) {
  return (
    <img
      src="/logo.svg"
      alt="FinApp logo"
      className={`rounded-lg ${className}`}
    />
  );
}

export function BrandLoader({ size = 48 }) {
  return (
    <div
      className="inline-flex items-center justify-center"
      role="status"
      aria-label="Loading"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 512 512"
        className="animate-spin"
        style={{ animationDuration: '1.6s' }}
      >
        <g transform="translate(256,256)" fill="#FFE733">
          <path d="M -20,-180 A 180,180 0 0,1 162,-78 L 86,-41 A 95,95 0 0,0 -11,-95 Z" />
          <rect x="-5" y="102" width="10" height="78" transform="rotate(-60)" />
          <rect x="-6" y="102" width="12" height="78" transform="rotate(-40)" />
          <rect x="-8" y="102" width="16" height="78" transform="rotate(-20)" />
          <rect x="-10" y="102" width="20" height="78" transform="rotate(0)" />
          <rect x="-12" y="102" width="24" height="78" transform="rotate(20)" />
          <rect x="-14" y="102" width="28" height="78" transform="rotate(42)" />
          <rect x="-16" y="102" width="32" height="78" transform="rotate(66)" />
          <rect x="-18" y="102" width="36" height="78" transform="rotate(92)" />
          <rect x="-20" y="102" width="40" height="78" transform="rotate(118)" />
          <rect x="-22" y="102" width="44" height="78" transform="rotate(144)" />
        </g>
      </svg>
    </div>
  );
}
