"use client";

import { useEffect, useState, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X, Sun, Moon, Mail, ArrowUpRight, Search } from "lucide-react";
import {
  SNAPPY_SPRING,
  DRAWER_TRANSITION,
  ICON_SWAP_TRANSITION,
  TACTILE_HOVER_SUBTLE,
  TACTILE_TAP,
  smoothScrollTo,
} from "@/lib/motion";
import { MotionButton, MotionLink } from "@/components/ui/MotionPrimitives";
import BrandMark from "@/components/ui/BrandMark";

const NAV_ITEMS = [
  { href: "#projects", label: "Projects" },
  { href: "#about", label: "Experience" },
  { href: "#services", label: "Capabilities" },
  { href: "#contact", label: "Contact" },
];

const SECTION_IDS = ["projects", "about", "services", "contact"];

const Navbar = ({ isDarkMode, setIsDarkMode, onOpenCommandPalette }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [hoveredNav, setHoveredNav] = useState(null);
  const mobileMenuRef = useRef(null);
  const scrollLockUntilRef = useRef(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 20);

          if (Date.now() < scrollLockUntilRef.current) {
            ticking = false;
            return;
          }

          if (window.scrollY < 180) {
            setActiveSection("");
            ticking = false;
            return;
          }

          if (
            window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 40
          ) {
            setActiveSection("contact");
            ticking = false;
            return;
          }

          let nextSection = "";
          for (const section of SECTION_IDS) {
            const element = document.getElementById(section);
            if (element && element.getBoundingClientRect().top <= 160) {
              nextSection = section;
            }
          }
          if (nextSection) setActiveSection(nextSection);
          ticking = false;
        });
        ticking = true;
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  const handleNavClick = (href) => {
    setIsMobileMenuOpen(false);
    if (href.startsWith("#")) {
      scrollLockUntilRef.current = Date.now() + 650;
      setActiveSection(href === "#top" ? "" : href.substring(1));
    }
    smoothScrollTo(href, shouldReduceMotion);
  };

  return (
    <>
      <nav
        aria-label="Main Navigation"
        className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-150 ease-out border-b ${
          isScrolled
            ? "bg-white/95 dark:bg-[#090a0d]/95 backdrop-blur-md border-zinc-200 dark:border-white/[0.08]"
            : "bg-[#fafafa]/85 dark:bg-[#090a0d]/80 backdrop-blur-sm border-zinc-200/70 dark:border-white/[0.06]"
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand Identity */}
          <MotionLink
            href="#top"
            aria-label="Niloy Kumar Mohonta — Return to top"
            hover={TACTILE_HOVER_SUBTLE}
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("#top");
            }}
            className="flex-shrink-0 inline-flex items-center gap-2.5 rounded-md focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            <BrandMark className="w-7 h-7 flex-shrink-0" />
            <span className="font-mono text-xs sm:text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              niloy.km
            </span>
          </MotionLink>

          {/* Center: Clean 4-Item Section Navigation with Subtle Surface & Emerald Active Indicator */}
          <div
            className="hidden md:flex items-center gap-1"
            onMouseLeave={() => setHoveredNav(null)}
          >
            {NAV_ITEMS.map((item) => {
              const sectionKey = item.href.substring(1);
              const isActive = activeSection === sectionKey;
              const isHovered = hoveredNav === sectionKey;
              return (
                <motion.a
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => setHoveredNav(sectionKey)}
                  onFocus={() => setHoveredNav(sectionKey)}
                  onBlur={() => setHoveredNav(null)}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href);
                  }}
                  whileTap={shouldReduceMotion ? undefined : TACTILE_TAP}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative px-3.5 py-2 text-xs font-mono rounded-md transition-colors duration-150 ${
                    isActive
                      ? "bg-zinc-900/[0.06] dark:bg-zinc-100/[0.08] text-zinc-950 dark:text-zinc-50 font-semibold"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 font-medium"
                  }`}
                >
                  {isHovered && !isActive && (
                    <motion.span
                      layoutId="nav-hover-pill"
                      transition={SNAPPY_SPRING}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-md bg-zinc-200/75 dark:bg-zinc-800/80"
                    />
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="active-nav-indicator"
                      transition={SNAPPY_SPRING}
                      aria-hidden="true"
                      className="absolute inset-x-2.5 bottom-0.5 h-[2px] rounded-full bg-emerald-600 dark:bg-emerald-400"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </motion.a>
              );
            })}
          </div>

          {/* Right: Command Palette, Theme Toggle, Direct Contact */}
          <div className="flex items-center gap-2">
            <MotionButton
              type="button"
              onClick={onOpenCommandPalette}
              aria-label="Open command palette (Cmd+K)"
              className="inline-flex items-center gap-2 px-2.5 py-1.5 min-h-[38px] rounded-md bg-white dark:bg-[#111318] border border-zinc-200 dark:border-white/[0.08] text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:border-zinc-400 dark:hover:border-white/25 transition-colors duration-150"
            >
              <Search className="w-3.5 h-3.5 text-zinc-500 dark:text-[#9ca3af]" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden sm:inline-block font-mono tabular-nums text-[11px] bg-zinc-100 dark:bg-[#090a0d] px-1.5 py-0.5 rounded border border-zinc-200 dark:border-white/[0.1] font-semibold text-zinc-700 dark:text-zinc-300">
                ⌘K
              </kbd>
            </MotionButton>

            <MotionButton
              type="button"
              onClick={() => setIsDarkMode(!isDarkMode)}
              aria-label={
                isDarkMode ? "Switch to light mode" : "Switch to dark mode"
              }
              className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-md border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#111318] hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:border-zinc-400 dark:hover:border-white/25 text-zinc-700 dark:text-zinc-300 transition-colors duration-150 overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isDarkMode ? (
                  <motion.span
                    key="sun"
                    initial={
                      shouldReduceMotion
                        ? false
                        : { opacity: 0, rotate: -45, scale: 0.8 }
                    }
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, rotate: 45, scale: 0.8 }
                    }
                    transition={ICON_SWAP_TRANSITION}
                    className="inline-flex items-center justify-center"
                  >
                    <Sun className="h-4 w-4 text-zinc-200" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={
                      shouldReduceMotion
                        ? false
                        : { opacity: 0, rotate: -45, scale: 0.8 }
                    }
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, rotate: 45, scale: 0.8 }
                    }
                    transition={ICON_SWAP_TRANSITION}
                    className="inline-flex items-center justify-center"
                  >
                    <Moon className="h-4 w-4 text-zinc-700" />
                  </motion.span>
                )}
              </AnimatePresence>
            </MotionButton>

            <MotionLink
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("#contact");
              }}
              className="group hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] bg-zinc-950 dark:bg-[#f4f4f6] hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-[#090a0d] font-mono font-semibold text-xs rounded-md transition-colors duration-150"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Get in Touch</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </MotionLink>

            {/* Mobile menu button */}
            <MotionButton
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={
                isMobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation"
              className="md:hidden p-2 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-md border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#111318] text-zinc-800 dark:text-zinc-200 transition-colors duration-150 ease-out overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isMobileMenuOpen ? (
                  <motion.span
                    key="close"
                    initial={
                      shouldReduceMotion
                        ? false
                        : { opacity: 0, rotate: -45, scale: 0.8 }
                    }
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, rotate: 45, scale: 0.8 }
                    }
                    transition={ICON_SWAP_TRANSITION}
                    className="inline-flex items-center justify-center"
                  >
                    <X className="h-5 w-5" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="menu"
                    initial={
                      shouldReduceMotion
                        ? false
                        : { opacity: 0, rotate: -45, scale: 0.8 }
                    }
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, rotate: 45, scale: 0.8 }
                    }
                    transition={ICON_SWAP_TRANSITION}
                    className="inline-flex items-center justify-center"
                  >
                    <Menu className="h-5 w-5" />
                  </motion.span>
                )}
              </AnimatePresence>
            </MotionButton>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={DRAWER_TRANSITION}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-hidden="true"
            />

            <motion.div
              ref={mobileMenuRef}
              id="mobile-navigation"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile Navigation"
              initial={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
              animate={shouldReduceMotion ? { opacity: 1 } : { x: "0%" }}
              exit={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
              transition={DRAWER_TRANSITION}
              className="fixed top-0 right-0 h-full w-[280px] max-w-[85vw] bg-white dark:bg-[#090a0d] z-50 md:hidden border-l border-zinc-200 dark:border-white/[0.08] flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      NAVIGATION
                    </span>
                  </div>
                  <MotionButton
                    type="button"
                    onClick={() => setIsMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="p-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-md border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors duration-150"
                  >
                    <X className="h-4 w-4" />
                  </MotionButton>
                </div>

                <nav className="space-y-1.5" aria-label="Mobile Navigation Links">
                  {NAV_ITEMS.map((item, idx) => {
                    const isActive = activeSection === item.href.substring(1);
                    return (
                      <motion.div
                        key={item.href}
                        initial={
                          shouldReduceMotion ? false : { opacity: 0, x: 12 }
                        }
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          ...DRAWER_TRANSITION,
                          delay: shouldReduceMotion ? 0 : 0.05 + idx * 0.04,
                        }}
                      >
                        <MotionLink
                          href={item.href}
                          hover={TACTILE_HOVER_SUBTLE}
                          onClick={(e) => {
                            e.preventDefault();
                            handleNavClick(item.href);
                          }}
                          className={`group flex items-center justify-between px-3.5 py-2.5 min-h-[42px] text-sm font-mono font-medium rounded-md transition-colors duration-150 ease-out ${
                            isActive
                              ? "bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950 font-semibold"
                              : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                          }`}
                        >
                          <span>{item.label}</span>
                          <ArrowUpRight className="w-4 h-4 opacity-70 transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </MotionLink>
                      </motion.div>
                    );
                  })}
                </nav>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                <MotionLink
                  href="/niloy.pdf"
                  download="Niloy_Kumar_Mohonta_Resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  hover={TACTILE_HOVER_SUBTLE}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 min-h-[42px] bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 font-mono text-xs font-semibold rounded-md transition-colors duration-150"
                >
                  <span>Download Resume (PDF)</span>
                </MotionLink>

                <MotionLink
                  href="#contact"
                  hover={TACTILE_HOVER_SUBTLE}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick("#contact");
                  }}
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 min-h-[42px] bg-zinc-950 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-950 font-mono text-xs font-semibold rounded-md transition-colors duration-150"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Contact Me</span>
                </MotionLink>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
