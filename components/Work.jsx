"use client";

import { assets } from "@/assets/assets";
import { projects as defaultProjects, filterCategories } from "@/data/projects";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useState, useMemo, useRef } from "react";
import {
  FILTER_EXIT_TRANSITION,
  MICRO_TRANSITION,
  SNAPPY_SPRING,
  TACTILE_HOVER_SUBTLE,
  TACTILE_SPRING,
  TACTILE_TAP_SUBTLE,
  smoothScrollTo,
} from "@/lib/motion";
import {
  InteractiveChip,
  MotionButton,
  MotionLink,
  Reveal,
  StateSwap,
} from "@/components/ui/MotionPrimitives";
import {
  runViewTransition,
  supportsViewTransitions,
} from "@/lib/viewTransition";
import {
  Github,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Lock,
  X,
  Layers,
  ExternalLink,
} from "lucide-react";
import ProjectModal from "@/components/ui/ProjectModal";
import { GITHUB_PROFILE_URL, GITHUB_USERNAME } from "@/lib/github";

function isPublicProject(project) {
  return (
    project &&
    project.id !== "tithyniloy" &&
    project.slug !== "tithyniloy" &&
    !(project.url && project.url.includes("tithyniloy")) &&
    !(project.liveUrl && project.liveUrl.includes("tithyniloy"))
  );
}

function getProjectDomainCategory(project) {
  if (project.filterCategory) return project.filterCategory;
  const cat = (project.category || "").toLowerCase();
  if (cat.includes("edtech") || cat.includes("health")) return "EdTech & Health";
  if (cat.includes("cloud") || cat.includes("devops") || cat.includes("security") || cat.includes("workflow")) {
    return "Systems & DevOps";
  }
  if (cat.includes("fintech") || cat.includes("operation") || cat.includes("commerce") || cat.includes("enterprise")) {
    return "Enterprise & Operations";
  }
  return "Consumer & Utilities";
}

