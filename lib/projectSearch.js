/**
 * Shared semantic search utilities and deterministic fallback ranking
 * for portfolio projects. Safe for both server and client use.
 */

export const EXAMPLE_SEARCH_PROMPTS = [
  "job tracking & ATS resume tailoring",
  "store with admin panel and cart",
  "booking or scheduling app",
  "learning platform with courses",
  "Kubernetes telemetry & RAG",
];

export const EMPTY_STATE_SUGGESTIONS = [
  "booking or scheduling app",
  "store with admin panel and cart",
  "learning platform",
  "DAG workflow automation",
  "railway or metro transit",
];

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "app",
  "apps",
  "application",
  "applications",
  "build",
  "built",
  "by",
  "for",
  "from",
  "in",
  "into",
  "is",
  "me",
  "my",
  "of",
  "on",
  "or",
  "project",
  "projects",
  "show",
  "that",
  "the",
  "to",
  "tool",
  "tools",
  "using",
  "web",
  "with",
]);

/**
 * Concept clusters mapping natural-language user intent, synonyms, and
 * architecture terms into related domain keywords.
 */
const CONCEPT_CLUSTERS = [
  {
    label: "job intake, ATS & career tools",
    triggers: [
      "job",
      "jobs",
      "career",
      "ats",
      "resume",
      "cv",
      "application",
      "applications",
      "tracking",
      "tracker",
      "radar",
      "gmail",
      "draft",
      "drafts",
      "cover",
      "hiring",
      "packet",
      "recruiter",
      "tailor",
      "tailoring",
    ],
    expansions: [
      "jobcraft",
      "rolecraft",
      "ats",
      "job",
      "radar",
      "resume",
      "career",
      "application",
      "packet",
      "intake",
      "pdf-lib",
      "evidence",
    ],
  },
  {
    label: "e-commerce storefront, cart & admin",
    triggers: [
      "store",
      "shop",
      "ecommerce",
      "e-commerce",
      "commerce",
      "cart",
      "checkout",
      "wishlist",
      "apparel",
      "clothing",
      "fashion",
      "wearable",
      "admin",
      "inventory",
      "warehouse",
      "sku",
      "stock",
      "product",
      "products",
      "order",
      "orders",
      "farm",
      "livestock",
      "cloudinary",
      "hmac",
    ],
    expansions: [
      "ecwearable",
      "storefront",
      "cart",
      "wishlist",
      "admin",
      "inventory",
      "warehouse",
      "sku",
      "stock",
      "farm",
      "livestock",
      "order",
      "apparel",
      "cloudinary",
      "hmac",
    ],
  },
  {
    label: "booking, scheduling & appointments",
    triggers: [
      "book",
      "booking",
      "bookings",
      "schedule",
      "scheduling",
      "appointment",
      "appointments",
      "reservation",
      "reservations",
      "slot",
      "slots",
      "calendar",
      "clinic",
      "doctor",
      "patient",
      "travel",
      "hotel",
      "flight",
      "trip",
      "tour",
      "volunteer",
      "event",
      "events",
    ],
    expansions: [
      "booking",
      "appointment",
      "reservations",
      "slot",
      "schedule",
      "newcare",
      "tripbooking",
      "handson",
      "doctor",
      "hotel",
      "seat",
    ],
  },
  {
    label: "learning platform, LMS & education",
    triggers: [
      "learn",
      "learning",
      "lms",
      "course",
      "courses",
      "lesson",
      "lessons",
      "education",
      "edtech",
      "student",
      "students",
      "instructor",
      "teacher",
      "tutoring",
      "scholarship",
      "scholarships",
      "philanthropy",
      "donor",
    ],
    expansions: [
      "lms",
      "ndemy",
      "scholarpass",
      "course",
      "lesson",
      "education",
      "edtech",
      "student",
      "instructor",
      "scholarship",
      "tutoring",
    ],
  },
  {
    label: "Kubernetes, DevOps, RAG & observability",
    triggers: [
      "k8s",
      "kubernetes",
      "cluster",
      "pod",
      "pods",
      "devops",
      "telemetry",
      "observability",
      "monitoring",
      "rag",
      "vector",
      "embedding",
      "embeddings",
      "ai",
      "llm",
      "agent",
      "agents",
      "cloud",
    ],
    expansions: [
      "nexusops",
      "kubernetes",
      "cluster",
      "telemetry",
      "rag",
      "cosine",
      "agent",
      "gemini",
      "synapflow",
    ],
  },
  {
    label: "workflow automation, DAG & webhooks",
    triggers: [
      "workflow",
      "workflows",
      "dag",
      "pipeline",
      "pipelines",
      "automation",
      "automate",
      "webhook",
      "webhooks",
      "graph",
      "node",
      "nodes",
      "orchestration",
      "topological",
    ],
    expansions: [
      "synapflow",
      "dag",
      "workflow",
      "webhook",
      "kahn",
      "react flow",
      "pipeline",
      "orchestration",
    ],
  },
  {
    label: "security, bot detection & fingerprinting",
    triggers: [
      "security",
      "bot",
      "bots",
      "captcha",
      "fingerprint",
      "fingerprinting",
      "fraud",
      "scraper",
      "threat",
      "auth",
      "rbac",
      "jwt",
      "hmac",
    ],
    expansions: [
      "nobot",
      "bot",
      "telemetry",
      "canvas",
      "webgl",
      "threat",
      "rbac",
      "jwt",
      "hmac",
      "ssrf",
    ],
  },
  {
    label: "transit, railway, metro & NFC",
    triggers: [
      "train",
      "trains",
      "railway",
      "rail",
      "raildesk",
      "timetable",
      "metro",
      "mrt",
      "dhaka",
      "fare",
      "station",
      "stations",
      "nfc",
      "commuter",
      "transit",
      "bilingual",
    ],
    expansions: [
      "nrl",
      "raildesk",
      "niloy-mrt",
      "railway",
      "metro",
      "mrt",
      "fare",
      "timetable",
      "nfc",
      "station",
      "transit",
      "bilingual",
    ],
  },
  {
    label: "developer & consumer utilities",
    triggers: [
      "qr",
      "barcode",
      "svg",
      "vector",
      "zip",
      "recipe",
      "recipes",
      "cook",
      "cooking",
      "pantry",
      "food",
      "ingredient",
      "chef",
      "ai chef",
      "bilingual",
      "blog",
      "article",
      "articles",
      "cms",
      "publishing",
      "markdown",
      "vercel blob",
      "blob",
      "cloudinary",
      "hmac",
      "movie",
      "movies",
      "stream",
      "streaming",
      "video",
      "netflix",
    ],
    expansions: [
      "nqr",
      "qr",
      "svg",
      "whattocook",
      "recipe",
      "pantry",
      "chef",
      "bilingual",
      "blog",
      "markdown",
      "vercel blob",
      "cloudinary",
      "hmac",
      "publishing",
      "nflix",
      "streaming",
      "firebase",
    ],
  },
];

