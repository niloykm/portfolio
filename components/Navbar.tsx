"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { useDhakaTime } from "@/lib/useDhakaTime";
import { EASE_EDITORIAL } from "@/lib/motion";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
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

export interface NavbarProps {
  isDarkMode?: boolean;
  setIsDarkMode?: (value: boolean) => void;
  onOpenCommandPalette?: () => void;
}

export default function Navbar(_props: NavbarProps) {
  const [activeSection, setActiveSection] = useState<string>("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { mounted, timeString } = useDhakaTime();
  const { scrollTo } = useSmoothScroll();
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < 180) {
          setActiveSection("");
          ticking = false;
          return;
        }

        if (
          window.innerHeight + y >=
          document.documentElement.scrollHeight - 40
        ) {
          setActiveSection("contact");
          ticking = false;
          return;
        }

        const sections: Array<{ id: string; el: HTMLElement | null }> = [
          { id: "work", el: document.getElementById("projects") || document.getElementById("work") },
          { id: "about", el: document.getElementById("about") },
          { id: "services", el: document.getElementById("services") },
          { id: "contact", el: document.getElementById("contact") },
        ];

        const probe = y + 160;
        let current = "";
        for (const section of sections) {
          if (section.el && section.el.offsetTop <= probe) {
            current = section.id;
          }
        }
        setActiveSection(current);
        ticking = false;
      });
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const handleAnchorClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    sectionId?: string
  ) => {
    event.preventDefault();
    setMobileMenuOpen(false);

    if (href === "#top") {
      setActiveSection("");
      scrollTo(0, { immediate: Boolean(shouldReduceMotion) });
      return;
    }

    if (sectionId) {
      setActiveSection(sectionId);
    }

    const targetSelector =
      href === "#work"
        ? document.getElementById("projects")
          ? "#projects"
          : "#work"
        : href;

    scrollTo(targetSelector, {
      immediate: Boolean(shouldReduceMotion),
      offset: -56,
    });
  };

  return (
    <header className="sticky top-0 z-50 h-14 bg-[var(--bg-paper)] border-b border-[var(--border-hairline)]">
      <div className="max-w-[1440px] mx-auto h-full px-5 md:px-10 lg:px-14 flex items-center justify-between gap-4">
        {/* Wordmark */}
        <a
          href="#top"
          onClick={(e) => handleAnchorClick(e, "#top")}
          className="font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--ink-primary)] hover:text-[var(--accent)] transition-colors duration-200 inline-flex items-center gap-2 shrink-0"
        >
          <span
            className="inline-block h-1.5 w-1.5 bg-[var(--accent)]"
            aria-hidden="true"
          />
          <span>NILOY.KM</span>
        </a>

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
                  <a
                    href={item.href}
                    onClick={(e) => handleAnchorClick(e, item.href, item.sectionId)}
                    aria-current={isActive ? "page" : undefined}
                    className={`h-full px-4 inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.08em] transition-colors duration-200 ${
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
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right Telemetry, Theme Toggle & Resume Action */}
        <div className="flex items-center h-full gap-3 md:gap-6 shrink-0">
          <div
            className="hidden sm:flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums"
            aria-label="Dhaka local time"
          >
            <span className="text-[var(--ink-secondary)]">DHAKA</span>
            <span aria-hidden="true">·</span>
            <span>{mounted && timeString ? timeString : "--:--:-- --"}</span>
            <span className="hidden xl:inline">GMT+6</span>
          </div>

          <div className="flex items-center h-full">
            <ThemeToggle variant="navbar" />
            <a
              href="/niloy.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 h-full px-4 border-l border-r border-[var(--border-hairline)] font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-paper)] transition-colors duration-200"
            >
              <span>RESUME PDF</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.25} aria-hidden="true" />
            </a>
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 border border-[var(--border-hairline)] bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors duration-200"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" strokeWidth={1.25} aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" strokeWidth={1.25} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* 2px Accent Scroll-Progress Hairline */}
      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-[var(--accent)] will-change-transform"
        />
      )}

      {/* Mobile Architectural Navigation Panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            id="mobile-nav-panel"
            aria-label="Mobile navigation"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
            className="lg:hidden bg-[var(--bg-paper)] border-b border-[var(--border-hairline)]"
          >
            <div className="max-w-[1440px] mx-auto px-5 md:px-10">
              <ul className="divide-y divide-[var(--border-hairline)]">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.sectionId;
                  return (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        onClick={(e) =>
                          handleAnchorClick(e, item.href, item.sectionId)
                        }
                        className={`py-3.5 flex items-center justify-between font-mono text-[12px] uppercase tracking-[0.08em] ${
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
                      </a>
                    </li>
                  );
                })}
                <li className="py-3.5 flex items-center justify-between font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)] tabular-nums">
                  <span>DHAKA · GMT+6</span>
                  <span>{mounted && timeString ? timeString : "--:--:-- --"}</span>
                </li>
                <li className="py-3 flex items-center justify-between font-mono text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  <span>THEME</span>
                  <ThemeToggle variant="mobile" />
                </li>
                <li>
                  <a
                    href="/niloy.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-3.5 flex items-center justify-between font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--ink-primary)] hover:text-[var(--accent)]"
                  >
                    <span>RESUME PDF</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5"
                      strokeWidth={1.25}
                      aria-hidden="true"
                    />
                  </a>
                </li>
              </ul>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
