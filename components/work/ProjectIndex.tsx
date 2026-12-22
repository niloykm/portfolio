"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Minus, Plus, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import { MaskedText } from "@/components/motion";
import SectionRail from "@/components/SectionRail";
import { projects as defaultProjects, type Project } from "@/data/projects";
import {
  EASE_OUT,
  SPRING_PILL,
  useIsMobileViewport,
} from "@/lib/motion";
import { getPublicProjects } from "@/lib/projects";
import ProjectLogoBadge from "./ProjectLogo";
import TeardownDrawer from "./TeardownDrawer";

export type WorkFilterKey = "ALL" | "PRODUCTION" | "FULL-STACK" | "SYSTEMS";

const WORK_FILTERS: ReadonlyArray<{
  key: WorkFilterKey;
  label: string;
}> = [
  { key: "ALL", label: "ALL" },
  { key: "PRODUCTION", label: "PRODUCTION" },
  { key: "FULL-STACK", label: "FULL-STACK" },
  { key: "SYSTEMS", label: "SYSTEMS" },
];

function matchesWorkFilter(project: Project, filter: WorkFilterKey): boolean {
  if (filter === "ALL") return true;

  const category = (project.category || "").toLowerCase();
  const stackText = (project.techStack || []).join(" ").toLowerCase();

  if (filter === "PRODUCTION") {
    return category.includes("production");
  }

  if (filter === "FULL-STACK") {
    return (
      project.filterCategory === "Enterprise & Operations" ||
      project.filterCategory === "EdTech & Health" ||
      /nestjs|express|mongodb|postgresql|prisma|supabase|firebase/.test(
        stackText
      )
    );
  }

  return (
    project.filterCategory === "Systems & DevOps" ||
    /utility|devops|security|orchestration/.test(category)
  );
}

function formatIndex(num: number): string {
  return String(num).padStart(2, "0");
}

interface FeaturedProjectPlateProps {
  project: Project;
  displayIndex: string;
  reduceMotion: boolean;
  isMobile: boolean;
  priority: boolean;
  onOpenTeardown: (project: Project, trigger: HTMLElement | null) => void;
}

