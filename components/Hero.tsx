"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDownRight, Check, Copy, Download } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { ClipRevealImage, HairlineRule, MaskedText } from "@/components/motion";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

const CONTACT_EMAIL = "niloykumarmohonta@gmail.com";

export interface HeroProps {
  liveAppCount?: number;
}

export default function Hero({ liveAppCount = 19 }: HeroProps) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const [copied, setCopied] = useState(false);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const handleExploreWork = () => {
    scrollTo("#work", {
      immediate: Boolean(shouldReduceMotion),
      offset: -56,
    });
  };

  const handleCopyEmail = async () => {
    let didCopy = false;

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        didCopy = true;
      }
    } catch {
      didCopy = false;
    }

    if (!didCopy && typeof document !== "undefined") {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = CONTACT_EMAIL;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        didCopy = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        didCopy = false;
      }
    }

    if (didCopy) {
      setCopied(true);
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = setTimeout(() => {
        setCopied(false);
      }, 2400);
    }
  };

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="bg-[var(--bg-paper)] text-[var(--ink-primary)] border-b border-[var(--border-hairline)]"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 pt-6 pb-8 md:pt-8 md:pb-10 lg:pt-10 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 8 Columns: Status, Mobile Side-by-Side Portrait + Name, Statement, Thesis & Action Bar */}
          <div className="lg:col-span-8 lg:pr-10 xl:pr-14 pb-6 lg:pb-0 flex flex-col justify-between">
            <div>
              {/* Status Bar */}
              <div className="flex items-center justify-between gap-4 mb-4 lg:mb-6">
                <div className="inline-flex items-center gap-2.5">
                  <span
                    className="inline-block h-2 w-2 rounded-full bg-[var(--accent)] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-secondary)]">
                    <span className="lg:hidden">
                      AVAILABLE · DHAKA, BD (GMT+6)
                    </span>
                    <span className="hidden lg:inline">
                      FULL-STACK SOFTWARE ENGINEER · DHAKA, BD (GMT+6)
                    </span>
                  </span>
                </div>
                <span className="hidden sm:inline font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums">
                  00 / DOSSIER
                </span>
              </div>

              {/* Mobile Side-by-Side Portrait + Identity Header; Desktop Full Monumental Title */}
              <div className="flex items-center gap-4 sm:gap-5 lg:block">
                <div className="lg:hidden relative w-[88px] sm:w-[112px] aspect-[4/5] shrink-0 p-1 bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
                  <div className="relative h-full w-full overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                    <Image
                      src="/assets/niloy-portrait.webp"
                      alt="Portrait of Niloy Kumar Mohonta, Full-Stack Software Engineer"
                      fill
                      priority
                      sizes="(max-width: 1023px) 112px, 1px"
                      className="object-cover object-top dark:brightness-[0.92] dark:contrast-[1.06]"
                    />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <MaskedText
                    as="h1"
                    id="hero-heading"
                    immediate
                    className="editorial-h1 font-display font-bold text-[var(--ink-primary)]"
                    lines={["Niloy Kumar", "Mohonta"]}
                  />
                  <p className="lg:hidden mt-1.5 font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.06em] text-[var(--ink-secondary)]">
                    Full-Stack Software Engineer · ScholarPASS
                  </p>
                </div>
              </div>

              {/* Newsreader Italic Editorial Statement */}
              <p className="mt-4 lg:mt-5 font-serif italic text-[clamp(1.125rem,1.85vw,1.625rem)] leading-[1.3] tracking-[-0.01em] text-[var(--ink-primary)] max-w-[44ch]">
                Full-Stack Software Engineer — shipping production SaaS, RBAC
                auth engines &amp; high-throughput web systems.
              </p>

              {/* Architectural Hairline Divider */}
              <HairlineRule immediate delay={0.2} className="my-4 lg:my-6" />

              {/* Crisp 2-Sentence Engineering Thesis */}
              <p className="text-[0.9375rem] sm:text-[1rem] leading-[1.58] max-w-[60ch] text-[var(--ink-secondary)] font-normal">
                Engineering full-stack production web applications with Next.js,
                TypeScript, Node.js/NestJS, PostgreSQL, and MongoDB across
                edtech, travel, and enterprise domains. Currently building
                scalable systems at ScholarPASS — previously improving
                TripBooking.ai LCP from{" "}
                <span className="font-mono text-[0.92em] text-[var(--ink-primary)] tabular-nums">
                  3.2s → 1.5s
                </span>{" "}
                through disciplined architecture and frontend optimization.
              </p>
            </div>

            {/* Hairline-Bordered Action Bar */}
            <div className="mt-5 lg:mt-7">
              <div className="grid grid-cols-2 sm:inline-flex sm:flex-row items-stretch gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
                <button
                  type="button"
                  onClick={handleExploreWork}
                  className="min-h-[48px] px-4 sm:px-6 py-3 inline-flex items-center justify-center gap-2 bg-[var(--ink-primary)] text-[var(--bg-paper)] hover:bg-[var(--accent)] active:scale-[0.98] transition-[background-color,color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
                >
                  <span>Explore Work</span>
                  <ArrowDownRight
                    className="w-3.5 h-3.5 shrink-0"
                    strokeWidth={1.25}
                    aria-hidden="true"
                  />
                </button>

                <a
                  href="/niloy.pdf"
                  download="Niloy_Kumar_Mohonta_Resume.pdf"
                  aria-label="Download Resume PDF"
                  className="min-h-[48px] px-4 sm:px-5 py-3 inline-flex items-center justify-center gap-2 bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)] active:scale-[0.98] transition-[background-color,color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
                >
                  <span className="sm:hidden">Resume PDF</span>
                  <span className="hidden sm:inline">Download Resume</span>
                  <Download
                    className="w-3.5 h-3.5 shrink-0"
                    strokeWidth={1.25}
                    aria-hidden="true"
                  />
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={
                    copied
                      ? "Email copied: niloykumarmohonta@gmail.com"
                      : "Copy email address niloykumarmohonta@gmail.com"
                  }
                  className="col-span-2 sm:col-span-1 min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)] active:scale-[0.98] transition-[background-color,color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
                >
                  <span>{copied ? "Email Copied" : "Copy Email"}</span>
                  {copied ? (
                    <Check
                      className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]"
                      strokeWidth={1.25}
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy
                      className="w-3.5 h-3.5 shrink-0"
                      strokeWidth={1.25}
                      aria-hidden="true"
                    />
                  )}
                </button>
              </div>

              <span className="sr-only" role="status" aria-live="polite">
                {copied
                  ? "Email address niloykumarmohonta@gmail.com copied to clipboard."
                  : ""}
              </span>
            </div>
          </div>

          {/* Right 4 Columns: Desktop Studio Dossier Frame & Ruled Metadata Ledger */}
          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)] pt-6 lg:pt-0 lg:pl-10 xl:pl-12">
            <div className="flex flex-col gap-4 h-full">
              <div className="hidden lg:block p-2 bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
                <ClipRevealImage
                  src="/assets/niloy-portrait.webp"
                  alt="Portrait of Niloy Kumar Mohonta, Full-Stack Software Engineer"
                  aspectClassName="aspect-[4/5]"
                  immediate
                  priority
                  parallax
                  delay={0.12}
                  sizes="(min-width: 1024px) 28vw, 1px"
                  className="border border-[var(--border-hairline)]"
                  imageClassName="object-cover object-top dark:brightness-[0.92] dark:contrast-[1.06]"
                />
              </div>

              <dl
                aria-label="Engineer metadata dossier"
                className="grid grid-cols-2 lg:grid-cols-1 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]"
              >
                <div className="bg-[var(--bg-surface)] px-3.5 py-2.5 lg:px-4 lg:py-3 flex flex-col lg:flex-row lg:items-baseline justify-between gap-1 lg:gap-4 font-mono text-[12px] uppercase tracking-[0.08em]">
                  <dt className="text-[var(--ink-muted)] shrink-0">ROLE</dt>
                  <dd className="text-[var(--ink-primary)] lg:text-right">
                    SCHOLARPASS
                  </dd>
                </div>

                <div className="bg-[var(--bg-surface)] px-3.5 py-2.5 lg:px-4 lg:py-3 flex flex-col lg:flex-row lg:items-baseline justify-between gap-1 lg:gap-4 font-mono text-[12px] uppercase tracking-[0.08em]">
                  <dt className="text-[var(--ink-muted)] shrink-0">
                    EDUCATION
                  </dt>
                  <dd className="text-[var(--ink-primary)] lg:text-right">
                    B.SC. CSE @ DIU — IN PROGRESS
                  </dd>
                </div>

                <div className="bg-[var(--bg-surface)] px-3.5 py-2.5 lg:px-4 lg:py-3 flex flex-col lg:flex-row lg:items-baseline justify-between gap-1 lg:gap-4 font-mono text-[12px] uppercase tracking-[0.08em]">
                  <dt className="text-[var(--ink-muted)] shrink-0">
                    EXPERIENCE
                  </dt>
                  <dd className="text-[var(--ink-primary)] tabular-nums lg:text-right">
                    3+ YRS
                  </dd>
                </div>

                <div className="bg-[var(--bg-surface)] px-3.5 py-2.5 lg:px-4 lg:py-3 flex flex-col lg:flex-row lg:items-baseline justify-between gap-1 lg:gap-4 font-mono text-[12px] uppercase tracking-[0.08em]">
                  <dt className="text-[var(--ink-muted)] shrink-0">
                    LIVE APPS
                  </dt>
                  <dd className="text-[var(--ink-primary)] tabular-nums lg:text-right">
                    {liveAppCount}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
