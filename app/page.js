import PortfolioShell from "@/components/PortfolioShell";
import { fetchGitHubUserStats } from "@/lib/github";
import { getPublicProjects } from "@/lib/projects";

export const revalidate = 86400; // 24-hour ISR revalidation

export default async function Page() {
  const initialProjects = getPublicProjects();
  const initialGithubStats = await fetchGitHubUserStats();

  return (
    <PortfolioShell
      initialProjects={initialProjects}
      initialGithubStats={initialGithubStats}
    />
  );
}