function FeaturedProjectPlate({
  project,
  displayIndex,
  reduceMotion,
  isMobile,
  priority,
  onOpenTeardown,
}: FeaturedProjectPlateProps) {
  const plateRef = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState(priority);
  const isInView = useInView(plateRef, { once: true, amount: "some" });

  useEffect(() => {
    if (priority || reduceMotion || isInView) {
      setRevealed(true);
    }
  }, [priority, reduceMotion, isInView]);

  useEffect(() => {
    if (revealed || typeof window === "undefined") return;
    const check = () => {
      const el = plateRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 80) {
        setRevealed(true);
      }
    };
    check();
    const raf = window.requestAnimationFrame(check);
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [revealed]);

  const shouldShow = revealed || priority || reduceMotion || isInView;
  const hiddenY = isMobile ? 10 : 18;
  const leadHighlight = project.architectureHighlights?.[0] ?? "";
  const visibleStack = project.techStack.slice(0, 5);
  const extraStackCount = Math.max(0, project.techStack.length - 5);

  return (
    <motion.article
      ref={plateRef}
      layout={!reduceMotion}
      data-featured-plate={project.id}
      initial={reduceMotion ? false : { opacity: 0, y: hiddenY }}
      animate={
        shouldShow ? { opacity: 1, y: 0 } : { opacity: 0, y: hiddenY }
      }
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: 0.48, ease: EASE_OUT }
      }
      className="group rounded-xl bg-[var(--bg-raised)] optical-frame p-2.5 sm:p-3 lg:p-3.5 transition-[border-color,background-color] duration-200 hover:border-[var(--accent-border)] will-change-transform"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
        {/* Always-Visible 16:10 Live Screenshot Plate */}
        <div className="lg:col-span-6 min-w-0">
          <div className="relative w-full aspect-[16/10] overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
            <Image
              src={project.image}
              alt={
                project.imageAlt ||
                `${project.title} live production screenshot`
              }
              width={1280}
              height={800}
              priority={priority}
              sizes="(min-width: 1024px) 38vw, 94vw"
              className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.025]"
            />
          </div>
        </div>

        {/* Project Identity, Readable Summary, Stack Pills & Actions */}
        <div className="lg:col-span-6 min-w-0 flex flex-col justify-between gap-4 px-1 pb-1 lg:py-1">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <ProjectLogoBadge projectId={project.id} size="md" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent)] tabular-nums shrink-0">
                      {displayIndex}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.07em] text-[var(--ink-muted)] truncate">
                      {project.category}
                    </span>
                  </div>
                  <h3 className="mt-0.5 font-display font-semibold text-[1.25rem] sm:text-[1.45rem] leading-[1.15] tracking-[-0.025em] text-[var(--ink-primary)] truncate">
                    {project.title}
                  </h3>
                </div>
              </div>

              <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-hairline)] font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-secondary)] shrink-0">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[var(--status-live)]"
                  aria-hidden="true"
                />
                LIVE
              </span>
            </div>

            <p className="mt-3 text-[0.9375rem] leading-[1.55] text-[var(--ink-secondary)] max-w-[54ch]">
              {project.tagline}
            </p>

            {leadHighlight && (
              <p className="mt-2.5 flex items-start gap-2.5 text-[0.875rem] leading-[1.5] text-[var(--ink-muted)] max-w-[54ch]">
                <span
                  aria-hidden="true"
                  className="mt-[0.65em] h-px w-2.5 bg-[var(--accent)] shrink-0"
                />
                <span className="line-clamp-2">{leadHighlight}</span>
              </p>
            )}
          </div>

          <div className="space-y-3.5">
            {/* Compact Stack Pills */}
            <ul className="flex flex-wrap gap-1.5">
              {visibleStack.map((tech) => (
                <li
                  key={tech}
                  className="px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-hairline)] font-mono text-[11px] text-[var(--ink-secondary)]"
                >
                  {tech}
                </li>
              ))}
              {extraStackCount > 0 && (
                <li className="px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-hairline)] font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                  +{extraStackCount}
                </li>
              )}
            </ul>

            {/* Live Demo + Teardown Actions (Zero GitHub source links) */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open live deployment for ${project.title}`}
                className="group/btn min-h-[44px] px-4 py-2 rounded-lg btn-primary-optical inline-flex items-center justify-center gap-1.5 font-mono text-[12px] font-medium uppercase tracking-[0.07em] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <span>Live Demo</span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover/btn:translate-x-[3px]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </a>

              <button
                type="button"
                onClick={(e) => onOpenTeardown(project, e.currentTarget)}
                aria-label={`Open technical teardown for ${project.title}`}
                className="group/btn min-h-[44px] px-4 py-2 rounded-lg btn-optical inline-flex items-center justify-center gap-1.5 font-mono text-[12px] font-medium uppercase tracking-[0.07em] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <span>Teardown</span>
                <Plus
                  className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover/btn:rotate-90"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export interface ProjectIndexProps {
  workData?: Project[];
  activeStackTag?: string;
  onClearStackTag?: () => void;
  externalSelectedProject?: Project | null;
  onExternalProjectHandled?: () => void;
}

export default function ProjectIndex({
  workData,
  activeStackTag = "",
  onClearStackTag,
  externalSelectedProject = null,
  onExternalProjectHandled,
}: ProjectIndexProps) {
  const shouldReduceMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const reduceMotion = mounted && Boolean(shouldReduceMotion);

  const publicProjects = useMemo(() => {
    const source =
      workData && workData.length > 0 ? workData : defaultProjects;
    return getPublicProjects(source) as Project[];
  }, [workData]);

  const canonicalIndexById = useMemo(() => {
    const map = new Map<string, string>();
    publicProjects.forEach((project, idx) => {
      map.set(project.id, formatIndex(idx + 1));
    });
    return map;
  }, [publicProjects]);

  const featuredProjects = useMemo(
    () => publicProjects.filter((project) => project.featured).slice(0, 6),
    [publicProjects]
  );

  const archiveProjects = useMemo(() => {
    const featuredIds = new Set(featuredProjects.map((project) => project.id));
    return publicProjects.filter((project) => !featuredIds.has(project.id));
  }, [publicProjects, featuredProjects]);

  const [activeFilter, setActiveFilter] = useState<WorkFilterKey>("ALL");
  const [archiveExpanded, setArchiveExpanded] = useState(false);
  const [activeArchiveProjectId, setActiveArchiveProjectId] = useState<string>(
    () => archiveProjects[0]?.id ?? ""
  );
  const [drawerProject, setDrawerProject] = useState<Project | null>(null);
  const [returnFocusTarget, setReturnFocusTarget] =
    useState<HTMLElement | null>(null);

  const filterProject = useCallback(
    (project: Project) => {
      if (!matchesWorkFilter(project, activeFilter)) return false;
      const normalizedTag = activeStackTag.trim().toLowerCase();
      if (!normalizedTag) return true;
      return (project.techStack || []).some((item) =>
        item.toLowerCase().includes(normalizedTag)
      );
    },
    [activeFilter, activeStackTag]
  );

  const filteredFeaturedProjects = useMemo(
    () => featuredProjects.filter(filterProject),
    [featuredProjects, filterProject]
  );

  const filteredArchiveProjects = useMemo(
    () => archiveProjects.filter(filterProject),
    [archiveProjects, filterProject]
  );

  useEffect(() => {
    if (filteredArchiveProjects.length === 0) return;
    const stillVisible = filteredArchiveProjects.some(
      (p) => p.id === activeArchiveProjectId
    );
    if (!stillVisible) {
      setActiveArchiveProjectId(filteredArchiveProjects[0].id);
    }
  }, [filteredArchiveProjects, activeArchiveProjectId]);

  // Open teardown drawer when triggered from Hero showcase stack
  useEffect(() => {
    if (!externalSelectedProject) return;
    const match =
      publicProjects.find((p) => p.id === externalSelectedProject.id) ||
      externalSelectedProject;
    setReturnFocusTarget(null);
    setDrawerProject(match);
    onExternalProjectHandled?.();
  }, [externalSelectedProject, publicProjects, onExternalProjectHandled]);

  const activeArchiveProject = useMemo(() => {
    return (
      filteredArchiveProjects.find((p) => p.id === activeArchiveProjectId) ||
      filteredArchiveProjects[0] ||
      archiveProjects[0] ||
      null
    );
  }, [filteredArchiveProjects, activeArchiveProjectId, archiveProjects]);

  const handleOpenTeardown = useCallback(
    (project: Project, triggerElement: HTMLElement | null) => {
      setReturnFocusTarget(triggerElement);
      if (archiveProjects.some((p) => p.id === project.id)) {
        setActiveArchiveProjectId(project.id);
      }
      setDrawerProject(project);
    },
    [archiveProjects]
  );

  const handleCloseTeardown = useCallback(() => {
    setDrawerProject(null);
  }, []);

  const totalFormatted = formatIndex(publicProjects.length);
  const featuredFormatted = formatIndex(filteredFeaturedProjects.length);
  const archiveStartFormatted = formatIndex(featuredProjects.length + 1);

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="work-heading"
      className="bg-[var(--bg-canvas)] text-[var(--ink-primary)] scroll-mt-14"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-x-10">
          {/* Sticky Left Architectural Rail (25% desktop column) */}
          <SectionRail
            index="01"
            label="SELECTED SYSTEMS"
            sectionRef={sectionRef}
            meta={`${featuredFormatted} FEATURED · ${totalFormatted} LIVE`}
            description="Every system below renders its live production capture from 2026-12-22 with full architectural teardowns."
          />

          {/* Main 9-Column Visual-First Showcase */}
          <div className="lg:col-span-9 min-w-0">
            <MaskedText
              as="h2"
              id="work-heading"
              className="editorial-h2 font-display font-bold text-[var(--ink-primary)]"
              lines={["Selected Engineering Work"]}
            />

            <p className="mt-3 font-sans text-[1rem] md:text-[1.0625rem] leading-[1.6] text-[var(--ink-secondary)] max-w-[60ch]">
              Production SaaS platforms, clinical portals, and high-throughput
              web systems shipped end to end.
            </p>

            {/* Animated layoutId Category Filter Bar */}
            <div className="mt-7 pb-5 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Filter projects by domain"
                className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex sm:flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[var(--bg-raised)] optical-frame"
              >
                {WORK_FILTERS.map((filter) => {
                  const isSelected = activeFilter === filter.key;
                  const count = publicProjects.filter((p) =>
                    matchesWorkFilter(p, filter.key)
                  ).length;
                  return (
                    <button
                      key={filter.key}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveFilter(filter.key)}
                      className={`relative min-h-[40px] sm:min-h-[38px] px-3.5 py-1.5 rounded-lg inline-flex items-center justify-center font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.07em] transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
                        isSelected
                          ? "text-[var(--ink-primary)] font-medium"
                          : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="work-filter-pill"
                          data-filter-pill="true"
                          transition={
                            reduceMotion ? { duration: 0 } : SPRING_PILL
                          }
                          className="absolute inset-0 rounded-lg bg-[var(--bg-elevated)] border border-[var(--accent-border)] shadow-[inset_0_1px_0_var(--specular-accent)]"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        <span>{filter.label}</span>
                        <span className="text-[11px] text-[var(--ink-muted)] tabular-nums">
                          {count}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeStackTag && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--accent-border)] font-mono text-[11px] uppercase tracking-[0.07em]">
                  <span className="text-[var(--ink-secondary)]">
                    STACK: {activeStackTag.toUpperCase()}
                  </span>
                  {onClearStackTag && (
                    <button
                      type="button"
                      onClick={onClearStackTag}
                      aria-label={`Clear ${activeStackTag} stack filter`}
                      className="inline-flex items-center text-[var(--accent)] hover:text-[var(--accent-hover)]"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Tier A — Always-Visible Visual-First Featured Plates */}
            <div data-tier="featured" className="mt-7 space-y-5">
              {filteredFeaturedProjects.length === 0 ? (
                <div className="rounded-xl bg-[var(--bg-raised)] optical-frame p-8">
                  <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                    00 / NO FEATURED MATCH
                  </p>
                  <p className="mt-2.5 text-[0.9375rem] text-[var(--ink-secondary)]">
                    No featured systems match this filter. Check the expanded
                    archive below or reset filters.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFilter("ALL");
                      onClearStackTag?.();
                    }}
                    className="mt-5 min-h-[44px] px-4 py-2 rounded-lg btn-optical font-mono text-[12px] uppercase tracking-[0.07em]"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                filteredFeaturedProjects.map((project, idx) => (
                  <FeaturedProjectPlate
                    key={project.id}
                    project={project}
                    displayIndex={
                      canonicalIndexById.get(project.id) || formatIndex(idx + 1)
                    }
                    reduceMotion={reduceMotion}
                    isMobile={isMobile}
                    priority={idx === 0}
                    onOpenTeardown={handleOpenTeardown}
                  />
                ))
              )}
            </div>

            {/* Tier B — Verified Archive Deployments */}
            {archiveProjects.length > 0 && (
              <div className="mt-8">
                <button
                  type="button"
                  aria-expanded={archiveExpanded}
                  aria-controls="archive-deployments-panel"
                  onClick={() => setArchiveExpanded((prev) => !prev)}
                  className="group w-full min-h-[56px] px-5 py-4 rounded-xl btn-optical flex items-center justify-between gap-4 font-mono text-[12px] font-medium uppercase tracking-[0.07em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <span className="inline-flex items-center gap-2.5 text-left min-w-0">
                    <span className="truncate">
                      {archiveExpanded
                        ? "Collapse Archive"
                        : `Archive — ${archiveProjects.length} More Deployments`}
                    </span>
                    {archiveExpanded ? (
                      <Minus
                        className="w-4 h-4 shrink-0 text-[var(--accent)]"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    ) : (
                      <Plus
                        className="w-4 h-4 shrink-0 text-[var(--accent)] transition-transform duration-150 group-hover:rotate-90"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    )}
                  </span>

                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums shrink-0">
                    {archiveStartFormatted} — {totalFormatted}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {archiveExpanded && (
                    <motion.div
                      id="archive-deployments-panel"
                      key="archive-panel"
                      initial={
                        reduceMotion
                          ? { opacity: 1, height: "auto" }
                          : { opacity: 0, height: 0 }
                      }
                      animate={{ opacity: 1, height: "auto" }}
                      exit={
                        reduceMotion
                          ? { opacity: 0, height: 0 }
                          : { opacity: 0, height: 0 }
                      }
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { duration: 0.36, ease: EASE_OUT }
                      }
                      className="overflow-hidden"
                    >
                      <div className="pt-6">
                        {filteredArchiveProjects.length === 0 ? (
                          <div className="rounded-xl bg-[var(--bg-raised)] optical-frame p-8">
                            <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                              00 / NO MATCHING ARCHIVE DEPLOYMENTS
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveFilter("ALL");
                                onClearStackTag?.();
                              }}
                              className="mt-4 min-h-[44px] px-4 py-2 rounded-lg btn-optical font-mono text-[12px] uppercase tracking-[0.07em]"
                            >
                              Reset Filters
                            </button>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                            {/* Archive Ledger Rows (Desktop) / Full-Bleed Cards (Mobile) */}
                            <ol
                              data-tier="archive"
                              className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4 xl:gap-2.5"
                            >
                              {filteredArchiveProjects.map((project, idx) => {
                                const rowIndex =
                                  canonicalIndexById.get(project.id) ||
                                  formatIndex(featuredProjects.length + idx + 1);
                                const isActive =
                                  activeArchiveProject?.id === project.id;

                                return (
                                  <li
                                    key={project.id}
                                    data-project-id={project.id}
                                    data-active={isActive ? "true" : "false"}
                                    onMouseEnter={() =>
                                      setActiveArchiveProjectId(project.id)
                                    }
                                    onFocus={() =>
                                      setActiveArchiveProjectId(project.id)
                                    }
                                    className={`group rounded-xl optical-frame overflow-hidden transition-[background-color,border-color] duration-200 ${
                                      isActive
                                        ? "xl:bg-[var(--bg-elevated)] xl:border-[var(--accent-border)] bg-[var(--bg-raised)]"
                                        : "bg-[var(--bg-raised)] hover:border-[var(--accent-border)]"
                                    }`}
                                  >
                                    {/* Mobile / Tablet Inline 16:10 Screenshot */}
                                    <div className="xl:hidden p-2 pb-0">
                                      <div className="relative w-full aspect-[16/10] overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                                        <Image
                                          src={project.image}
                                          alt={
                                            project.imageAlt ||
                                            `${project.title} live screenshot`
                                          }
                                          width={1280}
                                          height={800}
                                          loading="lazy"
                                          sizes="(min-width: 640px) 46vw, 94vw"
                                          className="w-full h-full object-cover object-top"
                                        />
                                      </div>
                                    </div>

                                    <div className="p-3.5 sm:p-4 flex flex-col gap-3">
                                      <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                          <ProjectLogoBadge
                                            projectId={project.id}
                                            size="sm"
                                            active={isActive}
                                          />
                                          <div className="min-w-0">
                                            <h3 className="font-display font-semibold text-[1.05rem] leading-tight text-[var(--ink-primary)] truncate">
                                              {project.title}
                                            </h3>
                                            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] truncate">
                                              <span className="text-[var(--accent)] tabular-nums">
                                                {rowIndex}
                                              </span>{" "}
                                              · {project.category}
                                            </p>
                                          </div>
                                        </div>

                                        <div className="hidden xl:flex items-center gap-2 shrink-0">
                                          <a
                                            href={project.liveUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`Open live deployment for ${project.title}`}
                                            className="group/btn min-h-[36px] px-3 py-1.5 rounded-lg btn-primary-optical inline-flex items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] whitespace-nowrap"
                                          >
                                            <span>Live</span>
                                            <ArrowUpRight
                                              className="w-3.5 h-3.5 transition-transform duration-150 group-hover/btn:translate-x-[2px]"
                                              strokeWidth={1.5}
                                              aria-hidden="true"
                                            />
                                          </a>
                                          <button
                                            type="button"
                                            onClick={(e) =>
                                              handleOpenTeardown(
                                                project,
                                                e.currentTarget
                                              )
                                            }
                                            aria-label={`Open technical teardown for ${project.title}`}
                                            className="group/btn min-h-[36px] px-3 py-1.5 rounded-lg btn-optical inline-flex items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] whitespace-nowrap"
                                          >
                                            <span>Teardown</span>
                                            <Plus
                                              className="w-3.5 h-3.5 transition-transform duration-150 group-hover/btn:rotate-90"
                                              strokeWidth={1.5}
                                              aria-hidden="true"
                                            />
                                          </button>
                                        </div>
                                      </div>

                                      <p className="text-[0.875rem] leading-[1.5] text-[var(--ink-secondary)] line-clamp-2">
                                        {project.tagline}
                                      </p>

                                      <div className="xl:hidden grid grid-cols-2 gap-2 pt-1">
                                        <a
                                          href={project.liveUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="min-h-[44px] px-3 py-2 rounded-lg btn-primary-optical inline-flex items-center justify-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] whitespace-nowrap"
                                        >
                                          <span>Live Demo</span>
                                          <ArrowUpRight
                                            className="w-3.5 h-3.5"
                                            strokeWidth={1.5}
                                            aria-hidden="true"
                                          />
                                        </a>
                                        <button
                                          type="button"
                                          onClick={(e) =>
                                            handleOpenTeardown(
                                              project,
                                              e.currentTarget
                                            )
                                          }
                                          className="min-h-[44px] px-3 py-2 rounded-lg btn-optical inline-flex items-center justify-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] whitespace-nowrap"
                                        >
                                          <span>Teardown</span>
                                          <Plus
                                            className="w-3.5 h-3.5"
                                            strokeWidth={1.5}
                                            aria-hidden="true"
                                          />
                                        </button>
                                      </div>
                                    </div>
                                  </li>
                                );
                              })}
                            </ol>

                            {/* Sticky Right Preview Stage on Desktop (xl+) */}
                            {activeArchiveProject && (
                              <aside
                                aria-label="Active archived deployment preview"
                                className="hidden xl:block xl:col-span-5 xl:sticky xl:top-24 self-start"
                              >
                                <div className="rounded-xl bg-[var(--bg-raised)] optical-frame p-3">
                                  <div className="flex items-center justify-between gap-3 px-1 pb-2.5">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <ProjectLogoBadge
                                        projectId={activeArchiveProject.id}
                                        size="sm"
                                        active
                                      />
                                      <p className="font-display font-semibold text-[1rem] text-[var(--ink-primary)] truncate">
                                        {activeArchiveProject.title}
                                      </p>
                                    </div>
                                    <span className="font-mono text-[11px] text-[var(--accent)] tabular-nums shrink-0">
                                      {canonicalIndexById.get(
                                        activeArchiveProject.id
                                      ) || archiveStartFormatted}{" "}
                                      / {totalFormatted}
                                    </span>
                                  </div>

                                  <div className="relative w-full aspect-[16/10] overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                                    <AnimatePresence
                                      mode="popLayout"
                                      initial={false}
                                    >
                                      <motion.div
                                        key={activeArchiveProject.id}
                                        data-preview-id={activeArchiveProject.id}
                                        initial={
                                          reduceMotion
                                            ? { opacity: 1 }
                                            : {
                                                opacity: 0,
                                                scale: 0.96,
                                                clipPath:
                                                  "inset(0% 0% 100% 0%)",
                                                zIndex: 2,
                                              }
                                        }
                                        animate={{
                                          opacity: 1,
                                          scale: 1,
                                          clipPath: "inset(0% 0% 0% 0%)",
                                          zIndex: 2,
                                        }}
                                        exit={
                                          reduceMotion
                                            ? { opacity: 0, zIndex: 1 }
                                            : { opacity: 0, scale: 1.02, zIndex: 1 }
                                        }
                                        transition={
                                          reduceMotion
                                            ? { duration: 0 }
                                            : { duration: 0.36, ease: EASE_OUT }
                                        }
                                        className="absolute inset-0 will-change-transform"
                                      >
                                        <Image
                                          src={activeArchiveProject.image}
                                          alt={
                                            activeArchiveProject.imageAlt ||
                                            `${activeArchiveProject.title} live preview`
                                          }
                                          width={1280}
                                          height={800}
                                          sizes="32vw"
                                          className="w-full h-full object-cover object-top"
                                        />
                                      </motion.div>
                                    </AnimatePresence>
                                  </div>

                                  <ul className="mt-3 flex flex-wrap gap-1.5 px-1">
                                    {activeArchiveProject.techStack
                                      .slice(0, 6)
                                      .map((tech) => (
                                        <li
                                          key={tech}
                                          className="px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-hairline)] font-mono text-[11px] text-[var(--ink-secondary)]"
                                        >
                                          {tech}
                                        </li>
                                      ))}
                                  </ul>

                                  <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                                    <a
                                      href={activeArchiveProject.liveUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="group/btn min-h-[44px] px-3 py-2 rounded-lg btn-primary-optical inline-flex items-center justify-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.07em]"
                                    >
                                      <span>Live Demo</span>
                                      <ArrowUpRight
                                        className="w-3.5 h-3.5 transition-transform duration-150 group-hover/btn:translate-x-[3px]"
                                        strokeWidth={1.5}
                                        aria-hidden="true"
                                      />
                                    </a>
                                    <button
                                      type="button"
                                      onClick={(e) =>
                                        handleOpenTeardown(
                                          activeArchiveProject,
                                          e.currentTarget
                                        )
                                      }
                                      className="group/btn min-h-[44px] px-3 py-2 rounded-lg btn-optical inline-flex items-center justify-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.07em]"
                                    >
                                      <span>Teardown</span>
                                      <Plus
                                        className="w-3.5 h-3.5 transition-transform duration-150 group-hover/btn:rotate-90"
                                        strokeWidth={1.5}
                                        aria-hidden="true"
                                      />
                                    </button>
                                  </div>
                                </div>
                              </aside>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Case-Study Technical Teardown Drawer */}
      <TeardownDrawer
        project={drawerProject}
        projectNumber={
          drawerProject
            ? canonicalIndexById.get(drawerProject.id) || "01"
            : "01"
        }
        onClose={handleCloseTeardown}
        returnFocusTo={returnFocusTarget}
      />
    </section>
  );
}
