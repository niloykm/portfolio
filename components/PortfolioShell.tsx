"use client";

import { useCallback, useMemo, useState } from "react";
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
    () => workData.filter((project) => project.featured).slice(0, 6),
    [workData]
  );

  const [selectedTeardown, setSelectedTeardown] = useState<Project | null>(null);

  const handleOpenTeardown = useCallback((project: Project) => {
    setSelectedTeardown(project);
  }, []);

  const handleExternalProjectHandled = useCallback(() => {
    setSelectedTeardown(null);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] relative overflow-x-clip">
      <Navbar />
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
    </div>
  );
}
