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
        width="32"
        height="32"
        fill="var(--nil-primary)"
        data-logo-tile="true"
      />
      <path
        d="M6 26V6H10L22 20V6H26V26H22L10 12V26Z"
        fill="var(--bg-paper)"
        data-logo-monogram="true"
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
