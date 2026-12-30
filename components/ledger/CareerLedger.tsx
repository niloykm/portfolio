"use client";

import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import {
  motion,
  useInView,
  useScroll,
  useSpring,
} from "motion/react";
import { HairlineRule, MaskedText } from "@/components/motion";
import SectionRail from "@/components/SectionRail";
import {
  ARROW_NUDGE_Y_DOWN,
  DURATION,
  EASE_OUT,
  PRESS_VARIANTS,
  SPRING_TACTILE,
  useCanHover,
  useIsMobileViewport,
  useReducedMotionSafe,
} from "@/lib/motion";

interface LedgerEntry {
  index: string;
  kind: "role" | "education";
  period: string;
  isCurrent?: boolean;
  role: string;
  organization: string;
  meta: string;
  summary: string;
  stack: readonly string[];
}

const LEDGER_ENTRIES: readonly LedgerEntry[] = [
  {
    index: "01",
    kind: "role",
    period: "11/2025 - Present",
    isCurrent: true,
    role: "Full-Stack Software Engineer",
    organization: "ScholarPASS",
    meta: "Remote · EdTech Platform",
    summary:
      "Engineered compound-indexed MongoDB aggregation pipelines cutting curriculum and catalog query latency by 30%, alongside role-isolated student, sponsor, instructor, and admin LaunchPad portals secured with JWT RBAC and OAuth 2.0 session guards.",
    stack: ["Next.js", "TypeScript", "Node.js", "MongoDB", "OAuth & JWT"],
  },
  {
    index: "02",
    kind: "role",
    period: "01/2026 - 08/2026",
    role: "Frontend Engineer (Contract)",
    organization: "TripBooking.ai",
    meta: "Dhaka, Bangladesh · Travel & AI SaaS",
    summary:
      "Architected multi-vertical travel search, itinerary filtering, and booking interfaces across hotels, flights, and tours; reduced Largest Contentful Paint (LCP) from 3.2s to 1.5s via memoized state selectors and deterministic client caching.",
    stack: ["React.js", "Next.js", "TypeScript", "Tailwind CSS", "REST APIs"],
  },
  {
    index: "03",
    kind: "role",
    period: "04/2025 - 08/2025",
    role: "Frontend Engineer",
    organization: "TutorsPlan",
    meta: "Dhaka, Bangladesh · EdTech SaaS",
    summary:
      "Built interactive tutor scheduling matrices, live analytics dashboards, and reusable accessible UI modules; shipped WCAG AA compliant, zero-CLS responsive layouts across 360px+ mobile and desktop viewports.",
    stack: ["React.js", "Next.js", "TypeScript", "Tailwind CSS", "Zustand"],
  },
  {
    index: "04",
    kind: "education",
    period: "In Progress",
    role: "B.Sc. in Computer Science & Engineering (CSE)",
    organization: "Daffodil International University (DIU)",
    meta: "Dhaka, Bangladesh · Academic Foundation",
    summary:
      "Computer science degree grounded in 200+ C++ algorithmic and data-structure problems alongside relational database schema design, operating systems coursework, and full-stack Next.js capstone engineering.",
    stack: ["C++", "Data Structures", "Algorithms", "Operating Systems", "DBMS"],
  },
];

const ROLE_COUNT = LEDGER_ENTRIES.filter((entry) => entry.kind === "role").length;
const EDU_COUNT = LEDGER_ENTRIES.filter((entry) => entry.kind === "education").length;
const LEDGER_META = `${String(ROLE_COUNT).padStart(2, "0")} ${
  ROLE_COUNT === 1 ? "ROLE" : "ROLES"
} · ${String(EDU_COUNT).padStart(2, "0")} ${
  EDU_COUNT === 1 ? "DEGREE" : "DEGREES"
}`;

interface LedgerMilestoneItemProps {
  entry: LedgerEntry;
  reduceMotion: boolean;
  isMobile: boolean;
}

