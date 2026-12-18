"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HairlineRule, MaskedText } from "@/components/motion";
import { EASE_EDITORIAL } from "@/lib/motion";

interface CapabilityItem {
  index: string;
  title: string;
  stack: string;
  bullets: readonly string[];
}

const CAPABILITY_ITEMS: readonly CapabilityItem[] = [
  {
    index: "01",
    title: "Frontend Systems & UI Engineering",
    stack: "REACT 19 / NEXT.JS APP ROUTER / TYPESCRIPT",
    bullets: [
      "Server-first Next.js App Router, streaming SSR/ISR, and deterministic client state flows.",
      "Strict TypeScript contracts paired with modular, accessible Tailwind design systems.",
      "Core Web Vitals engineering delivering sub-1.5s LCP and zero-CLS layouts across 360px+ viewports.",
    ],
  },
  {
    index: "02",
    title: "Backend Services & Auth Architecture",
    stack: "NESTJS / NODE.JS / EXPRESS / JWT RBAC",
    bullets: [
      "Multi-tenant JWT and OAuth 2.0 RBAC guards isolating role workflows across portals.",
      "Schema-validated request boundaries, rate limiting, and structured API error contracts.",
      "Concurrency-safe mutations, asynchronous webhooks, and idempotent retry pipelines.",
    ],
  },
  {
    index: "03",
    title: "Database Modeling & Query Tuning",
    stack: "POSTGRESQL / MONGODB / PRISMA / TYPEORM",
    bullets: [
      "ACID transactional locks preventing double-bookings and negative-stock race conditions.",
      "Compound-indexed MongoDB aggregation pipelines cutting catalog query latency by 30%.",
      "Batched ORM loaders eliminating N+1 queries with clean migrations and audit ledgers.",
    ],
  },
  {
    index: "04",
    title: "Infrastructure, CI/CD & E2E Quality",
    stack: "DOCKER / GITHUB ACTIONS / PLAYWRIGHT / WCAG AA",
    bullets: [
      "Dockerized multi-service builds with automated GitHub Actions and Vercel release checks.",
      "Playwright E2E suites verifying critical user journeys, focus traps, and zero-error rendering.",
      "WCAG AA color contrast, full keyboard navigation, and reduced-motion compliance.",
    ],
  },
];

