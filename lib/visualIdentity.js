export const VISUAL_ARCHETYPE_META = {
  "clinical-trust": {
    archetype: "clinical-trust",
    label: "Clinical Clarity",
    dotClass: "bg-teal-500",
    topBarClass: "bg-teal-500/80 dark:bg-teal-400/75",
    badgeClass:
      "border-teal-600/30 dark:border-teal-500/35 bg-teal-500/10 text-teal-800 dark:text-teal-300",
  },
  "editorial-commerce": {
    archetype: "editorial-commerce",
    label: "Editorial Merchandising",
    dotClass: "bg-zinc-900 dark:bg-zinc-200",
    topBarClass: "bg-zinc-900/75 dark:bg-zinc-200/75",
    badgeClass:
      "border-zinc-400/50 dark:border-zinc-600 bg-zinc-500/10 text-zinc-900 dark:text-zinc-200",
  },
  "ops-telemetry": {
    archetype: "ops-telemetry",
    label: "Dark Ops Telemetry",
    dotClass: "bg-emerald-500",
    topBarClass: "bg-emerald-500/80 dark:bg-emerald-400/75",
    badgeClass:
      "border-emerald-600/30 dark:border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
  },
  "enterprise-pipeline": {
    archetype: "enterprise-pipeline",
    label: "Structured Pipeline Density",
    dotClass: "bg-sky-500",
    topBarClass: "bg-sky-500/80 dark:bg-sky-400/75",
    badgeClass:
      "border-sky-600/30 dark:border-sky-500/35 bg-sky-500/10 text-sky-800 dark:text-sky-300",
  },
  "edtech-civic": {
    archetype: "edtech-civic",
    label: "Syllabus & Civic Rhythm",
    dotClass: "bg-green-600 dark:bg-green-400",
    topBarClass: "bg-green-600/80 dark:bg-green-400/75",
    badgeClass:
      "border-green-600/30 dark:border-green-500/35 bg-green-500/10 text-green-800 dark:text-green-300",
  },
  "consumer-utility": {
    archetype: "consumer-utility",
    label: "Warm Consumer Utility",
    dotClass: "bg-amber-500",
    topBarClass: "bg-amber-500/80 dark:bg-amber-400/75",
    badgeClass:
      "border-amber-600/35 dark:border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  },
};

function inferArchetypeFromProject(project) {
  const category = (project?.category || "").toLowerCase();
  const filterCategory = (project?.filterCategory || "").toLowerCase();

  if (category.includes("health")) return "clinical-trust";
  if (category.includes("commerce")) return "editorial-commerce";
  if (filterCategory.includes("systems")) return "ops-telemetry";
  if (filterCategory.includes("enterprise")) return "enterprise-pipeline";
  if (filterCategory.includes("edtech")) return "edtech-civic";
  return "consumer-utility";
}

/**
 * Resolve WCAG AA domain visual-system styling metadata for a project.
 */
export function getVisualIdentityMeta(project) {
  const archetypeKey =
    project?.visualIdentity?.archetype || inferArchetypeFromProject(project);
  return (
    VISUAL_ARCHETYPE_META[archetypeKey] ||
    VISUAL_ARCHETYPE_META["consumer-utility"]
  );
}