export function tokenizeQuery(text) {
  if (!text || typeof text !== "string") return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9.+#-]+/g, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function buildSearchableFields(project) {
  const teardown = project.teardown || {};
  const visual = project.visualIdentity || {};
  return {
    title: (project.title || "").toLowerCase(),
    category: `${project.category || ""} ${project.filterCategory || ""} ${visual.domainLabel || ""}`.toLowerCase(),
    tagline: (project.tagline || "").toLowerCase(),
    description: `${project.description || ""} ${project.longDescription || ""} ${visual.surfaceTone || ""} ${visual.layoutGrammar || ""} ${visual.differentiationNote || ""}`.toLowerCase(),
    stack: Array.isArray(project.techStack)
      ? project.techStack.map((s) => s.toLowerCase())
      : [],
    highlights: Array.isArray(project.architectureHighlights)
      ? project.architectureHighlights.join(" ").toLowerCase()
      : Array.isArray(project.highlights)
        ? project.highlights.join(" ").toLowerCase()
        : "",
    teardown: `${teardown.problemSolved || ""} ${teardown.architecture || ""} ${teardown.performanceChallenges || ""}`.toLowerCase(),
  };
}

/**
 * Deterministic semantic & concept-expanded fallback search.
 * Scores projects across title, domain category, stack, highlights, and teardown,
 * returning ordered matches with concise relevance reasons.
 */
