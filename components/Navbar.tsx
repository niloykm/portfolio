"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Search, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from "motion/react";
import { useDhakaTime } from "@/lib/useDhakaTime";
import {
  ARROW_NUDGE_X,
  DURATION,
  EASE_OUT,
  PRESS_VARIANTS,
  SPRING_TACTILE,
  TAP_SCALE,
  useReducedMotionSafe,
} from "@/lib/motion";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import PortfolioLogo from "@/components/PortfolioLogo";
import ThemeToggle from "@/components/ThemeToggle";

interface NavItem {
  index: string;
  label: string;
  href: string;
  sectionId: string;
}

const NAV_ITEMS: NavItem[] = [
  { index: "01", label: "WORK", href: "#work", sectionId: "work" },
  { index: "02", label: "LEDGER", href: "#about", sectionId: "about" },
  {
    index: "03",
    label: "CAPABILITIES",
    href: "#services",
    sectionId: "services",
  },
  { index: "04", label: "CONTACT", href: "#contact", sectionId: "contact" },
];

const TRACKED_SECTION_IDS = ["work", "about", "services", "contact"] as const;

export interface NavbarProps {
  onOpenCommandPalette?: () => void;
}

export default function Navbar({ onOpenCommandPalette }: NavbarProps = {}) {
  const [activeSection, setActiveSection] = useState<string>("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [curtainSettled, setCurtainSettled] = useState(false);
  const curtainRef = useRef<HTMLElement | null>(null);
  const { mounted, timeString } = useDhakaTime();
  const { scrollTo } = useSmoothScroll();
  const reduceMotion = useReducedMotionSafe();
  const { scrollYProgress } = useScroll();
  const smoothScaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
    restDelta: 0.001,
  });

  useEffect(() => {
    const visibleEntries = new Map<string, IntersectionObserverEntry>();

    const updateActiveFromState = () => {
      const y = window.scrollY;
      if (y < 140) {
        setActiveSection("");
        return;
      }

      if (
        window.innerHeight + y >=
        document.documentElement.scrollHeight - 40
      ) {
        setActiveSection("contact");
        return;
      }

      const intersecting = Array.from(visibleEntries.values()).filter(
        (entry) => entry.isIntersecting
      );

      if (intersecting.length > 0) {
        intersecting.sort(
          (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
        );
        setActiveSection(intersecting[0].target.id);
        return;
      }

      const probe = y + 180;
      let fallback = "";
      for (const id of TRACKED_SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= probe) {
          fallback = id;
        }
      }
      setActiveSection(fallback);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleEntries.set(entry.target.id, entry);
        }
        updateActiveFromState();
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0, 0.1, 0.25, 0.5],
      }
    );

    for (const id of TRACKED_SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
      }
    }

    let ticking = false;
    const handleScrollEdge = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        updateActiveFromState();
        ticking = false;
      });
    };

    updateActiveFromState();
    window.addEventListener("scroll", handleScrollEdge, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScrollEdge);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) {
      setCurtainSettled(false);
      return;
    }

    const mq =
      typeof window !== "undefined" && window.matchMedia
        ? window.matchMedia("(min-width: 1024px)")
        : null;

    const closeIfDesktop = () => {
      if (mq?.matches || window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
        return true;
      }
      return false;
    };

    const checkViewportPosition = () => {
      if (closeIfDesktop()) return;
      const el = curtainRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (
        rect.top <= window.innerHeight + 60 &&
        (rect.height > 0 || rect.bottom <= window.innerHeight + 60)
      ) {
        setCurtainSettled(true);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileMenuOpen(false);
      }
    };

    checkViewportPosition();
    const rafId = window.requestAnimationFrame(checkViewportPosition);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", checkViewportPosition, { passive: true });
    window.addEventListener("resize", checkViewportPosition, { passive: true });
    window.addEventListener("orientationchange", checkViewportPosition, {
      passive: true,
    });
    mq?.addEventListener("change", handleMediaChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", checkViewportPosition);
      window.removeEventListener("resize", checkViewportPosition);
      window.removeEventListener("orientationchange", checkViewportPosition);
      mq?.removeEventListener("change", handleMediaChange);
    };
  }, [mobileMenuOpen]);

  const handleAnchorClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    sectionId?: string
  ) => {
    event.preventDefault();
    setMobileMenuOpen(false);

    if (typeof window !== "undefined") {
      window.history.replaceState(
        null,
        "",
        href === "#top" ? window.location.pathname : href
      );
    }

    if (href === "#top") {
      setActiveSection("");
      scrollTo(0, { immediate: reduceMotion });
      return;
    }

    if (sectionId) {
      setActiveSection(sectionId);
    }

    scrollTo(href, {
      immediate: reduceMotion,
    });
  };

  return (
    <header className="sticky top-0 z-50 h-14 nav-surface border-b border-[var(--border-hairline)]">
      {/* 2px Accent Scroll-Progress Hairline at top edge */}
      <motion.div
        aria-hidden="true"
        data-scroll-progress="true"
        style={{ scaleX: reduceMotion ? scrollYProgress : smoothScaleX }}
        className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] origin-left bg-[var(--nil-primary)] will-change-transform"
      />

      <div className="max-w-[1440px] mx-auto h-full px-5 md:px-10 lg:px-14 flex items-center justify-between gap-4">
        {/* Wordmark */}
        <motion.a
          href="#top"
          onClick={(e) => handleAnchorClick(e, "#top")}
          whileHover={reduceMotion ? undefined : { opacity: 0.85 }}
          whileTap={reduceMotion ? undefined : { scale: TAP_SCALE.default }}
          transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
          className="min-h-[44px] inline-flex items-center shrink-0 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
        >
          <PortfolioLogo size={24} showWordmark />
        </motion.a>

        {/* Primary Index Navigation (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center h-full"
        >
          <ul className="flex items-center h-full border-l border-[var(--border-hairline)]">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.sectionId;
              return (
                <li
                  key={item.href}
                  className="h-full border-r border-[var(--border-hairline)]"
                >
                  <motion.a
                    href={item.href}
                    onClick={(e) =>
                      handleAnchorClick(e, item.href, item.sectionId)
                    }
                    whileTap={
                      reduceMotion ? undefined : { scale: TAP_SCALE.default }
                    }
                    transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative h-full px-4 inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.08em] transition-colors duration-micro ease-ui focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] will-change-transform ${
                      isActive
                        ? "bg-[var(--bg-subtle)] text-[var(--ink-primary)]"
                        : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <span
                      className={
                        isActive
                          ? "text-[var(--accent)]"
                          : "text-[var(--ink-muted)]"
                      }
                    >
                      {item.index}
                    </span>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-indicator"
                        data-nav-indicator="true"
                        aria-hidden="true"
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--accent)]"
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { duration: DURATION.panel, ease: EASE_OUT }
                        }
                      />
                    )}
                  </motion.a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right Telemetry, Search (Cmd+K), Theme Toggle & Contact Action */}
        <div className="flex items-center h-full gap-2 md:gap-3 shrink-0">
          <div
            className="hidden xl:flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums mr-2"
            aria-label="Dhaka local time"
          >
            <span className="text-[var(--ink-secondary)]">DHAKA</span>
            <span aria-hidden="true">·</span>
            <span>{mounted && timeString ? timeString : "--:--:-- --"}</span>
            <span>GMT+6</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <motion.button
              type="button"
              data-command-trigger="true"
              onClick={() => onOpenCommandPalette?.()}
              whileTap={reduceMotion ? undefined : { scale: TAP_SCALE.default }}
              transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
              aria-label="Search projects and commands (Cmd+K)"
              className="inline-flex items-center justify-center gap-2 min-w-[44px] min-h-[44px] md:min-w-[36px] md:min-h-[36px] md:h-9 px-3 rounded-lg btn-optical font-mono text-[12px] tracking-normal whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
            >
              <Search className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <kbd className="hidden sm:inline font-mono text-[11px] tracking-[0.04em] text-[var(--ink-muted)]">
                ⌘ K
              </kbd>
            </motion.button>
            <ThemeToggle variant="navbar" />
            <motion.a
              href="#contact"
              onClick={(e) => handleAnchorClick(e, "#contact", "contact")}
              variants={PRESS_VARIANTS}
              initial="rest"
              animate="rest"
              whileHover={reduceMotion ? undefined : "hover"}
              whileTap={reduceMotion ? undefined : "tap"}
              transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
              className="hidden md:inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-lg btn-primary-optical font-mono text-[12px] font-medium uppercase tracking-[0.07em] whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
            >
              <span>Get in Touch</span>
              <motion.span
                variants={ARROW_NUDGE_X}
                className="inline-flex shrink-0 will-change-transform"
                aria-hidden="true"
              >
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </motion.span>
            </motion.a>
          </div>

          {/* Mobile Drawer Trigger */}
          <motion.button
            type="button"
            whileTap={reduceMotion ? undefined : { scale: TAP_SCALE.icon }}
            transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={
              mobileMenuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] w-11 h-11 rounded-lg btn-optical transition-colors duration-micro ease-ui focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" strokeWidth={1.25} aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" strokeWidth={1.25} aria-hidden="true" />
            )}
          </motion.button>
        </div>
      </div>

      {/* Mobile Architectural Navigation Curtain */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            ref={curtainRef}
            id="mobile-nav-panel"
            data-nav-curtain="true"
            data-curtain-settled={curtainSettled ? "true" : "false"}
            aria-label="Mobile navigation"
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }
            }
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: DURATION.panel, ease: EASE_OUT }
            }
            className="lg:hidden bg-[var(--bg-paper)] border-b border-[var(--border-hairline)] overflow-hidden will-change-transform"
          >
            <div className="max-w-[1440px] mx-auto px-5 md:px-10 max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain">
              <ul className="divide-y divide-[var(--border-hairline)]">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = activeSection === item.sectionId;
                  return (
                    <li key={item.href} className="overflow-hidden">
                      <motion.a
                        href={item.href}
                        initial={reduceMotion ? { y: "0%" } : { y: "100%" }}
                        animate={{ y: "0%" }}
                        exit={
                          reduceMotion
                            ? { y: "0%" }
                            : {
                                y: "100%",
                                transition: {
                                  duration: DURATION.fast,
                                  ease: EASE_OUT,
                                },
                              }
                        }
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : {
                                duration: DURATION.panel,
                                delay: 0.06 + idx * 0.05,
                                ease: EASE_OUT,
                              }
                        }
                        whileTap={
                          reduceMotion
                            ? undefined
                            : {
                                scale: TAP_SCALE.default,
                                transition: SPRING_TACTILE,
                              }
                        }
                        onClick={(e) =>
                          handleAnchorClick(e, item.href, item.sectionId)
                        }
                        aria-current={isActive ? "page" : undefined}
                        className={`min-h-[48px] py-3 flex items-center justify-between font-mono text-[12px] uppercase tracking-[0.08em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] will-change-transform origin-left ${
                          isActive
                            ? "text-[var(--ink-primary)]"
                            : "text-[var(--ink-secondary)]"
                        }`}
                      >
                        <span className="inline-flex items-center gap-3">
                          <span className="text-[var(--accent)]">
                            {item.index}
                          </span>
                          <span>{item.label}</span>
                        </span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 text-[var(--ink-muted)]"
                          strokeWidth={1.25}
                          aria-hidden="true"
                        />
                      </motion.a>
                    </li>
                  );
                })}
                <li className="min-h-[48px] py-3 flex items-center justify-between font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums">
                  <span>DHAKA · GMT+6</span>
                  <span>
                    {mounted && timeString ? timeString : "--:--:-- --"}
                  </span>
                </li>
                <li className="min-h-[48px] py-2 flex items-center justify-between font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  <span>SEARCH</span>
                  <motion.button
                    type="button"
                    whileTap={
                      reduceMotion ? undefined : { scale: TAP_SCALE.default }
                    }
                    transition={reduceMotion ? { duration: 0 } : SPRING_TACTILE}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenCommandPalette?.();
                    }}
                    className="min-h-[44px] px-3 py-1.5 rounded-lg btn-optical inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.06em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] will-change-transform"
                  >
                    <Search className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                    <span>Quick Jump</span>
                  </motion.button>
                </li>
                <li className="min-h-[48px] py-2 flex items-center justify-between font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  <span>THEME</span>
                  <ThemeToggle variant="mobile" />
                </li>
                <li className="overflow-hidden">
                  <motion.a
                    href="/niloy.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={reduceMotion ? { y: "0%" } : { y: "100%" }}
                    animate={{ y: "0%" }}
                    exit={
                      reduceMotion
                        ? { y: "0%" }
                        : {
                            y: "100%",
                            transition: {
                              duration: DURATION.fast,
                              ease: EASE_OUT,
                            },
                          }
                    }
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : {
                            duration: DURATION.panel,
                            delay: 0.06 + NAV_ITEMS.length * 0.05,
                            ease: EASE_OUT,
                          }
                    }
                    whileTap={
                      reduceMotion
                        ? undefined
                        : {
                            scale: TAP_SCALE.default,
                            transition: SPRING_TACTILE,
                          }
                    }
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-h-[48px] py-3 flex items-center justify-between font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--ink-primary)] hover:text-[var(--accent)] transition-colors duration-micro ease-ui focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] will-change-transform origin-left"
                  >
                    <span>RESUME PDF</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5"
                      strokeWidth={1.25}
                      aria-hidden="true"
                    />
                  </motion.a>
                </li>
              </ul>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
