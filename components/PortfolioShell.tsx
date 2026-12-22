"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import CommandPalette from "@/components/CommandPalette";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import CapabilitiesMatrix from "@/components/capabilities/CapabilitiesMatrix";
import DirectContact, {
  ColophonFooter,
} from "@/components/contact/DirectContact";
import CareerLedger from "@/components/ledger/CareerLedger";
import { VelocityMarquee } from "@/components/motion";
import ProjectIndex from "@/components/work/ProjectIndex";
import { projects as staticProjects, type Project } from "@/data/projects";
import { getPublicProjects } from "@/lib/projects";

export interface PortfolioShellProps {
  initialProjects?: Project[];
  initialGithubStats?: unknown;
}

export default function PortfolioShell({
  initialProjects = staticProjects,
}: PortfolioShellProps) {
  const workData = useMemo(
    () => getPublicProjects(initialProjects) as Project[],
    [initialProjects]
  );

  const featuredProjects = useMemo(
    () => workData.filter((project) => project.featured),
    [workData]
  );

  const [selectedTeardown, setSelectedTeardown] = useState<Project | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);

  const handleOpenTeardown = useCallback((project: Project) => {
    setSelectedTeardown(project);
  }, []);

  const handleExternalProjectHandled = useCallback(() => {
    setSelectedTeardown(null);
  }, []);

  const handleOpenCommand = useCallback(() => {
    setCommandOpen(true);
  }, []);

  const handleCloseCommand = useCallback(() => {
    setCommandOpen(false);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] relative overflow-x-clip">
      <Navbar onOpenCommandPalette={handleOpenCommand} />
      <main id="main-content">
        <Hero
          liveAppCount={workData.length}
          featuredProjects={featuredProjects}
          onOpenTeardown={handleOpenTeardown}
        />
        <VelocityMarquee />
        <ProjectIndex
          workData={workData}
          externalSelectedProject={selectedTeardown}
          onExternalProjectHandled={handleExternalProjectHandled}
        />
        <CareerLedger />
        <CapabilitiesMatrix />
        <DirectContact />
      </main>
      <ColophonFooter />
      <CommandPalette
        open={commandOpen}
        onClose={handleCloseCommand}
        projects={workData}
        onSelectProject={handleOpenTeardown}
      />
    </div>
  );
}
