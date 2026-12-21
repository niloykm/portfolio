"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ArrowUpRight, Minus, Plus, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { ClipRevealImage, MaskedText } from "@/components/motion";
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

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function getFloatingPreviewDimensions(): { width: number; height: number } {
  if (typeof window === "undefined") {
    return { width: 420, height: 263 };
  }
  const width = window.innerWidth >= 1280 ? 440 : 380;
  return { width, height: Math.round((width * 10) / 16) };
}

const TACTILE_BUTTON_SPRING = {
  type: "spring" as const,
  stiffness: 500,
  damping: 30,
};

interface KineticFilmstripSlideProps {
  project: Project;
  idx: number;
  slideIndex: string;
  isActiveSlide: boolean;
  containerRef: RefObject<HTMLDivElement | null>;
  reduceMotion: boolean;
  mounted: boolean;
  onOpenTeardown: (project: Project, trigger: HTMLElement | null) => void;
}

function KineticFilmstripSlide({
  project,
  idx,
  slideIndex,
  isActiveSlide,
  containerRef,
  reduceMotion,
  mounted,
  onOpenTeardown,
}: KineticFilmstripSlideProps) {
  const slideRef = useRef<HTMLElement | null>(null);
  const { scrollXProgress } = useScroll({
    target: slideRef,
    container: containerRef,
    axis: "x",
    offset: ["start end", "end start"],
  });

  const scale = useTransform(scrollXProgress, [0.05, 0.5, 0.95], [0.93, 1, 0.93]);
  const opacity = useTransform(scrollXProgress, [0.05, 0.5, 0.95], [0.55, 1, 0.55]);
  const imageX = useTransform(scrollXProgress, [0, 1], ["-5%", "5%"]);
  const accentScaleX = useTransform(scrollXProgress, [0.2, 0.5, 0.8], [0, 1, 0]);

  const useKinetic = mounted && !reduceMotion;

  return (
    <motion.article
      ref={slideRef}
      data-featured-slide={project.id}
      data-slide-index={idx}
      style={useKinetic ? { scale, opacity } : undefined}
      className="w-[84vw] max-w-[480px] shrink-0 snap-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-col justify-between will-change-transform relative"
    >
      <div>
        <motion.div
          aria-hidden="true"
          data-slide-accent="true"
          style={
            useKinetic
              ? { scaleX: accentScaleX }
              : { scaleX: isActiveSlide ? 1 : 0 }
          }
          className="h-[2px] w-full origin-center bg-[var(--accent)] will-change-transform"
        />

        <div className="relative w-full aspect-[16/10] overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
          <motion.div
            style={useKinetic ? { x: imageX } : undefined}
            className="absolute inset-y-0 -left-[6%] -right-[6%] will-change-transform"
          >
            <Image
              src={project.image}
              alt={
                project.imageAlt ||
                `${project.title} live deployment preview`
              }
              fill
              priority={idx === 0}
              loading={idx < 2 ? "eager" : "lazy"}
              sizes="88vw"
              className="object-cover object-top"
            />
          </motion.div>
        </div>

        <div className="p-4 sm:p-5">
          <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums">
            <span className="text-[var(--accent)]">{slideIndex}</span> ·{" "}
            {project.category}
          </p>

          <h3 className="mt-1.5 font-display font-semibold text-2xl leading-[1.15] tracking-[-0.025em] text-[var(--ink-primary)]">
            {project.title}
          </h3>

          <p className="mt-2 text-[0.9375rem] leading-[1.5] text-[var(--ink-secondary)]">
            {project.tagline}
          </p>

          <p className="mt-2.5 font-mono text-[11px] uppercase tracking-[0.06em] leading-[1.55] text-[var(--ink-muted)] tabular-nums">
            {formatProjectStack(project.techStack)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 divide-x divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
        <motion.a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          whileTap={reduceMotion ? undefined : { scale: 0.97 }}
          transition={TACTILE_BUTTON_SPRING}
          className="min-h-[44px] px-4 py-2.5 inline-flex items-center justify-center gap-1.5 bg-[var(--ink-primary)] text-[var(--bg-paper)] hover:bg-[var(--accent)] transition-colors duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] whitespace-nowrap"
        >
          <span>LIVE</span>
          <ArrowUpRight
            className="w-3.5 h-3.5 shrink-0"
            strokeWidth={1.25}
            aria-hidden="true"
          />
        </motion.a>

        <motion.button
          type="button"
          whileTap={reduceMotion ? undefined : { scale: 0.97 }}
          transition={TACTILE_BUTTON_SPRING}
          onClick={(e) => onOpenTeardown(project, e.currentTarget)}
          aria-label={`Open technical teardown for ${project.title}`}
          className="min-h-[44px] px-4 py-2.5 inline-flex items-center justify-center gap-1.5 bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)] transition-colors duration-200 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] whitespace-nowrap"
        >
          <span>TEARDOWN</span>
          <Plus
            className="w-3.5 h-3.5 shrink-0"
            strokeWidth={1.25}
            aria-hidden="true"
          />
        </motion.button>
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

  const [mounted, setMounted] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [activeFeaturedId, setActiveFeaturedId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<"pointer" | "keyboard">(
    "pointer"
  );
  const [mobileSlideIndex, setMobileSlideIndex] = useState(0);

  const [archiveExpanded, setArchiveExpanded] = useState(false);
  const [archiveOverflowVisible, setArchiveOverflowVisible] = useState(false);
  const [activeFilter, setActiveFilter] = useState<WorkFilterKey>("ALL");
  const [activeArchiveProjectId, setActiveArchiveProjectId] = useState<string>(
    () => archiveProjects[0]?.id ?? ""
  );
  const [drawerProject, setDrawerProject] = useState<Project | null>(null);
  const [returnFocusTarget, setReturnFocusTarget] =
    useState<HTMLElement | null>(null);

  const filmstripRef = useRef<HTMLDivElement | null>(null);
  const lastInputModalityRef = useRef<"pointer" | "keyboard">("pointer");
  const activeFeaturedIdRef = useRef<string | null>(null);
  const reduceMotion = mounted && Boolean(shouldReduceMotion);

  const { scrollXProgress: filmstripScrollXProgress } = useScroll({
    container: filmstripRef,
  });
  const smoothFilmstripProgress = useSpring(filmstripScrollXProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });
  const minProgress =
    featuredProjects.length > 0 ? 1 / featuredProjects.length : 1;
  const filmstripProgressScaleX = useTransform(
    smoothFilmstripProgress,
    [0, 1],
    [minProgress, 1]
  );

  useEffect(() => {
    activeFeaturedIdRef.current = activeFeaturedId;
  }, [activeFeaturedId]);

  useEffect(() => {
    setMounted(true);
    if (typeof window === "undefined" || !window.matchMedia) return;

    const mq = window.matchMedia("(min-width: 1024px)");
    setIsDesktop(mq.matches);

    const handleMedia = (event: MediaQueryListEvent) => {
      setIsDesktop(event.matches);
      if (!event.matches) {
        setActiveFeaturedId(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === "Tab" ||
        event.key === "ArrowUp" ||
        event.key === "ArrowDown" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        lastInputModalityRef.current = "keyboard";
      }
    };

    const handlePointerDown = () => {
      lastInputModalityRef.current = "pointer";
    };

    mq.addEventListener("change", handleMedia);
    window.addEventListener("keydown", handleKeyDown, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });

    return () => {
      mq.removeEventListener("change", handleMedia);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  // Cursor-tracking floating preview spring physics
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springConfig = { stiffness: 260, damping: 28, mass: 0.6 };
  const springX = useSpring(rawX, springConfig);
  const springY = useSpring(rawY, springConfig);
  const xVelocity = useVelocity(springX);
  const rawRotate = useTransform(xVelocity, [-1200, 0, 1200], [-2.5, 0, 2.5]);
  const rotate = useSpring(rawRotate, { stiffness: 260, damping: 28 });

  const updatePointerPreviewPosition = useCallback(
    (clientX: number, clientY: number, jumpImmediately: boolean) => {
      if (typeof window === "undefined") return;
      const { width: previewW, height: previewH } =
        getFloatingPreviewDimensions();

      const targetX =
        clientX + 28 + previewW <= window.innerWidth - 24
          ? clientX + 28
          : Math.max(24, clientX - previewW - 28);
      const targetY = clamp(
        clientY - previewH * 0.45,
        72,
        Math.max(72, window.innerHeight - previewH - 24)
      );

      if (jumpImmediately || shouldReduceMotion) {
        rawX.jump(targetX);
        rawY.jump(targetY);
        springX.jump(targetX);
        springY.jump(targetY);
      } else {
        rawX.set(targetX);
        rawY.set(targetY);
      }
    },
    [rawX, rawY, springX, springY, shouldReduceMotion]
  );

  const updateKeyboardPreviewPosition = useCallback(
    (rowEl: HTMLElement, jumpImmediately: boolean) => {
      if (typeof window === "undefined") return;
      const { width: previewW, height: previewH } =
        getFloatingPreviewDimensions();
      const rowRect = rowEl.getBoundingClientRect();

      const targetX = Math.max(24, window.innerWidth - previewW - 48);
      const targetY = clamp(
        rowRect.top + rowRect.height / 2 - previewH / 2,
        72,
        Math.max(72, window.innerHeight - previewH - 24)
      );

      if (jumpImmediately || shouldReduceMotion) {
        rawX.jump(targetX);
        rawY.jump(targetY);
        springX.jump(targetX);
        springY.jump(targetY);
      } else {
        rawX.set(targetX);
        rawY.set(targetY);
      }
    },
    [rawX, rawY, springX, springY, shouldReduceMotion]
  );

  const supportsHover = useCallback(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  }, []);

  const handleRowPointerEnter = useCallback(
    (projectId: string, event: PointerEvent<HTMLLIElement>) => {
      if (event.pointerType === "touch" || !supportsHover()) return;
      const wasEmpty = activeFeaturedIdRef.current === null;
      setPreviewMode("pointer");
      setActiveFeaturedId(projectId);
      updatePointerPreviewPosition(event.clientX, event.clientY, wasEmpty);
    },
    [supportsHover, updatePointerPreviewPosition]
  );

  const handleRowPointerMove = useCallback(
    (projectId: string, event: PointerEvent<HTMLLIElement>) => {
      if (event.pointerType === "touch" || !supportsHover()) return;
      if (activeFeaturedIdRef.current !== projectId) {
        setActiveFeaturedId(projectId);
      }
      setPreviewMode("pointer");
      updatePointerPreviewPosition(event.clientX, event.clientY, false);
    },
    [supportsHover, updatePointerPreviewPosition]
  );

  const handleRowFocus = useCallback(
    (projectId: string, event: FocusEvent<HTMLLIElement>) => {
      const target = event.target;
      const isKeyboardFocus =
        lastInputModalityRef.current === "keyboard" ||
        (target instanceof HTMLElement && target.matches(":focus-visible"));

      if (!isKeyboardFocus) return;

      const wasEmpty = activeFeaturedIdRef.current === null;
      setPreviewMode("keyboard");
      setActiveFeaturedId(projectId);
      updateKeyboardPreviewPosition(event.currentTarget, wasEmpty);
    },
    [updateKeyboardPreviewPosition]
  );

  const handleFeaturedListPointerLeave = useCallback(() => {
    setActiveFeaturedId(null);
  }, []);

  const handleFeaturedListBlur = useCallback(
    (event: FocusEvent<HTMLOListElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        setActiveFeaturedId(null);
      }
    },
    []
  );

  const handleFilmstripScroll = useCallback(() => {
    const container = filmstripRef.current;
    if (!container || featuredProjects.length === 0) return;

    const viewportCenter = container.scrollLeft + container.clientWidth / 2;
    let closestIdx = 0;
    let closestDist = Infinity;

    const children = container.children;
    for (let i = 0; i < children.length; i++) {
      const child = children[i] as HTMLElement;
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(childCenter - viewportCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    }

    setMobileSlideIndex(clamp(closestIdx, 0, featuredProjects.length - 1));
  }, [featuredProjects.length]);

  const activeFeaturedProject = useMemo(() => {
    if (!activeFeaturedId) return null;
    return featuredProjects.find((p) => p.id === activeFeaturedId) || null;
  }, [featuredProjects, activeFeaturedId]);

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

  useEffect(() => {
    if (!archiveExpanded) {
      setArchiveOverflowVisible(false);
      return;
    }

    if (shouldReduceMotion) {
      setArchiveOverflowVisible(true);
      return;
    }

    const timer = window.setTimeout(() => {
      setArchiveOverflowVisible(true);
    }, 400);

    return () => {
      window.clearTimeout(timer);
    };
  }, [archiveExpanded, shouldReduceMotion]);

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
      setActiveFeaturedId(null);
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
  const mobileActiveFormatted = formatIndex(mobileSlideIndex + 1);
  const mobileProgressScale =
    featuredProjects.length > 0
      ? (mobileSlideIndex + 1) / featuredProjects.length
      : 1;

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="bg-[var(--bg-paper)] text-[var(--ink-primary)] scroll-mt-14"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 py-14 md:py-20 lg:py-24">
        {/* Header: 3/9 Asymmetric Split on lg */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-4 lg:gap-x-10 pb-10 md:pb-12">
          <div className="lg:col-span-3 lg:sticky lg:top-24 self-start">
            <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] tabular-nums">
              <span className="text-[var(--accent)] font-medium">01</span> /
              SELECTED SYSTEMS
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

        {/* Tier A — Desktop (>= 1024px): Kinetic Oversized Typographic Rows */}
        <ol
          data-tier="featured"
          onPointerLeave={handleFeaturedListPointerLeave}
          onBlur={handleFeaturedListBlur}
          className="hidden lg:block border-t border-b border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]"
        >
          {featuredProjects.map((project, idx) => {
            const rowIndex =
              canonicalIndexById.get(project.id) || formatIndex(idx + 1);
            const isActive = activeFeaturedId === project.id;
            const isDimmed =
              activeFeaturedId !== null && activeFeaturedId !== project.id;

            return (
              <motion.li
                key={project.id}
                data-featured-row={project.id}
                data-active={isActive ? "true" : "false"}
                onPointerEnter={(e) => handleRowPointerEnter(project.id, e)}
                onPointerMove={(e) => handleRowPointerMove(project.id, e)}
                onFocus={(e) => handleRowFocus(project.id, e)}
                animate={{ opacity: isDimmed ? 0.24 : 1 }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.3, ease: EASE_EDITORIAL }
                }
                className="group"
              >
                <div className="flex items-center justify-between gap-6">
                  <motion.button
                    type="button"
                    whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                    transition={TACTILE_BUTTON_SPRING}
                    onClick={(e) =>
                      handleOpenTeardown(project, e.currentTarget)
                    }
                    aria-label={`Open technical teardown for ${project.title}`}
                    className="flex-1 min-w-0 py-8 text-left flex items-baseline justify-between gap-8 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
                  >
                    <div className="flex items-baseline gap-6 min-w-0">
                      <span
                        className={`font-mono text-[12px] uppercase tracking-[0.08em] tabular-nums shrink-0 transition-colors duration-200 ${
                          isActive
                            ? "text-[var(--accent)]"
                            : "text-[var(--ink-muted)]"
                        }`}
                      >
                        {rowIndex}
                      </span>

                      <motion.h3
                        animate={{
                          x: isActive && !shouldReduceMotion ? 16 : 0,
                        }}
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { duration: 0.3, ease: EASE_EDITORIAL }
                        }
                        className="font-display font-semibold text-[clamp(2rem,4.2vw,4rem)] leading-[1.02] tracking-[-0.035em] text-[var(--ink-primary)] truncate will-change-transform"
                      >
                        {project.title}
                      </motion.h3>
                    </div>

                    <div className="max-w-[38ch] xl:max-w-[46ch] text-right shrink-0">
                      <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                        {project.category}
                      </p>
                      <p className="mt-1.5 text-[0.9375rem] leading-[1.4] text-[var(--ink-secondary)] line-clamp-2">
                        {project.tagline}
                      </p>
                      <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] tabular-nums">
                        {formatProjectStack(project.techStack)}
                      </p>
                    </div>
                  </motion.button>

                  <motion.a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                    transition={TACTILE_BUTTON_SPRING}
                    aria-label={`Open live deployment for ${project.title}`}
                    className="min-h-[44px] px-3 py-2 inline-flex items-center gap-1.5 shrink-0 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--ink-secondary)] hover:text-[var(--accent)] border border-transparent hover:border-[var(--border-hairline)] transition-[color,border-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap"
                  >
                    <span>LIVE</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 shrink-0"
                      strokeWidth={1.25}
                      aria-hidden="true"
                    />
                  </motion.a>
                </div>
              </motion.li>
            );
          })}
        </ol>

        {/* Tier A — Mobile & Tablet (< 1024px): Scroll-Linked Kinetic Filmstrip */}
        <div className="lg:hidden" data-tier="featured-mobile">
          <div
            ref={filmstripRef}
            onScroll={handleFilmstripScroll}
            role="region"
            aria-label="Featured deployments filmstrip"
            className="relative -mx-5 md:-mx-10 px-[8vw] sm:px-[10vw] flex overflow-x-auto snap-x snap-mandatory gap-3 sm:gap-4 no-scrollbar pb-1"
          >
            {featuredProjects.map((project, idx) => {
              const slideIndex =
                canonicalIndexById.get(project.id) || formatIndex(idx + 1);

              return (
                <KineticFilmstripSlide
                  key={project.id}
                  project={project}
                  idx={idx}
                  slideIndex={slideIndex}
                  isActiveSlide={mobileSlideIndex === idx}
                  containerRef={filmstripRef}
                  reduceMotion={reduceMotion}
                  mounted={mounted}
                  onOpenTeardown={handleOpenTeardown}
                />
              );
            })}
          </div>

          {/* Crisp Scroll-Linked Swipe Progress Indicator */}
          <div
            aria-label={`Viewing project ${mobileActiveFormatted} of ${featuredFormatted}`}
            className="mt-4 flex items-center gap-4 font-mono text-[12px] uppercase tracking-[0.08em] tabular-nums"
          >
            <span className="text-[var(--ink-muted)] shrink-0">
              <span className="text-[var(--accent)]">
                {mobileActiveFormatted}
              </span>{" "}
              / {featuredFormatted}
            </span>

            <div
              aria-hidden="true"
              className="flex-1 h-[2px] bg-[var(--border-hairline)] overflow-hidden"
            >
              <motion.div
                data-filmstrip-progress="true"
                className="h-full w-full bg-[var(--accent)] origin-left will-change-transform"
                style={{
                  scaleX:
                    mounted && !reduceMotion
                      ? filmstripProgressScaleX
                      : mobileProgressScale,
                }}
              />
            </div>

            <span className="text-[var(--ink-muted)] shrink-0">SWIPE</span>
          </div>
        </div>

        {/* Tier B — Complete Archive Index (Remaining 13 Verified Deployments) */}
        {archiveProjects.length > 0 && (
          <div className="mt-8 md:mt-10">
            <motion.button
              type="button"
              aria-expanded={archiveExpanded}
              aria-controls="archive-deployments-panel"
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              transition={TACTILE_BUTTON_SPRING}
              onClick={handleToggleArchive}
              className="w-full min-h-[56px] px-5 md:px-6 py-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-hover)] transition-[background-color,border-color,color] duration-200 flex items-center justify-between gap-4 font-mono text-[12px] font-medium uppercase tracking-[0.08em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span className="inline-flex items-center gap-2.5 text-left">
                <span>
                  {archiveExpanded
                    ? "COLLAPSE ARCHIVE"
                    : `ARCHIVE — ${archiveProjects.length} MORE DEPLOYMENTS`}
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
            </motion.button>

            <div
              id="archive-deployments-panel"
              aria-hidden={!archiveExpanded}
              data-open={archiveExpanded ? "true" : "false"}
              data-overflow-visible={archiveOverflowVisible ? "true" : "false"}
              onTransitionEnd={(e) => {
                if (
                  archiveExpanded &&
                  e.target === e.currentTarget &&
                  e.propertyName === "grid-template-rows"
                ) {
                  setArchiveOverflowVisible(true);
                }
              }}
              className="disclosure-grid"
            >
              <div className="disclosure-grid-inner">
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
                                  onPointerEnter={(e) => {
                                    if (
                                      e.pointerType !== "touch" &&
                                      supportsHover()
                                    ) {
                                      setActiveArchiveProjectId(project.id);
                                    }
                                  }}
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
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Cursor-Tracking / Keyboard-Anchored Floating 16:10 Preview (Desktop lg+ Portal) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {isDesktop && activeFeaturedProject && !drawerProject && (
              <motion.div
                aria-hidden="true"
                data-floating-preview={activeFeaturedProject.id}
                initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96 }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.24, ease: EASE_EDITORIAL }
                }
                style={{
                  x: springX,
                  y: springY,
                  rotate:
                    shouldReduceMotion || previewMode === "keyboard"
                      ? 0
                      : rotate,
                }}
                className="fixed top-0 left-0 z-40 pointer-events-none w-[380px] xl:w-[440px] aspect-[16/10] border border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden rounded-none will-change-transform"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={activeFeaturedProject.id}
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
                        : { duration: 0.42, ease: EASE_EDITORIAL }
                    }
                  >
                    <Image
                      src={activeFeaturedProject.image}
                      alt=""
                      fill
                      loading="eager"
                      sizes="440px"
                      className="object-cover object-top"
                    />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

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
