"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { Project } from "@/data/projects";
import {
  DURATION,
  EASE_OUT,
  SPRING_TACTILE,
  TAP_SCALE,
  useReducedMotionSafe,
} from "@/lib/motion";
import { semanticFallbackSearch } from "@/lib/projectSearch";
import { acquireScrollLock, releaseScrollLock } from "@/lib/scrollLock";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useTheme } from "@/components/ThemeProvider";
import ProjectLogoBadge from "@/components/work/ProjectLogo";

const CONTACT_EMAIL = "niloykumarmohonta@gmail.com";

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

type CommandGroup = "Navigation" | "Quick Actions" | "Shipped Systems";

interface CommandItem {
  id: string;
  group: CommandGroup;
  label: string;
  sublabel: string;
  project?: Project;
  kind: "nav" | "theme" | "copy" | "resume" | "project";
  href?: string;
}

const NAV_COMMANDS: CommandItem[] = [
  {
    id: "nav-work",
    group: "Navigation",
    label: "Work",
    sublabel: "Section 01 — Selected engineering systems",
    kind: "nav",
    href: "#work",
  },
  {
    id: "nav-about",
    group: "Navigation",
    label: "Career Ledger",
    sublabel: "Section 02 — Roles & DIU education",
    kind: "nav",
    href: "#about",
  },
  {
    id: "nav-services",
    group: "Navigation",
    label: "Capabilities",
    sublabel: "Section 03 — Core engineering domains",
    kind: "nav",
    href: "#services",
  },
  {
    id: "nav-contact",
    group: "Navigation",
    label: "Contact",
    sublabel: "Section 04 — Direct inquiry & links",
    kind: "nav",
    href: "#contact",
  },
];