export default function CapabilitiesMatrix() {
  const [openIndex, setOpenIndex] = useState<string | null>("01");
  const shouldReduceMotion = useReducedMotion();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const reduceMotion = hasMounted && Boolean(shouldReduceMotion);

  const handleToggle = (index: string) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="bg-[var(--bg-paper)] text-[var(--ink-primary)] scroll-mt-14"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14">
        <HairlineRule />
      </div>

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 py-16 md:py-24">
        {/* 3 / 9 Asymmetric Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-4 lg:gap-x-10 pb-10 md:pb-12">
          <div className="lg:col-span-3 lg:sticky lg:top-24 self-start">
            <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] tabular-nums">
              <span className="text-[var(--accent)] font-medium">03</span> / CAPABILITIES
            </p>
          </div>

          <div className="lg:col-span-9">
            <MaskedText
              as="h2"
              id="services-heading"
              className="editorial-h2 font-display font-bold text-[var(--ink-primary)]"
              lines={["Technical Capabilities & Architecture"]}
            />
            <p className="mt-3 font-serif italic text-[clamp(1.0625rem,1.35vw,1.25rem)] leading-[1.4] tracking-[-0.01em] text-[var(--ink-secondary)] max-w-[54ch]">
              Full-stack architecture, security boundaries, query tuning, and
              browser-verified delivery.
            </p>
          </div>
        </div>

        {/* Full-Width 1px-Ruled Interactive Typographic Accordion */}
        <div className="border-t border-b border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
          {CAPABILITY_ITEMS.map((item) => {
            const isOpen = openIndex === item.index;
            const triggerId = `capability-trigger-${item.index}`;
            const panelId = `capability-panel-${item.index}`;

            return (
              <div
                key={item.index}
                data-capability-row={item.index}
                data-expanded={isOpen ? "true" : "false"}
                className="group"
              >
                <h3>
                  <motion.button
                    type="button"
                    id={triggerId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    whileTap={reduceMotion ? undefined : { scale: 0.99 }}
                    transition={
                      reduceMotion ? { duration: 0 } : { duration: 0.12 }
                    }
                    onClick={() => handleToggle(item.index)}
                    className="w-full min-h-[72px] py-5 md:py-6 text-left flex items-center justify-between gap-4 md:gap-8 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] origin-center"
                  >
                    <span className="flex items-baseline gap-4 md:gap-8 min-w-0">
                      <span
                        className={`font-mono text-[12px] uppercase tracking-[0.08em] tabular-nums shrink-0 transition-colors duration-200 ${
                          isOpen
                            ? "text-[var(--accent)] font-medium"
                            : "text-[var(--ink-muted)] group-hover:text-[var(--accent)]"
                        }`}
                      >
                        {item.index}
                      </span>

                      <span className="font-display font-bold text-[clamp(1.375rem,2.6vw,2.25rem)] leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)] [@media(hover:hover)]:group-hover:text-[var(--accent)] transition-colors duration-200">
                        {item.title}
                      </span>
                    </span>

                    <span className="flex items-center gap-6 shrink-0">
                      <span className="hidden lg:inline-block font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums text-right">
                        {item.stack}
                      </span>

                      <motion.span
                        aria-hidden="true"
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { duration: 0.28, ease: EASE_EDITORIAL }
                        }
                        className={`inline-flex items-center justify-center w-8 h-8 shrink-0 will-change-transform transition-colors duration-200 ${
                          isOpen
                            ? "text-[var(--accent)]"
                            : "text-[var(--ink-secondary)] group-hover:text-[var(--accent)]"
                        }`}
                      >
                        <Plus className="w-5 h-5" strokeWidth={1.25} />
                      </motion.span>
                    </span>
                  </motion.button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key={panelId}
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className="overflow-hidden"
                      initial={
                        reduceMotion
                          ? { opacity: 1 }
                          : { height: 0, opacity: 0 }
                      }
                      animate={{ height: "auto", opacity: 1 }}
                      exit={
                        reduceMotion
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { duration: 0.36, ease: EASE_EDITORIAL }
                      }
                    >
                      <div className="pb-7 md:pb-9 pl-0 sm:pl-10 md:pl-14">
                        <ul className="space-y-3.5 max-w-[65ch]">
                          {item.bullets.map((bullet, idx) => (
                            <motion.li
                              key={idx}
                              initial={
                                reduceMotion
                                  ? { opacity: 1, y: 0 }
                                  : { opacity: 0, y: 8 }
                              }
                              animate={{ opacity: 1, y: 0 }}
                              exit={
                                reduceMotion
                                  ? { opacity: 0 }
                                  : { opacity: 0, y: -4 }
                              }
                              transition={
                                reduceMotion
                                  ? { duration: 0 }
                                  : {
                                      duration: 0.3,
                                      delay: 0.05 + idx * 0.04,
                                      ease: EASE_EDITORIAL,
                                    }
                              }
                              className="flex items-start gap-3 text-[clamp(0.9375rem,1vw,1rem)] leading-[1.6] text-[var(--ink-secondary)] will-change-transform"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-[0.68em] h-px w-3 bg-[var(--accent)] shrink-0"
                              />
                              <span>{bullet}</span>
                            </motion.li>
                          ))}
                        </ul>

                        <p className="mt-6 pt-4 border-t border-[var(--border-hairline)] font-mono text-[12px] uppercase tracking-[0.08em] leading-[1.65] text-[var(--ink-primary)] tabular-nums">
                          {item.stack}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
