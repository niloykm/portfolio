"use client";

import dynamic from "next/dynamic";
import About from "@/components/About";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Navbar from "@/components/Navbar";
import Services from "@/components/Services";
import Work from "@/components/Work";
import ScrollProgressBar from "@/components/ui/ScrollProgressBar";
import { ToastProvider } from "@/components/ui/Toast";
import { smoothScrollTo } from "@/lib/motion";
import { runViewTransition } from "@/lib/viewTransition";
import { useCallback, useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { projects as staticProjects } from "@/data/projects";
import { FALLBACK_METRICS } from "@/lib/github";
import { getPublicProjects } from "@/lib/projects";

const CommandPalette = dynamic(
  () => import("@/components/ui/CommandPalette"),
  { ssr: false }
);

export default function PortfolioShell({
  initialProjects = staticProjects,
  initialGithubStats = FALLBACK_METRICS,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [themeHydrated, setThemeHydrated] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [hasOpenedPalette, setHasOpenedPalette] = useState(false);
  const [activeStackTag, setActiveStackTag] = useState("");
  const [selectedProjectFromPalette, setSelectedProjectFromPalette] =
    useState(null);
  const workData = getPublicProjects(initialProjects);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const shouldBeDark = savedTheme !== "light";
    setIsDarkMode(shouldBeDark);
    document.documentElement.classList.toggle("dark", shouldBeDark);
    setThemeHydrated(true);
  }, []);

  useEffect(() => {
    if (!themeHydrated) return;
    document.documentElement.classList.toggle("dark", isDarkMode);
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode, themeHydrated]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setHasOpenedPalette(true);
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSetPaletteOpen = useCallback((nextVal) => {
    setIsCommandPaletteOpen((prev) => {
      const next = typeof nextVal === "function" ? nextVal(prev) : nextVal;
      if (next) setHasOpenedPalette(true);
      return next;
    });
  }, []);

  const handleToggleTheme = (nextValue) => {
    const nextDark =
      typeof nextValue === "function" ? nextValue(isDarkMode) : nextValue;
    runViewTransition(
      () => {
        document.documentElement.classList.toggle("dark", nextDark);
        localStorage.setItem("theme", nextDark ? "dark" : "light");
        setIsDarkMode(nextDark);
      },
      { disableCssTransitions: true }
    );
  };

  const handleFilterByStack = (tag) => {
    setActiveStackTag(tag);
    smoothScrollTo("projects", shouldReduceMotion);
  };

  const handleSelectProjectFromPalette = useCallback(
    (project) => {
      if (!project) return;
      setSelectedProjectFromPalette(project);
      smoothScrollTo("projects", shouldReduceMotion);
    },
    [shouldReduceMotion]
  );

  const handleExternalProjectHandled = useCallback(() => {
    setSelectedProjectFromPalette(null);
  }, []);

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#fafafa] dark:bg-[#090a0d] text-zinc-900 dark:text-[#f4f4f6] relative overflow-x-clip">
        <ScrollProgressBar />
        {(hasOpenedPalette || isCommandPaletteOpen) && (
          <CommandPalette
            isDarkMode={isDarkMode}
            setIsDarkMode={handleToggleTheme}
            isOpen={isCommandPaletteOpen}
            setIsOpen={handleSetPaletteOpen}
            workData={workData}
            onFilterByStack={handleFilterByStack}
            onSelectProject={handleSelectProjectFromPalette}
          />
        )}
        <Navbar
          isDarkMode={isDarkMode}
          setIsDarkMode={handleToggleTheme}
          onOpenCommandPalette={() => handleSetPaletteOpen(true)}
        />
        <main id="main-content">
          <Header
            projectCount={workData.length}
            onSelectStackTag={handleFilterByStack}
          />
          <Work
            workData={workData}
            activeStackTag={activeStackTag}
            onClearStackTag={() => setActiveStackTag("")}
            onSelectStackTag={(tag) => setActiveStackTag(tag)}
            externalSelectedProject={selectedProjectFromPalette}
            onExternalProjectHandled={handleExternalProjectHandled}
          />
          <About
            projectCount={workData.length}
            initialGithubStats={initialGithubStats}
            workData={workData}
          />
          <Services
            workData={workData}
            onSelectStackTag={handleFilterByStack}
          />
          <Contact />
        </main>
        <Footer />
      </div>
    </ToastProvider>
  );
}