export default function CommandPalette({
  open,
  onClose,
  projects,
  onSelectProject,
}: CommandPaletteProps) {
  const reduceMotion = useReducedMotionSafe();
  const { scrollTo } = useSmoothScroll();
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const skipReturnFocusRef = useRef(false);
  const isScrollLockedRef = useRef(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMounted(true);
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const unlockScroll = useCallback(() => {
    if (!isScrollLockedRef.current) return;
    isScrollLockedRef.current = false;
    releaseScrollLock();
  }, []);

  // Scoped reference-counted body scroll lock + guaranteed unmount cleanup
  useEffect(() => {
    if (!open) {
      unlockScroll();
      return;
    }

    if (!isScrollLockedRef.current) {
      acquireScrollLock();
      isScrollLockedRef.current = true;
    }

    return () => {
      unlockScroll();
    };
  }, [open, unlockScroll]);

  useEffect(() => {
    return () => unlockScroll();
  }, [unlockScroll]);

  // Capture trigger focus on open, focus input, restore focus on close (unless handing off to drawer)
  useEffect(() => {
    if (open) {
      skipReturnFocusRef.current = false;
      returnFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      setQuery("");
      setActiveIndex(0);
      const raf = window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(raf);
    }

    const shouldSkip = skipReturnFocusRef.current;
    skipReturnFocusRef.current = false;
    const prevTarget = returnFocusRef.current;
    returnFocusRef.current = null;
    if (!shouldSkip && prevTarget && prevTarget.isConnected) {
      window.requestAnimationFrame(() => {
        prevTarget.focus();
      });
    }
  }, [open]);

  const allItems = useMemo<CommandItem[]>(() => {
    const quickActions: CommandItem[] = [
      {
        id: "action-theme",
        group: "Quick Actions",
        label:
          theme === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme",
        sublabel: `Current theme: ${theme === "dark" ? "Dark Obsidian" : "Editorial Light"}`,
        kind: "theme",
      },
      {
        id: "action-copy",
        group: "Quick Actions",
        label: copiedEmail ? "Email Copied" : "Copy Email Address",
        sublabel: CONTACT_EMAIL,
        kind: "copy",
      },
      {
        id: "action-resume",
        group: "Quick Actions",
        label: "Open Resume PDF",
        sublabel: "/niloy.pdf — Verified printable resume",
        kind: "resume",
        href: "/niloy.pdf",
      },
    ];

    const projectItems: CommandItem[] = projects.map((project) => ({
      id: `project-${project.id}`,
      group: "Shipped Systems",
      label: project.title,
      sublabel: `${project.category} · ${project.filterCategory}`,
      kind: "project",
      project,
    }));

    const trimmed = query.trim();
    if (!trimmed) {
      return [...NAV_COMMANDS, ...quickActions, ...projectItems];
    }

    const needle = trimmed.toLowerCase();
    const matchedNav = NAV_COMMANDS.filter(
      (item) =>
        item.label.toLowerCase().includes(needle) ||
        item.sublabel.toLowerCase().includes(needle)
    );
    const matchedQuick = quickActions.filter(
      (item) =>
        item.label.toLowerCase().includes(needle) ||
        item.sublabel.toLowerCase().includes(needle)
    );

    const semanticHits = (
      semanticFallbackSearch(projects, trimmed) as Array<{
        id: string;
        score: number;
      }>
    ).map((h) => h.id);
    const semanticSet = new Set(semanticHits);

    const matchedProjects = projectItems.filter((item) => {
      const p = item.project;
      if (!p) return false;
      const hay = [
        p.title,
        p.category,
        p.filterCategory,
        p.tagline,
        ...(p.techStack || []),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(needle) || semanticSet.has(p.id);
    });

    return [...matchedNav, ...matchedQuick, ...matchedProjects];
  }, [projects, query, theme, copiedEmail]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const executeItem = useCallback(
    async (item: CommandItem) => {
      if (item.kind === "nav" && item.href) {
        onClose();
        if (typeof window !== "undefined") {
          window.history.replaceState(null, "", item.href);
        }
        window.requestAnimationFrame(() => {
          scrollTo(item.href as string, { immediate: reduceMotion });
        });
        return;
      }

      if (item.kind === "theme") {
        toggleTheme();
        onClose();
        return;
      }

      if (item.kind === "copy") {
        try {
          await navigator.clipboard?.writeText(CONTACT_EMAIL);
          setCopiedEmail(true);
          if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
          copyTimerRef.current = setTimeout(() => setCopiedEmail(false), 2000);
        } catch {
          // Ignore clipboard errors in restricted contexts
        }
        return;
      }

      if (item.kind === "resume" && item.href) {
        window.open(item.href, "_blank", "noopener,noreferrer");
        onClose();
        return;
      }

      if (item.kind === "project" && item.project) {
        skipReturnFocusRef.current = true;
        onClose();
        onSelectProject(item.project);
      }
    },
    [onClose, scrollTo, reduceMotion, toggleTheme, onSelectProject]
  );

  // Keyboard navigation inside open modal
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((prev) =>
          allItems.length === 0 ? 0 : (prev + 1) % allItems.length
        );
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((prev) =>
          allItems.length === 0
            ? 0
            : (prev - 1 + allItems.length) % allItems.length
        );
        return;
      }
      if (event.key === "Enter" && allItems[activeIndex]) {
        const activeEl = document.activeElement;
        if (
          activeEl instanceof HTMLAnchorElement &&
          activeEl.getAttribute("target") === "_blank"
        ) {
          return;
        }
        event.preventDefault();
        void executeItem(allItems[activeIndex]);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, allItems, activeIndex, executeItem, onClose]);

  if (!mounted) return null;

  const grouped: Array<{ group: CommandGroup; items: Array<{ item: CommandItem; flatIdx: number }> }> = [];
  const groupOrder: CommandGroup[] = [
    "Navigation",
    "Quick Actions",
    "Shipped Systems",
  ];
  let flatCounter = 0;
  for (const group of groupOrder) {
    const groupItems = allItems
      .filter((item) => item.group === group)
      .map((item) => ({ item, flatIdx: flatCounter++ }));
    if (groupItems.length > 0) {
      grouped.push({ group, items: groupItems });
    }
  }

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[10vh] sm:pt-[12vh]">
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: DURATION.fast, ease: EASE_OUT }
            }
            className="fixed inset-0 bg-[var(--scrim)] backdrop-blur-[2px]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Quick command palette"
            data-command-palette="true"
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.97, y: -8 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.97, y: -8 }
            }
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: DURATION.fast, ease: EASE_OUT }
            }
            className="relative z-10 w-full max-w-[600px] rounded-xl bg-[var(--bg-raised)] border border-[var(--border-hairline)] shadow-[inset_0_1px_0_var(--specular-top)] overflow-hidden will-change-transform"
          >
            {/* Search Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-hairline)]">
              <Search
                className="w-4 h-4 text-[var(--ink-muted)] shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <label htmlFor="command-palette-input" className="sr-only">
                Search projects, sections, and actions
              </label>
              <input
                ref={inputRef}
                id="command-palette-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to section, action, or search all shipped projects..."
                className="w-full bg-transparent text-[0.95rem] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              <motion.button
                type="button"
                onClick={onClose}
                whileTap={reduceMotion ? undefined : { scale: TAP_SCALE.icon }}
                transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                aria-label="Close command palette"
                className="min-h-[34px] min-w-[34px] px-2 rounded-md btn-optical inline-flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.06em] shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
              >
                <span className="hidden sm:inline mr-1">ESC</span>
                <X className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
              </motion.button>
            </div>

            {/* Results List */}
            <div className="max-h-[64vh] overflow-y-auto overscroll-contain p-2 pb-3">
              {grouped.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                    No matching commands or projects
                  </p>
                  <motion.button
                    type="button"
                    onClick={() => setQuery("")}
                    whileTap={
                      reduceMotion ? undefined : { scale: TAP_SCALE.default }
                    }
                    transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                    className="mt-3 min-h-[38px] px-3.5 py-1.5 rounded-lg btn-optical font-mono text-[11px] uppercase tracking-[0.07em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                  >
                    Clear Search
                  </motion.button>
                </div>
              ) : (
                grouped.map(({ group, items }) => (
                  <div key={group} className="mb-2.5 last:mb-0">
                    <p className="px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                      {group} ({items.length})
                    </p>
                    <ul role="listbox" aria-label={group} className="space-y-0.5">
                      {items.map(({ item, flatIdx }) => {
                        const isSelected = flatIdx === activeIndex;
                        return (
                          <li
                            key={item.id}
                            role="option"
                            aria-selected={isSelected}
                            onMouseEnter={() => setActiveIndex(flatIdx)}
                            className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 transition-colors ${
                              isSelected
                                ? "bg-[var(--bg-elevated)] text-[var(--ink-primary)]"
                                : "text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)]"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => void executeItem(item)}
                              className="flex items-center gap-3 min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-[var(--accent)] rounded-md"
                            >
                              {item.kind === "project" && item.project ? (
                                <ProjectLogoBadge
                                  projectId={item.project.id}
                                  size="sm"
                                  active={isSelected}
                                />
                              ) : (
                                <span className="w-7 h-7 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] inline-flex items-center justify-center shrink-0 text-[var(--accent)]">
                                  {item.kind === "nav" && (
                                    <ArrowDownRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                                  )}
                                  {item.kind === "theme" &&
                                    (theme === "dark" ? (
                                      <Sun className="w-3.5 h-3.5" strokeWidth={1.5} />
                                    ) : (
                                      <Moon className="w-3.5 h-3.5" strokeWidth={1.5} />
                                    ))}
                                  {item.kind === "copy" &&
                                    (copiedEmail ? (
                                      <Check className="w-3.5 h-3.5 text-[var(--status-live)]" strokeWidth={2} />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                                    ))}
                                  {item.kind === "resume" && (
                                    <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
                                  )}
                                </span>
                              )}

                              <span className="min-w-0 flex-1">
                                <span className="block text-[0.9rem] font-medium text-[var(--ink-primary)] truncate">
                                  {item.label}
                                </span>
                                <span className="block font-mono text-[11px] text-[var(--ink-muted)] truncate">
                                  {item.sublabel}
                                </span>
                              </span>
                            </button>

                            {item.kind === "project" && item.project && (
                              <motion.a
                                href={item.project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                whileTap={
                                  reduceMotion
                                    ? undefined
                                    : { scale: TAP_SCALE.icon }
                                }
                                transition={
                                  reduceMotion ? { duration: 0 } : SPRING_TACTILE
                                }
                                aria-label={`Open live demo for ${item.project.title}`}
                                className="min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-muted)] hover:text-[var(--accent)] hover:border-[var(--accent-border)] transition-colors duration-micro ease-ui shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                              >
                                <ArrowUpRight
                                  className="w-3.5 h-3.5"
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                />
                              </motion.a>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))
              )}
            </div>

            {/* Footer Hints */}
            <div className="px-4 py-2.5 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
              <span>↑↓ Navigate · Enter Select · Esc Close</span>
              <span className="tabular-nums">{projects.length} Live Systems</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
