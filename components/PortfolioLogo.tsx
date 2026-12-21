export interface PortfolioLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
  wordmarkClassName?: string;
}

export default function PortfolioLogo({
  size = 24,
  showWordmark = false,
  className = "",
  wordmarkClassName = "text-[15px]",
}: PortfolioLogoProps) {
  const mark = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      data-logo-mark="true"
      aria-hidden={showWordmark ? true : undefined}
      role={showWordmark ? undefined : "img"}
      aria-label={showWordmark ? undefined : "NILOY.KM"}
      className={showWordmark ? "shrink-0" : `shrink-0 ${className}`.trim()}
    >
      <rect
        x="2.5"
        y="2.5"
        width="27"
        height="27"
        stroke="var(--ink-secondary-muted)"
        strokeWidth="1.5"
      />
      <path
        d="M9.5 23V9.5L22.5 22.5"
        stroke="var(--nil-primary)"
        strokeWidth="2.25"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <line
        x1="22.5"
        y1="9"
        x2="22.5"
        y2="17.5"
        stroke="var(--ink-secondary)"
        strokeWidth="2.25"
        strokeLinecap="square"
      />
    </svg>
  );

  if (!showWordmark) {
    return mark;
  }

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`.trim()}>
      {mark}
      <span
        data-wordmark="true"
        className={`font-display font-bold tracking-[0.02em] leading-none whitespace-nowrap ${wordmarkClassName}`.trim()}
      >
        <span data-wordmark-part="nil" className="text-[var(--nil-primary)]">
          NIL
        </span>
        <span data-wordmark-part="oy" className="text-[var(--ink-secondary)]">
          OY
        </span>
        <span
          data-wordmark-part="km"
          className="text-[var(--ink-secondary-muted)]"
        >
          .KM
        </span>
      </span>
    </span>
  );
}
