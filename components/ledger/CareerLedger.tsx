"use client";

import { Download } from "lucide-react";
import { HairlineRule, MaskedText } from "@/components/motion";

interface LedgerEntry {
  index: string;
  period: string;
  isCurrent?: boolean;
  role: string;
  organization: string;
  meta: string;
  summary: string;
  stack: string;
}

const LEDGER_ENTRIES: readonly LedgerEntry[] = [
  {
    index: "01",
    period: "2025 — PRESENT",
    isCurrent: true,
    role: "Full-Stack Software Engineer",
    organization: "ScholarPASS",
    meta: "Remote · EdTech Platform",
    summary:
      "Engineered compound-indexed MongoDB aggregation pipelines cutting curriculum and catalog query latency by 30%, alongside role-isolated student, sponsor, instructor, and admin LaunchPad portals secured with JWT RBAC and OAuth 2.0 session guards.",
    stack: "NEXT.JS / TYPESCRIPT / NODE.JS / MONGODB / OAUTH & JWT",
  },
  {
    index: "02",
    period: "2025 — 2026",
    role: "Frontend Engineer",
    organization: "TripBooking.ai",
    meta: "Dhaka, Bangladesh · Travel & AI SaaS",
    summary:
      "Architected multi-vertical travel search, itinerary filtering, and booking interfaces across hotels, flights, and tours; reduced Largest Contentful Paint (LCP) from 3.2s to 1.5s via memoized state selectors and deterministic client caching.",
    stack: "REACT.JS / NEXT.JS / TYPESCRIPT / TAILWIND CSS / REST APIS",
  },
  {
    index: "03",
    period: "2025",
    role: "Frontend Engineer",
    organization: "TutorsPlan",
    meta: "Dhaka, Bangladesh · EdTech SaaS",
    summary:
      "Built interactive tutor scheduling matrices, live analytics dashboards, and reusable accessible UI modules; shipped WCAG AA compliant, zero-CLS responsive layouts across 360px+ mobile and desktop viewports.",
    stack: "REACT.JS / NEXT.JS / TYPESCRIPT / TAILWIND CSS / ZUSTAND",
  },
  {
    index: "04",
    period: "IN PROGRESS",
    role: "B.Sc. in Computer Science & Engineering (CSE)",
    organization: "Daffodil International University (DIU)",
    meta: "Dhaka, Bangladesh · Academic Foundation",
    summary:
      "Computer science degree grounded in 200+ C++ algorithmic and data-structure problems alongside relational database schema design, operating systems coursework, and full-stack Next.js capstone engineering.",
    stack: "C++ / DATA STRUCTURES / ALGORITHMS / OPERATING SYSTEMS / DBMS",
  },
];

export default function CareerLedger() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="bg-[var(--bg-paper)] text-[var(--ink-primary)] scroll-mt-14"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14">
        <HairlineRule />
      </div>

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 py-14 md:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-10">
          {/* Cols 1–3: Sticky Section Index & Download CV Action */}
          <div className="lg:col-span-3 lg:sticky lg:top-24 self-start">
            <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] tabular-nums">
              <span className="text-[var(--accent)] font-medium">02</span> / CAREER LEDGER
            </p>

            <a
              href="/niloy.pdf"
              download="Niloy_Kumar_Mohonta_Resume.pdf"
              className="mt-6 min-h-[44px] px-4 py-2.5 inline-flex items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-hover)] active:scale-[0.98] transition-[background-color,border-color,color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
            >
              <span>Download CV (PDF)</span>
              <Download
                className="w-3.5 h-3.5 shrink-0"
                strokeWidth={1.25}
                aria-hidden="true"
              />
            </a>
          </div>

          {/* Cols 4–12: Display Heading & 1px-Ruled Career Ledger */}
          <div className="lg:col-span-9">
            <MaskedText
              as="h2"
              id="about-heading"
              className="editorial-h2 font-display font-bold text-[var(--ink-primary)]"
              lines={["Engineering Career Ledger"]}
            />

            <p className="mt-3 font-serif italic text-[clamp(1.0625rem,1.35vw,1.25rem)] leading-[1.4] tracking-[-0.01em] text-[var(--ink-secondary)] max-w-[54ch]">
              Production roles and computer science foundations — verified
              timelines and measurable architectural impact.
            </p>

            <ol className="mt-8 md:mt-10 bg-[var(--bg-surface)] border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
              {LEDGER_ENTRIES.map((entry) => (
                <li
                  key={entry.index}
                  className="group px-5 md:px-7 py-6 md:py-8 transition-colors duration-200 hover:bg-[var(--bg-subtle)]"
                >
                  <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2 md:gap-6">
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span
                        className={`font-mono text-[12px] uppercase tracking-[0.08em] tabular-nums shrink-0 transition-colors duration-200 ${
                          entry.isCurrent
                            ? "text-[var(--accent)] group-hover:text-[var(--accent-hover)]"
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

                    <div className="inline-flex items-center gap-2 shrink-0 pl-8 md:pl-0">
                      {entry.isCurrent && (
                        <span
                          className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)] group-hover:bg-[var(--accent-hover)] shrink-0 transition-colors duration-200"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={`font-mono text-[12px] uppercase tracking-[0.08em] tabular-nums transition-colors duration-200 ${
                          entry.isCurrent
                            ? "text-[var(--accent)] group-hover:text-[var(--accent-hover)] font-medium"
                            : "text-[var(--ink-muted)]"
                        }`}
                      >
                        {entry.period}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 pl-8 space-y-4">
                    <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                      {entry.meta}
                    </p>

                    <p className="text-[clamp(0.9375rem,1vw,1rem)] leading-[1.6] text-[var(--ink-secondary)] max-w-[65ch]">
                      {entry.summary}
                    </p>

                    <p className="font-mono text-[12px] uppercase tracking-[0.08em] leading-[1.7] text-[var(--ink-primary)] tabular-nums">
                      {entry.stack}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
