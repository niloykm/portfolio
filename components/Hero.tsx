"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, Check, Copy, Download } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { ClipRevealImage, HairlineRule, MaskedText } from "@/components/motion";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useDhakaTime } from "@/lib/useDhakaTime";

const CONTACT_EMAIL = "niloykumarmohonta@gmail.com";

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const { mounted, timeString } = useDhakaTime();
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
    const target =
      typeof document !== "undefined" && document.getElementById("projects")
        ? "#projects"
        : "#work";
    scrollTo(target, {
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
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 pt-10 pb-14 md:pt-14 md:pb-20 lg:pt-14 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 8 Columns: Availability, Editorial Headline, Thesis, Action Bar */}
          <div className="lg:col-span-8 lg:pr-10 xl:pr-14 pb-12 lg:pb-0 flex flex-col justify-between">
            <div>
              {/* Availability Bar */}
              <div className="flex items-center justify-between gap-4 mb-7 md:mb-9">
                <div className="inline-flex items-center gap-2.5">
                  <span
                    className="inline-block h-2 w-2 rounded-full bg-[var(--accent)] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-secondary)]">
                    OPEN TO FULL-STACK &amp; FRONTEND ROLES
                  </span>
                </div>
                <span className="hidden sm:inline font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums">
                  00 / DOSSIER
                </span>
              </div>

              {/* Display Title */}
              <MaskedText
                as="h1"
                id="hero-heading"
                immediate
                className="editorial-h1 font-normal text-[var(--ink-primary)]"
                lines={[
                  "Full-Stack",
                  "Web Systems,",
                  <span key="line-3">
                    Built <em className="italic">to Last.</em>
                  </span>,
                ]}
              />

              {/* Architectural Hairline Divider */}
              <HairlineRule immediate delay={0.2} className="my-7 md:my-9" />

              {/* Concise 2-Sentence Engineering Thesis */}
              <p className="text-[clamp(1.0625rem,1.35vw,1.25rem)] leading-[1.55] max-w-[60ch] text-[var(--ink-secondary)] font-normal">
                I’m Niloy Kumar Mohonta, a Full-Stack Software Engineer at
                ScholarPASS building production web applications with Next.js,
                TypeScript, Node.js/NestJS, PostgreSQL, and MongoDB. Focused on
                predictable architecture and measurable frontend speed —
                including reducing TripBooking.ai LCP from{" "}
                <span className="font-mono text-[0.9em] text-[var(--ink-primary)] tabular-nums">
                  3.2s → 1.5s
                </span>
                .
              </p>
            </div>

            {/* Hairline-Bordered Action Bar */}
            <div className="mt-8 md:mt-10">
              <div className="flex flex-col sm:flex-row sm:inline-flex items-stretch border border-[var(--border-hairline)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-hairline)] bg-[var(--bg-paper)]">
                <button
                  type="button"
                  onClick={handleExploreWork}
                  className="min-h-[48px] px-6 py-3 inline-flex items-center justify-center gap-2.5 bg-[var(--ink-primary)] text-[var(--bg-paper)] hover:bg-[var(--accent)] active:scale-[0.98] transition-[background-color,color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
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
                  className="min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)] active:scale-[0.98] transition-[background-color,color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
                >
                  <span>Download Resume</span>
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
                  className="min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)] active:scale-[0.98] transition-[background-color,color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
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

          {/* Right 4 Columns: 4:5 Studio Dossier Frame & Ruled Metadata Ledger */}
          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)] pt-10 lg:pt-0 lg:pl-10 xl:pl-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-6 lg:gap-5 items-start h-full">
              <ClipRevealImage
                src="/assets/editorial/dossier-relief.webp"
                alt="Architectural paper relief with matte black scale ruler and vermilion reference line"
                aspectClassName="aspect-[4/5]"
                immediate
                priority
                delay={0.12}
                sizes="(min-width: 1024px) 32vw, (min-width: 768px) 44vw, 92vw"
                className="border border-[var(--border-hairline)]"
              />

              <dl
                aria-label="Engineer metadata dossier"
                className="border-t border-b border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]"
              >
                <div className="py-3 flex items-baseline justify-between gap-4 font-mono text-[12px] uppercase tracking-[0.08em]">
                  <dt className="text-[var(--ink-muted)] shrink-0">
                    DHAKA, BD · GMT+6
                  </dt>
                  <dd className="text-[var(--ink-primary)] tabular-nums text-right">
                    {mounted && timeString ? timeString : "--:--:-- --"}
                  </dd>
                </div>

                <div className="py-3 flex items-baseline justify-between gap-4 font-mono text-[12px] uppercase tracking-[0.08em]">
                  <dt className="text-[var(--ink-muted)] shrink-0">ROLE</dt>
                  <dd className="text-[var(--ink-primary)] text-right">
                    SCHOLARPASS
                  </dd>
                </div>

                <div className="py-3 flex items-baseline justify-between gap-4 font-mono text-[12px] uppercase tracking-[0.08em]">
                  <dt className="text-[var(--ink-muted)] shrink-0">
                    EDUCATION
                  </dt>
                  <dd className="text-[var(--ink-primary)] text-right">
                    B.SC. CSE @ DIU — IN PROGRESS
                  </dd>
                </div>

                <div className="py-3 flex items-baseline justify-between gap-4 font-mono text-[12px] uppercase tracking-[0.08em]">
                  <dt className="text-[var(--ink-muted)] shrink-0">
                    EXPERIENCE
                  </dt>
                  <dd className="text-[var(--ink-primary)] tabular-nums text-right">
                    3+ YRS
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
