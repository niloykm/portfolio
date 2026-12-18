"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Plus, X } from "lucide-react";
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

  const [activeFilter, setActiveFilter] = useState<WorkFilterKey>("ALL");
  const [activeProjectId, setActiveProjectId] = useState<string>(
    () => publicProjects[0]?.id ?? ""
  );
  const [drawerProject, setDrawerProject] = useState<Project | null>(null);
  const [returnFocusTarget, setReturnFocusTarget] =
    useState<HTMLElement | null>(null);

  const filteredProjects = useMemo(() => {
    const normalizedTag = activeStackTag.trim().toLowerCase();

    return publicProjects.filter((project) => {
      if (!matchesWorkFilter(project, activeFilter)) return false;
      if (!normalizedTag) return true;
      return (project.techStack || []).some((item) =>
        item.toLowerCase().includes(normalizedTag)
      );
    });
  }, [publicProjects, activeFilter, activeStackTag]);

  // Keep activeProjectId synced to a visible project when filters change.
  useEffect(() => {
    if (filteredProjects.length === 0) return;
    const stillVisible = filteredProjects.some(
      (project) => project.id === activeProjectId
    );
    if (!stillVisible) {
      setActiveProjectId(filteredProjects[0].id);
    }
  }, [filteredProjects, activeProjectId]);

  // Open teardown drawer when triggered externally (e.g., from CommandPalette).
  useEffect(() => {
    if (!externalSelectedProject) return;
    const match =
      publicProjects.find((p) => p.id === externalSelectedProject.id) ||
      externalSelectedProject;
    setActiveFilter("ALL");
    setActiveProjectId(match.id);
    setReturnFocusTarget(null);
    setDrawerProject(match);
    onExternalProjectHandled?.();
  }, [externalSelectedProject, publicProjects, onExternalProjectHandled]);

  const activeProject = useMemo(() => {
    return (
      filteredProjects.find((p) => p.id === activeProjectId) ||
      filteredProjects[0] ||
      publicProjects[0] ||
      null
    );
  }, [filteredProjects, activeProjectId, publicProjects]);

  const handleOpenTeardown = useCallback(
    (project: Project, triggerElement: HTMLElement | null) => {
      setReturnFocusTarget(triggerElement);
      setActiveProjectId(project.id);
      setDrawerProject(project);
    },
    []
  );

  const handleCloseTeardown = useCallback(() => {
    setDrawerProject(null);
  }, []);

  const totalFormatted = formatIndex(publicProjects.length);
  const filteredFormatted = formatIndex(filteredProjects.length);

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="bg-[var(--bg-paper)] text-[var(--ink-primary)]"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14">
        <HairlineRule />
      </div>

      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 py-20 md:py-28 lg:py-36">
        {/* Header: 3/9 Asymmetric Split on lg */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-6 lg:gap-x-10 pb-12 md:pb-16">
          <div className="lg:col-span-3 lg:sticky lg:top-24 self-start">
            <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums">
              01 / SELECTED SYSTEMS
            </p>
          </div>

          <div className="lg:col-span-9">
            <MaskedText
              as="h2"
              id="work-heading"
              className="editorial-h2 font-normal text-[var(--ink-primary)]"
              lines={["Selected Engineering Work"]}
            />

            {/* Minimal Slash-Separated Category Filters */}
            <div className="mt-8 pt-6 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Filter projects by category"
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
                        className={`pb-1 border-b-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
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
                        className="inline-flex items-center gap-1 text-[var(--accent)] hover:text-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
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
                {filteredFormatted} / {totalFormatted}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Ledger: 7/5 Asymmetric Split on lg */}
        {filteredProjects.length === 0 ? (
          <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 md:p-12">
            <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              00 / NO MATCHING SYSTEMS
            </p>
            <p className="mt-3 text-[clamp(0.9375rem,1vw,1rem)] leading-[1.6] text-[var(--ink-secondary)] max-w-[60ch]">
              No shipped deployments match the current filter combination.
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-x-10 xl:gap-x-12 items-start">
            {/* Left 7 Columns: 1px-Ruled Project Ledger */}
            <div className="lg:col-span-7">
              <ol className="border-t border-b border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
                {filteredProjects.map((project, idx) => {
                  const rowIndex =
                    canonicalIndexById.get(project.id) || formatIndex(idx + 1);
                  const isActive = activeProject?.id === project.id;

                  return (
                    <li
                      key={project.id}
                      data-project-id={project.id}
                      data-active={isActive ? "true" : "false"}
                      onMouseEnter={() => setActiveProjectId(project.id)}
                      onFocus={() => setActiveProjectId(project.id)}
                      className={`py-7 md:py-8 lg:px-5 overflow-x-clip transition-colors duration-200 ${
                        isActive ? "lg:bg-[var(--bg-subtle)]" : "bg-transparent"
                      }`}
                    >
                      {/* Mobile & Tablet (< 1024px) Inline 16:10 Frame */}
                      <div className="lg:hidden mb-5">
                        <ClipRevealImage
                          src={project.image}
                          alt={
                            project.imageAlt ||
                            `${project.title} live deployment preview`
                          }
                          aspectClassName="aspect-[16/10]"
                          imageClassName="object-cover object-top"
                          sizes="(min-width: 768px) 88vw, 92vw"
                          className="border border-[var(--border-hairline)]"
                        />
                      </div>

                      <div className="flex items-start gap-4 md:gap-6">
                        <span
                          className={`font-mono text-[12px] uppercase tracking-[0.08em] tabular-nums pt-2 shrink-0 transition-colors duration-200 ${
                            isActive
                              ? "text-[var(--accent)]"
                              : "text-[var(--ink-muted)]"
                          }`}
                        >
                          {rowIndex}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                            <motion.h3
                              className="editorial-h3 font-normal text-[var(--ink-primary)] will-change-transform"
                              animate={{
                                x: isActive && !shouldReduceMotion ? 8 : 0,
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

                          <p className="mt-2 text-[clamp(0.9375rem,1vw,1rem)] leading-[1.55] text-[var(--ink-secondary)] max-w-[65ch] lg:truncate">
                            {project.tagline}
                          </p>

                          {/* Mobile & Tablet Slash-Separated Mono Stack */}
                          <p className="lg:hidden mt-3 font-mono text-[12px] uppercase tracking-[0.08em] leading-[1.6] text-[var(--ink-muted)] tabular-nums">
                            {formatProjectStack(project.techStack)}
                          </p>

                          {/* Text Actions: LIVE DEMO ↗ and TEARDOWN + (Zero GitHub links) */}
                          <div className="mt-4 flex flex-wrap items-center gap-6">
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 py-1 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--ink-primary)] hover:text-[var(--accent)] active:scale-[0.98] transition-[color,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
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
                              className="inline-flex items-center gap-1.5 py-1 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--ink-secondary)] hover:text-[var(--accent)] active:scale-[0.98] transition-[color,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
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
            {activeProject && (
              <aside
                aria-label="Active project preview"
                className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24 self-start"
              >
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                  {/* 16:10 Architectural Viewport */}
                  <div className="relative w-full aspect-[16/10] overflow-hidden bg-[var(--bg-subtle)] border-b border-[var(--border-hairline)]">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.div
                        key={activeProject.id}
                        data-preview-id={activeProject.id}
                        className="absolute inset-0 will-change-[clip-path]"
                        initial={
                          shouldReduceMotion
                            ? { clipPath: "inset(0% 0% 0% 0%)", zIndex: 2 }
                            : { clipPath: "inset(100% 0% 0% 0%)", zIndex: 2 }
                        }
                        animate={{ clipPath: "inset(0% 0% 0% 0%)", zIndex: 2 }}
                        exit={
                          shouldReduceMotion
                            ? { opacity: 1, zIndex: 1 }
                            : { opacity: 0.99, zIndex: 1 }
                        }
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { duration: 0.48, ease: EASE_EDITORIAL }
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
                              : { duration: 0.48, ease: EASE_EDITORIAL }
                          }
                        >
                          <Image
                            src={activeProject.image}
                            alt={
                              activeProject.imageAlt ||
                              `${activeProject.title} live deployment preview`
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
                        {canonicalIndexById.get(activeProject.id) || "01"} /{" "}
                        {totalFormatted}
                      </p>
                      <p className="mt-1 font-serif text-2xl leading-[1.1] tracking-[-0.015em] text-[var(--ink-primary)] truncate">
                        {activeProject.title}
                      </p>
                    </div>
                    <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] shrink-0">
                      {activeProject.category}
                    </span>
                  </div>

                  <div className="px-5 py-4 border-b border-[var(--border-hairline)] bg-[var(--bg-paper)]">
                    <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] mb-1.5">
                      STACK SPECIFICATION
                    </p>
                    <p className="font-mono text-[12px] uppercase tracking-[0.06em] leading-[1.7] text-[var(--ink-primary)] tabular-nums">
                      {formatProjectStack(activeProject.techStack)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 divide-x divide-[var(--border-hairline)]">
                    <button
                      type="button"
                      onClick={(e) =>
                        handleOpenTeardown(activeProject, e.currentTarget)
                      }
                      className="min-h-[48px] px-4 py-3 inline-flex items-center justify-center gap-2 bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)] active:scale-[0.98] transition-[background-color,color,transform] duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <span>TEARDOWN</span>
                      <Plus
                        className="w-3.5 h-3.5 shrink-0"
                        strokeWidth={1.25}
                        aria-hidden="true"
                      />
                    </button>

                    <a
                      href={activeProject.liveUrl}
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