function LedgerMilestoneItem({
  entry,
  reduceMotion,
  isMobile,
}: LedgerMilestoneItemProps) {
  const itemRef = useRef<HTMLLIElement | null>(null);
  const nodeRef = useRef<HTMLSpanElement | null>(null);

  const [revealed, setRevealed] = useState(false);
  const [ignited, setIgnited] = useState(Boolean(entry.isCurrent));

  const isInView = useInView(itemRef, { once: true, amount: "some" });
  const isNodeInView = useInView(nodeRef, {
    once: true,
    margin: "0px 0px -18% 0px",
  });

  useEffect(() => {
    if (reduceMotion) {
      setRevealed(true);
      setIgnited(true);
      return;
    }
    if (isInView) setRevealed(true);
    if (isNodeInView) setIgnited(true);
  }, [reduceMotion, isInView, isNodeInView]);

  useEffect(() => {
    if ((revealed && ignited) || typeof window === "undefined") return;

    const checkPosition = () => {
      const itemEl = itemRef.current;
      if (itemEl && !revealed) {
        const rect = itemEl.getBoundingClientRect();
        if (
          rect.top <= window.innerHeight + 60 &&
          (rect.height > 0 || rect.bottom <= window.innerHeight + 60)
        ) {
          setRevealed(true);
        }
      }

      const nodeEl = nodeRef.current;
      if (nodeEl && !ignited) {
        const rect = nodeEl.getBoundingClientRect();
        const atBottom =
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 40;
        if (rect.top <= window.innerHeight * 0.82 || atBottom) {
          setIgnited(true);
        }
      }
    };

    checkPosition();
    const rafId = window.requestAnimationFrame(checkPosition);
    window.addEventListener("scroll", checkPosition, { passive: true });
    window.addEventListener("resize", checkPosition, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", checkPosition);
      window.removeEventListener("resize", checkPosition);
    };
  }, [revealed, ignited]);

  const shouldReveal = revealed || reduceMotion || isInView;
  const shouldIgnite = ignited || reduceMotion || isNodeInView;
  const hiddenState = isMobile ? { opacity: 0, y: 10, x: 0 } : { opacity: 0, x: 18, y: 0 };

  return (
    <li
      ref={itemRef}
      data-milestone={entry.index}
      className="group relative pl-5 sm:pl-7 md:pl-10 pb-4 sm:pb-5 last:pb-0"
    >
      {/* Milestone dot anchored on scroll-drawn spine */}
      <motion.span
        ref={nodeRef}
        aria-hidden="true"
        data-milestone-node={entry.index}
        data-node-ignited={shouldIgnite ? "true" : "false"}
        initial={reduceMotion ? { scale: 1 } : { scale: 0.6 }}
        animate={
          reduceMotion
            ? { scale: 1 }
            : shouldIgnite
            ? { scale: [0.6, 1.25, 1] }
            : { scale: 0.6 }
        }
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: DURATION.drawer, times: [0, 0.55, 1], ease: EASE_OUT }
        }
        className={`absolute left-0 top-6 w-2.5 h-2.5 -ml-[4.5px] rounded-full border transition-colors duration-fast ease-ui will-change-transform ${
          shouldIgnite
            ? entry.isCurrent
              ? "bg-[var(--status-live)] border-[var(--status-live)]"
              : "bg-[var(--accent)] border-[var(--accent)]"
            : "bg-[var(--bg-canvas)] border-[var(--border-input)] group-hover:border-[var(--accent)]"
        }`}
      />

      <motion.div
        data-milestone-content={entry.index}
        initial={reduceMotion ? false : hiddenState}
        animate={shouldReveal ? { opacity: 1, x: 0, y: 0 } : hiddenState}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: DURATION.drawer, ease: EASE_OUT }
        }
        className="rounded-xl bg-[var(--bg-raised)] optical-frame p-4 sm:p-5 md:p-6 transition-colors duration-fast ease-ui hover:border-[var(--accent-border)] will-change-transform"
      >
        {/* Mobile stacked eyebrow (full-width h3 below) */}
        <div className="sm:hidden">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span
              className={`font-mono text-[12px] uppercase tracking-[0.08em] tabular-nums shrink-0 ${
                entry.isCurrent
                  ? "text-[var(--accent)] font-medium"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              {entry.index}
            </span>
            <div className="inline-flex items-center gap-1.5 shrink-0">
              {entry.isCurrent && (
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--status-live)] shrink-0"
                  aria-hidden="true"
                />
              )}
              <span
                className={`font-mono text-[11px] uppercase tracking-[0.07em] tabular-nums whitespace-nowrap ${
                  entry.isCurrent
                    ? "text-[var(--accent)] font-medium"
                    : "text-[var(--ink-muted)]"
                }`}
              >
                {entry.period}
              </span>
            </div>
          </div>

          <h3 className="editorial-h3 font-display font-semibold text-[var(--ink-primary)]">
            {entry.role}{" "}
            <span className="text-[var(--ink-secondary)] font-medium">
              @ {entry.organization}
            </span>
          </h3>
        </div>

        {/* Tablet & Desktop side-by-side header (unchanged) */}
        <div className="hidden sm:flex sm:items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-3 min-w-0">
            <span
              className={`font-mono text-[12px] uppercase tracking-[0.08em] tabular-nums shrink-0 ${
                entry.isCurrent
                  ? "text-[var(--accent)] font-medium"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              {entry.index}
            </span>
            <h3 className="editorial-h3 font-display font-semibold text-[var(--ink-primary)]">
              {entry.role}{" "}
              <span className="text-[var(--ink-secondary)] font-medium">
                @ {entry.organization}
              </span>
            </h3>
          </div>

          <div className="inline-flex items-center gap-2 shrink-0">
            {entry.isCurrent && (
              <span
                className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--status-live)] shrink-0"
                aria-hidden="true"
              />
            )}
            <span
              className={`font-mono text-[12px] uppercase tracking-[0.07em] tabular-nums whitespace-nowrap ${
                entry.isCurrent
                  ? "text-[var(--accent)] font-medium"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              {entry.period}
            </span>
          </div>
        </div>

        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          {entry.meta}
        </p>

        <p className="mt-3 text-[0.9375rem] sm:text-[0.95rem] leading-[1.6] text-[var(--ink-secondary)] max-w-[64ch]">
          {entry.summary}
        </p>

        <ul className="mt-4 flex flex-wrap gap-1.5">
          {entry.stack.map((tech) => (
            <li
              key={tech}
              className="px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-hairline)] font-mono text-[11px] text-[var(--ink-secondary)]"
            >
              {tech}
            </li>
          ))}
        </ul>
      </motion.div>
    </li>
  );
}

export default function CareerLedger() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotionSafe();
  const canHover = useCanHover();
  const isMobile = useIsMobileViewport();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 78%", "end 68%"],
  });

  const spineScaleY = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const downloadCvLink = (className = "") => (
    <motion.a
      href="/niloy.pdf"
      download="Niloy_Kumar_Mohonta_Resume.pdf"
      variants={PRESS_VARIANTS}
      initial="rest"
      animate="rest"
      whileHover={canHover && !reduceMotion ? "hover" : undefined}
      whileTap={reduceMotion ? undefined : "tap"}
      transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
      className={`min-h-[44px] px-4 py-2.5 rounded-lg btn-optical inline-flex items-center gap-2 font-mono text-[12px] font-medium uppercase tracking-[0.07em] whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform ${className}`.trim()}
    >
      <span>Download CV</span>
      <motion.span
        variants={ARROW_NUDGE_Y_DOWN}
        className="inline-flex shrink-0 will-change-transform"
        aria-hidden="true"
      >
        <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
      </motion.span>
    </motion.a>
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="bg-[var(--bg-canvas)] text-[var(--ink-primary)] scroll-mt-14"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-5 md:px-10 lg:px-14">
        <HairlineRule />
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-5 md:px-10 lg:px-14 py-12 sm:py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-6 sm:gap-y-8 lg:gap-x-10">
          {/* Sticky Left Architectural Rail */}
          <SectionRail
            index="02"
            label="CAREER LEDGER"
            sectionRef={sectionRef}
            meta={LEDGER_META}
            description="Verified production timelines and computer science foundations without inflated titles."
            hideMobileFooter
            footer={downloadCvLink()}
          />

          {/* Main 9-Column Timeline */}
          <div className="lg:col-span-9 min-w-0">
            <MaskedText
              as="h2"
              id="about-heading"
              className="editorial-h2 font-display font-bold text-[var(--ink-primary)]"
              lines={["Engineering Career Ledger"]}
            />

            <p className="mt-3 font-sans text-[0.95rem] sm:text-[1rem] md:text-[1.0625rem] leading-[1.6] text-[var(--ink-secondary)] max-w-[60ch]">
              Production roles and computer science foundations — verified
              timelines and measurable architectural impact.
            </p>

            {/* Mobile Download CV in natural reading order below intro */}
            <div className="mt-5 lg:hidden">{downloadCvLink()}</div>

            <div
              ref={timelineRef}
              data-career-timeline="true"
              className="relative mt-8 sm:mt-9 md:mt-11"
            >
              {/* Full-height hairline track */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-6 bottom-6 w-px bg-[var(--border-hairline)]"
              />

              {/* Scroll-linked accent progress spine */}
              <motion.div
                aria-hidden="true"
                data-career-spine="true"
                className="pointer-events-none absolute left-0 top-6 bottom-6 w-[2px] -ml-[0.5px] origin-top bg-[var(--accent)] will-change-transform"
                style={{ scaleY: reduceMotion ? 1 : spineScaleY }}
              />

              <ol>
                {LEDGER_ENTRIES.map((entry) => (
                  <LedgerMilestoneItem
                    key={entry.index}
                    entry={entry}
                    reduceMotion={reduceMotion}
                    isMobile={isMobile}
                  />
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
