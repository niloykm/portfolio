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
  wordmarkClassName = "text-[14px] sm:text-[15px]",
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
      <path
        d="M2 10H8V30H2Z"
        fill="var(--nil-primary)"
        data-logo-monogram="true"
        data-monogram-part="left-pillar"
      />
      <path
        d="M2 2H12L22 12V20.5L9.5 8H2Z"
        fill="var(--nil-primary)"
        data-logo-monogram="true"
        data-monogram-part="upper-diagonal"
      />
      <path
        d="M10 11.5L22.5 24H30V30H20L10 20Z"
        fill="var(--nil-primary)"
        data-logo-monogram="true"
        data-monogram-part="lower-diagonal"
      />
      <path
        d="M24 2H30V22H24Z"
        fill="var(--nil-primary)"
        data-logo-monogram="true"
        data-monogram-part="right-pillar"
      />
    </svg>
  );

  if (!showWordmark) {
    return mark;
  }

  return (
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 shrink-0 ${className}`.trim()}>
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
