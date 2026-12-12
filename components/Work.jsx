"use client";

import dynamic from "next/dynamic";
import { assets } from "@/assets/assets";
import { projects as defaultProjects, filterCategories } from "@/data/projects";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { isPublicProject } from "@/lib/projects";
import {
  FILTER_EXIT_TRANSITION,
  MICRO_TRANSITION,
  SNAPPY_SPRING,
  TACTILE_HOVER_SUBTLE,
  TACTILE_TAP_SUBTLE,
  smoothScrollTo,
} from "@/lib/motion";
import {
  InteractiveChip,
  MaskedReveal,
  MotionButton,
  MotionLink,
  Reveal,
  StateSwap,
} from "@/components/ui/MotionPrimitives";
import SpotlightCard from "@/components/ui/SpotlightCard";
import {
  runViewTransition,
  supportsViewTransitions,
} from "@/lib/viewTransition";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  X,
  Layers,
  ExternalLink,
  Search,
  Sparkles,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { getVisualIdentityMeta } from "@/lib/visualIdentity";
import {
  EXAMPLE_SEARCH_PROMPTS,
  EMPTY_STATE_SUGGESTIONS,
  semanticFallbackSearch,
} from "@/lib/projectSearch";

const ProjectModal = dynamic(() => import("@/components/ui/ProjectModal"), {
  ssr: false,
});

function getProjectDomainCategory(project) {
  if (project.filterCategory) return project.filterCategory;
  const cat = (project.category || "").toLowerCase();
  if (cat.includes("edtech") || cat.includes("health")) return "EdTech & Health";
  if (
    cat.includes("cloud") ||
    cat.includes("devops") ||
    cat.includes("security") ||
    cat.includes("workflow")
  ) {
    return "Systems & DevOps";
  }
  if (
    cat.includes("fintech") ||
    cat.includes("operation") ||
    cat.includes("commerce") ||
    cat.includes("enterprise")
  ) {
    return "Enterprise & Operations";
  }
  return "Consumer & Utilities";
}

function getBentoSpanClass(index, isFilteredView) {
  if (isFilteredView) return "lg:col-span-6";
  if (index === 0 || index === 5) return "lg:col-span-12";
  if (index === 1 || index === 4) return "lg:col-span-7";
  return "lg:col-span-5";
}

function resolveProjectImage(project) {
  return (
    project.image ||
    project.bgImage ||
    (project.bgImageName && assets[project.bgImageName]) ||
    `/projects/${project.slug || project.id}.webp`
  );
}

function resolveProjectTeardown(project) {
  return (
    project.teardown || {
      problemSolved: project.longDescription || project.tagline,
      architecture:
        "Full-stack Next.js/TypeScript architecture with typed API contracts and indexed data stores.",
      performanceChallenges:
        "Optimized Core Web Vitals, query latency, and zero-CLS responsive layouts.",
    }
  );
}

function resolveProjectStack(project) {
  return project.techStack && project.techStack.length > 0
    ? project.techStack
    : ["Next.js", "TypeScript", "Tailwind CSS"];
}

