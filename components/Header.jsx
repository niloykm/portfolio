"use client";

import { assets } from "@/assets/assets";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import {
  MICRO_TRANSITION,
  SNAPPY_SPRING,
  TACTILE_HOVER_SUBTLE,
  heroContainerVariants,
  heroItemVariants,
  heroLcpItemVariants,
  smoothScrollTo,
} from "@/lib/motion";
import {
  MotionButton,
  MotionLink,
  InteractiveChip,
  StateSwap,
} from "@/components/ui/MotionPrimitives";
import MagneticButton from "@/components/ui/MagneticButton";
import SpotlightCard from "@/components/ui/SpotlightCard";
import XIcon from "@/components/ui/XIcon";
import {
  Mail,
  ArrowRight,
  Copy,
  Check,
  Github,
  Linkedin,
  Download,
  ArrowUpRight,
  MapPin,
  Clock,
  Layers,
  ShieldCheck,
  Database,
} from "lucide-react";
import { useRef, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { GITHUB_PROFILE_URL, GITHUB_USERNAME } from "@/lib/github";
import { useDhakaTime } from "@/lib/useDhakaTime";

const CORE_STACK = [
  "TypeScript",
  "Next.js",
  "React",
  "Node.js",
  "NestJS",
  "PostgreSQL",
  "MongoDB",
  "Docker",
];

const ARCH_LAYERS = [
  {
    id: "edge-ui",
    label: "Edge UI",
    icon: Layers,
    headline: "Next.js App Router · React 19 · ISR 24h",
    nodes: [
      { key: "Render", val: "Server-first streaming + 24h ISR" },
      { key: "Vitals", val: "LCP 1.5s · CLS 0.00 · WCAG AA" },
    ],
    invariant: "Zero layout shift across 360px–1440px+ viewports.",
  },
  {
    id: "api-rbac",
    label: "API & RBAC",
    icon: ShieldCheck,
    headline: "NestJS / Node.js · Multi-Tenant JWT",
    nodes: [
      { key: "Guards", val: "Role-isolated portals & session scopes" },
      { key: "Boundary", val: "Zod schema validation & rate limits" },
    ],
    invariant: "Default-deny authorization on every protected route.",
  },
  {
    id: "data-infra",
    label: "Data & Infra",
    icon: Database,
    headline: "PostgreSQL ACID · MongoDB · Docker",
    nodes: [
      { key: "Queries", val: "Compound indexes (-30% query latency)" },
      { key: "Safety", val: "Transactional locks & Playwright E2E" },
    ],
    invariant: "Concurrency-safe mutations with zero race conditions.",
  },
];

const Header = ({ projectCount = 19, onSelectStackTag }) => {
  const shouldReduceMotion = useReducedMotion();
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [activeLayerId, setActiveLayerId] = useState("edge-ui");
  const { mounted, timeString } = useDhakaTime();

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const stageY = useTransform(scrollYProgress, [0, 1], [0, -18]);
  const stageScale = useTransform(scrollYProgress, [0, 1], [1, 0.985]);

  const activeLayer =
    ARCH_LAYERS.find((layer) => layer.id === activeLayerId) || ARCH_LAYERS[0];

  const handleCopyEmail = async () => {
    const email = "niloykumarmohonta@gmail.com";
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      }
    } catch {
      // Clipboard API permission fallback
    }
    setCopied(true);
    showToast("Copied niloykumarmohonta@gmail.com to clipboard", "success");
    setTimeout(() => setCopied(false), 2500);
  };

  const handleExploreProjects = (e) => {
    e.preventDefault();
    const target =
      document.getElementById("projects") || document.getElementById("work");
    if (target) {
      smoothScrollTo(target, shouldReduceMotion);
    }
  };

  return (
    <section
      id="top"
      ref={heroRef}
      aria-label="Hero Section"
      className="relative pt-24 pb-16 sm:pt-28 md:pb-24 px-4 sm:px-6 lg:px-8 border-b border-zinc-200 dark:border-white/[0.08] structural-grid overflow-x-clip"
    >
      <div className="absolute inset-0 studio-grain" aria-hidden="true" />

      <motion.div
        className="relative max-w-6xl mx-auto"
        variants={heroContainerVariants}
        initial={shouldReduceMotion ? false : "hidden"}
        animate="visible"
      >
        {/* Studio Telemetry & Live Local Time Bar */}
        <motion.div
          variants={heroItemVariants}
          className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-8 border-b border-zinc-200 dark:border-white/[0.08]"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-500/10 border border-emerald-600/25 dark:border-emerald-500/30 text-xs font-mono font-medium text-emerald-800 dark:text-emerald-300">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-emerald-500 flex-shrink-0"
            />
            <span>Open to Full-Stack &amp; Frontend Roles</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums text-xs text-zinc-600 dark:text-[#9ca3af]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Dhaka, BD</span>
            </span>
            <span aria-hidden="true" className="text-zinc-400 dark:text-zinc-600">
              ·
            </span>
            <span
              suppressHydrationWarning
              className="inline-flex items-center gap-1.5 text-zinc-900 dark:text-[#f4f4f6] font-semibold"
              aria-label="Local time in Dhaka, Bangladesh (GMT+6)"
            >
              <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{mounted && timeString ? timeString : "12:00:00 PM"} GMT+6</span>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-zinc-400 dark:text-zinc-600">
              ·
            </span>
            <span className="hidden sm:inline">Remote / Hybrid</span>
          </div>
        </motion.div>

        {/* Asymmetric 12-Column Editorial Split Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column (7 Cols): Editorial Positioning, Proof, Stack & Magnetic CTAs */}
          <div className="lg:col-span-7 space-y-6">
            <motion.div variants={heroLcpItemVariants}>
              <p className="font-mono text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-400 tracking-wide uppercase mb-2.5">
                Full-Stack Software Engineer · Systems &amp; Product Craft
              </p>
              <h1 className="fluid-h1 font-extrabold text-zinc-950 dark:text-[#f4f4f6]">
                Niloy Kumar Mohonta
              </h1>
            </motion.div>

            <motion.div variants={heroItemVariants} className="space-y-3.5 max-w-[64ch]">
              <p className="text-base sm:text-lg text-zinc-900 dark:text-[#f4f4f6] font-medium leading-relaxed">
                Shipping production SaaS platforms, multi-tenant RBAC auth engines, and high-throughput web applications with Next.js, TypeScript, Node.js/NestJS, PostgreSQL, and MongoDB.
              </p>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-[#9ca3af] leading-relaxed">
                Currently Full-Stack Engineer at{" "}
                <strong className="font-semibold text-zinc-900 dark:text-[#f4f4f6]">
                  ScholarPASS
                </strong>
                ; previously engineered core search and scheduling interfaces at{" "}
                <strong className="font-semibold text-zinc-900 dark:text-[#f4f4f6]">
                  TripBooking.ai
                </strong>{" "}
                (cutting LCP from 3.2s to 1.5s) and{" "}
                <strong className="font-semibold text-zinc-900 dark:text-[#f4f4f6]">
                  TutorsPlan
                </strong>
                .
              </p>
            </motion.div>

            {/* Tactile Magnetic CTA Hierarchy */}
            <motion.div
              variants={heroItemVariants}
              className="pt-1 flex flex-wrap items-center gap-3"
            >
              <MagneticButton>
                <MotionLink
                  href="#projects"
                  onClick={handleExploreProjects}
                  aria-label="Explore Shipped Projects"
                  hover={{ y: -2 }}
                  className="group inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] bg-zinc-950 dark:bg-[#f4f4f6] hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-[#090a0d] font-mono font-semibold text-xs sm:text-sm rounded-md shadow-xs transition-colors duration-150"
                >
                  <span>Explore Work</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
                </MotionLink>
              </MagneticButton>

              <MagneticButton>
                <MotionLink
                  href="/niloy.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Download Resume (PDF)"
                  hover={{ y: -2 }}
                  className="group inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] bg-white dark:bg-[#111318] hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:border-zinc-400 dark:hover:border-white/25 text-zinc-900 dark:text-[#f4f4f6] border border-zinc-300 dark:border-white/[0.12] font-mono font-semibold text-xs sm:text-sm rounded-md transition-colors duration-150"
                >
                  <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400 transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0.5" />
                  <span>Download Resume</span>
                </MotionLink>
              </MagneticButton>

              <MotionButton
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address niloykumarmohonta@gmail.com to clipboard"
                hover={{ y: -2 }}
                className={`relative overflow-hidden inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] min-w-[144px] rounded-md font-mono font-medium text-xs sm:text-sm border transition-colors duration-150 ${
                  copied
                    ? "bg-emerald-500/15 border-emerald-600/50 text-emerald-800 dark:text-emerald-300 font-semibold"
                    : "bg-white/80 dark:bg-[#111318] hover:bg-zinc-200/60 dark:hover:bg-zinc-900 hover:border-zinc-400 dark:hover:border-white/25 text-zinc-800 dark:text-zinc-200 border-zinc-200 dark:border-white/[0.08]"
                }`}
              >
                <StateSwap activeKey={copied ? "copied" : "copy"}>
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-zinc-500 dark:text-[#9ca3af]" />
                      <span>Copy Email</span>
                    </>
                  )}
                </StateSwap>
              </MotionButton>
            </motion.div>

            {/* Core Production Stack Chips (1-click project filter) */}
            <motion.div variants={heroItemVariants} className="pt-2">
              <div className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-[#9ca3af] mb-2.5">
                Filter Shipped Systems by Stack
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {CORE_STACK.map((tech) => (
                  <InteractiveChip
                    key={tech}
                    onClick={() => onSelectStackTag?.(tech)}
                    aria-label={`Filter shipped projects by ${tech}`}
                    className="text-xs font-mono font-medium px-2.5 py-1 bg-white dark:bg-[#111318] hover:bg-zinc-950 hover:text-white dark:hover:bg-[#f4f4f6] dark:hover:text-[#090a0d] hover:border-zinc-950 dark:hover:border-[#f4f4f6] text-zinc-800 dark:text-zinc-200 rounded-md border border-zinc-200 dark:border-white/[0.08] transition-colors duration-150"
                  >
                    {tech}
                  </InteractiveChip>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column (5 Cols): Scroll-Parallax Architecture & Verified Identity Stage */}
          <motion.div
            variants={heroItemVariants}
            style={
              mounted && !shouldReduceMotion
                ? { y: stageY, scale: stageScale }
                : undefined
            }
            className="lg:col-span-5 w-full will-change-transform"
          >
            <SpotlightCard className="rounded-lg bg-white dark:bg-[#111318] border border-zinc-200 dark:border-white/[0.08] p-5 space-y-5">
              {/* Identity Header */}
              <div className="relative z-10 flex items-center gap-3.5 pb-4 border-b border-zinc-200 dark:border-white/[0.08]">
                <div className="relative flex-shrink-0">
                  <Image
                    src={assets.profileNiloyTP}
                    alt="Portrait of Niloy Kumar Mohonta"
                    width={60}
                    height={60}
                    sizes="60px"
                    className="rounded-md w-[60px] h-[60px] object-cover border border-zinc-200 dark:border-white/[0.1] bg-zinc-100 dark:bg-[#090a0d]"
                    priority
                  />
                  <span
                    className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-[#111318] rounded-full"
                    title="Available for engineering roles"
                  />
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-xs uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-semibold">
                    Studio Dossier
                  </div>
                  <div className="text-base font-bold text-zinc-950 dark:text-[#f4f4f6] truncate">
                    Niloy K. Mohonta
                  </div>
                  <div className="font-mono text-xs text-zinc-600 dark:text-[#9ca3af] truncate">
                    B.Sc. in CSE @ DIU (In Progress)
                  </div>
                </div>
              </div>

              {/* Interactive 3-Layer System Stack Preview */}
              <div className="relative z-10 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs uppercase tracking-wider text-zinc-600 dark:text-[#9ca3af] font-semibold">
                    Production Architecture
                  </span>
                  <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    3-Layer Blueprint
                  </span>
                </div>

                <div
                  role="tablist"
                  aria-label="Inspect production architecture layers"
                  className="grid grid-cols-3 gap-1 p-1 rounded-md bg-zinc-100 dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08]"
                >
                  {ARCH_LAYERS.map((layer) => {
                    const isActive = layer.id === activeLayerId;
                    const Icon = layer.icon;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveLayerId(layer.id)}
                        className={`relative px-2 py-1.5 rounded text-xs font-mono transition-colors duration-150 inline-flex items-center justify-center gap-1.5 ${
                          isActive
                            ? "text-white dark:text-[#090a0d] font-semibold"
                            : "text-zinc-700 dark:text-[#9ca3af] hover:text-zinc-950 dark:hover:text-[#f4f4f6]"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="hero-arch-tab"
                            transition={SNAPPY_SPRING}
                            aria-hidden="true"
                            className="absolute inset-0 rounded bg-zinc-950 dark:bg-[#f4f4f6]"
                          />
                        )}
                        <Icon className="relative z-10 w-3 h-3 flex-shrink-0" />
                        <span className="relative z-10 truncate">{layer.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-md bg-zinc-50 dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08] p-3.5 min-h-[124px]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeLayer.id}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={MICRO_TRANSITION}
                      className="space-y-2.5"
                    >
                      <div className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        {activeLayer.headline}
                      </div>
                      <dl className="space-y-1.5 font-mono text-xs">
                        {activeLayer.nodes.map((node) => (
                          <div
                            key={node.key}
                            className="flex items-baseline justify-between gap-3"
                          >
                            <dt className="text-zinc-500 dark:text-[#9ca3af] flex-shrink-0">
                              {node.key}
                            </dt>
                            <dd className="text-zinc-900 dark:text-[#f4f4f6] text-right">
                              {node.val}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      <p className="pt-2 border-t border-zinc-200 dark:border-white/[0.08] text-xs text-zinc-600 dark:text-[#9ca3af] leading-snug">
                        {activeLayer.invariant}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Verified Tabular Ledger */}
              <dl className="relative z-10 grid grid-cols-3 gap-2 pt-1 font-mono text-xs">
                <div className="p-2.5 rounded-md bg-zinc-50 dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08]">
                  <dt className="text-zinc-500 dark:text-[#9ca3af]">Role</dt>
                  <dd className="text-zinc-950 dark:text-[#f4f4f6] font-semibold truncate mt-0.5">
                    ScholarPASS
                  </dd>
                </div>
                <div className="p-2.5 rounded-md bg-zinc-50 dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08]">
                  <dt className="text-zinc-500 dark:text-[#9ca3af]">Exp</dt>
                  <dd className="text-zinc-950 dark:text-[#f4f4f6] font-semibold tabular-nums mt-0.5">
                    3+ Yrs
                  </dd>
                </div>
                <div className="p-2.5 rounded-md bg-zinc-50 dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08]">
                  <dt className="text-zinc-500 dark:text-[#9ca3af]">Live Apps</dt>
                  <dd className="text-emerald-700 dark:text-emerald-400 font-semibold tabular-nums mt-0.5">
                    {projectCount}
                  </dd>
                </div>
              </dl>

              {/* Direct Social Channels */}
              <div className="relative z-10 pt-3 border-t border-zinc-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
                <MotionLink
                  href={GITHUB_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  hover={TACTILE_HOVER_SUBTLE}
                  className="group inline-flex items-center gap-1 font-mono text-xs text-emerald-700 dark:text-emerald-400 hover:underline font-semibold"
                >
                  <span>@{GITHUB_USERNAME}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </MotionLink>

                <div className="flex items-center gap-1.5">
                  <MotionLink
                    href={GITHUB_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit Niloy's GitHub profile (@${GITHUB_USERNAME})`}
                    className="p-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md bg-zinc-50 dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:border-zinc-400 dark:hover:border-white/25 transition-colors duration-150"
                  >
                    <Github className="w-4 h-4" />
                  </MotionLink>
                  <MotionLink
                    href="https://www.linkedin.com/in/niloykumarmohonta000/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit Niloy's LinkedIn profile"
                    className="p-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md bg-zinc-50 dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:border-zinc-400 dark:hover:border-white/25 transition-colors duration-150"
                  >
                    <Linkedin className="w-4 h-4" />
                  </MotionLink>
                  <MotionLink
                    href="https://x.com/niloykmohonta"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit Niloy's X profile"
                    className="p-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md bg-zinc-50 dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:border-zinc-400 dark:hover:border-white/25 transition-colors duration-150"
                  >
                    <XIcon className="w-3.5 h-3.5" />
                  </MotionLink>
                  <MotionLink
                    href="mailto:niloykumarmohonta@gmail.com"
                    aria-label="Send direct email to niloykumarmohonta@gmail.com"
                    className="p-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md bg-zinc-50 dark:bg-[#090a0d] border border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:border-zinc-400 dark:hover:border-white/25 transition-colors duration-150"
                  >
                    <Mail className="w-4 h-4" />
                  </MotionLink>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default Header;