export function semanticFallbackSearch(projects, rawQuery) {
  const query = (rawQuery || "").trim();
  if (!query || !Array.isArray(projects)) return [];

  const lowerQuery = query.toLowerCase();
  const tokens = tokenizeQuery(query);
  const effectiveTokens =
    tokens.length > 0
      ? tokens
      : lowerQuery
          .split(/\s+/)
          .map((t) => t.trim())
          .filter(Boolean);

  // Identify active concept clusters triggered by the user's natural-language query
  const matchedClusters = CONCEPT_CLUSTERS.filter((cluster) =>
    cluster.triggers.some(
      (trigger) =>
        effectiveTokens.includes(trigger) ||
        (trigger.length >= 4 && lowerQuery.includes(trigger))
    )
  );

  const expandedTerms = new Set(effectiveTokens);
  for (const cluster of matchedClusters) {
    for (const term of cluster.expansions) {
      expandedTerms.add(term);
    }
  }

  const scored = [];

  for (const project of projects) {
    const id = project.id || project.slug;
    if (!id) continue;

    const fields = buildSearchableFields(project);
    const fullText = [
      fields.title,
      fields.category,
      fields.tagline,
      fields.description,
      fields.stack.join(" "),
      fields.highlights,
      fields.teardown,
    ].join(" ");

    let score = 0;
    const matchedDirectTokens = new Set();
    const matchedStackItems = new Set();

    // Direct phrase boost
    if (lowerQuery.length >= 3 && fields.title.includes(lowerQuery)) {
      score += 40;
    } else if (lowerQuery.length >= 4 && fullText.includes(lowerQuery)) {
      score += 22;
    }

    // Score direct query tokens
    for (const token of effectiveTokens) {
      let tokenHit = false;
      if (fields.title.includes(token)) {
        score += 18;
        tokenHit = true;
      }
      if (fields.category.includes(token)) {
        score += 12;
        tokenHit = true;
      }
      if (fields.tagline.includes(token)) {
        score += 11;
        tokenHit = true;
      }
      if (fields.description.includes(token)) {
        score += 9;
        tokenHit = true;
      }
      for (const stackItem of fields.stack) {
        if (stackItem.includes(token)) {
          score += 14;
          tokenHit = true;
          matchedStackItems.add(stackItem);
        }
      }
      if (fields.highlights.includes(token)) {
        score += 7;
        tokenHit = true;
      }
      if (fields.teardown.includes(token)) {
        score += 6;
        tokenHit = true;
      }
      if (tokenHit) {
        matchedDirectTokens.add(token);
      }
    }

    // Score concept cluster expansions
    const matchedClusterLabels = [];
    for (const cluster of matchedClusters) {
      let clusterScore = 0;
      for (const exp of cluster.expansions) {
        if (fields.title.includes(exp)) clusterScore += 10;
        if (fields.tagline.includes(exp) || fields.description.includes(exp)) clusterScore += 7;
        if (fields.stack.some((s) => s.includes(exp))) clusterScore += 8;
        if (fields.highlights.includes(exp) || fields.teardown.includes(exp)) clusterScore += 4;
      }
      if (clusterScore > 0) {
        score += Math.min(clusterScore, 36);
        matchedClusterLabels.push(cluster.label);
      }
    }

    // Bonus for matching multiple distinct query tokens (rewards holistic intent match)
    if (matchedDirectTokens.size > 1) {
      score += matchedDirectTokens.size * 6;
    }

    if (score >= 10) {
      const reasons = [];
      if (matchedClusterLabels.length > 0) {
        reasons.push(`Matches ${matchedClusterLabels[0]}`);
      }
      if (matchedStackItems.size > 0) {
        const displayStack = (project.techStack || [])
          .filter((t) => matchedStackItems.has(t.toLowerCase()))
          .slice(0, 3);
        if (displayStack.length > 0) {
          reasons.push(`Stack: ${displayStack.join(", ")}`);
        }
      }
      if (reasons.length === 0 && matchedDirectTokens.size > 0) {
        reasons.push(
          `Matched ${Array.from(matchedDirectTokens).slice(0, 3).join(", ")}`
        );
      }

      scored.push({
        id,
        score,
        reason: reasons.join(" • ") || `Relevant ${project.category}`,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored;
}
