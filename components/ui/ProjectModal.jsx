"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import {
  X,
  ExternalLink,
  Layers,
  Cpu,
  CheckCircle2,
  ArrowUpRight,
  Database,
  Gauge,
  AlertTriangle,
  Code2,
  Server,
  Monitor,
  Smartphone,
  Palette,
} from "lucide-react";
import { assets } from "@/assets/assets";
import { getVisualIdentityMeta } from "@/lib/visualIdentity";
import {
  DRAWER_SPRING,
  DRAWER_TRANSITION,
  MICRO_TRANSITION,
  SNAPPY_SPRING,
  TACTILE_HOVER_SUBTLE,
} from "@/lib/motion";
import { MotionButton, MotionLink } from "@/components/ui/MotionPrimitives";

const getTechBadgeIcon = (tech) => {
  const lower = tech.toLowerCase();
  if (lower.includes("postgres") || lower.includes("mongo") || lower.includes("sql")) {
    return Database;
  }
  if (
    lower.includes("node") ||
    lower.includes("nest") ||
    lower.includes("express") ||
    lower.includes("docker")
  ) {
    return Server;
  }
  if (
    lower.includes("react") ||
    lower.includes("next") ||
    lower.includes("type") ||
    lower.includes("tailwind")
  ) {
    return Code2;
  }
  return Cpu;
};

