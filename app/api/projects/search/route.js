import { NextResponse } from "next/server";
import portfolioData from "@/data/portfolio-data.json";
import { getPublicProjects } from "@/lib/projects";
import {
  EMPTY_STATE_SUGGESTIONS,
  semanticFallbackSearch,
} from "@/lib/projectSearch";

const MAX_QUERY_LENGTH = 240;
const GEMINI_TIMEOUT_MS = 6000;

function filterCandidateProjects(projects, category, stackTag) {
  return projects.filter((project) => {
    const matchesCategory =
      !category ||
      category === "All" ||
      project.filterCategory === category;
    const matchesStack =
      !stackTag ||
      (Array.isArray(project.techStack) &&
        project.techStack.some((t) =>
          t.toLowerCase().includes(stackTag.toLowerCase())
        ));
    return matchesCategory && matchesStack;
  });
}

async function runGeminiSearch(query, candidates) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || candidates.length === 0) {
    return null;
  }

  const catalogSummary = candidates.map((p) => ({
    id: p.id || p.slug,
    title: p.title,
    category: p.category,
    domain: p.filterCategory,
    tagline: p.tagline,
    description: p.longDescription || p.description,
    techStack: p.techStack || [],
    highlights: (p.architectureHighlights || p.highlights || []).slice(0, 3),
  }));

  const prompt = `You are a semantic search ranker for a software engineer's portfolio.
User search query: ${JSON.stringify(query)}

Candidate projects (JSON):
${JSON.stringify(catalogSummary)}

Task:
Return ONLY valid JSON matching:
{
  "matches": [
    {
      "id": "<exact project id from candidates>",
      "score": <integer 1 to 100>,
      "reason": "<concise 5 to 12 word explanation of why it matches the user's intent, use case, or stack>"
    }
  ]
}

Rules:
- Understand natural language intent, synonyms, use cases, and architecture concepts (e.g., "job tracking with Gmail drafts" -> JobCraft ATS / RoleCraft ATS; "store with admin panel and cart" -> ECWearable / Niloy Inventory; "booking or scheduling app" -> NewCare / TripBooking.ai / HandsOn; "learning platform" -> Ndemy / ScholarPASS).
- Only include projects that are genuinely relevant (score >= 35).
- Order by descending relevance score.
- Never invent project IDs not present in the candidates list.`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: "application/json",
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return null;
    }

    const payload = await response.json();
    const rawText =
      payload?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    if (!rawText) {
      return null;
    }

    const parsed = JSON.parse(rawText);
    const validIds = new Set(candidates.map((p) => p.id || p.slug));
    const rawMatches = Array.isArray(parsed?.matches) ? parsed.matches : [];
    const seen = new Set();
    const validated = [];

    for (const item of rawMatches) {
      const id = typeof item?.id === "string" ? item.id.trim() : "";
      const score = Number(item?.score);
      const reason =
        typeof item?.reason === "string" ? item.reason.trim().slice(0, 120) : "";
      if (!id || !validIds.has(id) || seen.has(id)) continue;
      if (!Number.isFinite(score) || score < 35) continue;
      seen.add(id);
      validated.push({
        id,
        score: Math.min(100, Math.round(score)),
        reason: reason || "Matches natural-language query intent",
      });
    }

    return validated.sort((a, b) => b.score - a.score);
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const rawQuery = typeof body?.query === "string" ? body.query.trim() : "";
  if (!rawQuery) {
    return NextResponse.json(
      { error: "Search query must be a non-empty string." },
      { status: 400 }
    );
  }

  if (rawQuery.length > MAX_QUERY_LENGTH) {
    return NextResponse.json(
      { error: `Search query exceeds ${MAX_QUERY_LENGTH} characters.` },
      { status: 400 }
    );
  }

  const category =
    typeof body?.category === "string" ? body.category.trim() : "All";
  const stackTag =
    typeof body?.stackTag === "string" ? body.stackTag.trim() : "";

  const publicProjects = getPublicProjects(portfolioData?.workData);
  const candidates = filterCandidateProjects(publicProjects, category, stackTag);

  const aiResults = await runGeminiSearch(rawQuery, candidates);
  if (aiResults !== null) {
    return NextResponse.json({
      results: aiResults,
      mode: "ai",
      query: rawQuery,
      suggestedQueries: EMPTY_STATE_SUGGESTIONS,
    });
  }

  const fallbackResults = semanticFallbackSearch(candidates, rawQuery);
  return NextResponse.json({
    results: fallbackResults,
    mode: "semantic-fallback",
    query: rawQuery,
    suggestedQueries: EMPTY_STATE_SUGGESTIONS,
  });
}
