"use client";

import { socialLinks } from "@/assets/assets";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Mail, Github, Linkedin, ArrowUp } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { TACTILE_SPRING, TACTILE_TAP, smoothScrollTo } from "@/lib/motion";
import { MotionButton, MotionLink } from "@/components/ui/MotionPrimitives";
import BrandMark from "@/components/ui/BrandMark";
import XIcon from "@/components/ui/XIcon";

const Footer = () => {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isFooterVisible, setIsFooterVisible] = useState(false);
  const [isContactVisible, setIsContactVisible] = useState(false);
  const [isFormFocused, setIsFormFocused] = useState(false);
  const footerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setShowBackToTop(window.scrollY > 400);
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
    const el = footerRef.current;
    const contactEl =
      typeof document !== "undefined" ? document.getElementById("contact") : null;
    if (typeof IntersectionObserver === "undefined") return;

    const observers = [];

    if (el) {
      const footerObserver = new IntersectionObserver(
        ([entry]) => {
          setIsFooterVisible(entry.isIntersecting);
        },
        { threshold: 0.05 }
      );
      footerObserver.observe(el);
      observers.push(footerObserver);
    }

    if (contactEl) {
      const contactObserver = new IntersectionObserver(
        ([entry]) => {
          setIsContactVisible(entry.isIntersecting);
        },
        { threshold: 0.08 }
      );
      contactObserver.observe(contactEl);
      observers.push(contactObserver);
    }

    return () => observers.forEach((observer) => observer.disconnect());
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const isFormControl = (target) => {
      if (!target || !target.tagName) return false;
      const tag = target.tagName.toLowerCase();
      return tag === "input" || tag === "textarea" || tag === "select";
    };

    const handleFocusIn = (e) => {
      if (isFormControl(e.target)) {
        setIsFormFocused(true);
      }
    };
    const handleFocusOut = () => {
      requestAnimationFrame(() => {
        setIsFormFocused(isFormControl(document.activeElement));
      });
    };

    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);
    return () => {
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
    };
  }, []);

  const socialIcons = {
    github: Github,
    linkedin: Linkedin,
    x: XIcon,
    twitter: XIcon,
  };

  const scrollToTop = () => {
    smoothScrollTo("#top", shouldReduceMotion);
  };

  return (
    <footer
      ref={footerRef}
      aria-label="Footer"
      className="border-t border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#090a0d]"
    >
      <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-zinc-200 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <BrandMark className="w-7 h-7 flex-shrink-0" />
            <div>
              <div className="font-mono text-xs sm:text-sm font-bold text-zinc-950 dark:text-[#f4f4f6]">
                Niloy Kumar Mohonta
              </div>
              <div className="font-mono text-xs text-zinc-600 dark:text-[#9ca3af]">
                Full-Stack Software Engineer • Dhaka, Bangladesh
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <MotionLink
              href="mailto:niloykumarmohonta@gmail.com"
              aria-label="Email Niloy directly at niloykumarmohonta@gmail.com"
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] bg-zinc-50 dark:bg-[#111318] border border-zinc-200 dark:border-white/[0.08] rounded-md hover:border-zinc-400 dark:hover:border-white/25 transition-colors duration-150 font-mono text-xs text-zinc-900 dark:text-zinc-200"
            >
              <Mail className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>niloykumarmohonta@gmail.com</span>
            </MotionLink>

            <div className="flex items-center gap-1.5">
              {socialLinks.map((site, index) => {
                const Icon = socialIcons[site.name.toLowerCase()] || Mail;
                const labelName = site.name.toLowerCase() === "x" ? "X" : site.name;
                return (
                  <MotionLink
                    key={index}
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit Niloy's ${labelName} profile`}
                    className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center bg-zinc-50 dark:bg-[#111318] border border-zinc-200 dark:border-white/[0.08] rounded-md text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:border-zinc-400 dark:hover:border-white/25 transition-colors duration-150"
                  >
                    <Icon className="w-4 h-4" />
                  </MotionLink>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-xs text-zinc-600 dark:text-[#9ca3af] tabular-nums">
          <p>© {new Date().getFullYear()} Niloy Kumar Mohonta. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <p>Built with Next.js, TypeScript &amp; Tailwind CSS</p>
            <MotionButton
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top of page"
              className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#111318] text-zinc-800 dark:text-zinc-200 hover:border-zinc-400 dark:hover:border-white/25 transition-colors duration-150"
            >
              <span>Top</span>
              <ArrowUp className="w-3.5 h-3.5 transition-transform duration-150 ease-out group-hover:-translate-y-0.5" />
            </MotionButton>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showBackToTop && !isFooterVisible && !isContactVisible && !isFormFocused && (
          <motion.button
            type="button"
            onClick={scrollToTop}
            whileHover={shouldReduceMotion ? undefined : { y: -2 }}
            whileTap={TACTILE_TAP}
            aria-label="Scroll back to top of page"
            className="group fixed bottom-4 right-4 xl:bottom-6 xl:right-6 p-2.5 min-w-[40px] min-h-[40px] bg-zinc-950 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-950 rounded-md border border-zinc-700 dark:border-zinc-300 z-40 flex items-center justify-center shadow-sm transition-colors duration-150"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.94 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.94 }
            }
            transition={
              shouldReduceMotion ? { duration: 0.01 } : TACTILE_SPRING
            }
          >
            <ArrowUp className="w-4 h-4 transition-transform duration-150 ease-out group-hover:-translate-y-0.5" />
          </motion.button>
        )}
      </AnimatePresence>
    </footer>
  );
};

export default Footer;