const ProjectModal = ({
  project,
  isOpen,
  onClose,
  useViewTransition = false,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [imgError, setImgError] = React.useState(false);
  const [previewViewport, setPreviewViewport] = React.useState("desktop");

  React.useEffect(() => {
    setImgError(false);
    setPreviewViewport("desktop");
  }, [project?.id, project?.image]);

  React.useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (useViewTransition && (!isOpen || !project)) {
    return null;
  }

  const desktopImg = project
    ? project.image ||
      project.bgImage ||
      (project.bgImageName && assets[project.bgImageName]) ||
      null
    : null;
  const mobileImg = project?.mobileImage || null;
  const activeImg =
    previewViewport === "mobile" && mobileImg ? mobileImg : desktopImg;
  const visualIdentity = project?.visualIdentity || null;
  const visualMeta = getVisualIdentityMeta(project);
  const liveLink = project ? project.liveUrl || project.url : null;
  const cleanDomain = liveLink
    ? liveLink.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")
    : null;

  const teardown = project?.teardown || {
    problemSolved:
      project?.longDescription ||
      "Addressed workflow bottlenecks with a unified full-stack web architecture.",
    architecture:
      "Modular Node.js/NestJS backend services paired with indexed MongoDB/PostgreSQL schemas and JWT RBAC.",
    performanceChallenges:
      "Optimized Core Web Vitals, state synchronization, and sub-second query response times.",
  };

  return (
    <AnimatePresence>
      {isOpen && project && (
        <div
          className={`fixed inset-0 z-[100] flex justify-end ${
            isOpen ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          {/* Backdrop */}
          <motion.div
            initial={useViewTransition ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: "none" }}
            transition={shouldReduceMotion ? { duration: 0.01 } : DRAWER_TRANSITION}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Right-Docked Spring Slide-Over Teardown Drawer */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={
              useViewTransition || shouldReduceMotion
                ? { opacity: 0 }
                : { x: "100%" }
            }
            animate={
              useViewTransition || shouldReduceMotion
                ? { opacity: 1 }
                : { x: "0%" }
            }
            exit={
              useViewTransition || shouldReduceMotion
                ? { opacity: 0 }
                : { x: "100%" }
            }
            transition={
              shouldReduceMotion ? { duration: 0.01 } : DRAWER_SPRING
            }
            className="relative w-full max-w-2xl h-full bg-white dark:bg-[#090a0d] border-l border-zinc-200 dark:border-white/[0.08] shadow-2xl overflow-hidden text-zinc-900 dark:text-[#f4f4f6] flex flex-col will-change-transform"
          >
            {/* Top Sticky Drawer Chrome Bar */}
            <div className="px-5 py-3.5 bg-zinc-50 dark:bg-[#111318] border-b border-zinc-200 dark:border-white/[0.08] flex items-center justify-between gap-3 flex-shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                <span className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider truncate">
                  Engineering Teardown
                </span>
                {project.lastUpdated && (
                  <span className="hidden sm:inline-block text-xs font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-[#090a0d] text-zinc-600 dark:text-[#9ca3af] border border-zinc-200 dark:border-white/[0.08]">
                    Synced {project.lastUpdated}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {mobileImg && (
                  <div
                    role="group"
                    aria-label="Preview viewport size"
                    className="inline-flex items-center p-0.5 rounded-md bg-zinc-200/70 dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setImgError(false);
                        setPreviewViewport("desktop");
                      }}
                      aria-pressed={previewViewport === "desktop"}
                      className={`relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                        previewViewport === "desktop"
                          ? "text-white dark:text-[#090a0d] font-semibold"
                          : "text-zinc-700 dark:text-[#9ca3af] hover:text-zinc-950 dark:hover:text-[#f4f4f6]"
                      }`}
                    >
                      {previewViewport === "desktop" && (
                        <motion.span
                          layoutId="drawer-viewport-pill"
                          transition={SNAPPY_SPRING}
                          aria-hidden="true"
                          className="absolute inset-0 rounded bg-zinc-950 dark:bg-[#f4f4f6]"
                        />
                      )}
                      <Monitor className="relative z-10 w-3 h-3" aria-hidden="true" />
                      <span className="relative z-10">Desktop</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setImgError(false);
                        setPreviewViewport("mobile");
                      }}
                      aria-pressed={previewViewport === "mobile"}
                      className={`relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                        previewViewport === "mobile"
                          ? "text-white dark:text-[#090a0d] font-semibold"
                          : "text-zinc-700 dark:text-[#9ca3af] hover:text-zinc-950 dark:hover:text-[#f4f4f6]"
                      }`}
                    >
                      {previewViewport === "mobile" && (
                        <motion.span
                          layoutId="drawer-viewport-pill"
                          transition={SNAPPY_SPRING}
                          aria-hidden="true"
                          className="absolute inset-0 rounded bg-zinc-950 dark:bg-[#f4f4f6]"
                        />
                      )}
                      <Smartphone className="relative z-10 w-3 h-3" aria-hidden="true" />
                      <span className="relative z-10">Mobile</span>
                    </button>
                  </div>
                )}

                <MotionButton
                  type="button"
                  onClick={onClose}
                  hover={TACTILE_HOVER_SUBTLE}
                  aria-label="Close technical teardown modal"
                  className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-md bg-white dark:bg-[#090a0d] hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-white/[0.1] transition-colors duration-150"
                >
                  <X className="w-4 h-4" />
                </MotionButton>
              </div>
            </div>

            {/* Scrollable Teardown Content */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
              {/* Clean Browser-Framed Live Screenshot Preview */}
              <div
                style={
                  useViewTransition
                    ? { viewTransitionName: "project-hero-media" }
                    : undefined
                }
                className="rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-zinc-950 overflow-hidden"
              >
                <div className="px-3 py-2 bg-zinc-900/95 border-b border-white/[0.08] flex items-center justify-between gap-2 text-xs font-mono text-zinc-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-zinc-600" />
                    <span className="w-2 h-2 rounded-full bg-zinc-600" />
                    <span className="w-2 h-2 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="truncate text-zinc-300">
                    {cleanDomain || "production-deployment"}
                  </span>
                  <span className="text-[11px] text-zinc-500">
                    {previewViewport === "mobile" ? "390×844" : "1440×900"}
                  </span>
                </div>

                {activeImg && !imgError ? (
                  previewViewport === "mobile" && mobileImg ? (
                    <div className="w-full h-72 sm:h-80 flex items-center justify-center py-4 bg-[#090a0d]">
                      <div className="relative h-full aspect-[390/844] rounded-md overflow-hidden border border-white/[0.14] bg-zinc-900 shadow-lg">
                        <Image
                          src={activeImg}
                          alt={`${project.title} mobile (390×844) interface preview`}
                          fill
                          sizes="220px"
                          onError={() => setImgError(true)}
                          className="object-contain object-top"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="relative w-full aspect-video bg-zinc-950">
                      <Image
                        src={activeImg}
                        alt={project.imageAlt || `${project.title} live interface preview`}
                        fill
                        sizes="(max-width: 768px) 100vw, 640px"
                        onError={() => setImgError(true)}
                        className="object-cover object-top"
                      />
                    </div>
                  )
                ) : (
                  <div className="w-full aspect-video bg-zinc-900 flex items-center justify-center">
                    <Layers className="w-10 h-10 text-zinc-600" />
                  </div>
                )}
              </div>

              {/* Project Title & Category Header */}
              <div className="pb-4 border-b border-zinc-200 dark:border-white/[0.08]">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-600/25 dark:border-emerald-500/30">
                    {project.category || project.description || "Web Application"}
                  </span>
                  {visualIdentity && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border font-mono text-xs font-semibold ${visualMeta.badgeClass}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${visualMeta.dotClass}`}
                        aria-hidden="true"
                      />
                      <span>{visualIdentity.domainLabel}</span>
                    </span>
                  )}
                </div>
                <h3
                  id="project-modal-title"
                  className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-[#f4f4f6] tracking-tight"
                >
                  {project.title}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-[#9ca3af] mt-1.5 leading-relaxed">
                  {project.tagline || project.description}
                </p>
              </div>

              {/* 01 // Problem */}
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...MICRO_TRANSITION, delay: 0.04 }}
                className="p-4 rounded-md bg-zinc-50 dark:bg-[#111318] border border-zinc-200 dark:border-white/[0.08]"
              >
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-900 dark:text-[#f4f4f6] mb-1.5 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>01 // Problem</span>
                </h4>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-prose">
                  {teardown.problemSolved}
                </p>
              </motion.div>

              {/* 02 // System Architecture & Stack */}
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...MICRO_TRANSITION, delay: 0.08 }}
                className="p-4 rounded-md bg-zinc-50 dark:bg-[#111318] border border-zinc-200 dark:border-white/[0.08] space-y-3"
              >
                <div>
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-900 dark:text-[#f4f4f6] mb-1.5 flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>02 // System Architecture &amp; Stack</span>
                  </h4>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-prose">
                    {teardown.architecture}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(project.techStack || ["React.js", "TypeScript", "Tailwind CSS"]).map(
                    (tech, idx) => {
                      const Icon = getTechBadgeIcon(tech);
                      return (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-medium rounded bg-white dark:bg-[#090a0d] text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-white/[0.08]"
                        >
                          <Icon className="w-3 h-3 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                          <span>{tech}</span>
                        </span>
                      );
                    }
                  )}
                </div>
              </motion.div>

              {/* 03 // Key Engineering Trade-offs & Outcome */}
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...MICRO_TRANSITION, delay: 0.12 }}
                className="p-4 rounded-md bg-zinc-50 dark:bg-[#111318] border border-zinc-200 dark:border-white/[0.08] space-y-3"
              >
                <div>
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-900 dark:text-[#f4f4f6] mb-1.5 flex items-center gap-1.5">
                    <Gauge className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>03 // Key Engineering Trade-offs</span>
                  </h4>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-prose">
                    {teardown.performanceChallenges}
                  </p>
                </div>

                {project.highlights && project.highlights.length > 0 && (
                  <ul className="space-y-2 pt-2 border-t border-zinc-200 dark:border-white/[0.08]">
                    {project.highlights.map((highlight, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 mt-1 flex-shrink-0" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>

              {/* 04 // Visual Identity & Domain Design System */}
              {visualIdentity && (
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...MICRO_TRANSITION, delay: 0.16 }}
                  className="p-4 rounded-md bg-zinc-50 dark:bg-[#111318] border border-zinc-200 dark:border-white/[0.08] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-900 dark:text-[#f4f4f6] flex items-center gap-1.5">
                      <Palette className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>04 // Visual Identity &amp; Domain Design System</span>
                    </h4>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="p-2.5 rounded bg-white dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08]">
                      <dt className="font-mono font-semibold text-zinc-900 dark:text-zinc-200 mb-0.5">
                        Surface Tone
                      </dt>
                      <dd className="text-zinc-600 dark:text-[#9ca3af] leading-relaxed">
                        {visualIdentity.surfaceTone}
                      </dd>
                    </div>
                    <div className="p-2.5 rounded bg-white dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08]">
                      <dt className="font-mono font-semibold text-zinc-900 dark:text-zinc-200 mb-0.5">
                        Typography &amp; Rhythm
                      </dt>
                      <dd className="text-zinc-600 dark:text-[#9ca3af] leading-relaxed">
                        {visualIdentity.typographyRhythm}
                      </dd>
                    </div>
                    <div className="p-2.5 rounded bg-white dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08]">
                      <dt className="font-mono font-semibold text-zinc-900 dark:text-zinc-200 mb-0.5">
                        Layout Grammar
                      </dt>
                      <dd className="text-zinc-600 dark:text-[#9ca3af] leading-relaxed">
                        {visualIdentity.layoutGrammar}
                      </dd>
                    </div>
                    <div className="p-2.5 rounded bg-white dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08]">
                      <dt className="font-mono font-semibold text-zinc-900 dark:text-zinc-200 mb-0.5">
                        Accent Direction
                      </dt>
                      <dd className="text-zinc-600 dark:text-[#9ca3af] leading-relaxed">
                        {visualIdentity.accentDirection}
                      </dd>
                    </div>
                  </dl>

                  <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed pt-1 border-t border-zinc-200 dark:border-white/[0.08]">
                    {visualIdentity.differentiationNote}
                  </p>
                </motion.div>
              )}
            </div>

            {/* Sticky Drawer Footer: Live Demo Link */}
            <div className="p-4 sm:p-5 bg-zinc-50 dark:bg-[#111318] border-t border-zinc-200 dark:border-white/[0.08] flex items-center justify-between gap-3 flex-wrap flex-shrink-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                {liveLink && (
                  <MotionLink
                    href={liveLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open live demo for ${project.title}`}
                    className="group inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] bg-zinc-950 dark:bg-[#f4f4f6] hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-[#090a0d] font-mono text-xs font-semibold rounded-md transition-colors duration-150"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Live Demo</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </MotionLink>
                )}
              </div>

              <MotionButton
                type="button"
                onClick={onClose}
                hover={TACTILE_HOVER_SUBTLE}
                aria-label="Close modal"
                className="text-xs font-mono text-zinc-600 dark:text-[#9ca3af] hover:text-zinc-950 dark:hover:text-white px-3 py-1.5 rounded-md border border-zinc-200 dark:border-white/[0.08] hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors duration-150"
              >
                ESC
              </MotionButton>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ProjectModal;
