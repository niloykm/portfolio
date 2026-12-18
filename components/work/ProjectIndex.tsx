"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Minus, Plus, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ClipRevealImage,
  HairlineRule,
  MaskedText,
} from "@/components/motion";
import {
  formatProjectStack,
  projects as defaultProjects,
  type Project,
} from "@/data/projects";
import { DURATION, EASE_EDITORIAL } from "@/lib/motion";
import { getPublicProjects } from "@/lib/projects";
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

  // SYSTEMS
  return (
    project.filterCategory === "Systems & DevOps" ||
    /utility|devops|security|orchestration/.test(category)
  );
}

function formatIndex(num: number): string {
  return String(num).padStart(2, "0");
}

function getDisplayHost(liveUrl: string): string {
  try {
    return new URL(liveUrl).hostname.replace(/^www\./, "");
  } catch {
    return liveUrl.replace(/^https?:\/\//, "").split("/")[0] || liveUrl;
  }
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

  const featuredProjects = useMemo(() => {
    return publicProjects.filter((project) => project.featured).slice(0, 6);
  }, [publicProjects]);

  const archiveProjects = useMemo(() => {
    const featuredIds = new Set(featuredProjects.map((project) => project.id));
    return publicProjects.filter((project) => !featuredIds.has(project.id));
  }, [publicProjects, featuredProjects]);

  const [archiveExpanded, setArchiveExpanded] = useState(false);
  const [archiveOverflowVisible, setArchiveOverflowVisible] = useState(false);
  const [activeFilter, setActiveFilter] = useState<WorkFilterKey>("ALL");
  const [activeArchiveProjectId, setActiveArchiveProjectId] = useState<string>(
    () => archiveProjects[0]?.id ?? ""
  );
  const [drawerProject, setDrawerProject] = useState<Project | null>(null);
  const [returnFocusTarget, setReturnFocusTarget] =
    useState<HTMLElement | null>(null);

  const filteredArchiveProjects = useMemo(() => {
    const normalizedTag = activeStackTag.trim().toLowerCase();

    return archiveProjects.filter((project) => {
      if (!matchesWorkFilter(project, activeFilter)) return false;
      if (!normalizedTag) return true;
      return (project.techStack || []).some((item) =>
        item.toLowerCase().includes(normalizedTag)
      );
    });
  }, [archiveProjects, activeFilter, activeStackTag]);

  // Keep activeArchiveProjectId synced to a visible archive deployment when filters change.
  useEffect(() => {
    if (filteredArchiveProjects.length === 0) return;
    const stillVisible = filteredArchiveProjects.some(
      (project) => project.id === activeArchiveProjectId
    );
    if (!stillVisible) {
      setActiveArchiveProjectId(filteredArchiveProjects[0].id);
    }
  }, [filteredArchiveProjects, activeArchiveProjectId]);

  // Open teardown drawer when triggered externally (e.g., from CommandPalette).
  useEffect(() => {
    if (!externalSelectedProject) return;
    const match =
      publicProjects.find((p) => p.id === externalSelectedProject.id) ||
      externalSelectedProject;
    setActiveFilter("ALL");
    if (archiveProjects.some((p) => p.id === match.id)) {
      setActiveArchiveProjectId(match.id);
    }
    setReturnFocusTarget(null);
    setDrawerProject(match);
    onExternalProjectHandled?.();
  }, [
    externalSelectedProject,
    publicProjects,
    archiveProjects,
    onExternalProjectHandled,
  ]);

  const activeArchiveProject = useMemo(() => {
    return (
      filteredArchiveProjects.find((p) => p.id === activeArchiveProjectId) ||
      filteredArchiveProjects[0] ||
      archiveProjects[0] ||
      null
    );
  }, [filteredArchiveProjects, activeArchiveProjectId, archiveProjects]);

  const handleToggleArchive = useCallback(() => {
    setArchiveExpanded((prev) => {
      if (prev) {
        setArchiveOverflowVisible(false);
        return false;
      }
      setArchiveOverflowVisible(Boolean(shouldReduceMotion));
      return true;
    });
  }, [shouldReduceMotion]);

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
  const featuredFormatted = formatIndex(featuredProjects.length);
  const archiveTotalFormatted = formatIndex(archiveProjects.length);
  const archiveFilteredFormatted = formatIndex(filteredArchiveProjects.length);
  const archiveStartFormatted = formatIndex(featuredProjects.length + 1);

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="bg-[var(--bg-paper)] text-[var(--ink-primary)] scroll-mt-14"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14">
        <HairlineRule />
      </div>

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 py-14 md:py-20 lg:py-24">
        {/* Header: 3/9 Asymmetric Split on lg */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-4 lg:gap-x-10 pb-10 md:pb-12">
          <div className="lg:col-span-3 lg:sticky lg:top-24 self-start">
            <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] tabular-nums">
              <span className="text-[var(--accent)] font-medium">01</span> / SELECTED SYSTEMS
            </p>
          </div>

          <div className="lg:col-span-9">
            <MaskedText
              as="h2"
              id="work-heading"
              className="editorial-h2 font-display font-bold text-[var(--ink-primary)]"
              lines={["Selected Engineering Work"]}
            />

            <div className="mt-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3">
              <p className="font-serif italic text-[clamp(1.125rem,1.45vw,1.375rem)] leading-[1.35] tracking-[-0.01em] text-[var(--ink-secondary)] max-w-[52ch]">
                Production SaaS platforms, clinical portals, and high-throughput
                web systems shipped end to end.
              </p>

              <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums shrink-0">
                {featuredFormatted} FEATURED / {totalFormatted} VERIFIED
              </p>
            </div>
          </div>
        </div>

        {/* Tier A — Featured 6 Case Studies (2-Column Architectural Grid) */}
        <div
          data-tier="featured"
          className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]"
        >
          {featuredProjects.map((project, idx) => {
            const cardIndex =
              canonicalIndexById.get(project.id) || formatIndex(idx + 1);

            return (
              <article
                key={project.id}
                data-featured-card={project.id}
                className="group bg-[var(--bg-surface)] p-6 md:p-8 flex flex-col justify-between transition-colors duration-200"
              >
                <div>
                  <div className="border border-[var(--border-hairline)] group-hover:border-[var(--border-strong)] group-focus-within:border-[var(--border-strong)] transition-colors duration-300 bg-[var(--bg-paper)]">
                    <div
                      aria-hidden="true"
                      className="h-7 px-3 border-b border-[var(--border-hairline)] bg-[var(--bg-paper)] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="w-1.5 h-1.5 border border-[var(--border-hairline)]" />
                        <span className="w-1.5 h-1.5 border border-[var(--border-hairline)]" />
                        <span className="w-1.5 h-1.5 border border-[var(--border-hairline)]" />
                      </div>
                      <span className="font-mono text-[11px] tracking-[0.04em] text-[var(--ink-muted)] truncate">
                        {getDisplayHost(project.liveUrl)}
                      </span>
                    </div>

                    <ClipRevealImage
                      src={project.image}
                      alt={
                        project.imageAlt ||
                        `${project.title} live deployment preview`
                      }
                      aspectClassName="aspect-[16/10]"
                      immediate
                      priority={idx < 2}
                      loading={idx < 2 ? undefined : "eager"}
                      sizes="(min-width: 1024px) 46vw, 92vw"
                      className="rounded-none"
                      imageClassName="object-cover object-top transition-transform duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.035] motion-safe:group-focus-within:scale-[1.035]"
                    />
                  </div>

                  <div className="mt-5 flex items-baseline justify-between gap-4">
                    <span className="font-mono text-[12px] uppercase tracking-[0.08em] tabular-nums text-[var(--ink-muted)] group-hover:text-[var(--accent)] group-focus-within:text-[var(--accent)] transition-colors duration-200">
                      {cardIndex}
                    </span>
                    <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] text-right">
                      {project.category}
                    </span>
                  </div>

                  <h3 className="mt-2 editorial-h3 font-display font-semibold text-[var(--ink-primary)]">
                    {project.title}
                  </h3>

                  <p className="mt-2.5 text-[0.9375rem] md:text-[1rem] leading-[1.55] text-[var(--ink-secondary)] max-w-[60ch] line-clamp-2">
                    {project.tagline}
                  </p>
                </div>

                <div className="mt-5">
                  <p className="pt-4 border-t border-[var(--border-hairline)] font-mono text-[12px] uppercase tracking-[0.06em] leading-[1.6] text-[var(--ink-muted)] tabular-nums">
                    {formatProjectStack(project.techStack)}
                  </p>

                  <div className="mt-4 pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-4 inline-flex items-center justify-center gap-1.5 bg-[var(--ink-primary)] text-[var(--bg-paper)] hover:bg-[var(--accent)] active:scale-[0.98] transition-[background-color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
                    >
                      <span>LIVE DEMO</span>
                      <ArrowUpRight
                        className="w-3.5 h-3.5 shrink-0"
                        strokeWidth={1.25}
                        aria-hidden="true"
                      />
                    </a>

                    <button
                      type="button"
                      onClick={(e) =>
                        handleOpenTeardown(project, e.currentTarget)
                      }
                      aria-label={`Open technical teardown for ${project.title}`}
                      className="min-h-[44px] px-4 inline-flex items-center justify-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)] active:scale-[0.98] transition-[background-color,border-color,color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
                    >
                      <span>TEARDOWN</span>
                      <Plus
                        className="w-3.5 h-3.5 shrink-0"
                        strokeWidth={1.25}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Tier B — Complete Archive Index (Remaining 13 Verified Deployments) */}
        {archiveProjects.length > 0 && (
          <div className="mt-8 md:mt-10">
            <button
              type="button"
              aria-expanded={archiveExpanded}
              aria-controls="archive-deployments-panel"
              onClick={handleToggleArchive}
              className="w-full min-h-[56px] px-5 md:px-6 py-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-hover)] active:scale-[0.99] transition-[background-color,border-color,color,transform] duration-200 flex items-center justify-between gap-4 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span className="inline-flex items-center gap-2.5 text-left">
                <span>
                  {archiveExpanded
                    ? "COLLAPSE ARCHIVE"
                    : `VIEW FULL ARCHIVE — ${archiveProjects.length} MORE DEPLOYMENTS`}
                </span>
                {archiveExpanded ? (
                  <Minus
                    className="w-3.5 h-3.5 shrink-0"
                    strokeWidth={1.25}
                    aria-hidden="true"
                  />
                ) : (
                  <Plus
                    className="w-3.5 h-3.5 shrink-0"
                    strokeWidth={1.25}
                    aria-hidden="true"
                  />
                )}
              </span>

              <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums shrink-0">
                {archiveStartFormatted} — {totalFormatted}
              </span>
            </button>

            <AnimatePresence initial={false}>
              {archiveExpanded && (
                <motion.div
                  id="archive-deployments-panel"
                  style={{
                    overflow: archiveOverflowVisible ? "visible" : "hidden",
                  }}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : { height: 0, opacity: 0 }
                  }
                  animate={{ height: "auto", opacity: 1 }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { height: 0, opacity: 0 }
                  }
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: 0.48, ease: EASE_EDITORIAL }
                  }
                  onAnimationComplete={() => {
                    if (archiveExpanded) {
                      setArchiveOverflowVisible(true);
                    }
                  }}
                >
                  <div className="pt-8 md:pt-10">
                    {/* Slash-Separated Category Filters */}
                    <div className="pb-6 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4">
                      <div
                        role="tablist"
                        aria-label="Filter archived deployments by category"
                        className="flex flex-wrap items-center gap-x-2.5 gap-y-2 font-mono text-[12px] uppercase tracking-[0.08em]"
                      >
                        {WORK_FILTERS.map((filter, idx) => {
                          const isSelected = activeFilter === filter.key;
                          return (
                            <span
                              key={filter.key}
                              className="inline-flex items-center gap-2.5"
                            >
                              {idx > 0 && (
                                <span
                                  aria-hidden="true"
                                  className="text-[var(--ink-muted)] select-none"
                                >
                                  /
                                </span>
                              )}
                              <button
                                type="button"
                                role="tab"
                                aria-selected={isSelected}
                                onClick={() => setActiveFilter(filter.key)}
                                className={`min-h-[44px] px-2 inline-flex items-center border-b-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                                  isSelected
                                    ? "text-[var(--accent)] border-[var(--accent)] font-medium"
                                    : "text-[var(--ink-secondary)] border-transparent hover:text-[var(--ink-primary)]"
                                }`}
                              >
                                {filter.label}
                              </button>
                            </span>
                          );
                        })}

                        {activeStackTag && (
                          <span className="inline-flex items-center gap-2.5 pl-2 ml-2 border-l border-[var(--border-hairline)]">
                            <span className="text-[var(--ink-muted)]">
                              STACK: {activeStackTag.toUpperCase()}
                            </span>
                            {onClearStackTag && (
                              <button
                                type="button"
                                onClick={onClearStackTag}
                                aria-label={`Clear ${activeStackTag} stack filter`}
                                className="min-h-[44px] px-2 inline-flex items-center gap-1 text-[var(--accent)] hover:text-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                              >
                                <span>CLEAR</span>
                                <X
                                  className="w-3 h-3"
                                  strokeWidth={1.25}
                                  aria-hidden="true"
                                />
                              </button>
                            )}
                          </span>
                        )}
                      </div>

                      <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums">
                        {archiveFilteredFormatted} / {archiveTotalFormatted}
                      </p>
                    </div>

                    {filteredArchiveProjects.length === 0 ? (
                      <div className="mt-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 md:p-10">
                        <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                          00 / NO MATCHING DEPLOYMENTS
                        </p>
                        <p className="mt-3 text-[0.9375rem] md:text-[1rem] leading-[1.6] text-[var(--ink-secondary)] max-w-[60ch]">
                          No archived deployments match the current filter
                          combination.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveFilter("ALL");
                            onClearStackTag?.();
                          }}
                          className="mt-6 min-h-[44px] px-5 py-2.5 border border-[var(--border-hairline)] bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:text-[var(--accent)] active:scale-[0.98] transition-[border-color,color,transform] duration-200 font-mono text-[12px] uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                        >
                          RESET FILTERS
                        </button>
                      </div>
                    ) : (
                      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-10 xl:gap-x-12 items-start">
                        {/* Left 7 Columns: Compact 1px-Ruled Archive Ledger */}
                        <div className="lg:col-span-7">
                          <ol
                            data-tier="archive"
                            className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]"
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
                                  className={`px-4 py-5 md:py-6 lg:px-5 overflow-x-clip transition-colors duration-200 ${
                                    isActive
                                      ? "lg:bg-[var(--bg-subtle)]"
                                      : "bg-transparent"
                                  }`}
                                >
                                  {/* Mobile & Tablet (< 1024px) Inline 16:10 Frame */}
                                  <div className="lg:hidden mb-4">
                                    <ClipRevealImage
                                      src={project.image}
                                      alt={
                                        project.imageAlt ||
                                        `${project.title} live deployment preview`
                                      }
                                      aspectClassName="aspect-[16/10]"
                                      immediate
                                      imageClassName="object-cover object-top"
                                      sizes="(min-width: 768px) 88vw, 92vw"
                                      className="border border-[var(--border-hairline)]"
                                    />
                                  </div>

                                  <div className="flex items-start gap-4 md:gap-5">
                                    <span
                                      className={`font-mono text-[12px] uppercase tracking-[0.08em] tabular-nums pt-1.5 shrink-0 transition-colors duration-200 ${
                                        isActive
                                          ? "text-[var(--accent-hover)]"
                                          : "text-[var(--ink-muted)]"
                                      }`}
                                    >
                                      {rowIndex}
                                    </span>

                                    <div className="min-w-0 flex-1">
                                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                        <motion.h3
                                          className="font-display font-semibold text-[clamp(1.1875rem,1.5vw,1.4375rem)] leading-[1.2] tracking-[-0.02em] text-[var(--ink-primary)] will-change-transform"
                                          animate={{
                                            x:
                                              isActive && !shouldReduceMotion
                                                ? 8
                                                : 0,
                                          }}
                                          transition={
                                            shouldReduceMotion
                                              ? { duration: 0 }
                                              : {
                                                  duration: DURATION.fast,
                                                  ease: EASE_EDITORIAL,
                                                }
                                          }
                                        >
                                          {project.title}
                                        </motion.h3>

                                        <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] shrink-0">
                                          {project.category}
                                        </span>
                                      </div>

                                      <p className="mt-1.5 text-[0.9375rem] leading-[1.55] text-[var(--ink-secondary)] max-w-[65ch] lg:truncate">
                                        {project.tagline}
                                      </p>

                                      {/* Mobile & Tablet Slash-Separated Mono Stack */}
                                      <p className="lg:hidden mt-2.5 font-mono text-[12px] uppercase tracking-[0.06em] leading-[1.6] text-[var(--ink-muted)] tabular-nums">
                                        {formatProjectStack(project.techStack)}
                                      </p>

                                      {/* Text Actions: LIVE DEMO ↗ and TEARDOWN + (Zero GitHub links) */}
                                      <div className="mt-3 flex flex-wrap items-center gap-6">
                                        <a
                                          href={project.liveUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="min-h-[44px] inline-flex items-center gap-1.5 py-1 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--ink-primary)] hover:text-[var(--accent)] active:scale-[0.98] transition-[color,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                                        >
                                          <span>LIVE DEMO</span>
                                          <ArrowUpRight
                                            className="w-3.5 h-3.5 shrink-0"
                                            strokeWidth={1.25}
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
                                          className="min-h-[44px] inline-flex items-center gap-1.5 py-1 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--ink-secondary)] hover:text-[var(--accent)] active:scale-[0.98] transition-[color,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                                        >
                                          <span>TEARDOWN</span>
                                          <Plus
                                            className="w-3.5 h-3.5 shrink-0"
                                            strokeWidth={1.25}
                                            aria-hidden="true"
                                          />
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </li>
                              );
                            })}
                          </ol>
                        </div>

                        {/* Right 5 Columns (Desktop lg+): Sticky 16:10 Preview Stage */}
                        {activeArchiveProject && (
                          <aside
                            aria-label="Active archived deployment preview"
                            className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24 self-start"
                          >
                            <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                              {/* 16:10 Architectural Viewport */}
                              <div className="relative w-full aspect-[16/10] overflow-hidden bg-[var(--bg-subtle)] border-b border-[var(--border-hairline)]">
                                <AnimatePresence mode="popLayout" initial={false}>
                                  <motion.div
                                    key={activeArchiveProject.id}
                                    data-preview-id={activeArchiveProject.id}
                                    className="absolute inset-0 will-change-[clip-path]"
                                    initial={
                                      shouldReduceMotion
                                        ? {
                                            clipPath: "inset(0% 0% 0% 0%)",
                                            zIndex: 2,
                                          }
                                        : {
                                            clipPath: "inset(100% 0% 0% 0%)",
                                            zIndex: 2,
                                          }
                                    }
                                    animate={{
                                      clipPath: "inset(0% 0% 0% 0%)",
                                      zIndex: 2,
                                    }}
                                    exit={
                                      shouldReduceMotion
                                        ? { opacity: 1, zIndex: 1 }
                                        : { opacity: 0.99, zIndex: 1 }
                                    }
                                    transition={
                                      shouldReduceMotion
                                        ? { duration: 0 }
                                        : {
                                            duration: 0.48,
                                            ease: EASE_EDITORIAL,
                                          }
                                    }
                                  >
                                    <motion.div
                                      className="relative h-full w-full will-change-transform"
                                      initial={
                                        shouldReduceMotion
                                          ? { scale: 1 }
                                          : { scale: 1.06 }
                                      }
                                      animate={{ scale: 1 }}
                                      transition={
                                        shouldReduceMotion
                                          ? { duration: 0 }
                                          : {
                                              duration: 0.48,
                                              ease: EASE_EDITORIAL,
                                            }
                                      }
                                    >
                                      <Image
                                        src={activeArchiveProject.image}
                                        alt={
                                          activeArchiveProject.imageAlt ||
                                          `${activeArchiveProject.title} live deployment preview`
                                        }
                                        fill
                                        loading="eager"
                                        sizes="(min-width: 1280px) 38vw, 42vw"
                                        className="object-cover object-top"
                                      />
                                    </motion.div>
                                  </motion.div>
                                </AnimatePresence>
                              </div>

                              {/* Preview Metadata & Quick Actions */}
                              <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-baseline justify-between gap-4">
                                <div className="min-w-0">
                                  <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--accent)] tabular-nums">
                                    {canonicalIndexById.get(
                                      activeArchiveProject.id
                                    ) || archiveStartFormatted}{" "}
                                    / {totalFormatted}
                                  </p>
                                  <p className="mt-1 font-display font-semibold text-2xl leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)] truncate">
                                    {activeArchiveProject.title}
                                  </p>
                                </div>
                                <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] shrink-0">
                                  {activeArchiveProject.category}
                                </span>
                              </div>

                              <div className="px-5 py-4 border-b border-[var(--border-hairline)] bg-[var(--bg-paper)]">
                                <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] mb-1.5">
                                  STACK SPECIFICATION
                                </p>
                                <p className="font-mono text-[12px] uppercase tracking-[0.06em] leading-[1.7] text-[var(--ink-primary)] tabular-nums">
                                  {formatProjectStack(
                                    activeArchiveProject.techStack
                                  )}
                                </p>
                              </div>

                              <div className="grid grid-cols-2 divide-x divide-[var(--border-hairline)]">
                                <button
                                  type="button"
                                  onClick={(e) =>
                                    handleOpenTeardown(
                                      activeArchiveProject,
                                      e.currentTarget
                                    )
                                  }
                                  className="min-h-[48px] px-4 py-3 inline-flex items-center justify-center gap-2 bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-hover)] active:scale-[0.98] transition-[background-color,color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                                >
                                  <span>TEARDOWN</span>
                                  <Plus
                                    className="w-3.5 h-3.5 shrink-0"
                                    strokeWidth={1.25}
                                    aria-hidden="true"
                                  />
                                </button>

                                <a
                                  href={activeArchiveProject.liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="min-h-[48px] px-4 py-3 inline-flex items-center justify-center gap-2 bg-[var(--ink-primary)] text-[var(--bg-paper)] hover:bg-[var(--accent)] active:scale-[0.98] transition-[background-color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                                >
                                  <span>LIVE DEMO</span>
                                  <ArrowUpRight
                                    className="w-3.5 h-3.5 shrink-0"
                                    strokeWidth={1.25}
                                    aria-hidden="true"
                                  />
                                </a>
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

      {/* Right-Anchored Technical Teardown Drawer */}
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
