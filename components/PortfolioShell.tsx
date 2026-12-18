"use client";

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
  const workData = getPublicProjects(initialProjects) as Project[];

  return (
    <div className="min-h-screen bg-[var(--bg-paper)] text-[var(--ink-primary)] relative overflow-x-clip">
      <Navbar />
      <main id="main-content">
        <Hero liveAppCount={workData.length} />
        <VelocityMarquee />
        <ProjectIndex workData={workData} />
        <CareerLedger />
        <CapabilitiesMatrix />
        <DirectContact />
      </main>
      <ColophonFooter />
    </div>
  );
}
