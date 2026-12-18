"use client";

import { HairlineRule, MaskedText } from "@/components/motion";

interface CapabilityColumn {
  index: string;
  title: string;
  stack: string;
  bullets: readonly string[];
}

const CAPABILITY_COLUMNS: readonly CapabilityColumn[] = [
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
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="bg-[var(--bg-paper)] text-[var(--ink-primary)] scroll-mt-14"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14">
        <HairlineRule />
      </div>

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 py-20 md:py-28 lg:py-36">
        {/* 3 / 9 Asymmetric Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-6 lg:gap-x-10 pb-12 md:pb-16">
          <div className="lg:col-span-3 lg:sticky lg:top-24 self-start">
            <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums">
              03 / CAPABILITIES
            </p>
          </div>

          <div className="lg:col-span-9">
            <MaskedText
              as="h2"
              id="services-heading"
              className="editorial-h2 font-normal text-[var(--ink-primary)]"
              lines={["Technical Capabilities & Architecture"]}
            />
          </div>
        </div>

        {/* 4-Column 1px Internal Hairline Grid */}
        <div className="border border-[var(--border-hairline)] bg-[var(--border-hairline)] grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-px">
          {CAPABILITY_COLUMNS.map((col) => (
            <article
              key={col.index}
              className="bg-[var(--bg-paper)] hover:bg-[var(--bg-subtle)] transition-colors duration-200 p-7 md:p-8 flex flex-col justify-between gap-8"
            >
              <div>
                <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--accent)] tabular-nums">
                  {col.index}
                </p>

                <h3 className="mt-4 editorial-h3 font-normal text-[var(--ink-primary)]">
                  {col.title}
                </h3>

                <ul className="mt-6 space-y-3.5">
                  {col.bullets.map((bullet, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-[clamp(0.9375rem,1vw,1rem)] leading-[1.6] text-[var(--ink-secondary)]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[0.62em] h-px w-2.5 bg-[var(--border-strong)] shrink-0"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="pt-5 border-t border-[var(--border-hairline)] font-mono text-[12px] uppercase tracking-[0.08em] leading-[1.65] text-[var(--ink-muted)] tabular-nums">
                {col.stack}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