const Work = ({
  workData,
  activeStackTag = "",
  onClearStackTag,
  onSelectStackTag,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const publicProjects = useMemo(() => {
    const source =
      workData && workData.length > 0 ? workData : defaultProjects;
    return source.filter(isPublicProject);
  }, [workData]);

  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedProject, setSelectedProject] = useState(null);
  const [showAllArchive, setShowAllArchive] = useState(false);
  const [openedWithVT, setOpenedWithVT] = useState(false);
  const previewRefs = useRef(new Map());
  const lastOpenedIdRef = useRef(null);
  const hasFilteredRef = useRef(false);

  const categoryCounts = useMemo(() => {
    const counts = { All: publicProjects.length };
    filterCategories.forEach((cat) => {
      if (cat !== "All") counts[cat] = 0;
    });
    publicProjects.forEach((project) => {
      const domain = getProjectDomainCategory(project);
      counts[domain] = (counts[domain] || 0) + 1;
    });
    return counts;
  }, [publicProjects]);

  const filteredProjects = useMemo(() => {
    return publicProjects.filter((project) => {
      const domain = getProjectDomainCategory(project);
      const matchesCategory =
        activeCategory === "All" || domain === activeCategory;
      const matchesTag =
        !activeStackTag ||
        (Array.isArray(project.techStack) &&
          project.techStack.some((t) =>
            t.toLowerCase().includes(activeStackTag.toLowerCase())
          ));
      return matchesCategory && matchesTag;
    });
  }, [publicProjects, activeCategory, activeStackTag]);

  const isFilteredView = activeCategory !== "All" || Boolean(activeStackTag);

  const featuredProjects = useMemo(() => {
    if (isFilteredView) return filteredProjects;
    const curated = filteredProjects.filter((p) => p.featured);
    return curated.length > 0 ? curated : filteredProjects.slice(0, 6);
  }, [filteredProjects, isFilteredView]);

  const archiveProjects = useMemo(() => {
    if (isFilteredView) return [];
    const featuredIds = new Set(featuredProjects.map((p) => p.id || p.slug));
    return filteredProjects.filter((p) => !featuredIds.has(p.id || p.slug));
  }, [filteredProjects, featuredProjects, isFilteredView]);

  const visibleArchiveProjects = showAllArchive
    ? archiveProjects
    : archiveProjects.slice(0, 4);

  const clearAllPreviewTransitionNames = () => {
    previewRefs.current.forEach((node) => {
      if (node) node.style.viewTransitionName = "";
    });
  };

  const handleOpenSpecs = (project, resolvedImage, resolvedTeardown, resolvedStack) => {
    const projectId = project.id || project.slug;
    const cardPreviewEl = projectId ? previewRefs.current.get(projectId) : null;
    const nextProject = {
      ...project,
      teardown: resolvedTeardown,
      techStack: resolvedStack,
      image: resolvedImage,
    };

    if (supportsViewTransitions() && cardPreviewEl) {
      clearAllPreviewTransitionNames();
      cardPreviewEl.style.viewTransitionName = "project-hero-media";
      runViewTransition(() => {
        cardPreviewEl.style.viewTransitionName = "";
        lastOpenedIdRef.current = projectId;
        setOpenedWithVT(true);
        setSelectedProject(nextProject);
      });
    } else {
      lastOpenedIdRef.current = projectId;
      setOpenedWithVT(false);
      setSelectedProject(nextProject);
    }
  };

  const handleCloseSpecs = () => {
    const cardPreviewEl = lastOpenedIdRef.current
      ? previewRefs.current.get(lastOpenedIdRef.current)
      : null;

    if (openedWithVT && supportsViewTransitions() && cardPreviewEl) {
      runViewTransition(
        () => {
          setSelectedProject(null);
          clearAllPreviewTransitionNames();
          cardPreviewEl.style.viewTransitionName = "project-hero-media";
        },
        {
          onFinished: () => {
            cardPreviewEl.style.viewTransitionName = "";
            setOpenedWithVT(false);
          },
        }
      );
    } else {
      clearAllPreviewTransitionNames();
      setSelectedProject(null);
      setOpenedWithVT(false);
    }
  };

  const handleCtaClick = () => {
    smoothScrollTo("contact", shouldReduceMotion);
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-16 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#09090b] relative"
    >
      {/* Legacy #work anchor alias */}
      <div id="work" className="absolute -top-20 left-0" aria-hidden="true" />

      <div className="max-w-6xl mx-auto">
        {/* Section Header + Domain Filter Tabs */}
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 mb-8 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <div className="font-mono text-xs uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-semibold mb-1.5">
              01 // Shipped Work &amp; Case Studies
            </div>
            <h2
              id="projects-heading"
              className="fluid-h2 font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
            >
              Featured Engineering Projects
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-prose mt-2 leading-relaxed">
              Production SaaS applications, full-stack RBAC systems, and technical tools with concrete problem, architecture, and outcome breakdowns.
            </p>
          </div>

          {/* Domain Filter Strip with Spring layoutId Active Pill */}
          <div
            role="tablist"
            aria-label="Filter projects by engineering domain"
            className="flex flex-wrap items-center gap-1.5"
          >
            {filterCategories.map((category) => {
              const isActive = activeCategory === category;
              const count = categoryCounts[category] || 0;
              return (
                <MotionButton
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  hover={TACTILE_HOVER_SUBTLE}
                  onClick={() => {
                    hasFilteredRef.current = true;
                    setActiveCategory(category);
                  }}
                  className={`relative px-3.5 py-2 min-h-[38px] rounded-md font-mono text-xs transition-colors duration-150 border inline-flex items-center gap-2 ${
                    isActive
                      ? "text-white dark:text-zinc-950 border-zinc-950 dark:border-zinc-100 font-semibold"
                      : "bg-zinc-50 dark:bg-[#111114] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 hover:text-zinc-950 dark:hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeFilterPill"
                      transition={SNAPPY_SPRING}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[5px] bg-zinc-950 dark:bg-zinc-100"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                  <span
                    className={`relative z-10 font-mono tabular-nums text-xs px-1.5 py-0.5 rounded transition-colors duration-[220ms] ${
                      isActive
                        ? "bg-white/20 text-white dark:bg-zinc-950/15 dark:text-zinc-950"
                        : "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    {count}
                  </span>
                </MotionButton>
              );
            })}
          </div>
        </Reveal>

        {/* Active Stack Filter Banner */}
        <AnimatePresence initial={false}>
          {activeStackTag && (
            <motion.div
              key={activeStackTag}
              initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={MICRO_TRANSITION}
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 mb-6 rounded-md bg-emerald-500/10 border border-emerald-600/30 text-emerald-900 dark:text-emerald-300 text-xs font-mono"
            >
              <span>
                Filtered by stack: <strong>{activeStackTag}</strong> (
                <span className="tabular-nums">{filteredProjects.length}</span>{" "}
                {filteredProjects.length === 1 ? "project" : "projects"})
              </span>
              <MotionButton
                type="button"
                hover={TACTILE_HOVER_SUBTLE}
                onClick={() => {
                  hasFilteredRef.current = true;
                  onClearStackTag?.();
                }}
                aria-label={`Clear ${activeStackTag} stack filter`}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600/15 hover:bg-emerald-600/25 font-semibold transition-colors duration-150"
              >
                <span>Clear filter</span>
                <X className="w-3.5 h-3.5" />
              </MotionButton>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Primary Balanced 2-Column Showcase Grid */}
        <Reveal>
          <AnimatePresence mode="wait" initial={false}>
            {featuredProjects.length === 0 ? (
              <motion.div
                key="empty-filter-state"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -6, transition: FILTER_EXIT_TRANSITION }
                }
                transition={MICRO_TRANSITION}
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#111114] p-10 text-center space-y-3"
              >
                <p className="font-mono text-sm text-zinc-700 dark:text-zinc-300">
                  No projects match the current filter combination.
                </p>
                <MotionButton
                  type="button"
                  onClick={() => {
                    hasFilteredRef.current = true;
                    setActiveCategory("All");
                    onClearStackTag?.();
                  }}
                  className="px-4 py-2 rounded-md bg-zinc-950 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-950 font-mono text-xs font-semibold transition-colors duration-150"
                >
                  Reset Filters
                </MotionButton>
              </motion.div>
            ) : (
              <motion.div
                key={`${activeCategory}-${activeStackTag}`}
                initial={
                  hasFilteredRef.current && !shouldReduceMotion
                    ? { opacity: 0, y: 8 }
                    : false
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -6, transition: FILTER_EXIT_TRANSITION }
                }
                transition={MICRO_TRANSITION}
                className="grid grid-cols-1 lg:grid-cols-2 gap-6"
              >
              {featuredProjects.map((project, index) => {
                const projectId = project.id || project.slug || String(index);
                const projectImg =
                  project.image ||
                  project.bgImage ||
                  (project.bgImageName && assets[project.bgImageName]) ||
                  `/projects/${project.slug || project.id}.webp`;

                const teardown = project.teardown || {
                  problemSolved: project.longDescription || project.tagline,
                  architecture:
                    "Full-stack Next.js/TypeScript architecture with typed API contracts and indexed data stores.",
                  performanceChallenges:
                    "Optimized Core Web Vitals, query latency, and zero-CLS responsive layouts.",
                };

                const techList =
                  project.techStack && project.techStack.length > 0
                    ? project.techStack
                    : ["Next.js", "TypeScript", "Tailwind CSS"];

                const liveUrl = project.liveUrl || project.url;
                const githubUrl = project.githubUrl ?? null;
                const indexLabel = String(index + 1).padStart(2, "0");

                return (
                  <motion.article
                    key={projectId}
                    whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                    transition={TACTILE_SPRING}
                    className="group rounded-lg bg-[#fafafa] dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 interactive-card-surface overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {/* 16:9 Preview Frame with High-Contrast Opaque Badges & Shared VT Anchor */}
                      <div
                        ref={(el) => {
                          if (el) previewRefs.current.set(projectId, el);
                          else previewRefs.current.delete(projectId);
                        }}
                        className="relative h-52 sm:h-56 w-full overflow-hidden bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800"
                      >
                        <Image
                          src={projectImg}
                          alt={`${project.title} live interface preview`}
                          fill
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          priority={index < 2}
                          className="object-cover object-top group-hover:scale-[1.03] transition-transform duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-950/15 to-zinc-950/30 pointer-events-none" />

                        {/* Solid High-Contrast Top Badges */}
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono tabular-nums text-xs font-bold px-2 py-0.5 rounded bg-zinc-950 text-zinc-100 border border-zinc-700">
                              {indexLabel}
                            </span>
                            <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded bg-zinc-950 text-emerald-400 border border-zinc-700">
                              {project.category || "Full-Stack"}
                            </span>
                          </div>
                        </div>

                        {/* Bottom Live Domain Pill */}
                        {liveUrl && (
                          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-10 pointer-events-none">
                            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-200 bg-zinc-950/95 px-2.5 py-1 rounded border border-zinc-700 max-w-full">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                              <span className="truncate">
                                {liveUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                              </span>
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Structured Engineering Summary */}
                      <div className="p-5 sm:p-6 space-y-4">
                        <div>
                          <h3 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
                            <MotionButton
                              type="button"
                              hover={TACTILE_HOVER_SUBTLE}
                              tap={TACTILE_TAP_SUBTLE}
                              onClick={() =>
                                handleOpenSpecs(project, projectImg, teardown, techList)
                              }
                              className="text-left hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors duration-150 focus-visible:underline"
                            >
                              {project.title}
                            </MotionButton>
                          </h3>
                          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mt-1">
                            {project.tagline || project.description}
                          </p>
                        </div>

                        {/* Concrete Architecture & Outcome Ledger */}
                        <dl className="p-3.5 rounded-md bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs leading-relaxed">
                          <div>
                            <dt className="inline font-mono font-semibold text-zinc-900 dark:text-zinc-200">
                              Architecture:{" "}
                            </dt>
                            <dd className="inline text-zinc-600 dark:text-zinc-400">
                              {teardown.architecture}
                            </dd>
                          </div>
                          <div>
                            <dt className="inline font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                              Outcome:{" "}
                            </dt>
                            <dd className="inline text-zinc-600 dark:text-zinc-400">
                              {teardown.performanceChallenges}
                            </dd>
                          </div>
                        </dl>

                        {/* Clickable Stack Chips */}
                        <div className="flex flex-wrap gap-1.5">
                          {techList.slice(0, 6).map((tech) => (
                            <InteractiveChip
                              key={tech}
                              onClick={() => {
                                hasFilteredRef.current = true;
                                onSelectStackTag?.(tech);
                              }}
                              aria-label={`Filter projects by ${tech}`}
                              className="text-xs font-mono font-medium px-2.5 py-1 bg-white dark:bg-zinc-900 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 text-zinc-800 dark:text-zinc-200 rounded border border-zinc-200 dark:border-zinc-800 transition-colors duration-150"
                            >
                              {tech}
                            </InteractiveChip>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Single-Purpose Card Footer Actions */}
                    <div className="px-5 sm:px-6 py-4 bg-white dark:bg-[#0d0d10] border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        {liveUrl && (
                          <MotionLink
                            href={liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open live deployment for ${project.title}`}
                            className="group/live inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] bg-zinc-950 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-950 rounded-md font-mono text-xs font-semibold transition-colors duration-150"
                          >
                            <span>Live App</span>
                            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 ease-out group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5" />
                          </MotionLink>
                        )}

                        {githubUrl ? (
                          <MotionLink
                            href={githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${project.title} source code on GitHub`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 rounded-md font-mono text-xs font-semibold transition-colors duration-150"
                          >
                            <Github className="w-3.5 h-3.5" />
                            <span>Source</span>
                          </MotionLink>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-zinc-600 dark:text-zinc-400 font-mono text-xs border border-dashed border-zinc-300 dark:border-zinc-700 rounded-md">
                            <Lock className="w-3 h-3" />
                            <span>Private Repo</span>
                          </span>
                        )}
                      </div>

                      <MotionButton
                        type="button"
                        onClick={() =>
                          handleOpenSpecs(project, projectImg, teardown, techList)
                        }
                        aria-label={`Inspect technical teardown for ${project.title}`}
                        className="group/teardown inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-md font-mono text-xs font-semibold border border-emerald-600/35 dark:border-emerald-500/35 bg-emerald-500/[0.08] dark:bg-emerald-500/[0.1] text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/[0.16] dark:hover:bg-emerald-500/[0.18] hover:border-emerald-600/60 dark:hover:border-emerald-400/60 transition-[color,background-color,border-color,box-shadow] duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                      >
                        <Layers className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                        <span>Teardown</span>
                        <ChevronRight className="w-3.5 h-3.5 transition-transform duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/teardown:translate-x-0.5" />
                      </MotionButton>
                    </div>
                  </motion.article>
                );
              })}
              </motion.div>
            )}
          </AnimatePresence>
        </Reveal>

        {/* Compact Archive of Additional Shipped Deployments (Only in unfiltered "All" view) */}
        {!isFilteredView && archiveProjects.length > 0 && (
          <Reveal className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
                  Additional Shipped Applications
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                  Production web tools, LMS workspaces, and domain utilities deployed live.
                </p>
              </div>
              <span className="font-mono tabular-nums text-xs text-zinc-600 dark:text-zinc-400">
                Showing {visibleArchiveProjects.length} of {archiveProjects.length}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AnimatePresence initial={false}>
                {visibleArchiveProjects.map((project, idx) => {
                  const projectId = project.id || project.slug || String(idx);
                  const projectImg =
                    project.image ||
                    project.bgImage ||
                    `/projects/${project.slug || project.id}.webp`;
                  const teardown = project.teardown;
                  const techList = project.techStack || [];
                  const liveUrl = project.liveUrl || project.url;
                  const githubUrl = project.githubUrl ?? null;

                  return (
                    <motion.article
                      key={projectId}
                      initial={
                        showAllArchive && idx >= 4 && !shouldReduceMotion
                          ? { opacity: 0, y: 10 }
                          : false
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -8, transition: FILTER_EXIT_TRANSITION }
                      }
                      whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                      transition={{
                        ...MICRO_TRANSITION,
                        delay:
                          idx >= 4 && !shouldReduceMotion
                            ? Math.min((idx - 4) * 0.03, 0.15)
                            : 0,
                      }}
                      className="rounded-lg bg-[#fafafa] dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 interactive-card-surface p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                              {project.category}
                            </span>
                            <h4 className="text-base font-bold text-zinc-950 dark:text-zinc-50 tracking-tight mt-0.5">
                              <MotionButton
                                type="button"
                                hover={TACTILE_HOVER_SUBTLE}
                                tap={TACTILE_TAP_SUBTLE}
                                onClick={() =>
                                  handleOpenSpecs(project, projectImg, teardown, techList)
                                }
                                className="text-left hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors duration-150"
                              >
                                {project.title}
                              </MotionButton>
                            </h4>
                          </div>
                          <MotionButton
                            type="button"
                            onClick={() =>
                              handleOpenSpecs(project, projectImg, teardown, techList)
                            }
                            aria-label={`View technical teardown for ${project.title}`}
                            className="group/teardown inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-md font-mono text-xs font-semibold border border-emerald-600/35 dark:border-emerald-500/35 bg-emerald-500/[0.08] dark:bg-emerald-500/[0.1] text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/[0.16] dark:hover:bg-emerald-500/[0.18] hover:border-emerald-600/60 dark:hover:border-emerald-400/60 transition-[color,background-color,border-color] duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] flex-shrink-0"
                          >
                            <Layers className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                            <span>Teardown</span>
                            <ChevronRight className="w-3.5 h-3.5 transition-transform duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/teardown:translate-x-0.5" />
                          </MotionButton>
                        </div>

                        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {project.tagline}
                        </p>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {techList.slice(0, 4).map((tech) => (
                            <InteractiveChip
                              key={tech}
                              onClick={() => {
                                hasFilteredRef.current = true;
                                onSelectStackTag?.(tech);
                              }}
                              className="text-xs font-mono px-2 py-0.5 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
                            >
                              {tech}
                            </InteractiveChip>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2 flex-wrap text-xs font-mono">
                        <div className="flex items-center gap-3">
                          {liveUrl && (
                            <MotionLink
                              href={liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              hover={TACTILE_HOVER_SUBTLE}
                              aria-label={`Open live app for ${project.title}`}
                              className="group/live inline-flex items-center gap-1 font-semibold text-zinc-950 dark:text-zinc-100 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors duration-150"
                            >
                              <span>Live App</span>
                              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 ease-out group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5" />
                            </MotionLink>
                          )}
                          {githubUrl ? (
                            <MotionLink
                              href={githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              hover={TACTILE_HOVER_SUBTLE}
                              aria-label={`View source code for ${project.title} on GitHub`}
                              className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 transition-colors duration-150"
                            >
                              <Github className="w-3.5 h-3.5" />
                              <span>Source</span>
                            </MotionLink>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
                              <Lock className="w-3 h-3" />
                              <span>Private Repo</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>

            {archiveProjects.length > 4 && (
              <div className="mt-5 flex justify-center">
                <MotionButton
                  type="button"
                  onClick={() => setShowAllArchive((prev) => !prev)}
                  className="relative overflow-hidden inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-md bg-white dark:bg-[#111114] hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-600 border border-zinc-200 dark:border-zinc-800 font-mono text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors duration-150"
                >
                  <StateSwap activeKey={showAllArchive ? "fewer" : "all"}>
                    {showAllArchive ? (
                      <span>Show Fewer Projects</span>
                    ) : (
                      <span>Show All {publicProjects.length} Verified Deployments</span>
                    )}
                  </StateSwap>
                  <motion.span
                    animate={{ rotate: showAllArchive ? 180 : 0 }}
                    transition={
                      shouldReduceMotion ? { duration: 0.01 } : MICRO_TRANSITION
                    }
                    className="inline-flex"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </motion.span>
                </MotionButton>
              </div>
            )}
          </Reveal>
        )}

        {/* Bottom Repository Archive & Direct Inquiry Strip */}
        <Reveal className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-lg bg-[#fafafa] dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800">
          <div className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
            <strong className="text-zinc-950 dark:text-zinc-100 tabular-nums">
              {publicProjects.length}
            </strong>{" "}
            live production &amp; web deployments verified across Vercel and GitHub.
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <MotionLink
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Explore all public repositories on GitHub (@${GITHUB_USERNAME})`}
              className="group inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] bg-white dark:bg-[#09090b] hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-600 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 font-mono font-semibold rounded-md text-xs transition-colors duration-150"
            >
              <Github className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>GitHub (@{GITHUB_USERNAME})</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </MotionLink>

            <MotionButton
              type="button"
              onClick={handleCtaClick}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] bg-zinc-950 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-950 font-mono font-semibold rounded-md text-xs transition-colors duration-150"
            >
              <span>Discuss a Project</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </MotionButton>
          </div>
        </Reveal>
      </div>

      {/* Deep Dive Technical Teardown Modal */}
      <ProjectModal
        project={selectedProject}
        isOpen={Boolean(selectedProject)}
        onClose={handleCloseSpecs}
        useViewTransition={openedWithVT}
      />
    </section>
  );
};

export default Work;
