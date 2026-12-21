export interface PortfolioLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export default function PortfolioLogo({
  size = 24,
  showWordmark = false,
  className = "",
}: PortfolioLogoProps) {
  const mark = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      aria-hidden={showWordmark ? true : undefined}
      role={showWordmark ? undefined : "img"}
      aria-label={showWordmark ? undefined : "NILOY.KM"}
      className={showWordmark ? "shrink-0" : `shrink-0 ${className}`.trim()}
    >
      <path
        d="M4 4 H10 L28 28 H20.5 L10 14 V28 H4 Z"
        fill="var(--ink-primary)"
      />
      <path d="M22 4 H28 V22 L22 14 Z" fill="var(--accent)" />
    </svg>
  );

  if (!showWordmark) {
    return mark;
  }

  return (
    <span className={`inline-flex items-center gap-2 shrink-0 ${className}`.trim()}>
      {mark}
      <span className="font-display text-[15px] font-bold tracking-[-0.03em] leading-none text-[var(--ink-primary)] whitespace-nowrap">
        <span className="text-brand-nil">NIL</span>
        <span className="text-[var(--ink-primary)]">OY</span>
        <span className="text-[var(--accent)]">.KM</span>
      </span>
    </span>
  );
}
