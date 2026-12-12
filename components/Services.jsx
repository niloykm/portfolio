"use client";

import { useMemo } from "react";
import { useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  Layout,
  Server,
  Database,
  Gauge,
} from "lucide-react";
import { TACTILE_SPRING } from "@/lib/motion";
import { projects as staticProjects } from "@/data/projects";
import { getPublicProjects } from "@/lib/projects";
import {
  InteractiveChip,
  MaskedReveal,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/ui/MotionPrimitives";
import SpotlightCard from "@/components/ui/SpotlightCard";

const ARCHITECTURAL_DOMAINS = [
  {
    num: "01",
    icon: Layout,
    title: "Frontend Systems & UI Engineering",
    tag: "React 19 • Next.js App Router • TypeScript",
    description:
      "Building SSR/ISR web applications, deterministic client state flows, and accessible component libraries with zero layout shift.",
    deliverables: [
      "Server-first Next.js App Router & streaming SSR interfaces",
      "Strict TypeScript contracts and modular Tailwind design systems",
      "Sub-1.5s LCP and zero-CLS responsive layouts (360px–1440px+)",
    ],
  },
  {
    num: "02",
    icon: Server,
    title: "Backend Services & Auth Architecture",
    tag: "NestJS • Node.js • Express • JWT RBAC",
    description:
      "Designing modular REST APIs, multi-role JWT/OAuth 2.0 security guards, concurrency-safe endpoints, and webhook pipelines.",
    deliverables: [
      "Multi-tenant RBAC guards (Admin, Instructor, Doctor, Patient)",
      "Typed request validation, rate limiting, and structured error handling",
      "Asynchronous webhook processing and reliable retry flows",
    ],
  },
  {
    num: "03",
    icon: Database,
    title: "Database Modeling & Query Tuning",
    tag: "PostgreSQL • MongoDB • Prisma • TypeORM",
    description:
      "Structuring normalized relational schemas and compound-indexed document collections for concurrent read/write workloads.",
    deliverables: [
      "ACID transactional locks preventing slot and inventory race conditions",
      "Covered MongoDB aggregation pipelines cutting query latency by 30%",
      "Schema migrations, indexing strategies, and audit-ready ledgers",
    ],
  },
  {
    num: "04",
    icon: Gauge,
    title: "Infrastructure, CI/CD & E2E Quality",
    tag: "Docker • GitHub Actions • Playwright • WCAG AA",
    description:
      "Hardening production releases with containerized environments, automated browser tests, and verified accessibility compliance.",
    deliverables: [
      "Dockerized multi-service builds and automated Vercel/GitHub CI/CD",
      "Playwright E2E test suites verifying critical user journeys",
      "WCAG AA contrast compliance and complete keyboard navigation",
    ],
  },
];

const STACK_SPECIFICATION_ROWS = [
  {
    category: "Languages & Core",
    items: [
      { label: "TypeScript", query: "TypeScript" },
      { label: "JavaScript (ES2024)", query: null },
      { label: "Node.js", query: "Node.js" },
      { label: "SQL", query: "PostgreSQL" },
      { label: "C++", query: null },
      { label: "HTML5 / CSS3", query: null },
    ],
  },
  {
    category: "Frontend",
    items: [
      { label: "Next.js", query: "Next.js" },
      { label: "React 19", query: "React" },
      { label: "Tailwind CSS", query: "Tailwind" },
      { label: "Framer Motion", query: "Framer" },
      { label: "Zustand", query: "Zustand" },
      { label: "Vite", query: "Vite" },
    ],
  },
  {
    category: "Backend & Auth",
    items: [
      { label: "NestJS", query: "NestJS" },
      { label: "Express.js", query: "Express" },
      { label: "REST APIs", query: "REST APIs" },
      { label: "JWT / OAuth 2.0", query: "JWT" },
      { label: "WebSockets", query: null },
    ],
  },
  {
    category: "Databases & ORMs",
    items: [
      { label: "PostgreSQL", query: "PostgreSQL" },
      { label: "MongoDB", query: "MongoDB" },
      { label: "Prisma", query: "Prisma" },
      { label: "Mongoose", query: "Mongoose" },
      { label: "Supabase", query: "Supabase" },
      { label: "TypeORM", query: null },
    ],
  },
  {
    category: "DevOps & QA",
    items: [
      { label: "Docker", query: "Docker" },
      { label: "Playwright", query: "Playwright" },
      { label: "GitHub Actions", query: null },
      { label: "Linux / Bash", query: null },
      { label: "Vercel", query: null },
    ],
  },
];

const Services = ({ onSelectStackTag, workData = [] }) => {
  const shouldReduceMotion = useReducedMotion();
  const publicProjects = useMemo(
    () => getPublicProjects(workData && workData.length > 0 ? workData : staticProjects),
    [workData]
  );

  const countMatchingProjects = (query) => {
    if (!query) return 0;
    const lower = query.toLowerCase();
    return publicProjects.filter(
      (project) =>
        Array.isArray(project.techStack) &&
        project.techStack.some((t) => t.toLowerCase().includes(lower))
    ).length;
  };

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-16 border-b border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#090a0d] relative"
    >
      {/* Alias anchor for #expertise */}
      <div id="expertise" className="absolute -top-20 left-0" aria-hidden="true" />

      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <MaskedReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-10 border-b border-zinc-200 dark:border-white/[0.08]">
          <div>
            <div className="font-mono text-xs uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-semibold mb-1.5">
              03 // Capabilities &amp; Stack
            </div>
            <h2
              id="services-heading"
              className="fluid-h2 font-bold text-zinc-950 dark:text-[#f4f4f6]"
            >
              Technical Capabilities &amp; Stack Matrix
            </h2>
          </div>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-[#9ca3af] max-w-prose leading-relaxed">
            End-to-end engineering across client rendering, modular backend services, transactional databases, and automated QA.
          </p>
        </MaskedReveal>

        {/* 2x2 Architectural Domain Grid */}
        <StaggerGroup
          stagger={0.04}
          delay={0}
          className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10"
        >
          {ARCHITECTURAL_DOMAINS.map((domain) => {
            const Icon = domain.icon;
            return (
              <StaggerItem
                key={domain.num}
                whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                transition={TACTILE_SPRING}
              >
                <SpotlightCard className="h-full rounded-lg bg-[#fafafa] dark:bg-[#111318] border border-zinc-200 dark:border-white/[0.08] interactive-card-surface p-5 sm:p-6 flex flex-col justify-between">
                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-2 pb-3.5 mb-4 border-b border-zinc-200 dark:border-white/[0.08]">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="p-2 rounded-md bg-white dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08] flex-shrink-0">
                          <Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 leading-snug break-words pt-0.5">
                          {domain.tag}
                        </span>
                      </div>
                      <span className="font-mono tabular-nums text-xs font-bold text-zinc-500 dark:text-[#9ca3af] flex-shrink-0 pt-0.5">
                        {domain.num}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-[#f4f4f6] tracking-tight mb-2">
                      {domain.title}
                    </h3>

                    <p className="text-sm text-zinc-600 dark:text-[#9ca3af] leading-relaxed mb-4">
                      {domain.description}
                    </p>
                  </div>

                  <ul className="relative z-10 pt-3.5 border-t border-zinc-200 dark:border-white/[0.08] space-y-2">
                    {domain.deliverables.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 mt-1 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </SpotlightCard>
              </StaggerItem>
            );
          })}
        </StaggerGroup>

        {/* High-Density Interactive Stack Matrix */}
        <Reveal delay={0.05} className="rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-[#fafafa] dark:bg-[#111318] overflow-hidden">
          <div className="px-5 py-3.5 bg-zinc-100/80 dark:bg-[#090a0d] border-b border-zinc-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-[#f4f4f6]">
              Production Stack Matrix
            </span>
            <span className="font-mono text-xs text-zinc-600 dark:text-[#9ca3af]">
              Select a counted technology to filter projects
            </span>
          </div>

          <div className="divide-y divide-zinc-200 dark:divide-white/[0.08]">
            {STACK_SPECIFICATION_ROWS.map((row) => (
              <div
                key={row.category}
                className="p-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
              >
                <div className="md:col-span-3 font-mono text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                  {row.category}
                </div>
                <div className="md:col-span-9 flex flex-wrap gap-1.5">
                  {row.items.map((item) => {
                    const matchCount = countMatchingProjects(item.query);
                    if (matchCount > 0 && item.query) {
                      return (
                        <InteractiveChip
                          key={item.label}
                          onClick={() => onSelectStackTag?.(item.query)}
                          aria-label={`Filter projects by ${item.label} (${matchCount} projects)`}
                          className="inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-1 rounded-md bg-white dark:bg-[#090a0d] hover:bg-zinc-950 hover:text-white dark:hover:bg-[#f4f4f6] dark:hover:text-[#090a0d] hover:border-zinc-950 dark:hover:border-[#f4f4f6] text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-white/[0.08] transition-colors duration-150"
                        >
                          <span>{item.label}</span>
                          <span className="tabular-nums text-[11px] opacity-70">
                            {matchCount}
                          </span>
                        </InteractiveChip>
                      );
                    }

                    return (
                      <span
                        key={item.label}
                        className="inline-flex items-center font-mono text-xs px-2.5 py-1 rounded-md bg-zinc-100/80 dark:bg-[#090a0d]/60 text-zinc-600 dark:text-[#9ca3af] border border-zinc-200/80 dark:border-white/[0.06]"
                      >
                        {item.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default Services;
