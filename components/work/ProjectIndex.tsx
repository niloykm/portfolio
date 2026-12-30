"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Minus, Plus, Search, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useInView,
} from "motion/react";
import { MaskedText } from "@/components/motion";
import SectionRail from "@/components/SectionRail";
import {
  filterCategories,
  projects as defaultProjects,
  type FilterCategory,
  type Project,
} from "@/data/projects";
import {
  ARROW_NUDGE_X,
  ARROW_NUDGE_X_SM,
  DURATION,
  EASE_OUT,
  ICON_ROTATE_90,
  PRESS_VARIANTS,
  SPRING_PILL,
  SPRING_TACTILE,
  TAP_SCALE,
  useCanHover,
  useIsMobileViewport,
  useReducedMotionSafe,
} from "@/lib/motion";
import { getPublicProjects } from "@/lib/projects";
import {
  EMPTY_STATE_SUGGESTIONS,
  semanticFallbackSearch,
} from "@/lib/projectSearch";
import ProjectLogoBadge from "./ProjectLogo";
import TeardownDrawer from "./TeardownDrawer";

const STACK_FILTER_FAMILIES: ReadonlyArray<{
  key: string;
  label: string;
  matcher: RegExp;
}> = [
  { key: "Next.js", label: "Next.js", matcher: /^next\.js/i },
  { key: "TypeScript", label: "TypeScript", matcher: /^typescript$/i },
  { key: "React", label: "React", matcher: /^react(\.js|\s+19|\s+18)?$/i },
  { key: "NestJS", label: "NestJS", matcher: /^nestjs/i },
  { key: "MongoDB", label: "MongoDB", matcher: /^mongodb/i },
  { key: "PostgreSQL", label: "PostgreSQL", matcher: /^postgresql/i },
  { key: "Tailwind CSS", label: "Tailwind CSS", matcher: /^tailwind css/i },
  { key: "Zustand", label: "Zustand", matcher: /^zustand/i },
];

function matchesStackFamily(techStack: readonly string[], familyKey: string): boolean {
  const family = STACK_FILTER_FAMILIES.find((item) => item.key === familyKey);
  if (!family) {
    const normalized = familyKey.trim().toLowerCase();
    return techStack.some((item) => item.toLowerCase().includes(normalized));
  }
  return techStack.some((item) => family.matcher.test(item.trim()));
}

