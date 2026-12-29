export type FilterCategory =
  | 'All'
  | 'Production & Client Work'
  | 'SaaS, Apps & Tools'
  | 'Web Platforms & Commerce';

export type ProjectDomainCategory = Exclude<FilterCategory, 'All'>;

export type EngagementType =
  | 'Full-Time · Full-Stack'
  | 'Full-Time · Frontend'
  | 'Contract · Frontend'
  | 'Independent Build';

export interface ProjectTeardown {
  problemSolved: string;
  architecture: string;
  performanceChallenges: string;
}

export type VisualDomainArchetype =
  | 'clinical-trust'
  | 'editorial-commerce'
  | 'ops-telemetry'
  | 'enterprise-pipeline'
  | 'edtech-civic'
  | 'consumer-utility';

export interface ProjectVisualIdentity {
  archetype: VisualDomainArchetype;
  domainLabel: string;
  surfaceTone: string;
  typographyRhythm: string;
  layoutGrammar: string;
  accentDirection: string;
  differentiationNote: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  category: string;
  filterCategory: ProjectDomainCategory;
  engagementType: EngagementType;
  liveUrl: string;
  techStack: string[];
  architectureHighlights: string[];
  image: string;
  mobileImage?: string;
  imageAlt?: string;
  featured: boolean;
  // Compatibility fields
  description: string;
  longDescription: string;
  url: string;
  bgImageName: string;
  highlights: string[];
  teardown: ProjectTeardown;
  visualIdentity?: ProjectVisualIdentity;
  lastUpdated?: string;
  updatedNote?: string;
}

export const filterCategories: readonly FilterCategory[] = [
  'All',
  'Production & Client Work',
  'SaaS, Apps & Tools',
  'Web Platforms & Commerce',
] as const;

export function formatProjectStack(techStack: readonly string[]): string {
  return techStack
    .map((item) => item.trim().toUpperCase())
    .filter(Boolean)
    .join(' / ');
}

