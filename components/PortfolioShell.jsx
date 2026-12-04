"use client";

import About from "@/components/About";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Navbar from "@/components/Navbar";
import Services from "@/components/Services";
import Work from "@/components/Work";
import ScrollProgressBar from "@/components/ui/ScrollProgressBar";
import CommandPalette from "@/components/ui/CommandPalette";
import { ToastProvider } from "@/components/ui/Toast";
import { smoothScrollTo } from "@/lib/motion";
import { runViewTransition } from "@/lib/viewTransition";
import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { projects as staticProjects } from "@/data/projects";
import { FALLBACK_METRICS } from "@/lib/github";
import { getPublicProjects } from "@/lib/projects";

export default function PortfolioShell({
  initialProjects = staticProjects,
  initialGithubStats = FALLBACK_METRICS,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [themeHydrated, setThemeHydrated] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [activeStackTag, setActiveStackTag] = useState("");
  const workData = getPublicProjects(initialProjects);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const systemPrefersLight = window.matchMedia(
      "(prefers-color-scheme: light)"
    ).matches;

    const shouldBeDark = !(
      savedTheme === "light" ||
      (!savedTheme && systemPrefersLight)
    );
    setIsDarkMode(shouldBeDark);
    document.documentElement.classList.toggle("dark", shouldBeDark);
    setThemeHydrated(true);
  }, []);

  useEffect(() => {
    if (!themeHydrated) return;
    document.documentElement.classList.toggle("dark", isDarkMode);
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode, themeHydrated]);

  const handleToggleTheme = (nextValue) => {
    const nextDark =
      typeof nextValue === "function" ? nextValue(isDarkMode) : nextValue;
    runViewTransition(() => {
      document.documentElement.classList.toggle("dark", nextDark);
      localStorage.setItem("theme", nextDark ? "dark" : "light");
      setIsDarkMode(nextDark);
    });
  };

  const handleFilterByStack = (tag) => {
    setActiveStackTag(tag);
    smoothScrollTo("projects", shouldReduceMotion);
  };

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 relative overflow-x-clip">
        <ScrollProgressBar />
        <CommandPalette
          isDarkMode={isDarkMode}
          setIsDarkMode={handleToggleTheme}
          isOpen={isCommandPaletteOpen}
          setIsOpen={setIsCommandPaletteOpen}
          workData={workData}
          onFilterByStack={handleFilterByStack}
        />
        <Navbar
          isDarkMode={isDarkMode}
          setIsDarkMode={handleToggleTheme}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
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