function matchesDirectSearch(project: Project, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const hay = [
    project.title,
    project.category,
    project.filterCategory,
    project.engagementType,
    project.tagline,
    project.description,
    ...(project.techStack || []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return hay.includes(needle);
}

function formatIndex(num: number): string {
  return String(num).padStart(2, "0");
}

function EngagementBadge({
  engagementType,
  compact = false,
}: {
  engagementType?: Project["engagementType"];
  compact?: boolean;
}) {
  if (!engagementType) return null;
  const isPaidEngagement = engagementType !== "Independent Build";

  return (
    <span
      data-engagement-badge={engagementType}
      data-engagement-paid={isPaidEngagement ? "true" : "false"}
      className={`inline-flex items-center gap-1.5 rounded-md border font-mono uppercase tracking-[0.06em] whitespace-nowrap ${
        compact ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-[11px]"
      } ${
        isPaidEngagement
          ? "bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--ink-primary)] font-medium"
          : "bg-[var(--bg-elevated)] border-[var(--border-hairline)] text-[var(--ink-secondary)]"
      }`}
    >
      {isPaidEngagement && (
        <span
          className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0"
          aria-hidden="true"
        />
      )}
      <span>{engagementType}</span>
    </span>
  );
}

interface FeaturedProjectPlateProps {
  project: Project;
  displayIndex: string;
  reduceMotion: boolean;
  canHover: boolean;
  isMobile: boolean;
  priority: boolean;
  onOpenTeardown: (project: Project, trigger: HTMLElement | null) => void;
}

function FeaturedProjectPlate({
  project,
  displayIndex,
  reduceMotion,
  canHover,
  isMobile,
  priority,
  onOpenTeardown,
}: FeaturedProjectPlateProps) {
  const plateRef = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState(priority);
  const [isPlateHovered, setIsPlateHovered] = useState(false);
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
      data-display-index={displayIndex}
      initial={reduceMotion ? false : { opacity: 0, y: hiddenY }}
      animate={
        shouldShow ? { opacity: 1, y: 0 } : { opacity: 0, y: hiddenY }
      }
      whileHover={
        canHover && !reduceMotion
          ? { y: -2, transition: { duration: DURATION.fast, ease: EASE_OUT } }
          : undefined
      }
      onHoverStart={() => {
        if (canHover) setIsPlateHovered(true);
      }}
      onHoverEnd={() => setIsPlateHovered(false)}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: DURATION.drawer, ease: EASE_OUT }
      }
      className="group rounded-xl bg-[var(--bg-raised)] optical-frame p-2.5 sm:p-3 lg:p-3.5 transition-[border-color,background-color] duration-fast ease-ui hover:border-[var(--accent-border)] will-change-transform"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
        {/* Always-Visible 16:10 Live Screenshot Plate (tap opens teardown) */}
        <div className="lg:col-span-6 min-w-0">
          <button
            type="button"
            onClick={(e) => onOpenTeardown(project, e.currentTarget)}
            aria-label={`Inspect technical teardown for ${project.title}`}
            className="block w-full text-left relative aspect-[16/10] overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <motion.div
              animate={{
                scale: canHover && isPlateHovered && !reduceMotion ? 1.025 : 1,
              }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: DURATION.base, ease: EASE_OUT }
              }
              className="w-full h-full will-change-transform"
            >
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
                className="w-full h-full object-cover object-top"
              />
            </motion.div>
          </button>
        </div>

        {/* Project Identity, Readable Summary, Stack Pills & Actions */}
        <div className="lg:col-span-6 min-w-0 flex flex-col justify-between gap-4 px-1 pb-1 lg:py-1">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <ProjectLogoBadge projectId={project.id} size="md" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      data-project-row-index={project.id}
                      className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent)] tabular-nums shrink-0"
                    >
                      {displayIndex}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.07em] text-[var(--ink-muted)] truncate">
                      {project.category}
                    </span>
                  </div>
                  <h3 className="mt-0.5 font-display font-semibold text-[1.25rem] sm:text-[1.45rem] leading-[1.15] tracking-[-0.025em] text-[var(--ink-primary)] sm:truncate">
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

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <EngagementBadge engagementType={project.engagementType} />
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
              <motion.a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open live deployment for ${project.title}`}
                variants={PRESS_VARIANTS}
                initial="rest"
                animate="rest"
                whileHover={canHover && !reduceMotion ? "hover" : undefined}
                whileTap={reduceMotion ? undefined : "tap"}
                transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                className="min-h-[44px] px-4 py-2 rounded-lg btn-primary-optical inline-flex items-center justify-center gap-1.5 font-mono text-[12px] font-medium uppercase tracking-[0.07em] whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
              >
                <span>Live Demo</span>
                <motion.span
                  variants={ARROW_NUDGE_X}
                  className="inline-flex shrink-0 will-change-transform"
                  aria-hidden="true"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </motion.span>
              </motion.a>

              <motion.button
                type="button"
                onClick={(e) => onOpenTeardown(project, e.currentTarget)}
                aria-label={`Open technical teardown for ${project.title}`}
                variants={PRESS_VARIANTS}
                initial="rest"
                animate="rest"
                whileHover={canHover && !reduceMotion ? "hover" : undefined}
                whileTap={reduceMotion ? undefined : "tap"}
                transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                className="min-h-[44px] px-4 py-2 rounded-lg btn-optical inline-flex items-center justify-center gap-1.5 font-mono text-[12px] font-medium uppercase tracking-[0.07em] whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
              >
                <span>Teardown</span>
                <motion.span
                  variants={ICON_ROTATE_90}
                  className="inline-flex shrink-0 will-change-transform"
                  aria-hidden="true"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                </motion.span>
              </motion.button>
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
  activeStackTag: externalStackTag = "",
  onClearStackTag,
  externalSelectedProject = null,
  onExternalProjectHandled,
}: ProjectIndexProps) {
  const reduceMotion = useReducedMotionSafe();
  const canHover = useCanHover();
  const isMobile = useIsMobileViewport();
  const sectionRef = useRef<HTMLElement | null>(null);
  const archiveOpenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const archiveCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const publicProjects = useMemo(() => {
    const source =
      workData && workData.length > 0 ? workData : defaultProjects;
    return getPublicProjects(source) as Project[];
  }, [workData]);

  const featuredProjects = useMemo(
    () => publicProjects.filter((project) => project.featured),
    [publicProjects]
  );

  const archiveProjects = useMemo(
    () => publicProjects.filter((project) => !project.featured),
    [publicProjects]
  );

  const [activeCategory, setActiveCategory] = useState<FilterCategory>("All");
  const [activeStackTag, setActiveStackTag] = useState<string>(externalStackTag);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [archiveExpanded, setArchiveExpanded] = useState(false);
  const [archiveRendered, setArchiveRendered] = useState(false);
  const [archiveVisualOpen, setArchiveVisualOpen] = useState(false);
  const [archiveOverflowVisible, setArchiveOverflowVisible] = useState(false);
  const [activeArchiveProjectId, setActiveArchiveProjectId] = useState<string>(
    () => archiveProjects[0]?.id ?? ""
  );
  const [drawerProject, setDrawerProject] = useState<Project | null>(null);
  const [returnFocusTarget, setReturnFocusTarget] =
    useState<HTMLElement | null>(null);

  useEffect(() => {
    setActiveStackTag(externalStackTag);
  }, [externalStackTag]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<FilterCategory, number>();
    for (const cat of filterCategories) {
      counts.set(
        cat,
        cat === "All"
          ? publicProjects.length
          : publicProjects.filter((p) => p.filterCategory === cat).length
      );
    }
    return counts;
  }, [publicProjects]);

  const trimmedQuery = searchQuery.trim();
  const isFiltered =
    activeCategory !== "All" ||
    activeStackTag.trim() !== "" ||
    trimmedQuery !== "";

  // Base set matching category + search (used so stack chip counts reflect exact resulting matches).
  const categoryAndSearchProjects = useMemo(() => {
    const byCategory =
      activeCategory === "All"
        ? publicProjects
        : publicProjects.filter((p) => p.filterCategory === activeCategory);

    if (!trimmedQuery) return byCategory;

    const directMatches = byCategory.filter((p) =>
      matchesDirectSearch(p, trimmedQuery)
    );
    const semanticIds = new Set(
      (
        semanticFallbackSearch(byCategory, trimmedQuery) as Array<{
          id: string;
          score: number;
        }>
      ).map((hit) => hit.id)
    );

    return byCategory.filter(
      (p) => directMatches.includes(p) || semanticIds.has(p.id)
    );
  }, [publicProjects, activeCategory, trimmedQuery]);

  const stackChipCounts = useMemo(() => {
    return STACK_FILTER_FAMILIES.map((family) => ({
      ...family,
      count: categoryAndSearchProjects.filter((p) =>
        matchesStackFamily(p.techStack || [], family.key)
      ).length,
    }));
  }, [categoryAndSearchProjects]);

  const matchingProjects = useMemo(() => {
    if (!activeStackTag.trim()) return categoryAndSearchProjects;
    return categoryAndSearchProjects.filter((p) =>
      matchesStackFamily(p.techStack || [], activeStackTag)
    );
  }, [categoryAndSearchProjects, activeStackTag]);

  const filteredFeaturedProjects = useMemo(
    () => matchingProjects.filter((project) => project.featured),
    [matchingProjects]
  );

  const filteredArchiveProjects = useMemo(
    () => matchingProjects.filter((project) => !project.featured),
    [matchingProjects]
  );

  // Contiguous 01..N index map across all currently matching projects.
  const visibleIndexById = useMemo(() => {
    const map = new Map<string, string>();
    const ordered = [...filteredFeaturedProjects, ...filteredArchiveProjects];
    ordered.forEach((project, idx) => {
      map.set(project.id, formatIndex(idx + 1));
    });
    return map;
  }, [filteredFeaturedProjects, filteredArchiveProjects]);

  // Auto-expand archive when a filter/search is active so matching projects are never hidden.
  const showArchive =
    filteredArchiveProjects.length > 0 && (archiveExpanded || isFiltered);

  // Smooth GPU + CSS grid-row disclosure state machine for both open AND close.
  useEffect(() => {
    if (archiveOpenTimerRef.current) {
      clearTimeout(archiveOpenTimerRef.current);
      archiveOpenTimerRef.current = null;
    }
    if (archiveCloseTimerRef.current) {
      clearTimeout(archiveCloseTimerRef.current);
      archiveCloseTimerRef.current = null;
    }

    let raf1 = 0;
    let raf2 = 0;

    if (showArchive) {
      setArchiveRendered(true);
      if (reduceMotion || isFiltered) {
        setArchiveVisualOpen(true);
        setArchiveOverflowVisible(true);
      } else {
        raf1 = window.requestAnimationFrame(() => {
          raf2 = window.requestAnimationFrame(() => {
            setArchiveVisualOpen(true);
          });
        });
        archiveOpenTimerRef.current = setTimeout(() => {
          setArchiveOverflowVisible(true);
        }, 350);
      }
    } else {
      setArchiveOverflowVisible(false);
      setArchiveVisualOpen(false);
      if (reduceMotion) {
        setArchiveRendered(false);
      } else {
        archiveCloseTimerRef.current = setTimeout(() => {
          setArchiveRendered(false);
        }, 360);
      }
    }

    return () => {
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [showArchive, reduceMotion, isFiltered]);

  useEffect(() => {
    return () => {
      if (archiveOpenTimerRef.current) clearTimeout(archiveOpenTimerRef.current);
      if (archiveCloseTimerRef.current) clearTimeout(archiveCloseTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (filteredArchiveProjects.length === 0) return;
    const stillVisible = filteredArchiveProjects.some(
      (p) => p.id === activeArchiveProjectId
    );
    if (!stillVisible) {
      setActiveArchiveProjectId(filteredArchiveProjects[0].id);
    }
  }, [filteredArchiveProjects, activeArchiveProjectId]);

  // Open teardown drawer when triggered from Hero showcase stack or Command Palette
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
      null
    );
  }, [filteredArchiveProjects, activeArchiveProjectId]);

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

  const handleResetFilters = useCallback(() => {
    setActiveCategory("All");
    setActiveStackTag("");
    setSearchQuery("");
    onClearStackTag?.();
  }, [onClearStackTag]);

  const handleToggleStack = useCallback(
    (key: string) => {
      setActiveStackTag((prev) => {
        const next = prev === key ? "" : key;
        if (!next) onClearStackTag?.();
        return next;
      });
    },
    [onClearStackTag]
  );

  const totalCount = publicProjects.length;
  const matchingCount = matchingProjects.length;
  const visibleCount =
    filteredFeaturedProjects.length +
    (showArchive ? filteredArchiveProjects.length : 0);

  const archiveStartNum = filteredFeaturedProjects.length + 1;
  const archiveRangeLabel = `${formatIndex(archiveStartNum)} — ${formatIndex(
    matchingCount
  )}`;

  const railMeta = isFiltered
    ? `${formatIndex(matchingCount)} OF ${formatIndex(totalCount)} MATCHING`
    : `${formatIndex(featuredProjects.length)} FEATURED · ${formatIndex(
        totalCount
      )} LIVE`;

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="work-heading"
      className="bg-[var(--bg-canvas)] text-[var(--ink-primary)] scroll-mt-14"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-5 md:px-10 lg:px-14 py-12 sm:py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-x-10">
          {/* Sticky Left Architectural Rail (25% desktop column) */}
          <SectionRail
            index="01"
            label="SELECTED SYSTEMS"
            sectionRef={sectionRef}
            meta={railMeta}
            description="Every system below renders its live production capture from 2026-12-22 with full architectural teardowns."
          />

          {/* Main 9-Column Visual-First Showcase */}
          <div className="lg:col-span-9 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <MaskedText
                  as="h2"
                  id="work-heading"
                  className="editorial-h2 font-display font-bold text-[var(--ink-primary)]"
                  lines={["Selected Engineering Work"]}
                />
                <p className="mt-3 font-sans text-[1rem] md:text-[1.0625rem] leading-[1.6] text-[var(--ink-secondary)] max-w-[60ch]">
                  Production SaaS platforms, clinical portals, and
                  high-throughput web systems shipped end to end.
                </p>
              </div>

              <p
                data-showing-count="true"
                aria-live="polite"
                className="font-mono text-[12px] uppercase tracking-[0.07em] text-[var(--ink-muted)] tabular-nums shrink-0"
              >
                {isFiltered ? (
                  <>
                    Showing{" "}
                    <span className="text-[var(--ink-primary)] font-medium">
                      {visibleCount}
                    </span>{" "}
                    of{" "}
                    <span className="text-[var(--ink-primary)] font-medium">
                      {matchingCount}
                    </span>{" "}
                    matching ({totalCount} total)
                  </>
                ) : (
                  <>
                    Showing{" "}
                    <span className="text-[var(--ink-primary)] font-medium">
                      {visibleCount}
                    </span>{" "}
                    of{" "}
                    <span className="text-[var(--ink-primary)] font-medium">
                      {totalCount}
                    </span>
                  </>
                )}
              </p>
            </div>

            {/* Canonical Category Tabs + Search + Dynamic Stack Chips */}
            <div className="mt-7 pb-5 border-b border-[var(--border-hairline)] space-y-3.5">
              {/* Row 1: Full-width Mutually Exclusive Domain Tabs (scrollable rail on mobile, single row on desktop) */}
              <div
                role="tablist"
                aria-label="Filter projects by domain"
                className="w-full lg:w-fit flex flex-nowrap lg:flex-wrap items-center gap-1 p-1.5 rounded-xl bg-[var(--bg-raised)] optical-frame overflow-x-auto lg:overflow-visible no-scrollbar snap-x scroll-rail-fade pr-6 lg:pr-1.5"
              >
                {filterCategories.map((category) => {
                  const isSelected = activeCategory === category;
                  const count = categoryCounts.get(category) ?? 0;
                  return (
                    <motion.button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      data-category-tab={category}
                      data-category-count={count}
                      whileTap={
                        reduceMotion ? undefined : { scale: TAP_SCALE.default }
                      }
                      transition={
                        reduceMotion ? { duration: 0 } : SPRING_TACTILE
                      }
                      onClick={() => setActiveCategory(category)}
                      className={`relative min-h-[44px] lg:min-h-[38px] px-3.5 lg:px-3 py-1.5 rounded-lg inline-flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.06em] transition-colors duration-micro ease-ui whitespace-nowrap snap-start shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] will-change-transform ${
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
                        <span>{category}</span>
                        <span className="text-[11px] text-[var(--ink-muted)] tabular-nums">
                          {count}
                        </span>
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Row 2: Dynamic Stack Chips + Instant Search Input */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div
                  aria-label="Filter projects by technology stack"
                  className="flex items-center gap-1.5 min-w-0"
                >
                  <span className="font-mono text-[11px] uppercase tracking-[0.07em] text-[var(--ink-muted)] mr-1 shrink-0">
                    Stack:
                  </span>
                  <div className="flex flex-nowrap lg:flex-wrap items-center gap-1.5 min-w-0 overflow-x-auto lg:overflow-visible no-scrollbar snap-x scroll-rail-fade py-0.5 pr-6 lg:pr-0">
                    {stackChipCounts.map((chip) => {
                      const isActive = activeStackTag === chip.key;
                      const isDisabled = chip.count === 0 && !isActive;
                      return (
                        <motion.button
                          key={chip.key}
                          type="button"
                          disabled={isDisabled}
                          aria-pressed={isActive}
                          data-stack-chip={chip.key}
                          data-stack-count={chip.count}
                          whileTap={
                            reduceMotion || isDisabled
                              ? undefined
                              : { scale: TAP_SCALE.default }
                          }
                          transition={
                            reduceMotion ? { duration: 0 } : SPRING_TACTILE
                          }
                          onClick={() => handleToggleStack(chip.key)}
                          className={`min-h-[44px] lg:min-h-[34px] px-3 lg:px-2.5 py-1 rounded-md border inline-flex items-center gap-1.5 font-mono text-[11px] transition-[background-color,border-color,color] duration-micro ease-ui whitespace-nowrap shrink-0 snap-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] will-change-transform ${
                            isActive
                              ? "bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--ink-primary)] font-medium"
                              : isDisabled
                              ? "bg-[var(--bg-raised)] border-[var(--border-hairline)] text-[var(--ink-muted)] opacity-45 cursor-not-allowed"
                              : "bg-[var(--bg-raised)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--accent-border)] hover:text-[var(--ink-primary)]"
                          }`}
                        >
                          <span>{chip.label}</span>
                          <span className="text-[10px] text-[var(--ink-muted)] tabular-nums">
                            {chip.count}
                          </span>
                        </motion.button>
                      );
                    })}

                    {isFiltered && (
                      <motion.button
                        type="button"
                        onClick={handleResetFilters}
                        whileTap={
                          reduceMotion ? undefined : { scale: TAP_SCALE.default }
                        }
                        transition={
                          reduceMotion ? { duration: 0 } : SPRING_TACTILE
                        }
                        className="min-h-[44px] lg:min-h-[34px] px-3 lg:px-2.5 py-1 rounded-md border border-[var(--accent-border)] bg-[var(--bg-elevated)] inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--accent)] hover:text-[var(--accent-hover)] whitespace-nowrap shrink-0 snap-start transition-colors duration-micro ease-ui focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] will-change-transform"
                      >
                        <X className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
                        <span>Clear All</span>
                      </motion.button>
                    )}
                  </div>
                </div>

                {/* Instant Search Input */}
                <div className="relative w-full lg:w-[250px] shrink-0">
                  <label htmlFor="project-search" className="sr-only">
                    Search shipped projects
                  </label>
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--ink-muted)]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <input
                    id="project-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search projects or stack..."
                    className="input-field w-full min-h-[44px] lg:min-h-[40px] pl-10 lg:pl-9 pr-11 lg:pr-9 py-2 lg:py-1.5 rounded-lg bg-[var(--bg-raised)] border border-[var(--border-input)] text-[16px] lg:text-[0.875rem] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-[border-color,box-shadow] duration-micro ease-ui"
                  />
                  {searchQuery && (
                    <motion.button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      whileTap={
                        reduceMotion ? undefined : { scale: TAP_SCALE.icon }
                      }
                      transition={
                        reduceMotion ? { duration: 0 } : SPRING_TACTILE
                      }
                      aria-label="Clear search query"
                      className="absolute right-0 lg:right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 lg:w-7 lg:h-7 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] transition-colors duration-micro ease-ui focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] will-change-transform"
                    >
                      <X className="w-4 h-4 lg:w-3.5 lg:h-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </motion.button>
                  )}
                </div>
              </div>
            </div>

            {/* Empty State (Zero Matching Projects Across Both Tiers) */}
            {matchingCount === 0 ? (
              <div
                data-empty-state="true"
                className="mt-7 rounded-xl bg-[var(--bg-raised)] optical-frame p-6 sm:p-8 md:p-10"
              >
                <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums">
                  00 / NO MATCHING SYSTEMS
                </p>
                <p className="mt-2.5 text-[0.95rem] text-[var(--ink-secondary)] max-w-[54ch]">
                  No shipped projects match the current domain, stack, or search
                  criteria. Reset filters or try a quick search below to inspect
                  all {totalCount} live deployments.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {EMPTY_STATE_SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => {
                        setActiveCategory("All");
                        setActiveStackTag("");
                        onClearStackTag?.();
                        setSearchQuery(suggestion);
                      }}
                      className="min-h-[44px] px-3 py-2 rounded-lg btn-optical font-mono text-[11px] text-[var(--ink-secondary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
                <motion.button
                  type="button"
                  onClick={handleResetFilters}
                  whileTap={
                    reduceMotion ? undefined : { scale: TAP_SCALE.default }
                  }
                  transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                  className="mt-5 min-h-[44px] px-5 py-2.5 rounded-lg btn-primary-optical font-mono text-[12px] font-medium uppercase tracking-[0.07em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                >
                  Reset Filters
                </motion.button>
              </div>
            ) : (
              <>
                {/* Tier A — Always-Visible Visual-First Featured Plates */}
                {filteredFeaturedProjects.length > 0 && (
                  <div data-tier="featured" className="mt-7 space-y-5">
                    {filteredFeaturedProjects.map((project, idx) => (
                      <FeaturedProjectPlate
                        key={project.id}
                        project={project}
                        displayIndex={
                          visibleIndexById.get(project.id) ||
                          formatIndex(idx + 1)
                        }
                        reduceMotion={reduceMotion}
                        canHover={canHover}
                        isMobile={isMobile}
                        priority={idx === 0}
                        onOpenTeardown={handleOpenTeardown}
                      />
                    ))}
                  </div>
                )}

                {/* Tier B — Verified Archive Deployments */}
                {filteredArchiveProjects.length > 0 && (
                  <div className={filteredFeaturedProjects.length > 0 ? "mt-8" : "mt-7"}>
                    {isFiltered ? (
                      <div className="mb-4 flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-3 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums">
                        <span>
                          Matching Archive Deployments (
                          {filteredArchiveProjects.length})
                        </span>
                        <span>{archiveRangeLabel}</span>
                      </div>
                    ) : (
                      <motion.button
                        type="button"
                        aria-expanded={showArchive}
                        aria-controls="archive-deployments-panel"
                        variants={PRESS_VARIANTS}
                        initial="rest"
                        animate="rest"
                        whileHover={
                          canHover && !reduceMotion ? "hover" : undefined
                        }
                        whileTap={reduceMotion ? undefined : "tap"}
                        transition={
                          reduceMotion ? { duration: 0 } : SPRING_TACTILE
                        }
                        onClick={() => setArchiveExpanded((prev) => !prev)}
                        className="w-full min-h-[56px] px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl btn-optical flex items-center justify-between gap-3 font-mono text-[12px] font-medium uppercase tracking-[0.07em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                      >
                        <span className="inline-flex items-center gap-2.5 text-left min-w-0">
                          <span className="leading-snug sm:truncate">
                            {showArchive
                              ? `Collapse Archive (${filteredArchiveProjects.length})`
                              : `View All ${matchingCount} Shipped Projects (+${filteredArchiveProjects.length} Archive)`}
                          </span>
                          {showArchive ? (
                            <Minus
                              className="w-4 h-4 shrink-0 text-[var(--accent)]"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                          ) : (
                            <motion.span
                              variants={ICON_ROTATE_90}
                              className="inline-flex shrink-0 will-change-transform"
                              aria-hidden="true"
                            >
                              <Plus
                                className="w-4 h-4 text-[var(--accent)]"
                                strokeWidth={1.5}
                              />
                            </motion.span>
                          )}
                        </span>

                        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums shrink-0">
                          {archiveRangeLabel}
                        </span>
                      </motion.button>
                    )}

                    {archiveRendered && (
                      <div
                        id="archive-deployments-panel"
                        data-open={archiveVisualOpen ? "true" : "false"}
                        data-overflow-visible={
                          archiveOverflowVisible ? "true" : "false"
                        }
                        aria-hidden={!archiveVisualOpen}
                        className="disclosure-grid"
                      >
                        <div className="disclosure-grid-inner">
                          <div className="disclosure-grid-content">
                            <div className={isFiltered ? "pt-1" : "pt-6"}>
                              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                                {/* Archive Ledger Rows (Desktop) / Full-Bleed Cards (Mobile) */}
                                <ol
                                  data-tier="archive"
                                  className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4 xl:gap-2.5"
                                >
                                  {filteredArchiveProjects.map((project, idx) => {
                                    const rowIndex =
                                      visibleIndexById.get(project.id) ||
                                      formatIndex(archiveStartNum + idx);
                                    const isActive =
                                      activeArchiveProject?.id === project.id;

                                    return (
                                      <motion.li
                                        key={project.id}
                                        data-project-id={project.id}
                                        data-display-index={rowIndex}
                                        data-active={isActive ? "true" : "false"}
                                        tabIndex={0}
                                        whileTap={
                                          canHover && !reduceMotion
                                            ? { scale: TAP_SCALE.default }
                                            : undefined
                                        }
                                        transition={
                                          reduceMotion
                                            ? { duration: 0 }
                                            : SPRING_TACTILE
                                        }
                                        onMouseEnter={() => {
                                          if (canHover) {
                                            setActiveArchiveProjectId(project.id);
                                          }
                                        }}
                                        onFocus={() =>
                                          setActiveArchiveProjectId(project.id)
                                        }
                                        onKeyDown={(e) => {
                                          if (
                                            e.target === e.currentTarget &&
                                            (e.key === "Enter" || e.key === " ")
                                          ) {
                                            e.preventDefault();
                                            setActiveArchiveProjectId(project.id);
                                          }
                                        }}
                                        onClick={(e) => {
                                          const target = e.target as HTMLElement;
                                          if (target.closest("a, button")) return;
                                          if (
                                            typeof window !== "undefined" &&
                                            !window.matchMedia("(min-width: 1280px)")
                                              .matches
                                          ) {
                                            handleOpenTeardown(
                                              project,
                                              e.currentTarget
                                            );
                                            return;
                                          }
                                          setActiveArchiveProjectId(project.id);
                                        }}
                                        className={`group cursor-pointer rounded-xl optical-frame overflow-hidden transition-[background-color,border-color] duration-fast ease-ui focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform ${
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
                                        <div>
                                          <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                              <ProjectLogoBadge
                                                projectId={project.id}
                                                size="sm"
                                                active={isActive}
                                              />
                                              <div className="min-w-0">
                                                <h3 className="font-display font-semibold text-[1.05rem] leading-tight text-[var(--ink-primary)] sm:truncate">
                                                  {project.title}
                                                </h3>
                                                <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] truncate">
                                                  <span
                                                    data-project-row-index={
                                                      project.id
                                                    }
                                                    className="text-[var(--accent)] tabular-nums"
                                                  >
                                                    {rowIndex}
                                                  </span>{" "}
                                                  · {project.category}
                                                </p>
                                              </div>
                                            </div>

                                            <div className="hidden xl:flex items-center gap-2 shrink-0">
                                              <motion.a
                                                href={project.liveUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label={`Open live deployment for ${project.title}`}
                                                onPointerDown={(e) =>
                                                  e.stopPropagation()
                                                }
                                                variants={PRESS_VARIANTS}
                                                initial="rest"
                                                animate="rest"
                                                whileHover={
                                                  canHover && !reduceMotion
                                                    ? "hover"
                                                    : undefined
                                                }
                                                whileTap={
                                                  reduceMotion ? undefined : "tap"
                                                }
                                                transition={
                                                  reduceMotion
                                                    ? { duration: 0 }
                                                    : SPRING_TACTILE
                                                }
                                                className="min-h-[36px] px-3 py-1.5 rounded-lg btn-primary-optical inline-flex items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                                              >
                                                <span>Live</span>
                                                <motion.span
                                                  variants={ARROW_NUDGE_X_SM}
                                                  className="inline-flex shrink-0 will-change-transform"
                                                  aria-hidden="true"
                                                >
                                                  <ArrowUpRight
                                                    className="w-3.5 h-3.5"
                                                    strokeWidth={1.5}
                                                  />
                                                </motion.span>
                                              </motion.a>
                                              <motion.button
                                                type="button"
                                                onPointerDown={(e) =>
                                                  e.stopPropagation()
                                                }
                                                onClick={(e) =>
                                                  handleOpenTeardown(
                                                    project,
                                                    e.currentTarget
                                                  )
                                                }
                                                aria-label={`Open technical teardown for ${project.title}`}
                                                variants={PRESS_VARIANTS}
                                                initial="rest"
                                                animate="rest"
                                                whileHover={
                                                  canHover && !reduceMotion
                                                    ? "hover"
                                                    : undefined
                                                }
                                                whileTap={
                                                  reduceMotion ? undefined : "tap"
                                                }
                                                transition={
                                                  reduceMotion
                                                    ? { duration: 0 }
                                                    : SPRING_TACTILE
                                                }
                                                className="min-h-[36px] px-3 py-1.5 rounded-lg btn-optical inline-flex items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                                              >
                                                <span>Teardown</span>
                                                <motion.span
                                                  variants={ICON_ROTATE_90}
                                                  className="inline-flex shrink-0 will-change-transform"
                                                  aria-hidden="true"
                                                >
                                                  <Plus
                                                    className="w-3.5 h-3.5"
                                                    strokeWidth={1.5}
                                                  />
                                                </motion.span>
                                              </motion.button>
                                            </div>
                                          </div>
                                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                            <EngagementBadge
                                              engagementType={
                                                project.engagementType
                                              }
                                              compact
                                            />
                                          </div>
                                        </div>

                                        <p className="text-[0.875rem] leading-[1.5] text-[var(--ink-secondary)] line-clamp-2">
                                          {project.tagline}
                                        </p>

                                        <div className="xl:hidden grid grid-cols-2 gap-2 pt-1">
                                          <motion.a
                                            href={project.liveUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onPointerDown={(e) =>
                                              e.stopPropagation()
                                            }
                                            variants={PRESS_VARIANTS}
                                            initial="rest"
                                            animate="rest"
                                            whileHover={
                                              canHover && !reduceMotion ? "hover" : undefined
                                            }
                                            whileTap={
                                              reduceMotion ? undefined : "tap"
                                            }
                                            transition={
                                              reduceMotion
                                                ? { duration: 0 }
                                                : SPRING_TACTILE
                                            }
                                            className="min-h-[44px] px-3 py-2 rounded-lg btn-primary-optical inline-flex items-center justify-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                                          >
                                            <span>Live Demo</span>
                                            <motion.span
                                              variants={ARROW_NUDGE_X}
                                              className="inline-flex shrink-0 will-change-transform"
                                              aria-hidden="true"
                                            >
                                              <ArrowUpRight
                                                className="w-3.5 h-3.5"
                                                strokeWidth={1.5}
                                              />
                                            </motion.span>
                                          </motion.a>
                                          <motion.button
                                            type="button"
                                            onPointerDown={(e) =>
                                              e.stopPropagation()
                                            }
                                            onClick={(e) =>
                                              handleOpenTeardown(
                                                project,
                                                e.currentTarget
                                              )
                                            }
                                            variants={PRESS_VARIANTS}
                                            initial="rest"
                                            animate="rest"
                                            whileHover={
                                              canHover && !reduceMotion ? "hover" : undefined
                                            }
                                            whileTap={
                                              reduceMotion ? undefined : "tap"
                                            }
                                            transition={
                                              reduceMotion
                                                ? { duration: 0 }
                                                : SPRING_TACTILE
                                            }
                                            className="min-h-[44px] px-3 py-2 rounded-lg btn-optical inline-flex items-center justify-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                                          >
                                            <span>Teardown</span>
                                            <motion.span
                                              variants={ICON_ROTATE_90}
                                              className="inline-flex shrink-0 will-change-transform"
                                              aria-hidden="true"
                                            >
                                              <Plus
                                                className="w-3.5 h-3.5"
                                                strokeWidth={1.5}
                                              />
                                            </motion.span>
                                          </motion.button>
                                        </div>
                                      </div>
                                    </motion.li>
                                  );
                                })}
                              </ol>

                              {/* Sticky Right Preview Stage on Desktop (xl+) */}
                              {activeArchiveProject && (
                                <aside
                                  aria-label="Active archived deployment preview"
                                  data-archive-preview="true"
                                  className="hidden xl:block xl:col-span-5 xl:sticky xl:top-24 self-start"
                                >
                                  <div className="rounded-xl bg-[var(--bg-raised)] optical-frame p-3">
                                    <div className="flex items-center justify-between gap-3 px-1 pb-1.5">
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
                                        {visibleIndexById.get(
                                          activeArchiveProject.id
                                        ) || formatIndex(archiveStartNum)}{" "}
                                        / {formatIndex(matchingCount)}
                                      </span>
                                    </div>
                                    <div className="px-1 pb-2.5">
                                      <EngagementBadge
                                        engagementType={
                                          activeArchiveProject.engagementType
                                        }
                                        compact
                                      />
                                    </div>

                                    <div className="relative w-full aspect-[16/10] overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                                      <AnimatePresence
                                        mode="popLayout"
                                        initial={false}
                                      >
                                        <motion.div
                                          key={activeArchiveProject.id}
                                          data-preview-id={
                                            activeArchiveProject.id
                                          }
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
                                              : {
                                                  opacity: 0,
                                                  scale: 1.02,
                                                  zIndex: 1,
                                                }
                                          }
                                          transition={
                                            reduceMotion
                                              ? { duration: 0 }
                                              : {
                                                  duration: DURATION.panel,
                                                  ease: EASE_OUT,
                                                }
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
                                      <motion.a
                                        href={activeArchiveProject.liveUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        variants={PRESS_VARIANTS}
                                        initial="rest"
                                        animate="rest"
                                        whileHover={
                                          canHover && !reduceMotion ? "hover" : undefined
                                        }
                                        whileTap={
                                          reduceMotion ? undefined : "tap"
                                        }
                                        transition={
                                          reduceMotion
                                            ? { duration: 0 }
                                            : SPRING_TACTILE
                                        }
                                        className="min-h-[44px] px-3 py-2 rounded-lg btn-primary-optical inline-flex items-center justify-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.07em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                                      >
                                        <span>Live Demo</span>
                                        <motion.span
                                          variants={ARROW_NUDGE_X}
                                          className="inline-flex shrink-0 will-change-transform"
                                          aria-hidden="true"
                                        >
                                          <ArrowUpRight
                                            className="w-3.5 h-3.5"
                                            strokeWidth={1.5}
                                          />
                                        </motion.span>
                                      </motion.a>
                                      <motion.button
                                        type="button"
                                        onClick={(e) =>
                                          handleOpenTeardown(
                                            activeArchiveProject,
                                            e.currentTarget
                                          )
                                        }
                                        variants={PRESS_VARIANTS}
                                        initial="rest"
                                        animate="rest"
                                        whileHover={
                                          canHover && !reduceMotion ? "hover" : undefined
                                        }
                                        whileTap={
                                          reduceMotion ? undefined : "tap"
                                        }
                                        transition={
                                          reduceMotion
                                            ? { duration: 0 }
                                            : SPRING_TACTILE
                                        }
                                        className="min-h-[44px] px-3 py-2 rounded-lg btn-optical inline-flex items-center justify-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.07em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                                      >
                                        <span>Teardown</span>
                                        <motion.span
                                          variants={ICON_ROTATE_90}
                                          className="inline-flex shrink-0 will-change-transform"
                                          aria-hidden="true"
                                        >
                                          <Plus
                                            className="w-3.5 h-3.5"
                                            strokeWidth={1.5}
                                          />
                                        </motion.span>
                                      </motion.button>
                                    </div>
                                  </div>
                                </aside>
                              )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Case-Study Technical Teardown Drawer */}
      <TeardownDrawer
        project={drawerProject}
        projectNumber={
          drawerProject
            ? visibleIndexById.get(drawerProject.id) || "01"
            : "01"
        }
        onClose={handleCloseTeardown}
        returnFocusTo={returnFocusTarget}
      />
    </section>
  );
}