const Work = ({
  workData,
  activeStackTag = "",
  onClearStackTag,
  onSelectStackTag,
  externalSelectedProject = null,
  onExternalProjectHandled,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const publicProjects = useMemo(() => {
    const source = workData && workData.length > 0 ? workData : defaultProjects;
    return source.filter(isPublicProject);
  }, [workData]);

  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedProject, setSelectedProject] = useState(null);
  const [showAllArchive, setShowAllArchive] = useState(false);
  const [openedWithVT, setOpenedWithVT] = useState(false);
  const [failedImages, setFailedImages] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [searchMode, setSearchMode] = useState("semantic-fallback");
  const [isSearching, setIsSearching] = useState(false);
  const previewRefs = useRef(new Map());
  const lastOpenedIdRef = useRef(null);
  const hasFilteredRef = useRef(false);
  const searchInputRef = useRef(null);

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

  useEffect(() => {
    if (!activeStackTag || activeCategory === "All") return;
    const hasMatchInCategory = publicProjects.some((project) => {
      const matchesCat = getProjectDomainCategory(project) === activeCategory;
      const matchesTag =
        Array.isArray(project.techStack) &&
        project.techStack.some((t) =>
          t.toLowerCase().includes(activeStackTag.toLowerCase())
        );
      return matchesCat && matchesTag;
    });
    if (!hasMatchInCategory) {
      setActiveCategory("All");
    }
  }, [activeStackTag, activeCategory, publicProjects]);

  const baseFilteredProjects = useMemo(() => {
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

  const trimmedSearch = searchQuery.trim();

  // Compute immediate deterministic semantic preview & query AI search endpoint
  useEffect(() => {
    if (!trimmedSearch) {
      setSearchResults(null);
      setSearchMode("semantic-fallback");
      setIsSearching(false);
      return;
    }

    hasFilteredRef.current = true;
    const instantFallback = semanticFallbackSearch(
      baseFilteredProjects,
      trimmedSearch
    );
    setSearchResults(instantFallback);
    setSearchMode("semantic-fallback");

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch("/api/projects/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: trimmedSearch,
            category: activeCategory,
            stackTag: activeStackTag,
          }),
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!controller.signal.aborted && Array.isArray(data?.results)) {
          setSearchResults(data.results);
          setSearchMode(data.mode || "semantic-fallback");
        }
      } catch {
        // Keep deterministic semantic fallback results when offline/aborted
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 240);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmedSearch, baseFilteredProjects, activeCategory, activeStackTag]);

  const searchReasonMap = useMemo(() => {
    const map = new Map();
    if (!trimmedSearch || !Array.isArray(searchResults)) return map;
    for (const r of searchResults) {
      if (r?.id) map.set(r.id, r);
    }
    return map;
  }, [trimmedSearch, searchResults]);

  const filteredProjects = useMemo(() => {
    if (!trimmedSearch) return baseFilteredProjects;
    if (!Array.isArray(searchResults)) return baseFilteredProjects;
    const byId = new Map(
      baseFilteredProjects.map((p) => [p.id || p.slug, p])
    );
    const ordered = [];
    for (const hit of searchResults) {
      const match = byId.get(hit.id);
      if (match) ordered.push(match);
    }
    return ordered;
  }, [baseFilteredProjects, trimmedSearch, searchResults]);

  const isFilteredView =
    activeCategory !== "All" ||
    Boolean(activeStackTag) ||
    Boolean(trimmedSearch);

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

  const clearAllPreviewTransitionNames = useCallback(() => {
    previewRefs.current.forEach((node) => {
      if (node) node.style.viewTransitionName = "";
    });
  }, []);

  const handleOpenSpecs = useCallback(
    (project, resolvedImage, resolvedTeardown, resolvedStack) => {
      if (!isPublicProject(project)) return;
      const projectId = project.id || project.slug;
      const cardPreviewEl = projectId ? previewRefs.current.get(projectId) : null;
      const nextProject = {
        ...project,
        teardown: resolvedTeardown || resolveProjectTeardown(project),
        techStack: resolvedStack || resolveProjectStack(project),
        image: resolvedImage || resolveProjectImage(project),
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
    },
    [clearAllPreviewTransitionNames]
  );

  useEffect(() => {
    if (!externalSelectedProject) return;
    handleOpenSpecs(externalSelectedProject);
    onExternalProjectHandled?.();
  }, [externalSelectedProject, handleOpenSpecs, onExternalProjectHandled]);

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
      className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-16 border-b border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#090a0d] relative"
    >
      {/* Legacy #work anchor alias */}
      <div id="work" className="absolute -top-20 left-0" aria-hidden="true" />

      <div className="max-w-6xl mx-auto">
        {/* Section Header + Domain Filter Tabs */}
        <MaskedReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 mb-8 border-b border-zinc-200 dark:border-white/[0.08]">
          <div>
            <div className="font-mono text-xs uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-semibold mb-1.5">
              01 // Shipped Work &amp; Case Studies
            </div>
            <h2
              id="projects-heading"
              className="fluid-h2 font-bold text-zinc-950 dark:text-[#f4f4f6]"
            >
              Featured Engineering Projects
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-[#9ca3af] max-w-prose mt-2 leading-relaxed">
              Production SaaS applications, full-stack RBAC systems, and technical tools with live Vercel previews and slide-over architectural teardowns.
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
                      ? "text-white dark:text-[#090a0d] border-zinc-950 dark:border-[#f4f4f6] font-semibold"
                      : "bg-zinc-50 dark:bg-[#111318] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/[0.08] hover:border-zinc-400 dark:hover:border-white/25 hover:text-zinc-950 dark:hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeFilterPill"
                      transition={SNAPPY_SPRING}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[5px] bg-zinc-950 dark:bg-[#f4f4f6]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                  <span
                    className={`relative z-10 font-mono tabular-nums text-xs px-1.5 py-0.5 rounded transition-colors duration-[220ms] ${
                      isActive
                        ? "bg-white/20 text-white dark:bg-[#090a0d]/15 dark:text-[#090a0d]"
                        : "bg-zinc-200/80 dark:bg-[#090a0d] text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    {count}
                  </span>
                </MotionButton>
              );
            })}
          </div>
        </MaskedReveal>

        {/* Natural-Language AI Project Search */}
        <div className="mb-8 rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-zinc-50/80 dark:bg-[#111318] p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1">
              <label htmlFor="project-ai-search" className="sr-only">
                Search projects using natural language, use cases, or stack
              </label>
              <Search
                className="w-4 h-4 text-zinc-500 dark:text-[#9ca3af] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="project-ai-search"
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  hasFilteredRef.current = true;
                  setSearchQuery(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && searchQuery) {
                    e.preventDefault();
                    setSearchQuery("");
                  }
                }}
                placeholder="Ask in plain English: e.g. 'store with admin panel and cart' or 'booking app'..."
                className="w-full pl-10 pr-24 py-2.5 min-h-[42px] rounded-md bg-white dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08] focus:border-emerald-600 dark:focus:border-emerald-500 focus:outline-none text-xs sm:text-sm text-zinc-950 dark:text-[#f4f4f6] placeholder-zinc-500 dark:placeholder-[#9ca3af] font-mono transition-colors"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                {isSearching && (
                  <Loader2
                    className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 animate-spin"
                    aria-label="Searching projects"
                  />
                )}
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear project search"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-mono text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-[#111318] hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-white/[0.08] transition-colors"
                  >
                    <X className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2 flex-shrink-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-emerald-600/30 dark:border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-mono text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
                <span>
                  {trimmedSearch
                    ? searchMode === "ai"
                      ? `AI Ranked (${filteredProjects.length})`
                      : `Semantic Match (${filteredProjects.length})`
                    : "AI + Semantic Search"}
                </span>
              </span>
            </div>
          </div>

          {/* Example Intent Prompt Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-mono text-zinc-500 dark:text-[#9ca3af] mr-1">
              Try:
            </span>
            {EXAMPLE_SEARCH_PROMPTS.map((prompt) => {
              const isSelectedPrompt =
                trimmedSearch.toLowerCase() === prompt.toLowerCase();
              return (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => {
                    hasFilteredRef.current = true;
                    setSearchQuery(prompt);
                  }}
                  className={`text-xs font-mono px-2.5 py-1 rounded border transition-colors duration-150 ${
                    isSelectedPrompt
                      ? "bg-zinc-950 dark:bg-[#f4f4f6] text-white dark:text-[#090a0d] border-zinc-950 dark:border-[#f4f4f6] font-semibold"
                      : "bg-white dark:bg-[#090a0d] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/[0.08] hover:border-emerald-600/50 dark:hover:border-emerald-500/50 hover:text-zinc-950 dark:hover:text-white"
                  }`}
                >
                  {prompt}
                </button>
              );
            })}
          </div>
        </div>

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

        {/* Primary Asymmetric Editorial Bento Showcase */}
        <div>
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
                className="rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#111318] p-8 sm:p-10 text-center space-y-4"
              >
                <p className="font-mono text-sm text-zinc-700 dark:text-zinc-300">
                  {trimmedSearch
                    ? `No projects matched "${trimmedSearch}"${
                        activeCategory !== "All" ? ` inside ${activeCategory}` : ""
                      }.`
                    : "No projects match the current filter combination."}
                </p>
                {trimmedSearch && (
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    <span className="text-xs font-mono text-zinc-500 dark:text-[#9ca3af] mr-1">
                      Suggestions:
                    </span>
                    {EMPTY_STATE_SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => {
                          hasFilteredRef.current = true;
                          setActiveCategory("All");
                          onClearStackTag?.();
                          setSearchQuery(suggestion);
                        }}
                        className="text-xs font-mono px-2.5 py-1 rounded bg-white dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08] hover:border-emerald-600/50 text-zinc-700 dark:text-zinc-300 transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
                <MotionButton
                  type="button"
                  onClick={() => {
                    hasFilteredRef.current = true;
                    setActiveCategory("All");
                    setSearchQuery("");
                    onClearStackTag?.();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-zinc-950 dark:bg-[#f4f4f6] hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-[#090a0d] font-mono text-xs font-semibold transition-colors duration-150"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Search &amp; Filters</span>
                </MotionButton>
              </motion.div>
            ) : (
              <motion.div
                key={`${activeCategory}-${activeStackTag}-${trimmedSearch}`}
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
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                {featuredProjects.map((project, index) => {
                  const projectId = project.id || project.slug || String(index);
                  const projectImg = resolveProjectImage(project);
                  const teardown = resolveProjectTeardown(project);
                  const techList = resolveProjectStack(project);
                  const liveUrl = project.liveUrl || project.url;
                  const cleanDomain = liveUrl
                    ? liveUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")
                    : "";
                  const indexLabel = String(index + 1).padStart(2, "0");
                  const hasImageError = Boolean(failedImages[projectId]);
                  const searchHit = searchReasonMap.get(projectId);
                  const visualMeta = getVisualIdentityMeta(project);
                  const isWideSpotlight =
                    !isFilteredView && (index === 0 || index === 5);
                  const spanClass = getBentoSpanClass(index, isFilteredView);

                  return (
                    <SpotlightCard
                      key={projectId}
                      as="article"
                      className={`${spanClass} group rounded-lg bg-[#fafafa] dark:bg-[#111318] border border-zinc-200 dark:border-white/[0.08] interactive-card-surface flex flex-col justify-between`}
                    >
                      <div
                        className={`relative z-10 h-full flex flex-col ${
                          isWideSpotlight ? "lg:grid lg:grid-cols-12" : ""
                        }`}
                      >
                        {/* Media Frame (7 cols on wide spotlight, full width on bento cells) */}
                        <div
                          className={
                            isWideSpotlight
                              ? "lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-white/[0.08] bg-zinc-950"
                              : "flex flex-col border-b border-zinc-200 dark:border-white/[0.08] bg-zinc-950"
                          }
                        >
                          <div
                            className={`h-[2px] w-full ${visualMeta.topBarClass}`}
                            aria-hidden="true"
                          />

                          {/* Studio Browser Window Chrome */}
                          <div className="px-3.5 py-2 bg-zinc-900/95 border-b border-white/[0.08] flex items-center justify-between gap-2 text-xs font-mono">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono tabular-nums text-[11px] font-bold px-1.5 py-0.5 rounded bg-zinc-950 text-zinc-200 border border-white/[0.12]">
                                {indexLabel}
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-zinc-300 truncate">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                                <span className="truncate">
                                  {cleanDomain || project.slug}
                                </span>
                              </span>
                            </div>
                            <span className="text-[11px] text-emerald-400 font-semibold flex-shrink-0">
                              {project.category || "Full-Stack"}
                            </span>
                          </div>

                          {/* Clean aspect-video Screenshot Container */}
                          <button
                            type="button"
                            ref={(el) => {
                              if (el) previewRefs.current.set(projectId, el);
                              else previewRefs.current.delete(projectId);
                            }}
                            onClick={() =>
                              handleOpenSpecs(project, projectImg, teardown, techList)
                            }
                            aria-label={`Preview ${project.title} technical teardown`}
                            className={`relative block w-full aspect-video text-left overflow-hidden bg-zinc-950 cursor-pointer focus-visible:ring-inset ${
                              isWideSpotlight ? "lg:flex-1" : ""
                            }`}
                          >
                            {!hasImageError && projectImg ? (
                              <Image
                                src={projectImg}
                                alt={
                                  project.imageAlt ||
                                  `${project.title} live interface preview`
                                }
                                fill
                                sizes={
                                  isWideSpotlight
                                    ? "(max-width: 1024px) 100vw, 60vw"
                                    : "(max-width: 1024px) 100vw, 48vw"
                                }
                                priority={index < 2}
                                onError={() =>
                                  setFailedImages((prev) => ({
                                    ...prev,
                                    [projectId]: true,
                                  }))
                                }
                                className="object-cover object-top group-hover:scale-[1.03] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center bg-zinc-900 text-zinc-300">
                                <span className="font-mono text-xs uppercase tracking-wider text-emerald-400 mb-1">
                                  {project.category || "Production App"}
                                </span>
                                <span className="text-base font-bold text-zinc-100">
                                  {project.title}
                                </span>
                              </div>
                            )}

                            <span className="hidden sm:inline-flex items-center gap-1 text-xs font-mono font-semibold text-zinc-100 bg-zinc-950/90 px-2.5 py-1 rounded border border-white/[0.15] absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none">
                              <span>Inspect Teardown</span>
                              <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                            </span>
                          </button>
                        </div>

                        {/* Editorial Engineering Summary & Actions */}
                        <div
                          className={
                            isWideSpotlight
                              ? "lg:col-span-5 flex flex-col justify-between"
                              : "flex-1 flex flex-col justify-between"
                          }
                        >
                          <div className="p-5 sm:p-6 space-y-4">
                            <div>
                              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                {project.visualIdentity && (
                                  <span
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border font-mono text-xs font-semibold ${visualMeta.badgeClass}`}
                                  >
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${visualMeta.dotClass}`}
                                      aria-hidden="true"
                                    />
                                    <span>{project.visualIdentity.domainLabel}</span>
                                  </span>
                                )}
                                {isWideSpotlight && (
                                  <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-semibold">
                                    Spotlight Case Study
                                  </span>
                                )}
                              </div>

                              <h3 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-[#f4f4f6] tracking-tight">
                                <MotionButton
                                  type="button"
                                  hover={TACTILE_HOVER_SUBTLE}
                                  tap={TACTILE_TAP_SUBTLE}
                                  onClick={() =>
                                    handleOpenSpecs(
                                      project,
                                      projectImg,
                                      teardown,
                                      techList
                                    )
                                  }
                                  className="text-left hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors duration-150 focus-visible:underline"
                                >
                                  {project.title}
                                </MotionButton>
                              </h3>
                              <p className="text-sm text-zinc-600 dark:text-[#9ca3af] leading-relaxed mt-1">
                                {project.tagline || project.description}
                              </p>
                              {searchHit?.reason && (
                                <p className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-600/25 text-emerald-800 dark:text-emerald-300 font-mono text-xs">
                                  <Sparkles className="w-3 h-3 flex-shrink-0" />
                                  <span>{searchHit.reason}</span>
                                </p>
                              )}
                            </div>

                            {/* Concrete Architecture & Outcome Ledger */}
                            <dl className="p-3.5 rounded-md bg-white dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08] space-y-2 text-xs leading-relaxed">
                              <div>
                                <dt className="inline font-mono font-semibold text-zinc-900 dark:text-zinc-200">
                                  Architecture:{" "}
                                </dt>
                                <dd className="inline text-zinc-600 dark:text-[#9ca3af]">
                                  {teardown.architecture}
                                </dd>
                              </div>
                              <div>
                                <dt className="inline font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                                  Outcome:{" "}
                                </dt>
                                <dd className="inline text-zinc-600 dark:text-[#9ca3af]">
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
                                  className="text-xs font-mono font-medium px-2.5 py-1 bg-white dark:bg-[#090a0d] hover:bg-zinc-200/70 dark:hover:bg-zinc-900 hover:border-zinc-400 dark:hover:border-white/25 text-zinc-800 dark:text-zinc-200 rounded border border-zinc-200 dark:border-white/[0.08] transition-colors duration-150"
                                >
                                  {tech}
                                </InteractiveChip>
                              ))}
                            </div>
                          </div>

                          {/* Card Footer Actions */}
                          <div className="px-5 sm:px-6 py-3.5 bg-white dark:bg-[#090a0d]/80 border-t border-zinc-200 dark:border-white/[0.08] flex items-center justify-between gap-3 flex-wrap">
                            <div className="flex items-center gap-2 flex-wrap">
                              {liveUrl && (
                                <MotionLink
                                  href={liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Open live deployment for ${project.title}`}
                                  className="group/live inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] bg-zinc-950 dark:bg-[#f4f4f6] hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-[#090a0d] rounded-md font-mono text-xs font-semibold transition-colors duration-150"
                                >
                                  <span>Live Demo</span>
                                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 ease-out group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5" />
                                </MotionLink>
                              )}
                            </div>

                            <MotionButton
                              type="button"
                              onClick={() =>
                                handleOpenSpecs(
                                  project,
                                  projectImg,
                                  teardown,
                                  techList
                                )
                              }
                              aria-label={`Inspect technical teardown for ${project.title}`}
                              className="group/teardown inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-md font-mono text-xs font-semibold border border-emerald-600/35 dark:border-emerald-500/35 bg-emerald-500/[0.08] dark:bg-emerald-500/[0.1] text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/[0.16] dark:hover:bg-emerald-500/[0.18] hover:border-emerald-600/60 dark:hover:border-emerald-400/60 transition-[color,background-color,border-color,box-shadow] duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                            >
                              <Layers className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                              <span>Technical Teardown</span>
                              <ChevronRight className="w-3.5 h-3.5 transition-transform duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/teardown:translate-x-0.5" />
                            </MotionButton>
                          </div>
                        </div>
                      </div>
                    </SpotlightCard>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Compact Archive of Additional Shipped Deployments (Only in unfiltered "All" view) */}
        {!isFilteredView && archiveProjects.length > 0 && (
          <div className="mt-12">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-[#f4f4f6] tracking-tight">
                  Additional Shipped Applications
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-[#9ca3af]">
                  Production web tools, LMS workspaces, and domain utilities deployed live.
                </p>
              </div>
              <span className="font-mono tabular-nums text-xs text-zinc-600 dark:text-[#9ca3af]">
                Showing {visibleArchiveProjects.length} of {archiveProjects.length}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AnimatePresence initial={false}>
                {visibleArchiveProjects.map((project, idx) => {
                  const projectId = project.id || project.slug || String(idx);
                  const projectImg = resolveProjectImage(project);
                  const teardown = resolveProjectTeardown(project);
                  const techList = resolveProjectStack(project);
                  const liveUrl = project.liveUrl || project.url;
                  const cleanDomain = liveUrl
                    ? liveUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")
                    : "";
                  const hasArchiveImgError = Boolean(failedImages[projectId]);
                  const visualMeta = getVisualIdentityMeta(project);

                  return (
                    <motion.div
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
                      transition={{
                        ...MICRO_TRANSITION,
                        delay:
                          idx >= 4 && !shouldReduceMotion
                            ? Math.min((idx - 4) * 0.03, 0.15)
                            : 0,
                      }}
                    >
                      <SpotlightCard
                        as="article"
                        className="group h-full rounded-lg bg-[#fafafa] dark:bg-[#111318] border border-zinc-200 dark:border-white/[0.08] interactive-card-surface flex flex-col justify-between"
                      >
                        <div className="relative z-10">
                          <div
                            className={`h-[2px] w-full ${visualMeta.topBarClass}`}
                            aria-hidden="true"
                          />
                          <div className="px-3.5 py-1.5 bg-zinc-900/95 border-b border-white/[0.08] flex items-center justify-between gap-2 text-[11px] font-mono text-zinc-300">
                            <span className="inline-flex items-center gap-1.5 truncate">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                              <span className="truncate">
                                {cleanDomain || project.slug}
                              </span>
                            </span>
                            <span className="text-emerald-400 font-semibold flex-shrink-0">
                              {project.category}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              handleOpenSpecs(project, projectImg, teardown, techList)
                            }
                            aria-label={`Preview ${project.title} screenshot and technical teardown`}
                            className="relative block aspect-video w-full overflow-hidden bg-zinc-950 border-b border-zinc-200 dark:border-white/[0.08] cursor-pointer"
                          >
                            {!hasArchiveImgError && projectImg ? (
                              <Image
                                src={projectImg}
                                alt={
                                  project.imageAlt ||
                                  `${project.title} live interface preview`
                                }
                                fill
                                sizes="(max-width: 768px) 100vw, 50vw"
                                onError={() =>
                                  setFailedImages((prev) => ({
                                    ...prev,
                                    [projectId]: true,
                                  }))
                                }
                                className="object-cover object-top group-hover:scale-[1.03] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center px-4 text-center bg-zinc-900 text-zinc-300">
                                <span className="font-mono text-xs text-emerald-400">
                                  {project.category}
                                </span>
                                <span className="text-sm font-bold text-zinc-100 mt-0.5">
                                  {project.title}
                                </span>
                              </div>
                            )}
                          </button>

                          <div className="p-5 space-y-2.5">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                {project.visualIdentity && (
                                  <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-mono text-xs font-medium mb-1.5 ${visualMeta.badgeClass}`}
                                  >
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${visualMeta.dotClass}`}
                                      aria-hidden="true"
                                    />
                                    <span>{project.visualIdentity.domainLabel}</span>
                                  </span>
                                )}
                                <h4 className="text-base font-bold text-zinc-950 dark:text-[#f4f4f6] tracking-tight">
                                  <MotionButton
                                    type="button"
                                    hover={TACTILE_HOVER_SUBTLE}
                                    tap={TACTILE_TAP_SUBTLE}
                                    onClick={() =>
                                      handleOpenSpecs(
                                        project,
                                        projectImg,
                                        teardown,
                                        techList
                                      )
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
                                  handleOpenSpecs(
                                    project,
                                    projectImg,
                                    teardown,
                                    techList
                                  )
                                }
                                aria-label={`View technical teardown for ${project.title}`}
                                className="group/teardown inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-md font-mono text-xs font-semibold border border-emerald-600/35 dark:border-emerald-500/35 bg-emerald-500/[0.08] dark:bg-emerald-500/[0.1] text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/[0.16] dark:hover:bg-emerald-500/[0.18] hover:border-emerald-600/60 dark:hover:border-emerald-400/60 transition-[color,background-color,border-color] duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] flex-shrink-0"
                              >
                                <Layers className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                                <span>Teardown</span>
                                <ChevronRight className="w-3.5 h-3.5 transition-transform duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/teardown:translate-x-0.5" />
                              </MotionButton>
                            </div>

                            <p className="text-xs sm:text-sm text-zinc-600 dark:text-[#9ca3af] leading-relaxed">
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
                                  className="text-xs font-mono px-2 py-0.5 rounded bg-white dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-white/25 transition-colors"
                                >
                                  {tech}
                                </InteractiveChip>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="relative z-10 px-5 pb-4 pt-3 border-t border-zinc-200 dark:border-white/[0.08] flex items-center justify-between gap-2 flex-wrap text-xs font-mono">
                          <div className="flex items-center gap-3">
                            {liveUrl && (
                              <MotionLink
                                href={liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                hover={TACTILE_HOVER_SUBTLE}
                                aria-label={`Open live app for ${project.title}`}
                                className="group/live inline-flex items-center gap-1 font-semibold text-zinc-950 dark:text-[#f4f4f6] hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors duration-150"
                              >
                                <span>Live Demo</span>
                                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 ease-out group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5" />
                              </MotionLink>
                            )}
                          </div>
                        </div>
                      </SpotlightCard>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {archiveProjects.length > 4 && (
              <div className="mt-5 flex justify-center">
                <MotionButton
                  type="button"
                  onClick={() => setShowAllArchive((prev) => !prev)}
                  className="relative overflow-hidden inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-md bg-white dark:bg-[#111318] hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:border-zinc-400 dark:hover:border-white/25 border border-zinc-200 dark:border-white/[0.08] font-mono text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors duration-150"
                >
                  <StateSwap activeKey={showAllArchive ? "fewer" : "all"}>
                    {showAllArchive ? (
                      <span>Show Fewer Projects</span>
                    ) : (
                      <span>
                        Show All {publicProjects.length} Verified Deployments
                      </span>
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
          </div>
        )}

        {/* Bottom Deployments & Direct Inquiry Strip */}
        <Reveal className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-lg bg-[#fafafa] dark:bg-[#111318] border border-zinc-200 dark:border-white/[0.08]">
          <div className="font-mono text-xs text-zinc-600 dark:text-[#9ca3af]">
            <strong className="text-zinc-950 dark:text-[#f4f4f6] tabular-nums">
              {publicProjects.length}
            </strong>{" "}
            live production &amp; web deployments verified across Vercel and production hosts.
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <MotionButton
              type="button"
              onClick={handleCtaClick}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] bg-zinc-950 dark:bg-[#f4f4f6] hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-[#090a0d] font-mono font-semibold rounded-md text-xs transition-colors duration-150"
            >
              <span>Discuss a Project</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </MotionButton>
          </div>
        </Reveal>
      </div>

      {/* Slide-Over Technical Teardown Drawer */}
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
