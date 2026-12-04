"use client";

import { useState, useEffect } from "react";
import { FALLBACK_METRICS, GITHUB_API_URL } from "@/lib/github";

/**
 * Uses server-provided GitHub metrics when fresh (`source === "github-api"`),
 * or fetches cleanly via /api/github-stats with AbortController so no spurious
 * aborted requests leak into diagnostics.
 */
export function useGitHubStats(initialStats = FALLBACK_METRICS) {
  const [stats, setStats] = useState(() => ({
    ...FALLBACK_METRICS,
    ...(initialStats || {}),
  }));

  useEffect(() => {
    if (initialStats?.source === "github-api") {
      return;
    }

    let isMounted = true;
    const controller = new AbortController();

    async function loadStats() {
      try {
        const res = await fetch("/api/github-stats", {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          if (
            isMounted &&
            typeof data?.publicRepos === "number" &&
            data.publicRepos > 0
          ) {
            setStats((prev) => ({
              ...prev,
              ...data,
              publicRepos: data.publicRepos,
              reposDisplay: String(data.publicRepos),
            }));
            return;
          }
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
      }

      try {
        const directRes = await fetch(GITHUB_API_URL, {
          headers: { Accept: "application/vnd.github+json" },
          signal: controller.signal,
        });
        if (directRes.ok) {
          const user = await directRes.json();
          if (
            isMounted &&
            typeof user?.public_repos === "number" &&
            user.public_repos > 0
          ) {
            setStats((prev) => ({
              ...prev,
              publicRepos: user.public_repos,
              reposDisplay: String(user.public_repos),
              source: "github-api",
            }));
          }
        }
      } catch {
        // Retain verified fallback metrics
      }
    }

    loadStats();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [initialStats]);

  return stats;
}