export const projects: Project[] = [
  {
    "id": "scholarpass",
    "slug": "scholarpass",
    "title": "ScholarPASS",
    "tagline": "Production Scholarship-as-a-Service platform connecting K–12 to career learners with AI-assisted matching, tutoring, and LaunchPad portals.",
    "category": "Production EdTech",
    "filterCategory": "Production & Client Work",
    "engagementType": "Full-Time · Full-Stack",
    "liveUrl": "https://www.scholarpass.com/home",
    "url": "https://www.scholarpass.com/home",
    "techStack": [
      "Next.js",
      "TypeScript",
      "Node.js",
      "MongoDB",
      "OAuth / JWT",
      "Tailwind CSS"
    ],
    "architectureHighlights": [
      "Built multi-tenant LaunchPad portals isolating student, sponsor, instructor, and admin workflows with JWT session guards",
      "Engineered compound-indexed MongoDB aggregation pipelines reducing curriculum and catalog query latency by 30%",
      "Delivered responsive SSR/ISR opportunity discovery with accessible WCAG AA navigation across desktop and mobile"
    ],
    "highlights": [
      "Built multi-tenant LaunchPad portals isolating student, sponsor, instructor, and admin workflows with JWT session guards",
      "Engineered compound-indexed MongoDB aggregation pipelines reducing curriculum and catalog query latency by 30%",
      "Delivered responsive SSR/ISR opportunity discovery with accessible WCAG AA navigation across desktop and mobile"
    ],
    "image": "/projects/scholarpass.webp",
    "mobileImage": "/projects/scholarpass-mobile.webp",
    "imageAlt": "ScholarPASS production platform showing K–12 to career scholarship discovery and LaunchPad portal entry",
    "bgImageName": "scholarpass",
    "featured": true,
    "description": "Scholarship-as-a-Service & Multi-Tenant LMS Platform",
    "longDescription": "Production EdTech platform democratizing access to scholarships, tutoring, and career-focused learning from K–12 through career, powered by ScholarPASS LaunchPad.",
    "teardown": {
      "problemSolved": "Students, sponsors, and educational institutions lacked a unified platform to discover, apply for, and manage scholarships alongside tutoring and career programs.",
      "architecture": "Next.js App Router and TypeScript frontend integrated with multi-tenant Node.js/MongoDB services and role-isolated JWT RBAC portals.",
      "performanceChallenges": "Cut curriculum and opportunity catalog query latency by 30% via compound-indexed MongoDB aggregation pipelines while keeping zero layout shift."
    },
    "visualIdentity": {
      "archetype": "edtech-civic",
      "domainLabel": "Syllabus & Civic Rhythm",
      "surfaceTone": "Clean white editorial surface (#FFFFFF) with structured pathway bands",
      "typographyRhythm": "High-contrast sans display paired with legible K-12 to career body hierarchy",
      "layoutGrammar": "Guided pathway hero + LaunchPad portal entry rather than generic KPI grids",
      "accentDirection": "Focused academic violet-blue brand anchor kept strictly to primary CTAs",
      "differentiationNote": "Separates multi-role EdTech portals (Student, Sponsor, Instructor) with calm academic spacing and clear progression cues instead of dark dashboard chrome."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "tripbooking",
    "slug": "tripbooking",
    "title": "TripBooking.ai",
    "tagline": "Production AI-assisted travel and tour booking platform spanning hotels, flights, cruises, car rentals, and curated itineraries.",
    "category": "Production Travel SaaS",
    "filterCategory": "Production & Client Work",
    "engagementType": "Contract · Frontend",
    "liveUrl": "https://www.tripbooking.ai/",
    "url": "https://www.tripbooking.ai/",
    "techStack": [
      "Next.js",
      "React.js",
      "TypeScript",
      "Tailwind CSS",
      "REST APIs"
    ],
    "architectureHighlights": [
      "Multi-vertical travel search experience supporting Hotels, Cruises, Car Rentals, and Flights with synchronized state",
      "Optimized Core Web Vitals across dynamic search feeds, cutting Largest Contentful Paint (LCP) from 3.2s to 1.5s",
      "Memoized state selectors and deterministic client caching eliminating redundant re-renders during itinerary filtering"
    ],
    "highlights": [
      "Multi-vertical travel search experience supporting Hotels, Cruises, Car Rentals, and Flights with synchronized state",
      "Optimized Core Web Vitals across dynamic search feeds, cutting Largest Contentful Paint (LCP) from 3.2s to 1.5s",
      "Memoized state selectors and deterministic client caching eliminating redundant re-renders during itinerary filtering"
    ],
    "image": "/projects/tripbooking.webp",
    "mobileImage": "/projects/tripbooking-mobile.webp",
    "imageAlt": "TripBooking.ai live travel booking interface with multi-vertical hotel, flight, cruise, and car rental search",
    "bgImageName": "tripbooking",
    "featured": true,
    "description": "AI-Powered Travel & Tour Booking Platform",
    "longDescription": "Production travel and tour booking platform combining conversational AI travel assistance with multi-vertical hotel, flight, and curated destination booking.",
    "teardown": {
      "problemSolved": "Travelers faced fragmented search and slow booking flows across hotels, flights, and tour packages without unified AI-assisted itinerary planning.",
      "architecture": "Next.js and React/TypeScript frontend with multi-tab search controls, date-range and guest selectors, and typed REST API integrations.",
      "performanceChallenges": "Reduced Largest Contentful Paint (LCP) from 3.2s to 1.5s and eliminated redundant client re-renders with memoized state selectors."
    },
    "visualIdentity": {
      "archetype": "consumer-utility",
      "domainLabel": "Warm Consumer Utility",
      "surfaceTone": "Atmospheric coastal daylight canvas with crisp white search pill surfaces",
      "typographyRhythm": "Expressive editorial serif accent paired with compact booking control labels",
      "layoutGrammar": "Multi-vertical horizontal search dock (Hotels, Cruises, Cars, Flights) above destination cards",
      "accentDirection": "Sky-azure booking CTAs evoking open travel rather than clinical or ops slate",
      "differentiationNote": "Uses hospitality imagery, expressive display contrast, and an inline travel search bar instead of boxed SaaS feature grids."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "scholarpass-org",
    "slug": "scholarpass-org",
    "title": "ScholarPASS Foundation",
    "tagline": "Education philanthropy portal connecting donors and corporate CSR partners directly with student scholarships and STEM labs.",
    "category": "Production EdTech",
    "filterCategory": "Production & Client Work",
    "engagementType": "Full-Time · Frontend",
    "liveUrl": "https://www.scholarpass.org/",
    "url": "https://www.scholarpass.org/",
    "techStack": [
      "Next.js",
      "TypeScript",
      "React.js",
      "Tailwind CSS",
      "REST APIs"
    ],
    "architectureHighlights": [
      "Direct-to-student funding journeys for scholarships, laptops, and STEM robotics kits",
      "Dedicated corporate CSR and philanthropist partnership workflows with transparent campaign metrics",
      "High-contrast editorial UI optimized for fast LCP across both desktop and emerging-market mobile connections"
    ],
    "highlights": [
      "Direct-to-student funding journeys for scholarships, laptops, and STEM robotics kits",
      "Dedicated corporate CSR and philanthropist partnership workflows with transparent campaign metrics",
      "High-contrast editorial UI optimized for fast LCP across both desktop and emerging-market mobile connections"
    ],
    "image": "/projects/scholarpass-org.webp",
    "mobileImage": "/projects/scholarpass-org-mobile.webp",
    "imageAlt": "ScholarPASS Foundation philanthropy portal highlighting student scholarship and STEM lab funding campaigns",
    "bgImageName": "scholarpass-org",
    "featured": true,
    "description": "Impact Investing & Education Philanthropy Portal",
    "longDescription": "Philanthropic web platform enabling individual donors and corporate CSR partners to fund student scholarships, laptops, and STEM infrastructure across the USA and Global South.",
    "teardown": {
      "problemSolved": "Donors and corporate CSR teams needed a transparent interface to discover vetted education campaigns and fund student initiatives directly.",
      "architecture": "Next.js and TypeScript web platform featuring structured campaign cards, impact infrastructure sections, and streamlined funding flows.",
      "performanceChallenges": "Optimized hero imagery and campaign media pipelines for fast LCP across variable network conditions."
    },
    "visualIdentity": {
      "archetype": "edtech-civic",
      "domainLabel": "Syllabus & Civic Rhythm",
      "surfaceTone": "Warm documentary photography overlay transitioning into clean campaign white cards",
      "typographyRhythm": "Impact-first editorial headline scale with clear donor metric callouts",
      "layoutGrammar": "Philanthropy campaign showcase + direct CSR partnership action split",
      "accentDirection": "Warm amber-orange impact CTA differentiating donor flows from the core LMS",
      "differentiationNote": "Breaks away from flat gray SaaS layouts by pairing human-centered campaign photography with high-contrast donor action blocks."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "newcare",
    "slug": "newcare",
    "title": "NewCare",
    "tagline": "RN home-care portal with live Care Cost Estimator, atomic MongoDB $addToSet slot locking, and three-tier JWT RBAC.",
    "category": "Healthcare Full-Stack",
    "filterCategory": "Web Platforms & Commerce",
    "engagementType": "Independent Build",
    "liveUrl": "https://newcare.vercel.app/",
    "url": "https://newcare.vercel.app/",
    "techStack": [
      "Next.js",
      "TypeScript",
      "NestJS",
      "MongoDB",
      "Mongoose",
      "Zustand",
      "Cloudinary",
      "JWT RBAC"
    ],
    "architectureHighlights": [
      "Live Care Cost Estimator calculating hourly/weekly rates across skilled nursing, shift lengths, and Tri-State service zones",
      "Conflict-free appointment and RN intake reservations enforced via atomic MongoDB conditional $addToSet slot locking",
      "Standardized three-tier JWT RBAC guards isolating Patient, Clinician/Doctor, and Admin portals across Next.js and NestJS"
    ],
    "highlights": [
      "Live Care Cost Estimator calculating hourly/weekly rates across skilled nursing, shift lengths, and Tri-State service zones",
      "Conflict-free appointment and RN intake reservations enforced via atomic MongoDB conditional $addToSet slot locking",
      "Standardized three-tier JWT RBAC guards isolating Patient, Clinician/Doctor, and Admin portals across Next.js and NestJS"
    ],
    "image": "/projects/newcare.webp",
    "mobileImage": "/projects/newcare-mobile.webp",
    "imageAlt": "NewCare home nursing and specialist care portal displaying the interactive Care Cost Estimator and clinical navigation",
    "bgImageName": "newcare",
    "featured": true,
    "description": "RN-Coordinated Home Care & Clinical Portal",
    "longDescription": "Role-based home nursing and clinical appointment portal featuring a live Care Cost Estimator, specialist directory, concurrency-safe slot booking, standardized JWT auth guards, and longitudinal care tracking.",
    "teardown": {
      "problemSolved": "Clinics, home-care coordinators, and families faced opaque care pricing, double-booked consultation slots, and disconnected medical records across roles.",
      "architecture": "Next.js, Zustand, and Radix UI frontend with a live Care Cost Estimator paired with a modular NestJS + Mongoose backend enforcing standardized three-tier JWT RBAC guards (Admin, Doctor, Patient) and atomic MongoDB $addToSet slot locking.",
      "performanceChallenges": "Prevented concurrent double-bookings under simultaneous reservations and kept specialist and estimator updates under 100ms."
    },
    "visualIdentity": {
      "archetype": "clinical-trust",
      "domainLabel": "Clinical Clarity",
      "surfaceTone": "Calm misty clinical paper (#F4F7F6) with soft 1px hairline separation",
      "typographyRhythm": "Reassuring editorial sans paired with tabular-nums hourly & weekly rate breakdowns",
      "layoutGrammar": "Left clinical trust credentials paired with an interactive Care Cost Estimator worksheet",
      "accentDirection": "Restrained deep clinical teal (#0F766E) avoiding stark dashboard blacks or neon tones",
      "differentiationNote": "Clinical healthcare needs calm airy breathing room, credential scannability, and transparent tabular pricing rather than generic SaaS marketing cards."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "inventory",
    "slug": "inventory",
    "title": "Niloy Inventory",
    "tagline": "Next.js 15 & React 19 multi-warehouse ERP with atomic decrement locks and Recharts operational telemetry.",
    "category": "Enterprise Operations",
    "filterCategory": "SaaS, Apps & Tools",
    "engagementType": "Independent Build",
    "liveUrl": "https://niloyinventory.vercel.app/dashboard",
    "url": "https://niloyinventory.vercel.app/dashboard",
    "techStack": [
      "Next.js 15",
      "React 19",
      "Express",
      "MongoDB Atlas",
      "Radix UI",
      "Recharts"
    ],
    "architectureHighlights": [
      "Transactional inventory mutations using atomic decrement operations to eliminate negative-stock race conditions",
      "Multi-warehouse Operations Command Center covering SKU catalog, reorder urgency, inter-warehouse transfers, PO replenishment, and stock adjustments",
      "Immutable warehouse balance audit stream, employee product assignments, approvals, and Recharts operational telemetry"
    ],
    "highlights": [
      "Transactional inventory mutations using atomic decrement operations to eliminate negative-stock race conditions",
      "Multi-warehouse Operations Command Center covering SKU catalog, reorder urgency, inter-warehouse transfers, PO replenishment, and stock adjustments",
      "Immutable warehouse balance audit stream, employee product assignments, approvals, and Recharts operational telemetry"
    ],
    "image": "/projects/inventory.webp",
    "mobileImage": "/projects/inventory-mobile.webp",
    "imageAlt": "Niloy Inventory Enterprise ERP command center displaying multi-warehouse BDT valuation, SKU table, and immutable audit stream",
    "bgImageName": "niloyinventory",
    "featured": true,
    "description": "Enterprise Inventory & Warehouse Control System",
    "longDescription": "Enterprise ERP and multi-warehouse BDT inventory control platform built with Next.js 15, React 19, Express, MongoDB Atlas, and Recharts operational telemetry to manage SKU catalogs, reorder urgency, inter-warehouse stock transfers, purchase orders, and immutable audit logs.",
    "teardown": {
      "problemSolved": "Warehouse teams suffered from stock discrepancies, untracked inter-warehouse transfers, and concurrency errors during simultaneous order dispatches.",
      "architecture": "Next.js 15 & React 19 command center with Radix UI and Recharts operational telemetry paired with an Express.js + MongoDB Atlas API using indexed SKU ledgers and atomic decrement mutations.",
      "performanceChallenges": "Optimized MongoDB aggregation pipelines for real-time SKU valuation cards, low-stock alerts, and high-density movement audit logs."
    },
    "visualIdentity": {
      "archetype": "enterprise-pipeline",
      "domainLabel": "Structured Pipeline Density",
      "surfaceTone": "High-contrast daylight ERP ledger (#F8FAFC / #FFFFFF) built for long warehouse shifts",
      "typographyRhythm": "Tabular monospace SKUs, BDT currency figures, and compact status badges",
      "layoutGrammar": "3-pane Operations Command Center: sidebar nav, dense SKU table, and immutable audit stream",
      "accentDirection": "Semantic threshold states (emerald healthy, amber reorder, rose stockout) over neutral slate",
      "differentiationNote": "Back-office warehouse ERP demands high information density, sortable tabular columns, and live audit streams—the exact opposite of spacious storefront merchandising."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "nexusops",
    "slug": "nexusops",
    "title": "NexusOps",
    "tagline": "Interactive Kubernetes cluster operations simulator and in-memory RAG agent workbench with live log streaming and webhook pipelines.",
    "category": "Cloud & DevOps",
    "filterCategory": "SaaS, Apps & Tools",
    "engagementType": "Independent Build",
    "liveUrl": "https://nexusops-six.vercel.app/",
    "url": "https://nexusops-six.vercel.app/",
    "techStack": [
      "Next.js 15",
      "TypeScript",
      "Tailwind CSS",
      "Zustand",
      "Framer Motion"
    ],
    "architectureHighlights": [
      "Interactive multi-cluster Kubernetes simulator with replica scaling, rolling restarts, SVG sparklines, and streaming pod log drawer",
      "In-memory RAG document chunking and hybrid lexical/cosine similarity workbench paired with 5-stage agent trace playback",
      "Hardened Next.js App Router API routes with sliding-window rate limiting, server-only optional Gemini synthesis, and Zustand persistence"
    ],
    "highlights": [
      "Interactive multi-cluster Kubernetes simulator with replica scaling, rolling restarts, SVG sparklines, and streaming pod log drawer",
      "In-memory RAG document chunking and hybrid lexical/cosine similarity workbench paired with 5-stage agent trace playback",
      "Hardened Next.js App Router API routes with sliding-window rate limiting, server-only optional Gemini synthesis, and Zustand persistence"
    ],
    "image": "/projects/nexusops.webp",
    "mobileImage": "/projects/nexusops-mobile.webp",
    "imageAlt": "NexusOps dark operations console displaying Kubernetes cluster telemetry, pod log drawer, and RAG workbench",
    "bgImageName": "nexusops",
    "featured": true,
    "description": "Interactive Kubernetes & RAG Operations Simulator",
    "longDescription": "Interactive dark-mode operations workbench simulating multi-cluster Kubernetes workload health, pod scaling and restarts, 5-stage autonomous agent traces, in-memory document chunking with cosine retrieval, and webhook automation pipelines.",
    "teardown": {
      "problemSolved": "Engineers and reviewers needed a zero-login interactive workbench to explore Kubernetes incident triage, RAG chunking/retrieval trade-offs, and multi-step agent traces in one dark operations console.",
      "architecture": "Next.js 15 App Router and TypeScript frontend with Zustand state management, simulated multi-cluster telemetry models, in-memory vector chunking/scoring, and rate-limited API routes.",
      "performanceChallenges": "Kept multi-pane telemetry views, live log filtering, and real-time chunk re-indexing responsive across desktop and mobile viewports with zero horizontal overflow."
    },
    "visualIdentity": {
      "archetype": "ops-telemetry",
      "domainLabel": "Dark Ops Telemetry",
      "surfaceTone": "Low-glare obsidian console (#0B0D10) with crisp 1px dark hairlines",
      "typographyRhythm": "Monospace-led pod metrics, sparklines, and status badges with tabular alignment",
      "layoutGrammar": "Multi-cluster sidebar + incident alert banner + 4-KPI strip + live workload fleet table",
      "accentDirection": "Operational semantic signals (red CrashLoopBackOff, amber Pending, emerald Healthy)",
      "differentiationNote": "Built like a real incident-response control plane with dense cluster telemetry and streaming log drawers rather than padded consumer cards."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "synapflow",
    "slug": "synapflow",
    "title": "SynapFlow",
    "tagline": "Visual DAG workflow composer and interactive pipeline simulator featuring O(V + E) Kahn’s algorithm topological sorting and cycle rejection.",
    "category": "Workflow Orchestration",
    "filterCategory": "SaaS, Apps & Tools",
    "engagementType": "Independent Build",
    "liveUrl": "https://synapflow-three.vercel.app/",
    "url": "https://synapflow-three.vercel.app/",
    "techStack": [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "React Flow",
      "Zustand",
      "NestJS"
    ],
    "architectureHighlights": [
      "Implements Kahn’s algorithm with an index-pointer queue in O(V + E) for topological execution ordering and explicit cycle rejection",
      "Interactive React Flow and Zustand node-graph studio supporting optional Gemini API execution with clearly labeled deterministic sandbox simulation",
      "Webhook trigger simulator, step-level waterfall telemetry, and JWT-protected workflow APIs backed by ephemeral serverless state (with optional NestJS/PostgreSQL backend)"
    ],
    "highlights": [
      "Implements Kahn’s algorithm with an index-pointer queue in O(V + E) for topological execution ordering and explicit cycle rejection",
      "Interactive React Flow and Zustand node-graph studio supporting optional Gemini API execution with clearly labeled deterministic sandbox simulation",
      "Webhook trigger simulator, step-level waterfall telemetry, and JWT-protected workflow APIs backed by ephemeral serverless state (with optional NestJS/PostgreSQL backend)"
    ],
    "image": "/projects/synapflow.webp",
    "mobileImage": "/projects/synapflow-mobile.webp",
    "imageAlt": "SynapFlow visual DAG workflow composer displaying connected webhook, router, and LLM agent nodes",
    "bgImageName": "synapflow",
    "featured": true,
    "description": "Visual DAG Workflow Composer & Pipeline Simulator",
    "longDescription": "Visual workflow studio for composing, validating, and simulating automated DAG pipelines combining webhook triggers, conditional routers, optional Gemini LLM steps, and step-level execution traces.",
    "teardown": {
      "problemSolved": "Multi-step automation pipelines often rely on brittle glue scripts lacking visual graph validation, cycle rejection, or dry-run trace inspection.",
      "architecture": "Next.js App Router + React Flow studio backed by an O(V + E) Kahn’s algorithm DAG runner, optional Gemini API integration with labeled sandbox simulation, and an optional NestJS + Prisma/PostgreSQL API.",
      "performanceChallenges": "Enforced O(V + E) topological ordering with index-pointer queuing, cycle rejection before execution, and responsive Zustand canvas updates across desktop and mobile viewports."
    },
    "visualIdentity": {
      "archetype": "ops-telemetry",
      "domainLabel": "Dark Ops Telemetry",
      "surfaceTone": "Infinite spatial dark canvas (#111215) flanked by docked node library & inspector rails",
      "typographyRhythm": "Micro technical mono labels for node IDs, HTTP verbs, and step latencies (ms)",
      "layoutGrammar": "3-column IDE graph studio (palette + React Flow canvas + config inspector + waterfall dock)",
      "accentDirection": "Category-coded node borders (triggers, SQL queries, conditional branches, actions)",
      "differentiationNote": "Replaces standard scroll-page sections with a full-viewport node-graph workbench and bottom execution waterfall."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "jobcraft-ats",
    "slug": "jobcraft-ats",
    "title": "JobCraft ATS",
    "tagline": "Full-stack job intake, Automated Job Radar, and ATS packet studio with GitHub grounding, SSRF guards, and PDF exports.",
    "category": "Enterprise & Career SaaS",
    "filterCategory": "SaaS, Apps & Tools",
    "engagementType": "Independent Build",
    "liveUrl": "https://jobcraft-ats.vercel.app/",
    "url": "https://jobcraft-ats.vercel.app/",
    "techStack": [
      "Next.js 15",
      "NestJS",
      "TypeScript",
      "Gemini API",
      "pdf-lib",
      "unpdf"
    ],
    "architectureHighlights": [
      "Multi-step Job Intake, Automated Job Radar (/radar), and Candidate & GitHub Grounding (/candidate) with deterministic ATS skill-gap scoring",
      "Hardened SSRF URL validation, strict production auth secret enforcement, and per-user guest workspace isolation",
      "Shared @jobcraft/shared TypeScript domain package driving tailored application packets and pdf-lib/unpdf exports"
    ],
    "highlights": [
      "Multi-step Job Intake, Automated Job Radar (/radar), and Candidate & GitHub Grounding (/candidate) with deterministic ATS skill-gap scoring",
      "Hardened SSRF URL validation, strict production auth secret enforcement, and per-user guest workspace isolation",
      "Shared @jobcraft/shared TypeScript domain package driving tailored application packets and pdf-lib/unpdf exports"
    ],
    "image": "/projects/jobcraft-ats.webp",
    "mobileImage": "/projects/jobcraft-ats-mobile.webp",
    "imageAlt": "JobCraft ATS workspace showing job post intake, candidate skill grounding, and ATS alignment packet studio",
    "bgImageName": "jobcraft-ats",
    "featured": false,
    "description": "Job Intake, Radar & ATS Packet Studio",
    "longDescription": "White-label job-post intake, Automated Job Radar, grounded resume/GitHub verification, and application packet studio built with Next.js 15 App Router, NestJS, and @jobcraft/shared.",
    "teardown": {
      "problemSolved": "Engineers lacked a deterministic workspace to discover roles, audit job-description skill alignment against verified GitHub/resume evidence, and assemble tailored packets without fabricated claims.",
      "architecture": "Monorepo with Next.js 15 frontend, NestJS API, and @jobcraft/shared TypeScript domain package enforcing SSRF guards, guest workspace isolation, and strict production auth validation.",
      "performanceChallenges": "Streamlined PDF parsing (unpdf) and packet generation (pdf-lib) pipelines for sub-second client preview updates."
    },
    "visualIdentity": {
      "archetype": "enterprise-pipeline",
      "domainLabel": "Structured Pipeline Density",
      "surfaceTone": "Crisp cool-paper workbench (#F4F6F9) with clear 3-step pipeline progression",
      "typographyRhythm": "Compact form labels paired with monospace URL/skill-gap extraction readouts",
      "layoutGrammar": "3-step horizontal intake stepper above split role-source input and live ATS preview",
      "accentDirection": "Focused cobalt-blue primary action (#2563EB) distinguishing recruiter/ATS workflows from emerald consumer tools",
      "differentiationNote": "Structured ATS intake and packet generation require tight workflow steppers, inline readiness banners, and dual-pane alignment previews instead of hero marketing copy."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "rolecraft-ats",
    "slug": "rolecraft-ats",
    "title": "RoleCraft ATS",
    "tagline": "Grounded job-matching and ATS-aligned resume-tailoring monorepo powered by a Career Evidence Graph and public job board sync.",
    "category": "Enterprise & Career SaaS",
    "filterCategory": "SaaS, Apps & Tools",
    "engagementType": "Independent Build",
    "liveUrl": "https://rolecraft-ats.vercel.app/",
    "url": "https://rolecraft-ats.vercel.app/",
    "techStack": [
      "Next.js",
      "NestJS",
      "TypeScript",
      "Shared ATS Engine",
      "Tailwind CSS"
    ],
    "architectureHighlights": [
      "Builds a verifiable Career Evidence Graph to match candidates against live public job boards with transparent overlap scoring",
      "Outputs single-column ATS-safe Markdown, LaTeX, and plain-text resume variants without inventing metrics",
      "Modular monorepo separating Next.js App Router UI, NestJS services, and pure TypeScript scoring engine"
    ],
    "highlights": [
      "Builds a verifiable Career Evidence Graph to match candidates against live public job boards with transparent overlap scoring",
      "Outputs single-column ATS-safe Markdown, LaTeX, and plain-text resume variants without inventing metrics",
      "Modular monorepo separating Next.js App Router UI, NestJS services, and pure TypeScript scoring engine"
    ],
    "image": "/projects/rolecraft-ats.webp",
    "mobileImage": "/projects/rolecraft-ats-mobile.webp",
    "imageAlt": "RoleCraft ATS Career Evidence Graph and live public job board skill-overlap tailoring studio",
    "bgImageName": "rolecraft-ats",
    "featured": false,
    "description": "Grounded Job Matching & Tailored Resume Engine",
    "longDescription": "Full-stack job-matching and resume-tailoring platform computing transparent skill overlap against live job boards while strictly preserving verified career facts.",
    "teardown": {
      "problemSolved": "Automated resume tools frequently hallucinate skills or break ATS parsers with multi-column templates.",
      "architecture": "Next.js App Router + NestJS monorepo powered by a pure TypeScript ATS scoring and evidence-graph engine.",
      "performanceChallenges": "Aggregated multi-board listings and computed deterministic overlap rankings with zero ungrounded mutations."
    },
    "visualIdentity": {
      "archetype": "enterprise-pipeline",
      "domainLabel": "Structured Pipeline Density",
      "surfaceTone": "Warm archival paper (#F4F3EE) evoking verifiable documents and LaTeX typesetting",
      "typographyRhythm": "Clean sans headings paired with monospace `.tex`/`.md` resume input zones",
      "layoutGrammar": "Top segmented pipeline bar (Evidence -> Jobs -> Tailor -> Saved) over 2-column ingestion studio",
      "accentDirection": "Restrained forest-slate verification badge signaling deterministic non-hallucinated output",
      "differentiationNote": "Warm archival paper and document-centric ingestion panels visually differentiate Career Evidence Graph auditing from generic dark or emerald dashboards."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "ndemy",
    "slug": "ndemy",
    "title": "Ndemy",
    "tagline": "Full-stack Learning Management System built with Next.js, NestJS 10, TypeORM, and PostgreSQL featuring lesson-completion tracking and role-based portals.",
    "category": "EdTech LMS",
    "filterCategory": "Web Platforms & Commerce",
    "engagementType": "Independent Build",
    "liveUrl": "https://ndemy-frontend.vercel.app/",
    "url": "https://ndemy-frontend.vercel.app/",
    "techStack": [
      "Next.js",
      "TypeScript",
      "NestJS 10",
      "TypeORM",
      "PostgreSQL",
      "JWT RBAC",
      "Stripe"
    ],
    "architectureHighlights": [
      "Per-lesson completion tracking persisted in PostgreSQL with automated course completion calculation and student/parent progress views",
      "Role-based Student, Instructor, Parent, and Admin portals guarded by NestJS JWT RBAC with a multi-format course authoring studio",
      "Batch-loaded TypeORM course, lesson, and rating queries with server-derived Stripe Checkout pricing and verified webhook enrollment"
    ],
    "highlights": [
      "Per-lesson completion tracking persisted in PostgreSQL with automated course completion calculation and student/parent progress views",
      "Role-based Student, Instructor, Parent, and Admin portals guarded by NestJS JWT RBAC with a multi-format course authoring studio",
      "Batch-loaded TypeORM course, lesson, and rating queries with server-derived Stripe Checkout pricing and verified webhook enrollment"
    ],
    "image": "/projects/ndemy.webp",
    "mobileImage": "/projects/ndemy-mobile.webp",
    "imageAlt": "Ndemy Learning Management System catalog showing multi-format courses and progress tracking",
    "bgImageName": "ndemy1",
    "featured": false,
    "description": "Full-Stack EdTech & LMS Platform",
    "longDescription": "Full-stack Learning Management System built with Next.js App Router and NestJS 10 + TypeORM + PostgreSQL, supporting structured multi-format course catalogs, lesson-completion tracking, Stripe enrollments, and role-based dashboards.",
    "teardown": {
      "problemSolved": "Educators, students, and parents needed a unified LMS supporting multi-format lessons, enrollment workflows, and role-separated dashboards.",
      "architecture": "Next.js 14 App Router client and admin portals paired with a modular NestJS 10 + TypeORM + PostgreSQL API enforcing JWT RBAC, bcrypt password auth, and server-side Stripe pricing.",
      "performanceChallenges": "Replaced per-course N+1 lookups with batched TypeORM IN-clause queries for lessons and ratings alongside fast client catalog filtering."
    },
    "visualIdentity": {
      "archetype": "edtech-civic",
      "domainLabel": "Syllabus & Civic Rhythm",
      "surfaceTone": "High-readability study paper (#F7F9F8) paired with a dark interactive CLI lesson card",
      "typographyRhythm": "Generous educational display scale with structured syllabus numbering (01, 02, 03) and progress readouts",
      "layoutGrammar": "Curriculum search hero + live interactive lesson & knowledge-check preview studio",
      "accentDirection": "Academic emerald progress indicators paired with dark code/CLI terminal contrast",
      "differentiationNote": "Foregrounds an actual interactive lesson + quiz check and syllabus progression rather than generic course-grid marketing."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "nobot",
    "slug": "nobot",
    "title": "NoBot",
    "tagline": "Interactive client-side bot-detection and browser telemetry sandbox demonstrating real-time Canvas/WebGL heuristics and simulated threat profiles.",
    "category": "Security Sandbox",
    "filterCategory": "SaaS, Apps & Tools",
    "engagementType": "Independent Build",
    "liveUrl": "https://nobot.vercel.app/",
    "url": "https://nobot.vercel.app/",
    "techStack": [
      "React 19",
      "JavaScript",
      "Vite",
      "Tailwind CSS v4",
      "Canvas & WebGL APIs",
      "Lucide"
    ],
    "architectureHighlights": [
      "Live client-side telemetry inspector measuring browser Canvas/WebGL entropy, hardware concurrency, pointer dynamics, and navigator.webdriver signals",
      "Interactive threat simulator comparing live browser telemetry against simulated headless scraper, credential-stuffing, and spoofed-client profiles",
      "Developer-focused security prototype with conceptual middleware patterns, request-volume cost estimator, and accessible dark threat-detection UI"
    ],
    "highlights": [
      "Live client-side telemetry inspector measuring browser Canvas/WebGL entropy, hardware concurrency, pointer dynamics, and navigator.webdriver signals",
      "Interactive threat simulator comparing live browser telemetry against simulated headless scraper, credential-stuffing, and spoofed-client profiles",
      "Developer-focused security prototype with conceptual middleware patterns, request-volume cost estimator, and accessible dark threat-detection UI"
    ],
    "image": "/projects/nobot.webp",
    "mobileImage": "/projects/nobot-mobile.webp",
    "imageAlt": "NoBot browser telemetry sandbox displaying live Canvas/WebGL entropy signals and threat scenario verdicts",
    "bgImageName": "nobot",
    "featured": false,
    "description": "Interactive Bot-Detection & Browser Telemetry Sandbox",
    "longDescription": "Interactive client-side bot-detection prototype and telemetry sandbox built with React 19, Vite, and Tailwind CSS v4 that inspects live browser entropy signals alongside simulated threat scenarios.",
    "teardown": {
      "problemSolved": "Security teams and developers need an interactive way to visualize how passive browser telemetry and bot-scoring heuristics differentiate legitimate sessions from automated traffic without visual CAPTCHAs.",
      "architecture": "React 19 and Vite client-side application pairing live browser signal collection (Canvas, WebGL, pointer jitter, hardware/navigator probes) with simulated threat-scenario verdicts and interactive integration previews.",
      "performanceChallenges": "Computed real-time client-side Canvas/WebGL/behavioral heuristics in-browser within milliseconds while maintaining zero horizontal overflow and responsive dark-mode UI."
    },
    "visualIdentity": {
      "archetype": "ops-telemetry",
      "domainLabel": "Dark Ops Telemetry",
      "surfaceTone": "Deep security-terminal obsidian (#0A0C0E) with crisp hairline telemetry frames",
      "typographyRhythm": "Monospace entropy hashes, sub-10ms probe timings, and threat verdict readouts",
      "layoutGrammar": "Centered security headline + 4 live telemetry metric tiles + interactive 4-scenario threat switcher",
      "accentDirection": "Signal-driven threat palette (emerald human pass, amber credential stuffer, red headless bot)",
      "differentiationNote": "Centers a live browser-probe diagnostic sandbox and multi-scenario verdict switcher rather than static SaaS feature blocks."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "ecwearable",
    "slug": "ecwearable",
    "title": "ECWearable",
    "tagline": "Editorial e-commerce flagship for technical apparel with dual IN/CM & BDT/USD controls, HMAC-protected admin routes, and signed Cloudinary media uploads.",
    "category": "E-Commerce",
    "filterCategory": "Web Platforms & Commerce",
    "engagementType": "Independent Build",
    "liveUrl": "https://ecwearable.vercel.app/",
    "url": "https://ecwearable.vercel.app/",
    "techStack": [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "Tailwind CSS",
      "Framer Motion",
      "Zustand",
      "Cloudinary"
    ],
    "architectureHighlights": [
      "Local preview storage mode with Zustand + localStorage persistence for cart, wishlist, unit/currency (IN/CM, BDT/USD) toggles, and sandbox order dockets",
      "Server-verified HttpOnly HMAC-SHA256 admin session gate protecting /admin/* routes, catalog/order write APIs, and MIME/magic-byte validated Cloudinary uploads",
      "Zero-CLS editorial product grid with Next.js image optimization, multi-angle zoom inspection, and an optional NestJS + Prisma backend scaffold"
    ],
    "highlights": [
      "Local preview storage mode with Zustand + localStorage persistence for cart, wishlist, unit/currency (IN/CM, BDT/USD) toggles, and sandbox order dockets",
      "Server-verified HttpOnly HMAC-SHA256 admin session gate protecting /admin/* routes, catalog/order write APIs, and MIME/magic-byte validated Cloudinary uploads",
      "Zero-CLS editorial product grid with Next.js image optimization, multi-angle zoom inspection, and an optional NestJS + Prisma backend scaffold"
    ],
    "image": "/projects/ecwearable.webp",
    "mobileImage": "/projects/ecwearable-mobile.webp",
    "imageAlt": "ECWearable technical apparel storefront header with dual IN/CM and BDT/USD toggles and modular system spec grid",
    "bgImageName": "ecwearable",
    "featured": false,
    "description": "Editorial Apparel & Technical Wearables Storefront",
    "longDescription": "Engineered e-commerce flagship delivering an editorial technical apparel storefront with local browser preview persistence, dual IN/CM and BDT/USD controls, HMAC-protected admin studio, signed Cloudinary uploads, and an optional NestJS + Prisma reference backend.",
    "teardown": {
      "problemSolved": "Technical apparel storefronts need fast unit/currency switching, zero-CLS imagery, and secure admin media/catalog controls without exposing unauthenticated mutation endpoints.",
      "architecture": "Next.js 15 App Router frontend with Zustand local preview persistence, HMAC-signed HttpOnly admin session auth, validated Cloudinary upload routes, and an optional NestJS + Prisma backend scaffold.",
      "performanceChallenges": "Eliminated Cumulative Layout Shift (CLS) across dynamic product cards and multi-angle zoom galleries while keeping Next.js AVIF/WebP image optimization and Framer Motion transitions smooth."
    },
    "visualIdentity": {
      "archetype": "editorial-commerce",
      "domainLabel": "Editorial Merchandising",
      "surfaceTone": "Crisp technical lookbook neutral (#F4F4F2) paired with stark obsidian utility bar",
      "typographyRhythm": "Bold uppercase condensed-feel merchandising headlines + monospace GSM/fabric spec blocks",
      "layoutGrammar": "Utility topbar (IN/CM & BDT/USD toggles) + 2-column garment spec matrix & interactive lookbook pin stage",
      "accentDirection": "High-contrast monochrome ink (#111111) with sharp 2px-4px geometric edges—zero soft SaaS pills",
      "differentiationNote": "Commercial apparel lookbook grammar (fabric GSM spec grid, unit/currency switchers, sharp corners) sets it starkly apart from software dashboards."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "handson",
    "slug": "handson",
    "title": "HandsOn",
    "tagline": "Community volunteering and mutual aid platform with transactional Prisma seat capacity, organizer hour verification, and map-based event discovery.",
    "category": "Civic & Community",
    "filterCategory": "Web Platforms & Commerce",
    "engagementType": "Independent Build",
    "liveUrl": "https://handsoncom.vercel.app/",
    "url": "https://handsoncom.vercel.app/",
    "techStack": [
      "Next.js",
      "React",
      "TypeScript",
      "Node.js",
      "Express.js",
      "Prisma",
      "SQLite"
    ],
    "architectureHighlights": [
      "Transactional Prisma seat reservations enforcing event capacity limits and preventing duplicate registrations",
      "Organizer and admin RBAC hour-verification workflow blocking self-approval, backed by expiring JWT auth and server-verified Google OAuth",
      "Responsive grid and Leaflet map discovery for local volunteer events, neighborhood mutual aid requests, and volunteer teams"
    ],
    "highlights": [
      "Transactional Prisma seat reservations enforcing event capacity limits and preventing duplicate registrations",
      "Organizer and admin RBAC hour-verification workflow blocking self-approval, backed by expiring JWT auth and server-verified Google OAuth",
      "Responsive grid and Leaflet map discovery for local volunteer events, neighborhood mutual aid requests, and volunteer teams"
    ],
    "image": "/projects/handson.webp",
    "mobileImage": "/projects/handson-mobile.webp",
    "imageAlt": "HandsOn community volunteering interface with local event discovery and mutual aid requests",
    "bgImageName": "handsOn",
    "featured": false,
    "description": "Community Volunteering & Mutual Aid Platform",
    "longDescription": "Full-stack community volunteering and mutual aid platform enabling organizers to publish local events, enforce seat capacity with Prisma transactions, verify volunteer hours with RBAC, and coordinate neighborhood support.",
    "teardown": {
      "problemSolved": "Community organizers needed a unified system to coordinate local volunteer drives, enforce event capacity, verify contributed hours, and triage neighborhood mutual aid requests.",
      "architecture": "Node.js and Express.js REST API backed by Prisma and SQLite with transactional seat reservations, organizer/admin RBAC guards, and a Next.js App Router frontend.",
      "performanceChallenges": "Maintained responsive grid and Leaflet map filtering across volunteer events, teams, and mutual aid feeds while enforcing atomic seat-capacity checks."
    },
    "visualIdentity": {
      "archetype": "edtech-civic",
      "domainLabel": "Syllabus & Civic Rhythm",
      "surfaceTone": "Clean civic daylight canvas (#F5F7F6) with live neighborhood pulse ticker",
      "typographyRhythm": "Accessible community sans paired with clear seat-capacity progress bars and location tags",
      "layoutGrammar": "Action-first civic hero + featured upcoming event seat tracker + live community pulse bar",
      "accentDirection": "Trustworthy civic green (#059669) anchored to seat availability and verified-hour badges",
      "differentiationNote": "Surfaces live seat-capacity bars, neighborhood venues, and verified-hour trust signals so volunteers can act immediately without corporate dashboard clutter."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "nrl",
    "slug": "nrl",
    "title": "RailDesk BD",
    "tagline": "Bilingual (EN / বাংলা) Bangladesh Railway intercity timetable with 22 verified services, segment-accurate fare math, and route steppers.",
    "category": "Transit Utility",
    "filterCategory": "SaaS, Apps & Tools",
    "engagementType": "Independent Build",
    "liveUrl": "https://nrl-zeta.vercel.app/",
    "url": "https://nrl-zeta.vercel.app/",
    "techStack": [
      "React 19",
      "TypeScript",
      "Vite",
      "Tailwind CSS v4",
      "Framer Motion"
    ],
    "architectureHighlights": [
      "22 verified bidirectional intercity services across 5 corridors (including Padma Bridge routes) with overnight +1d rollover and off-day filtering",
      "Segment-accurate distance, departure/arrival, and proportional statutory fare engine computed identically across timetable and route steppers",
      "Zero-backend static SPA with instant EN / বাংলা switching, QR journey sharing, and deterministic client route indexes"
    ],
    "highlights": [
      "22 verified bidirectional intercity services across 5 corridors (including Padma Bridge routes) with overnight +1d rollover and off-day filtering",
      "Segment-accurate distance, departure/arrival, and proportional statutory fare engine computed identically across timetable and route steppers",
      "Zero-backend static SPA with instant EN / বাংলা switching, QR journey sharing, and deterministic client route indexes"
    ],
    "image": "/projects/nrl.webp",
    "mobileImage": "/projects/nrl-mobile.webp",
    "imageAlt": "RailDesk BD bilingual Bangladesh Railway timetable workstation showing intercity corridor schedules and route stepper",
    "bgImageName": "nrl",
    "featured": false,
    "description": "Bilingual Bangladesh Railway Timetable & Fare Engine",
    "longDescription": "Fast, deterministic bilingual (EN / বাংলা) Bangladesh Railway intercity timetable and journey-planning workstation covering 22 verified directional services with segment-accurate distance and fare calculations.",
    "teardown": {
      "problemSolved": "Commuters lacked a fast, accurate timetable tool capable of computing intermediate-station segment distances, proportional fares, weekly off-days, and overnight arrival rollovers.",
      "architecture": "Zero-backend React 19, TypeScript, Vite, and Tailwind CSS v4 static SPA driven by verified corridor datasets, proportional fare math, and QR code journey sharing.",
      "performanceChallenges": "Delivered instant sub-16ms corridor search, bilingual UI switching, and vertical route stepper rendering without external API latency."
    },
    "visualIdentity": {
      "archetype": "consumer-utility",
      "domainLabel": "Warm Consumer Utility",
      "surfaceTone": "High-legibility transit card surface (#F2F5F4 / #FFFFFF) with live BST clock & EN/বাংলা switch",
      "typographyRhythm": "Large departure/arrival tabular times (06:00 -> 11:40) and concise fare badges in BDT",
      "layoutGrammar": "Single-card journey planner with quick corridor chips above scannable train schedule rows",
      "accentDirection": "Bangladesh Railway transit green (#059669) tuned for rapid daylight mobile legibility",
      "differentiationNote": "Prioritizes instant timetable scannability, bilingual toggle, and departure/fare typography over decorative marketing sections."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "niloy-mrt",
    "slug": "niloy-mrt",
    "title": "Niloy MRT",
    "tagline": "Dhaka Metro Rail (MRT Line 6) fare calculator across all 16 operational stations with official DMTCL fares, 10% MRT/Rapid Pass discounts, and Web NFC card inspection.",
    "category": "Transit Utility",
    "filterCategory": "SaaS, Apps & Tools",
    "engagementType": "Independent Build",
    "liveUrl": "https://niloy-mrt.vercel.app/",
    "url": "https://niloy-mrt.vercel.app/",
    "techStack": [
      "React 19",
      "JavaScript",
      "Vite",
      "Tailwind CSS v4",
      "Framer Motion",
      "Web NFC API"
    ],
    "architectureHighlights": [
      "Calculates official DMTCL single-journey fares (৳20–৳100) and 10% MRT Pass / Rapid Pass discounts across all 16 operational MRT Line 6 stations (Uttara North to Motijheel)",
      "Integrates browser Web NFC NDEF card scanning on supported Android Chrome devices with desktop mock presets",
      "Mobile-first utility UI built with React 19 Error Boundaries, reduced-motion support, and zero-latency client-side trip eligibility checks"
    ],
    "highlights": [
      "Calculates official DMTCL single-journey fares (৳20–৳100) and 10% MRT Pass / Rapid Pass discounts across all 16 operational MRT Line 6 stations (Uttara North to Motijheel)",
      "Integrates browser Web NFC NDEF card scanning on supported Android Chrome devices with desktop mock presets",
      "Mobile-first utility UI built with React 19 Error Boundaries, reduced-motion support, and zero-latency client-side trip eligibility checks"
    ],
    "image": "/projects/niloy-mrt.webp",
    "mobileImage": "/projects/niloy-mrt-mobile.webp",
    "imageAlt": "Niloy MRT Dhaka Metro Line 6 fare calculator and contactless Web NFC card balance checker",
    "bgImageName": "niloy-mrt",
    "featured": false,
    "description": "Dhaka Metro Fare & NFC Card Checker",
    "longDescription": "Transit utility built for Dhaka Metro Rail commuters offering instant station-to-station fare lookup and contactless Web NFC card balance inspection.",
    "teardown": {
      "problemSolved": "Daily MRT Line 6 commuters needed a fast offline-capable fare matrix and quick contactless card balance reader.",
      "architecture": "React 19, JavaScript, Vite, and Tailwind CSS v4 frontend paired with an official 16-station DMTCL fare matrix, React Error Boundaries, and Web NFC NDEF readers.",
      "performanceChallenges": "Provided graceful fallback simulation on non-NFC desktop browsers while keeping initial bundle size minimal."
    },
    "visualIdentity": {
      "archetype": "consumer-utility",
      "domainLabel": "Warm Consumer Utility",
      "surfaceTone": "Compact transit utility sheet paired with a physical dark smartcard balance visual",
      "typographyRhythm": "Oversized BDT fare readout (৳0.00) and crisp station-pair pills",
      "layoutGrammar": "Split utility workstation: left NFC smartcard reader + right 16-station fare calculator",
      "accentDirection": "Metro-line emerald paired with amber NFC capability status chips",
      "differentiationNote": "Tactile smartcard metaphor and oversized fare readout deliver immediate commuter utility on mobile without hero fluff."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "nqr",
    "slug": "nqr",
    "title": "NQR (Vector QR Studio)",
    "tagline": "Client-side vector & raster QR studio with Reed-Solomon error-correction tuning, batch ZIP export, and optional serverless dynamic redirect links.",
    "category": "Developer Utility",
    "filterCategory": "SaaS, Apps & Tools",
    "engagementType": "Independent Build",
    "liveUrl": "https://nqr.vercel.app/",
    "url": "https://nqr.vercel.app/",
    "techStack": [
      "React 19",
      "JavaScript",
      "Vite",
      "Tailwind CSS v4",
      "Canvas & SVG",
      "JSZip",
      "Vercel Serverless"
    ],
    "architectureHighlights": [
      "Client-side QR generation and styling via qr-code-styling (Canvas/SVG) supporting URL, Wi-Fi, vCard, Email/SMS, Plain Text, and Payment payloads with Reed-Solomon levels (L/M/Q/H)",
      "Lossless SVG, high-DPI PNG (up to 2048px), WebP, clipboard copy, batch ZIP packaging via JSZip, and a sanitized localStorage history vault running fully in the browser",
      "Optional Vercel serverless API routes (/api/dynamic, /api/r) with signed HttpOnly session cookies, ownership guards, and strict http/https redirect validation for dynamic QR links"
    ],
    "highlights": [
      "Client-side QR generation and styling via qr-code-styling (Canvas/SVG) supporting URL, Wi-Fi, vCard, Email/SMS, Plain Text, and Payment payloads with Reed-Solomon levels (L/M/Q/H)",
      "Lossless SVG, high-DPI PNG (up to 2048px), WebP, clipboard copy, batch ZIP packaging via JSZip, and a sanitized localStorage history vault running fully in the browser",
      "Optional Vercel serverless API routes (/api/dynamic, /api/r) with signed HttpOnly session cookies, ownership guards, and strict http/https redirect validation for dynamic QR links"
    ],
    "image": "/projects/nqr.webp",
    "mobileImage": "/projects/nqr-mobile.webp",
    "imageAlt": "NQR client-side vector QR code studio showing real-time QR styling controls and export options",
    "bgImageName": "nqr",
    "featured": false,
    "description": "Client-Side QR Code Studio & Dynamic Link Tool",
    "longDescription": "Browser-based QR code studio built with React 19, JavaScript, Vite, and Tailwind CSS v4 offering local SVG/PNG/WebP export, WCAG contrast checks, batch ZIP packaging, a local browser vault, and optional Vercel serverless dynamic QR redirects.",
    "teardown": {
      "problemSolved": "Many web QR generators route static payloads through remote servers, lock vector SVG exports behind paywalls, or omit real-time contrast verification for custom brand colors.",
      "architecture": "React 19, JavaScript, Vite, and Tailwind CSS v4 frontend rendering QR matrices client-side via Canvas and SVG (qr-code-styling) with JSZip batch export, paired with optional Vercel serverless endpoints for authenticated dynamic redirects.",
      "performanceChallenges": "Debounced live matrix updates (60ms) with client-side WCAG contrast validation, sanitized SVG thumbnail previews, and zero-overflow responsive layouts across desktop and mobile viewports."
    },
    "visualIdentity": {
      "archetype": "consumer-utility",
      "domainLabel": "Warm Consumer Utility",
      "surfaceTone": "Precision studio darkroom (#121316) framing a high-contrast pure white vector QR stage",
      "typographyRhythm": "Technical mono parameter labels, ISO contrast ratio badge (19.9:1), and pixel-scale selectors",
      "layoutGrammar": "Payload tabs + left parameter accordion stack + right sticky live reactive vector canvas",
      "accentDirection": "Crisp emerald validation states confirming scan contrast compliance in real time",
      "differentiationNote": "Behaves like a tactile hardware/vector studio tool with an always-visible live output stage rather than a multi-page app template."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "whattocook",
    "slug": "whattocook",
    "title": "What To Cook",
    "tagline": "Bilingual (EN / বাংলা) pantry-matching recipe engine with Fuse.js fuzzy scoring, Gemini AI Chef assistant, and guided cooking mode.",
    "category": "Consumer Web",
    "filterCategory": "Web Platforms & Commerce",
    "engagementType": "Independent Build",
    "liveUrl": "https://whattocook-niloy.vercel.app/",
    "url": "https://whattocook-niloy.vercel.app/",
    "techStack": [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS v4",
      "Prisma",
      "Supabase",
      "Fuse.js",
      "Gemini API"
    ],
    "architectureHighlights": [
      "Bilingual (EN / বাংলা) pantry search with phonetic/synonym normalization and Fuse.js fuzzy ranking of on-hand vs. missing ingredients",
      "AI Chef & Kitchen Assistant powered by Gemini with Supabase token-validated user server actions and Zod schema validation",
      "Interactive guided cooking mode featuring dynamic serving multipliers, step timers, and YouTube recipe transcript extraction"
    ],
    "highlights": [
      "Bilingual (EN / বাংলা) pantry search with phonetic/synonym normalization and Fuse.js fuzzy ranking of on-hand vs. missing ingredients",
      "AI Chef & Kitchen Assistant powered by Gemini with Supabase token-validated user server actions and Zod schema validation",
      "Interactive guided cooking mode featuring dynamic serving multipliers, step timers, and YouTube recipe transcript extraction"
    ],
    "image": "/projects/whattocook.webp",
    "mobileImage": "/projects/whattocook-mobile.webp",
    "imageAlt": "What To Cook bilingual pantry-matching recipe discovery interface with ingredient filters and cooking cards",
    "bgImageName": "whattocook",
    "featured": false,
    "description": "Bilingual Pantry & AI Chef Recipe Engine",
    "longDescription": "Bilingual (English / বাংলা) recipe discovery and smart pantry assistant built with Next.js 16, React 19, Prisma/PostgreSQL, Supabase auth, Fuse.js, and Google Gemini.",
    "teardown": {
      "problemSolved": "Home cooks face decision paralysis and food waste when recipe sites ignore available pantry staples or fail to support bilingual English/Bengali ingredient names.",
      "architecture": "Next.js 16 App Router and TypeScript app combining Fuse.js fuzzy matching over normalized bilingual ingredient dictionaries with Prisma/PostgreSQL, Supabase token-validated server actions, and Gemini AI Chef endpoints.",
      "performanceChallenges": "Computed instant client-side pantry intersection scores and serving-size scaling with smooth Framer Motion transitions."
    },
    "visualIdentity": {
      "archetype": "consumer-utility",
      "domainLabel": "Warm Consumer Utility",
      "surfaceTone": "Warm kitchen parchment (#F5F3EE) with appetizing editorial food photography cards",
      "typographyRhythm": "Inviting consumer sans + bilingual EN/বাংলা toggle + warm coral/ochre recipe tags",
      "layoutGrammar": "Left interactive pantry ingredient checklist paired with a 3-column recipe match grid",
      "accentDirection": "Warm terracotta/saffron (#EA580C / #D97706) culinary warmth—distinct from cold slate/emerald SaaS UIs",
      "differentiationNote": "Warm kitchen parchment tones, interactive pantry chips, and dish photography create an authentic culinary utility feel instead of a generic dashboard."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "blog-next",
    "slug": "blog-next",
    "title": "Nil's Tech Blog",
    "tagline": "Full-stack editorial publishing platform with Next.js 15, cached Mongoose pooling, Vercel Blob/Cloudinary cover uploads, and HMAC admin auth.",
    "category": "Publishing Platform",
    "filterCategory": "Web Platforms & Commerce",
    "engagementType": "Independent Build",
    "liveUrl": "https://blog-next-kappa-five.vercel.app/",
    "url": "https://blog-next-kappa-five.vercel.app/",
    "techStack": [
      "Next.js 15",
      "React 19",
      "MongoDB",
      "Mongoose",
      "Vercel Blob",
      "Tailwind CSS",
      "Zod"
    ],
    "architectureHighlights": [
      "HMAC-SHA256 HttpOnly session cookies enforcing admin protection across Edge Middleware, Server Components, and API mutation routes",
      "Magic-byte validated cover image upload API persisting media to Vercel Blob or Cloudinary instead of ephemeral serverless disks",
      "Cached Mongoose connection pooling with graceful fallback articles plus sanitized GitHub-Flavored Markdown and syntax highlighting"
    ],
    "highlights": [
      "HMAC-SHA256 HttpOnly session cookies enforcing admin protection across Edge Middleware, Server Components, and API mutation routes",
      "Magic-byte validated cover image upload API persisting media to Vercel Blob or Cloudinary instead of ephemeral serverless disks",
      "Cached Mongoose connection pooling with graceful fallback articles plus sanitized GitHub-Flavored Markdown and syntax highlighting"
    ],
    "image": "/projects/blog-next.webp",
    "mobileImage": "/projects/blog-next-mobile.webp",
    "imageAlt": "blogger engineering journal by Niloy Kumar Mohonta showing editorial article feed, newsletter form, and topic filters",
    "bgImageName": "blog-next",
    "featured": false,
    "description": "Full-Stack Next.js & Cloud-Media Publishing Platform",
    "longDescription": "Engineering blog and editorial publishing platform built with Next.js 15 App Router, React 19, Mongoose 8, Vercel Blob/Cloudinary cover uploads, HMAC-SHA256 admin auth, and sanitized Markdown rendering.",
    "teardown": {
      "problemSolved": "Needed a serverless-resilient self-hosted publishing platform with secure admin authentication, durable cloud image uploads, and safe Markdown rendering.",
      "architecture": "Next.js 15 App Router connected to MongoDB via cached Mongoose pooling, HMAC-SHA256 Edge Middleware/API guards, Zod validation, and Vercel Blob/Cloudinary cover media storage.",
      "performanceChallenges": "Prevented cold-start connection exhaustion via globalThis Mongoose caching and 5s timeouts with automatic fallback article rendering."
    },
    "visualIdentity": {
      "archetype": "consumer-utility",
      "domainLabel": "Warm Consumer Utility",
      "surfaceTone": "Warm literary newsprint (#F4F1EA) inspired by long-form print engineering journals",
      "typographyRhythm": "Classic editorial serif headlines paired with restrained sans metadata and topic `#tags`",
      "layoutGrammar": "Centered single-column editorial masthead + newsletter input + searchable article archive",
      "accentDirection": "Minimal ink black CTAs with a subtle burnt-orange journal dot—zero dashboard widgets",
      "differentiationNote": "Serif editorial typography and warm newsprint paper establish a clear publishing voice instead of a card-grid app shell."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  },
  {
    "id": "nflix",
    "slug": "nflix",
    "title": "Nflix",
    "tagline": "Streaming catalog interface with hardened Firebase auth routing, environment-scoped TMDB media rows, and trailer playback.",
    "category": "Media Streaming UI",
    "filterCategory": "Web Platforms & Commerce",
    "engagementType": "Independent Build",
    "liveUrl": "https://nflix-ten.vercel.app/",
    "url": "https://nflix-ten.vercel.app/",
    "techStack": [
      "React 19",
      "Vite",
      "Firebase Auth",
      "React Router"
    ],
    "architectureHighlights": [
      "Protected user sessions powered by Firebase Authentication and hardened React Router v7 guards",
      "Environment-scoped TMDB catalog rows with horizontal carousels, dynamic detail views, and trailer player routing",
      "Improved accessibility landmarks, semantic metadata, and clean request lifecycle handling with Vite bundling"
    ],
    "highlights": [
      "Protected user sessions powered by Firebase Authentication and hardened React Router v7 guards",
      "Environment-scoped TMDB catalog rows with horizontal carousels, dynamic detail views, and trailer player routing",
      "Improved accessibility landmarks, semantic metadata, and clean request lifecycle handling with Vite bundling"
    ],
    "image": "/projects/nflix.webp",
    "mobileImage": "/projects/nflix-mobile.webp",
    "imageAlt": "Nflix streaming catalog interface displaying featured hero banner and categorized media carousels",
    "bgImageName": "nflix",
    "featured": false,
    "description": "Firebase-Authenticated Media Streaming UI",
    "longDescription": "Responsive media browsing interface combining hardened Firebase user authentication with environment-scoped TMDB movie/series rows and dedicated trailer player routes.",
    "teardown": {
      "problemSolved": "Demonstrated gated streaming UI patterns with persistent Firebase auth state, clean route protection, and accessible media carousels.",
      "architecture": "React 19 SPA bundled with Vite, React Router v7, and Firebase Auth session hooks.",
      "performanceChallenges": "Minimized route transition delays, tightened request cleanup lifecycles, and reduced poster loading jank across multi-row carousels."
    },
    "visualIdentity": {
      "archetype": "consumer-utility",
      "domainLabel": "Warm Consumer Utility",
      "surfaceTone": "Cinema-dark obsidian stage (#000000 / #141414) over full-bleed poster backdrop",
      "typographyRhythm": "Bold cinema display titles with high-contrast action buttons and guest-entry flow",
      "layoutGrammar": "Full-bleed theatrical poster backdrop with centered auth/guest gate leading to horizontal media rails",
      "accentDirection": "Signature cinema crimson (#E50914) primary action distinguishing entertainment UI from productivity tools",
      "differentiationNote": "Theatrical poster backdrop and crimson cinema controls deliver unmistakable media-streaming visual hierarchy."
    },
    "lastUpdated": "2026-12-22",
    "updatedNote": "Verified live production capture (2026-12-22, 1280x800 WebP)"
  }
];
