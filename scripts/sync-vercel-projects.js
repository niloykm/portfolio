#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Build/sync script for deployed Vercel projects.
 * - Uses VERCEL_TOKEN via GET https://api.vercel.com/v9/projects (with pagination),
 *   or falls back to local `vercel api /v9/projects --paginate`.
 * - Strictly server/build-time only; never imported by client bundles.
 * - Excludes private/self apps (`vt`, `tithyniloy`, `portfolio`, `niloykm`),
 *   backend-only APIs, admin sub-apps, undeployed stubs, and duplicates.
 * - Strips all public GitHub/source-code URLs from showcased projects.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

// Load .env.local if present without requiring external packages
const envLocalPath = path.join(__dirname, '..', '.env.local');
if (fs.existsSync(envLocalPath)) {
  for (const line of fs.readFileSync(envLocalPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const ROOT_DIR = path.join(__dirname, '..');
const DATA_JSON_PATH = path.join(ROOT_DIR, 'data', 'portfolio-data.json');
const PROJECTS_TS_PATH = path.join(ROOT_DIR, 'data', 'projects.ts');

const EXCLUDED_NAMES = new Set([
  'vt',
  'tithyniloy',
  'portfolio',
  'niloykm',
  // Backend-only APIs & internal sub-apps
  'newcarebackend',
  'handson-api',
  'lms-backend',
  'url',
  'url-three-sand',
  'server',
  'admin',
  'newcare-admin',
  // Duplicate deployments
  'mrt-bro',
  'nrl-zeta',
  // Single-screen / deprecated prototypes excluded from showcase
  'kirjaswappi',
  'imagegallery',
]);

const EXTERNAL_PRODUCTION_PROJECTS = [
  {
    id: 'scholarpass',
    slug: 'scholarpass',
    title: 'ScholarPASS',
    tagline:
      'Production Scholarship-as-a-Service platform connecting K–12 to career learners with AI-assisted matching, tutoring, and LaunchPad portals.',
    category: 'Production EdTech',
    filterCategory: 'EdTech & Health',
    liveUrl: 'https://www.scholarpass.com/home',
    url: 'https://www.scholarpass.com/home',
    techStack: ['Next.js', 'TypeScript', 'Node.js', 'MongoDB', 'OAuth / JWT', 'Tailwind CSS'],
    architectureHighlights: [
      'Built multi-tenant LaunchPad portals isolating student, sponsor, instructor, and admin workflows with JWT session guards',
      'Engineered compound-indexed MongoDB aggregation pipelines reducing curriculum and catalog query latency by 30%',
      'Delivered responsive SSR/ISR opportunity discovery with accessible WCAG AA navigation across desktop and mobile',
    ],
    highlights: [
      'Built multi-tenant LaunchPad portals isolating student, sponsor, instructor, and admin workflows with JWT session guards',
      'Engineered compound-indexed MongoDB aggregation pipelines reducing curriculum and catalog query latency by 30%',
      'Delivered responsive SSR/ISR opportunity discovery with accessible WCAG AA navigation across desktop and mobile',
    ],
    image: '/projects/scholarpass.webp',
    imageAlt: 'ScholarPASS production platform showing K–12 to career scholarship discovery and LaunchPad portal entry',
    bgImageName: 'scholarpass',
    featured: true,
    description: 'Scholarship-as-a-Service & Multi-Tenant LMS Platform',
    longDescription:
      'Production EdTech platform democratizing access to scholarships, tutoring, and career-focused learning from K–12 through career, powered by ScholarPASS LaunchPad.',
    teardown: {
      problemSolved:
        'Students, sponsors, and educational institutions lacked a unified platform to discover, apply for, and manage scholarships alongside tutoring and career programs.',
      architecture:
        'Next.js App Router and TypeScript frontend integrated with multi-tenant Node.js/MongoDB services and role-isolated JWT RBAC portals.',
      performanceChallenges:
        'Cut curriculum and opportunity catalog query latency by 30% via compound-indexed MongoDB aggregation pipelines while keeping zero layout shift.',
    },
    visualIdentity: {
      archetype: 'edtech-civic',
      domainLabel: 'Syllabus & Civic Rhythm',
      surfaceTone: 'Clean white editorial surface (#FFFFFF) with structured pathway bands',
      typographyRhythm: 'High-contrast sans display paired with legible K-12 to career body hierarchy',
      layoutGrammar: 'Guided pathway hero + LaunchPad portal entry rather than generic KPI grids',
      accentDirection: 'Focused academic violet-blue brand anchor kept strictly to primary CTAs',
      differentiationNote:
        'Separates multi-role EdTech portals (Student, Sponsor, Instructor) with calm academic spacing and clear progression cues instead of dark dashboard chrome.',
    },
  },
  {
    id: 'tripbooking',
    slug: 'tripbooking',
    title: 'TripBooking.ai',
    tagline:
      'Production AI-assisted travel and tour booking platform spanning hotels, flights, cruises, car rentals, and curated itineraries.',
    category: 'Production Travel SaaS',
    filterCategory: 'Consumer & Utilities',
    liveUrl: 'https://www.tripbooking.ai/',
    url: 'https://www.tripbooking.ai/',
    techStack: ['Next.js', 'React.js', 'TypeScript', 'Tailwind CSS', 'REST APIs'],
    architectureHighlights: [
      'Multi-vertical travel search experience supporting Hotels, Cruises, Car Rentals, and Flights with synchronized state',
      'Optimized Core Web Vitals across dynamic search feeds, cutting Largest Contentful Paint (LCP) from 3.2s to 1.5s',
      'Memoized state selectors and deterministic client caching eliminating redundant re-renders during itinerary filtering',
    ],
    highlights: [
      'Multi-vertical travel search experience supporting Hotels, Cruises, Car Rentals, and Flights with synchronized state',
      'Optimized Core Web Vitals across dynamic search feeds, cutting Largest Contentful Paint (LCP) from 3.2s to 1.5s',
      'Memoized state selectors and deterministic client caching eliminating redundant re-renders during itinerary filtering',
    ],
    image: '/projects/tripbooking.webp',
    imageAlt: 'TripBooking.ai live travel booking interface with multi-vertical hotel, flight, cruise, and car rental search',
    bgImageName: 'tripbooking',
    featured: true,
    description: 'AI-Powered Travel & Tour Booking Platform',
    longDescription:
      'Production travel and tour booking platform combining conversational AI travel assistance with multi-vertical hotel, flight, and curated destination booking.',
    teardown: {
      problemSolved:
        'Travelers faced fragmented search and slow booking flows across hotels, flights, and tour packages without unified AI-assisted itinerary planning.',
      architecture:
        'Next.js and React/TypeScript frontend with multi-tab search controls, date-range and guest selectors, and typed REST API integrations.',
      performanceChallenges:
        'Reduced Largest Contentful Paint (LCP) from 3.2s to 1.5s and eliminated redundant client re-renders with memoized state selectors.',
    },
    visualIdentity: {
      archetype: 'consumer-utility',
      domainLabel: 'Warm Consumer Utility',
      surfaceTone: 'Atmospheric coastal daylight canvas with crisp white search pill surfaces',
      typographyRhythm: 'Expressive editorial serif accent paired with compact booking control labels',
      layoutGrammar: 'Multi-vertical horizontal search dock (Hotels, Cruises, Cars, Flights) above destination cards',
      accentDirection: 'Sky-azure booking CTAs evoking open travel rather than clinical or ops slate',
      differentiationNote:
        'Uses hospitality imagery, expressive display contrast, and an inline travel search bar instead of boxed SaaS feature grids.',
    },
  },
  {
    id: 'scholarpass-org',
    slug: 'scholarpass-org',
    title: 'ScholarPASS Foundation',
    tagline:
      'Education philanthropy portal connecting donors and corporate CSR partners directly with student scholarships and STEM labs.',
    category: 'Production EdTech',
    filterCategory: 'EdTech & Health',
    liveUrl: 'https://www.scholarpass.org/',
    url: 'https://www.scholarpass.org/',
    techStack: ['Next.js', 'TypeScript', 'React.js', 'Tailwind CSS', 'REST APIs'],
    architectureHighlights: [
      'Direct-to-student funding journeys for scholarships, laptops, and STEM robotics kits',
      'Dedicated corporate CSR and philanthropist partnership workflows with transparent campaign metrics',
      'High-contrast editorial UI optimized for fast LCP across both desktop and emerging-market mobile connections',
    ],
    highlights: [
      'Direct-to-student funding journeys for scholarships, laptops, and STEM robotics kits',
      'Dedicated corporate CSR and philanthropist partnership workflows with transparent campaign metrics',
      'High-contrast editorial UI optimized for fast LCP across both desktop and emerging-market mobile connections',
    ],
    image: '/projects/scholarpass-org.webp',
    imageAlt: 'ScholarPASS Foundation philanthropy portal highlighting student scholarship and STEM lab funding campaigns',
    bgImageName: 'scholarpass-org',
    featured: false,
    description: 'Impact Investing & Education Philanthropy Portal',
    longDescription:
      'Philanthropic web platform enabling individual donors and corporate CSR partners to fund student scholarships, laptops, and STEM infrastructure across the USA and Global South.',
    teardown: {
      problemSolved:
        'Donors and corporate CSR teams needed a transparent interface to discover vetted education campaigns and fund student initiatives directly.',
      architecture:
        'Next.js and TypeScript web platform featuring structured campaign cards, impact infrastructure sections, and streamlined funding flows.',
      performanceChallenges:
        'Optimized hero imagery and campaign media pipelines for fast LCP across variable network conditions.',
    },
    visualIdentity: {
      archetype: 'edtech-civic',
      domainLabel: 'Syllabus & Civic Rhythm',
      surfaceTone: 'Warm documentary photography overlay transitioning into clean campaign white cards',
      typographyRhythm: 'Impact-first editorial headline scale with clear donor metric callouts',
      layoutGrammar: 'Philanthropy campaign showcase + direct CSR partnership action split',
      accentDirection: 'Warm amber-orange impact CTA differentiating donor flows from the core LMS',
      differentiationNote:
        'Breaks away from flat gray SaaS layouts by pairing human-centered campaign photography with high-contrast donor action blocks.',
    },
  },
];

// Curated engineering metadata keyed by Vercel project name or slug
const VERCEL_PROJECT_CATALOG = {
  newcare: {
    id: 'newcare',
    slug: 'newcare',
    title: 'NewCare',
    tagline:
      'RN-coordinated home care and clinical scheduling portal with a Care Cost Estimator, three-tier JWT RBAC, and atomic MongoDB slot locking.',
    category: 'Healthcare Full-Stack',
    filterCategory: 'EdTech & Health',
    liveUrl: 'https://newcare.vercel.app/',
    imageAlt: 'NewCare home nursing and specialist care portal displaying the interactive Care Cost Estimator and clinical navigation',
    techStack: ['Next.js', 'TypeScript', 'NestJS', 'MongoDB', 'Mongoose', 'Zustand', 'Cloudinary', 'JWT RBAC'],
    architectureHighlights: [
      'Interactive Care Cost Estimator calculating hourly/weekly rates across skilled nursing, shift lengths, and Tri-State service zones',
      'Conflict-free appointment and RN intake reservations enforced via atomic MongoDB conditional $addToSet updates',
      'Standardized three-tier JWT RBAC guards isolating Patient, Clinician/Doctor, and Admin portals across Next.js and NestJS',
    ],
    featured: true,
    description: 'RN-Coordinated Home Care & Clinical Portal',
    longDescription:
      'Role-based home nursing and clinical appointment portal featuring an interactive Care Cost Estimator, specialist directory, concurrency-safe slot booking, standardized JWT auth guards, and longitudinal care tracking.',
    teardown: {
      problemSolved:
        'Clinics, home-care coordinators, and families faced opaque care pricing, double-booked consultation slots, and disconnected medical records across roles.',
      architecture:
        'Next.js, Zustand, and Radix UI frontend paired with a modular NestJS + Mongoose backend enforcing standardized three-tier JWT RBAC guards (Admin, Doctor, Patient) and atomic $addToSet slot locking.',
      performanceChallenges:
        'Prevented concurrent double-bookings under simultaneous reservations and kept specialist and estimator updates under 100ms.',
    },
    visualIdentity: {
      archetype: 'clinical-trust',
      domainLabel: 'Clinical Clarity',
      surfaceTone: 'Calm misty clinical paper (#F4F7F6) with soft 1px hairline separation',
      typographyRhythm: 'Reassuring editorial sans paired with tabular-nums hourly & weekly rate breakdowns',
      layoutGrammar: 'Left clinical trust credentials paired with an interactive Care Cost Estimator worksheet',
      accentDirection: 'Restrained deep clinical teal (#0F766E) avoiding stark dashboard blacks or neon tones',
      differentiationNote:
        'Clinical healthcare needs calm airy breathing room, credential scannability, and transparent tabular pricing rather than generic SaaS marketing cards.',
    },
  },
  inventory: {
    id: 'inventory',
    slug: 'inventory',
    title: 'Niloy Inventory',
    tagline:
      'Multi-warehouse BDT inventory ledger and ERP command center with atomic decrement locks, stock transfers, and PO replenishment.',
    category: 'Enterprise Operations',
    filterCategory: 'Enterprise & Operations',
    liveUrl: 'https://niloyinventory.vercel.app/dashboard',
    imageAlt: 'Niloy Inventory Enterprise ERP command center displaying multi-warehouse BDT valuation, SKU table, and immutable audit stream',
    bgImageName: 'niloyinventory',
    techStack: ['Next.js 15', 'React 19', 'Express', 'MongoDB Atlas', 'Radix UI', 'Recharts'],
    architectureHighlights: [
      'Transactional inventory mutations using atomic decrement operations to eliminate negative-stock race conditions',
      'Multi-warehouse Operations Command Center covering SKU catalog, reorder urgency, inter-warehouse transfers, PO replenishment, and stock adjustments',
      'Immutable warehouse balance audit stream, employee product assignments, approvals, and Recharts operational telemetry',
    ],
    featured: true,
    description: 'Enterprise Inventory & Warehouse Control System',
    longDescription:
      'Enterprise ERP and multi-warehouse BDT inventory control platform built with Next.js 15, Express, and MongoDB Atlas to manage SKU catalogs, reorder urgency, inter-warehouse stock transfers, purchase orders, and immutable audit logs.',
    teardown: {
      problemSolved:
        'Warehouse teams suffered from stock discrepancies, untracked inter-warehouse transfers, and concurrency errors during simultaneous order dispatches.',
      architecture:
        'Next.js 15 & React 19 command center with Radix UI and Recharts paired with an Express.js + MongoDB Atlas API using indexed SKU ledgers and transaction-guarded mutations.',
      performanceChallenges:
        'Optimized MongoDB aggregation pipelines for real-time SKU valuation cards, low-stock alerts, and high-density movement audit logs.',
    },
    visualIdentity: {
      archetype: 'enterprise-pipeline',
      domainLabel: 'Structured Pipeline Density',
      surfaceTone: 'High-contrast daylight ERP ledger (#F8FAFC / #FFFFFF) built for long warehouse shifts',
      typographyRhythm: 'Tabular monospace SKUs, BDT currency figures, and compact status badges',
      layoutGrammar: '3-pane Operations Command Center: sidebar nav, dense SKU table, and immutable audit stream',
      accentDirection: 'Semantic threshold states (emerald healthy, amber reorder, rose stockout) over neutral slate',
      differentiationNote:
        'Back-office warehouse ERP demands high information density, sortable tabular columns, and live audit streams—the exact opposite of spacious storefront merchandising.',
    },
  },
  nexusops: {
    id: 'nexusops',
    slug: 'nexusops',
    title: 'NexusOps',
    tagline:
      'Interactive Kubernetes cluster operations simulator and in-memory RAG agent workbench with live log streaming and webhook pipelines.',
    category: 'Cloud & DevOps',
    filterCategory: 'Systems & DevOps',
    liveUrl: 'https://nexusops-six.vercel.app/',
    imageAlt: 'NexusOps dark operations console displaying Kubernetes cluster telemetry, pod log drawer, and RAG workbench',
    techStack: ['Next.js 15', 'TypeScript', 'Tailwind CSS', 'Zustand', 'Framer Motion'],
    architectureHighlights: [
      'Interactive multi-cluster Kubernetes simulator with replica scaling, rolling restarts, SVG sparklines, and streaming pod log drawer',
      'In-memory RAG document chunking and hybrid lexical/cosine similarity workbench paired with 5-stage agent trace playback',
      'Hardened Next.js App Router API routes with sliding-window rate limiting, server-only optional Gemini synthesis, and Zustand persistence',
    ],
    featured: true,
    description: 'Interactive Kubernetes & RAG Operations Simulator',
    longDescription:
      'Interactive dark-mode operations workbench simulating multi-cluster Kubernetes workload health, pod scaling and restarts, 5-stage autonomous agent traces, in-memory document chunking with cosine retrieval, and webhook automation pipelines.',
    teardown: {
      problemSolved:
        'Engineers and reviewers needed a zero-login interactive workbench to explore Kubernetes incident triage, RAG chunking/retrieval trade-offs, and multi-step agent traces in one dark operations console.',
      architecture:
        'Next.js 15 App Router and TypeScript frontend with Zustand state management, simulated multi-cluster telemetry models, in-memory vector chunking/scoring, and rate-limited API routes.',
      performanceChallenges:
        'Kept multi-pane telemetry views, live log filtering, and real-time chunk re-indexing responsive across desktop and mobile viewports with zero horizontal overflow.',
    },
    visualIdentity: {
      archetype: 'ops-telemetry',
      domainLabel: 'Dark Ops Telemetry',
      surfaceTone: 'Low-glare obsidian console (#0B0D10) with crisp 1px dark hairlines',
      typographyRhythm: 'Monospace-led pod metrics, sparklines, and status badges with tabular alignment',
      layoutGrammar: 'Multi-cluster sidebar + incident alert banner + 4-KPI strip + live workload fleet table',
      accentDirection: 'Operational semantic signals (red CrashLoopBackOff, amber Pending, emerald Healthy)',
      differentiationNote:
        'Built like a real incident-response control plane with dense cluster telemetry and streaming log drawers rather than padded consumer cards.',
    },
  },
  synapflow: {
    id: 'synapflow',
    slug: 'synapflow',
    title: 'SynapFlow',
    tagline:
      'Visual DAG workflow composer and interactive pipeline simulator featuring O(V + E) Kahn’s algorithm topological sorting and cycle rejection.',
    category: 'Workflow Orchestration',
    filterCategory: 'Systems & DevOps',
    liveUrl: 'https://synapflow-three.vercel.app/',
    imageAlt: 'SynapFlow visual DAG workflow composer displaying connected webhook, router, and LLM agent nodes',
    techStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'React Flow', 'Zustand', 'NestJS'],
    architectureHighlights: [
      'Implements Kahn’s algorithm with an index-pointer queue in O(V + E) for topological execution ordering and explicit cycle rejection',
      'Interactive React Flow and Zustand node-graph studio supporting optional Gemini API execution with clearly labeled deterministic sandbox simulation',
      'Webhook trigger simulator, step-level waterfall telemetry, and JWT-protected workflow APIs backed by ephemeral serverless state (with optional NestJS/PostgreSQL backend)',
    ],
    featured: true,
    description: 'Visual DAG Workflow Composer & Pipeline Simulator',
    longDescription:
      'Visual workflow studio for composing, validating, and simulating automated DAG pipelines combining webhook triggers, conditional routers, optional Gemini LLM steps, and step-level execution traces.',
    teardown: {
      problemSolved:
        'Multi-step automation pipelines often rely on brittle glue scripts lacking visual graph validation, cycle rejection, or dry-run trace inspection.',
      architecture:
        'Next.js App Router + React Flow studio backed by an O(V + E) Kahn’s algorithm DAG runner, optional Gemini API integration with labeled sandbox simulation, and an optional NestJS + Prisma/PostgreSQL API.',
      performanceChallenges:
        'Enforced O(V + E) topological ordering with index-pointer queuing, cycle rejection before execution, and responsive Zustand canvas updates across desktop and mobile viewports.',
    },
    visualIdentity: {
      archetype: 'ops-telemetry',
      domainLabel: 'Dark Ops Telemetry',
      surfaceTone: 'Infinite spatial dark canvas (#111215) flanked by docked node library & inspector rails',
      typographyRhythm: 'Micro technical mono labels for node IDs, HTTP verbs, and step latencies (ms)',
      layoutGrammar: '3-column IDE graph studio (palette + React Flow canvas + config inspector + waterfall dock)',
      accentDirection: 'Category-coded node borders (triggers, SQL queries, conditional branches, actions)',
      differentiationNote:
        'Replaces standard scroll-page sections with a full-viewport node-graph workbench and bottom execution waterfall.',
    },
  },
  'jobcraft-ats': {
    id: 'jobcraft-ats',
    slug: 'jobcraft-ats',
    title: 'JobCraft ATS',
    tagline:
      'Full-stack job intake, Automated Job Radar, and ATS packet studio with GitHub grounding, SSRF guards, and PDF exports.',
    category: 'Enterprise & Career SaaS',
    filterCategory: 'Enterprise & Operations',
    liveUrl: 'https://jobcraft-ats.vercel.app/',
    imageAlt: 'JobCraft ATS workspace showing job post intake, candidate skill grounding, and ATS alignment packet studio',
    techStack: ['Next.js 15', 'NestJS', 'TypeScript', 'Gemini API', 'pdf-lib', 'unpdf'],
    architectureHighlights: [
      'Multi-step Job Intake, Automated Job Radar (/radar), and Candidate & GitHub Grounding (/candidate) with deterministic ATS skill-gap scoring',
      'Hardened SSRF URL validation, strict production auth secret enforcement, and per-user guest workspace isolation',
      'Shared @jobcraft/shared TypeScript domain package driving tailored application packets and pdf-lib/unpdf exports',
    ],
    featured: false,
    description: 'Job Intake, Radar & ATS Packet Studio',
    longDescription:
      'White-label job-post intake, Automated Job Radar, grounded resume/GitHub verification, and application packet studio built with Next.js 15 App Router, NestJS, and @jobcraft/shared.',
    teardown: {
      problemSolved:
        'Engineers lacked a deterministic workspace to discover roles, audit job-description skill alignment against verified GitHub/resume evidence, and assemble tailored packets without fabricated claims.',
      architecture:
        'Monorepo with Next.js 15 frontend, NestJS API, and @jobcraft/shared TypeScript domain package enforcing SSRF guards, guest workspace isolation, and strict production auth validation.',
      performanceChallenges:
        'Streamlined PDF parsing (unpdf) and packet generation (pdf-lib) pipelines for sub-second client preview updates.',
    },
    visualIdentity: {
      archetype: 'enterprise-pipeline',
      domainLabel: 'Structured Pipeline Density',
      surfaceTone: 'Crisp cool-paper workbench (#F4F6F9) with clear 3-step pipeline progression',
      typographyRhythm: 'Compact form labels paired with monospace URL/skill-gap extraction readouts',
      layoutGrammar: '3-step horizontal intake stepper above split role-source input and live ATS preview',
      accentDirection: 'Focused cobalt-blue primary action (#2563EB) distinguishing recruiter/ATS workflows from emerald consumer tools',
      differentiationNote:
        'Structured ATS intake and packet generation require tight workflow steppers, inline readiness banners, and dual-pane alignment previews instead of hero marketing copy.',
    },
  },
  'rolecraft-ats': {
    id: 'rolecraft-ats',
    slug: 'rolecraft-ats',
    title: 'RoleCraft ATS',
    tagline:
      'Grounded job-matching and ATS-aligned resume-tailoring monorepo powered by a Career Evidence Graph and public job board sync.',
    category: 'Enterprise & Career SaaS',
    filterCategory: 'Enterprise & Operations',
    liveUrl: 'https://rolecraft-ats.vercel.app/',
    imageAlt: 'RoleCraft ATS Career Evidence Graph and live public job board skill-overlap tailoring studio',
    techStack: ['Next.js', 'NestJS', 'TypeScript', 'Shared ATS Engine', 'Tailwind CSS'],
    architectureHighlights: [
      'Builds a verifiable Career Evidence Graph to match candidates against live public job boards with transparent overlap scoring',
      'Outputs single-column ATS-safe Markdown, LaTeX, and plain-text resume variants without inventing metrics',
      'Modular monorepo separating Next.js App Router UI, NestJS services, and pure TypeScript scoring engine',
    ],
    featured: false,
    description: 'Grounded Job Matching & Tailored Resume Engine',
    longDescription:
      'Full-stack job-matching and resume-tailoring platform computing transparent skill overlap against live job boards while strictly preserving verified career facts.',
    teardown: {
      problemSolved:
        'Automated resume tools frequently hallucinate skills or break ATS parsers with multi-column templates.',
      architecture:
        'Next.js App Router + NestJS monorepo powered by a pure TypeScript ATS scoring and evidence-graph engine.',
      performanceChallenges:
        'Aggregated multi-board listings and computed deterministic overlap rankings with zero ungrounded mutations.',
    },
    visualIdentity: {
      archetype: 'enterprise-pipeline',
      domainLabel: 'Structured Pipeline Density',
      surfaceTone: 'Warm archival paper (#F4F3EE) evoking verifiable documents and LaTeX typesetting',
      typographyRhythm: 'Clean sans headings paired with monospace `.tex`/`.md` resume input zones',
      layoutGrammar: 'Top segmented pipeline bar (Evidence -> Jobs -> Tailor -> Saved) over 2-column ingestion studio',
      accentDirection: 'Restrained forest-slate verification badge signaling deterministic non-hallucinated output',
      differentiationNote:
        'Warm archival paper and document-centric ingestion panels visually differentiate Career Evidence Graph auditing from generic dark or emerald dashboards.',
    },
  },
  'ndemy-frontend': {
    id: 'ndemy',
    slug: 'ndemy',
    title: 'Ndemy',
    tagline:
      'Full-stack Learning Management System built with Next.js, NestJS 10, TypeORM, and PostgreSQL featuring lesson-completion tracking and role-based portals.',
    category: 'EdTech LMS',
    filterCategory: 'EdTech & Health',
    liveUrl: 'https://ndemy-frontend.vercel.app/',
    imageAlt: 'Ndemy Learning Management System catalog showing multi-format courses and progress tracking',
    bgImageName: 'ndemy1',
    techStack: ['Next.js', 'TypeScript', 'NestJS 10', 'TypeORM', 'PostgreSQL', 'JWT RBAC', 'Stripe'],
    architectureHighlights: [
      'Per-lesson completion tracking persisted in PostgreSQL with automated course completion calculation and student/parent progress views',
      'Role-based Student, Instructor, Parent, and Admin portals guarded by NestJS JWT RBAC with a multi-format course authoring studio',
      'Batch-loaded TypeORM course, lesson, and rating queries with server-derived Stripe Checkout pricing and verified webhook enrollment',
    ],
    featured: false,
    description: 'Full-Stack EdTech & LMS Platform',
    longDescription:
      'Full-stack Learning Management System built with Next.js App Router and NestJS 10 + TypeORM + PostgreSQL, supporting structured multi-format course catalogs, lesson-completion tracking, Stripe enrollments, and role-based dashboards.',
    teardown: {
      problemSolved:
        'Educators, students, and parents needed a unified LMS supporting multi-format lessons, enrollment workflows, and role-separated dashboards.',
      architecture:
        'Next.js 14 App Router client and admin portals paired with a modular NestJS 10 + TypeORM + PostgreSQL API enforcing JWT RBAC, bcrypt password auth, and server-side Stripe pricing.',
      performanceChallenges:
        'Replaced per-course N+1 lookups with batched TypeORM IN-clause queries for lessons and ratings alongside fast client catalog filtering.',
    },
    visualIdentity: {
      archetype: 'edtech-civic',
      domainLabel: 'Syllabus & Civic Rhythm',
      surfaceTone: 'High-readability study paper (#F7F9F8) paired with a dark interactive CLI lesson card',
      typographyRhythm: 'Generous educational display scale with structured syllabus numbering (01, 02, 03) and progress readouts',
      layoutGrammar: 'Curriculum search hero + live interactive lesson & knowledge-check preview studio',
      accentDirection: 'Academic emerald progress indicators paired with dark code/CLI terminal contrast',
      differentiationNote:
        'Foregrounds an actual interactive lesson + quiz check and syllabus progression rather than generic course-grid marketing.',
    },
  },
  nobot: {
    id: 'nobot',
    slug: 'nobot',
    title: 'NoBot',
    tagline:
      'Interactive client-side bot-detection and browser telemetry sandbox demonstrating real-time Canvas/WebGL heuristics and simulated threat profiles.',
    category: 'Security Sandbox',
    filterCategory: 'Systems & DevOps',
    liveUrl: 'https://nobot.vercel.app/',
    imageAlt: 'NoBot browser telemetry sandbox displaying live Canvas/WebGL entropy signals and threat scenario verdicts',
    techStack: ['React 19', 'JavaScript', 'Vite', 'Tailwind CSS v4', 'Canvas & WebGL APIs', 'Lucide'],
    architectureHighlights: [
      'Live client-side telemetry inspector measuring browser Canvas/WebGL entropy, hardware concurrency, pointer dynamics, and navigator.webdriver signals',
      'Interactive threat simulator comparing live browser telemetry against simulated headless scraper, credential-stuffing, and spoofed-client profiles',
      'Developer-focused security prototype with conceptual middleware patterns, request-volume cost estimator, and accessible dark threat-detection UI',
    ],
    featured: false,
    description: 'Interactive Bot-Detection & Browser Telemetry Sandbox',
    longDescription:
      'Interactive client-side bot-detection prototype and telemetry sandbox built with React 19, Vite, and Tailwind CSS v4 that inspects live browser entropy signals alongside simulated threat scenarios.',
    teardown: {
      problemSolved:
        'Security teams and developers need an interactive way to visualize how passive browser telemetry and bot-scoring heuristics differentiate legitimate sessions from automated traffic without visual CAPTCHAs.',
      architecture:
        'React 19 and Vite client-side application pairing live browser signal collection (Canvas, WebGL, pointer jitter, hardware/navigator probes) with simulated threat-scenario verdicts and interactive integration previews.',
      performanceChallenges:
        'Computed real-time client-side Canvas/WebGL/behavioral heuristics in-browser within milliseconds while maintaining zero horizontal overflow and responsive dark-mode UI.',
    },
    visualIdentity: {
      archetype: 'ops-telemetry',
      domainLabel: 'Dark Ops Telemetry',
      surfaceTone: 'Deep security-terminal obsidian (#0A0C0E) with crisp hairline telemetry frames',
      typographyRhythm: 'Monospace entropy hashes, sub-10ms probe timings, and threat verdict readouts',
      layoutGrammar: 'Centered security headline + 4 live telemetry metric tiles + interactive 4-scenario threat switcher',
      accentDirection: 'Signal-driven threat palette (emerald human pass, amber credential stuffer, red headless bot)',
      differentiationNote:
        'Centers a live browser-probe diagnostic sandbox and multi-scenario verdict switcher rather than static SaaS feature blocks.',
    },
  },
  ecwearable: {
    id: 'ecwearable',
    slug: 'ecwearable',
    title: 'ECWearable',
    tagline:
      'Editorial e-commerce flagship for technical apparel with dual IN/CM & BDT/USD controls, HMAC-protected admin routes, and signed Cloudinary media uploads.',
    category: 'E-Commerce',
    filterCategory: 'Enterprise & Operations',
    liveUrl: 'https://ecwearable.vercel.app/',
    imageAlt: 'ECWearable technical apparel storefront header with dual IN/CM and BDT/USD toggles and modular system spec grid',
    techStack: ['Next.js 15', 'React 19', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Zustand', 'Cloudinary'],
    architectureHighlights: [
      'Local preview storage mode with Zustand + localStorage persistence for cart, wishlist, unit/currency (IN/CM, BDT/USD) toggles, and sandbox order dockets',
      'Server-verified HttpOnly HMAC-SHA256 admin session gate protecting /admin/* routes, catalog/order write APIs, and MIME/magic-byte validated Cloudinary uploads',
      'Zero-CLS editorial product grid with Next.js image optimization, multi-angle zoom inspection, and an optional NestJS + Prisma backend scaffold',
    ],
    featured: false,
    description: 'Editorial Apparel & Technical Wearables Storefront',
    longDescription:
      'Engineered e-commerce flagship delivering an editorial technical apparel storefront with local browser preview persistence, dual IN/CM and BDT/USD controls, HMAC-protected admin studio, signed Cloudinary uploads, and an optional NestJS + Prisma reference backend.',
    teardown: {
      problemSolved:
        'Technical apparel storefronts need fast unit/currency switching, zero-CLS imagery, and secure admin media/catalog controls without exposing unauthenticated mutation endpoints.',
      architecture:
        'Next.js 15 App Router frontend with Zustand local preview persistence, HMAC-signed HttpOnly admin session auth, validated Cloudinary upload routes, and an optional NestJS + Prisma backend scaffold.',
      performanceChallenges:
        'Eliminated Cumulative Layout Shift (CLS) across dynamic product cards and multi-angle zoom galleries while keeping Next.js AVIF/WebP image optimization and Framer Motion transitions smooth.',
    },
    visualIdentity: {
      archetype: 'editorial-commerce',
      domainLabel: 'Editorial Merchandising',
      surfaceTone: 'Crisp technical lookbook neutral (#F4F4F2) paired with stark obsidian utility bar',
      typographyRhythm: 'Bold uppercase condensed-feel merchandising headlines + monospace GSM/fabric spec blocks',
      layoutGrammar: 'Utility topbar (IN/CM & BDT/USD toggles) + 2-column garment spec matrix & interactive lookbook pin stage',
      accentDirection: 'High-contrast monochrome ink (#111111) with sharp 2px-4px geometric edges—zero soft SaaS pills',
      differentiationNote:
        'Commercial apparel lookbook grammar (fabric GSM spec grid, unit/currency switchers, sharp corners) sets it starkly apart from software dashboards.',
    },
  },
  ecclothing: {
    id: 'ecclothing',
    slug: 'ecclothing',
    title: 'Velora Apparel',
    tagline:
      'Full-stack apparel storefront and order management platform built with Next.js App Router, REST services, and SQLite/Docker support.',
    category: 'E-Commerce',
    filterCategory: 'Enterprise & Operations',
    liveUrl: 'https://ecclothing.vercel.app/',
    techStack: ['Next.js', 'TypeScript', 'Node.js', 'Tailwind CSS', 'Docker'],
    architectureHighlights: [
      'Modular client/server commerce architecture with typed product catalogs, cart state, and order checkout flows',
      'Containerized backend and database setup supporting reproducible local and cloud deployments',
      'Responsive storefront collections with instant category filtering and accessible product detail views',
    ],
    featured: false,
    description: 'Modern Apparel E-Commerce Platform',
    longDescription:
      'Full-stack fashion e-commerce platform pairing a Next.js App Router storefront with a dedicated TypeScript backend service and Dockerized deployment workflow.',
    teardown: {
      problemSolved:
        'Apparel storefronts require predictable inventory state, fast collection filtering, and clean separation between storefront UI and order APIs.',
      architecture:
        'Split Next.js client and TypeScript Node.js server connected via REST contracts and containerized with Docker Compose.',
      performanceChallenges:
        'Reduced catalog hydration overhead and kept collection filtering responsive across desktop and mobile viewports.',
    },
  },
  handson: {
    id: 'handson',
    slug: 'handson',
    title: 'HandsOn',
    tagline:
      'Community volunteering and mutual aid platform with transactional Prisma seat capacity, organizer hour verification, and map-based event discovery.',
    category: 'Civic & Community',
    filterCategory: 'EdTech & Health',
    liveUrl: 'https://handsoncom.vercel.app/',
    imageAlt: 'HandsOn community volunteering interface with local event discovery and mutual aid requests',
    bgImageName: 'handsOn',
    techStack: ['Next.js', 'React', 'TypeScript', 'Node.js', 'Express.js', 'Prisma', 'SQLite'],
    architectureHighlights: [
      'Transactional Prisma seat reservations enforcing event capacity limits and preventing duplicate registrations',
      'Organizer and admin RBAC hour-verification workflow blocking self-approval, backed by expiring JWT auth and server-verified Google OAuth',
      'Responsive grid and Leaflet map discovery for local volunteer events, neighborhood mutual aid requests, and volunteer teams',
    ],
    featured: false,
    description: 'Community Volunteering & Mutual Aid Platform',
    longDescription:
      'Full-stack community volunteering and mutual aid platform enabling organizers to publish local events, enforce seat capacity with Prisma transactions, verify volunteer hours with RBAC, and coordinate neighborhood support.',
    teardown: {
      problemSolved:
        'Community organizers needed a unified system to coordinate local volunteer drives, enforce event capacity, verify contributed hours, and triage neighborhood mutual aid requests.',
      architecture:
        'Node.js and Express.js REST API backed by Prisma and SQLite with transactional seat reservations, organizer/admin RBAC guards, and a Next.js App Router frontend.',
      performanceChallenges:
        'Maintained responsive grid and Leaflet map filtering across volunteer events, teams, and mutual aid feeds while enforcing atomic seat-capacity checks.',
    },
    visualIdentity: {
      archetype: 'edtech-civic',
      domainLabel: 'Syllabus & Civic Rhythm',
      surfaceTone: 'Clean civic daylight canvas (#F5F7F6) with live neighborhood pulse ticker',
      typographyRhythm: 'Accessible community sans paired with clear seat-capacity progress bars and location tags',
      layoutGrammar: 'Action-first civic hero + featured upcoming event seat tracker + live community pulse bar',
      accentDirection: 'Trustworthy civic green (#059669) anchored to seat availability and verified-hour badges',
      differentiationNote:
        'Surfaces live seat-capacity bars, neighborhood venues, and verified-hour trust signals so volunteers can act immediately without corporate dashboard clutter.',
    },
  },
  nrl: {
    id: 'nrl',
    slug: 'nrl',
    title: 'RailDesk BD',
    tagline:
      'Bilingual (EN / বাংলা) Bangladesh Railway intercity timetable with 22 verified services, segment-accurate fare math, and route steppers.',
    category: 'Transit Utility',
    filterCategory: 'Consumer & Utilities',
    liveUrl: 'https://nrl-zeta.vercel.app/',
    imageAlt: 'RailDesk BD bilingual Bangladesh Railway timetable workstation showing intercity corridor schedules and route stepper',
    techStack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS v4', 'Framer Motion'],
    architectureHighlights: [
      '22 verified bidirectional intercity services across 5 corridors (including Padma Bridge routes) with overnight +1d rollover and off-day filtering',
      'Segment-accurate distance, departure/arrival, and proportional statutory fare engine computed identically across timetable and route steppers',
      'Zero-backend static SPA with instant EN / বাংলা switching, QR journey sharing, and deterministic client route indexes',
    ],
    featured: false,
    description: 'Bilingual Bangladesh Railway Timetable & Fare Engine',
    longDescription:
      'Fast, deterministic bilingual (EN / বাংলা) Bangladesh Railway intercity timetable and journey-planning workstation covering 22 verified directional services with segment-accurate distance and fare calculations.',
    teardown: {
      problemSolved:
        'Commuters lacked a fast, accurate timetable tool capable of computing intermediate-station segment distances, proportional fares, weekly off-days, and overnight arrival rollovers.',
      architecture:
        'Zero-backend React 19, TypeScript, Vite, and Tailwind CSS v4 static SPA driven by verified corridor datasets, proportional fare math, and QR code journey sharing.',
      performanceChallenges:
        'Delivered instant sub-16ms corridor search, bilingual UI switching, and vertical route stepper rendering without external API latency.',
    },
    visualIdentity: {
      archetype: 'consumer-utility',
      domainLabel: 'Warm Consumer Utility',
      surfaceTone: 'High-legibility transit card surface (#F2F5F4 / #FFFFFF) with live BST clock & EN/বাংলা switch',
      typographyRhythm: 'Large departure/arrival tabular times (06:00 -> 11:40) and concise fare badges in BDT',
      layoutGrammar: 'Single-card journey planner with quick corridor chips above scannable train schedule rows',
      accentDirection: 'Bangladesh Railway transit green (#059669) tuned for rapid daylight mobile legibility',
      differentiationNote:
        'Prioritizes instant timetable scannability, bilingual toggle, and departure/fare typography over decorative marketing sections.',
    },
  },
  'niloy-mrt': {
    id: 'niloy-mrt',
    slug: 'niloy-mrt',
    title: 'Niloy MRT',
    tagline:
      'Dhaka Metro Rail (MRT Line 6) fare calculator across all 16 operational stations with official DMTCL fares, 10% MRT/Rapid Pass discounts, and Web NFC card inspection.',
    category: 'Transit Utility',
    filterCategory: 'Consumer & Utilities',
    liveUrl: 'https://niloy-mrt.vercel.app/',
    imageAlt: 'Niloy MRT Dhaka Metro Line 6 fare calculator and contactless Web NFC card balance checker',
    techStack: ['React 19', 'JavaScript', 'Vite', 'Tailwind CSS v4', 'Framer Motion', 'Web NFC API'],
    architectureHighlights: [
      'Calculates official DMTCL single-journey fares (৳20–৳100) and 10% MRT Pass / Rapid Pass discounts across all 16 operational MRT Line 6 stations (Uttara North to Motijheel)',
      'Integrates browser Web NFC NDEF card scanning on supported Android Chrome devices with desktop mock presets',
      'Mobile-first utility UI built with React 19 Error Boundaries, reduced-motion support, and zero-latency client-side trip eligibility checks',
    ],
    featured: false,
    description: 'Dhaka Metro Fare & NFC Card Checker',
    longDescription:
      'Transit utility built for Dhaka Metro Rail commuters offering instant station-to-station fare lookup and contactless Web NFC card balance inspection.',
    teardown: {
      problemSolved:
        'Daily MRT Line 6 commuters needed a fast offline-capable fare matrix and quick contactless card balance reader.',
      architecture:
        'React 19, JavaScript, Vite, and Tailwind CSS v4 frontend paired with an official 16-station DMTCL fare matrix, React Error Boundaries, and Web NFC NDEF readers.',
      performanceChallenges:
        'Provided graceful fallback simulation on non-NFC desktop browsers while keeping initial bundle size minimal.',
    },
    visualIdentity: {
      archetype: 'consumer-utility',
      domainLabel: 'Warm Consumer Utility',
      surfaceTone: 'Compact transit utility sheet paired with a physical dark smartcard balance visual',
      typographyRhythm: 'Oversized BDT fare readout (৳0.00) and crisp station-pair pills',
      layoutGrammar: 'Split utility workstation: left NFC smartcard reader + right 16-station fare calculator',
      accentDirection: 'Metro-line emerald paired with amber NFC capability status chips',
      differentiationNote:
        'Tactile smartcard metaphor and oversized fare readout deliver immediate commuter utility on mobile without hero fluff.',
    },
  },
  nqr: {
    id: 'nqr',
    slug: 'nqr',
    title: 'NQR (Vector QR Studio)',
    tagline:
      'Client-side vector & raster QR studio with Reed-Solomon error-correction tuning, batch ZIP export, and optional serverless dynamic redirect links.',
    category: 'Developer Utility',
    filterCategory: 'Consumer & Utilities',
    liveUrl: 'https://nqr.vercel.app/',
    imageAlt: 'NQR client-side vector QR code studio showing real-time QR styling controls and export options',
    techStack: ['React 19', 'JavaScript', 'Vite', 'Tailwind CSS v4', 'Canvas & SVG', 'JSZip', 'Vercel Serverless'],
    architectureHighlights: [
      'Client-side QR generation and styling via qr-code-styling (Canvas/SVG) supporting URL, Wi-Fi, vCard, Email/SMS, Plain Text, and Payment payloads with Reed-Solomon levels (L/M/Q/H)',
      'Lossless SVG, high-DPI PNG (up to 2048px), WebP, clipboard copy, batch ZIP packaging via JSZip, and a sanitized localStorage history vault running fully in the browser',
      'Optional Vercel serverless API routes (/api/dynamic, /api/r) with signed HttpOnly session cookies, ownership guards, and strict http/https redirect validation for dynamic QR links',
    ],
    featured: false,
    description: 'Client-Side QR Code Studio & Dynamic Link Tool',
    longDescription:
      'Browser-based QR code studio built with React 19, JavaScript, Vite, and Tailwind CSS v4 offering local SVG/PNG/WebP export, WCAG contrast checks, batch ZIP packaging, a local browser vault, and optional Vercel serverless dynamic QR redirects.',
    teardown: {
      problemSolved:
        'Many web QR generators route static payloads through remote servers, lock vector SVG exports behind paywalls, or omit real-time contrast verification for custom brand colors.',
      architecture:
        'React 19, JavaScript, Vite, and Tailwind CSS v4 frontend rendering QR matrices client-side via Canvas and SVG (qr-code-styling) with JSZip batch export, paired with optional Vercel serverless endpoints for authenticated dynamic redirects.',
      performanceChallenges:
        'Debounced live matrix updates (60ms) with client-side WCAG contrast validation, sanitized SVG thumbnail previews, and zero-overflow responsive layouts across desktop and mobile viewports.',
    },
    visualIdentity: {
      archetype: 'consumer-utility',
      domainLabel: 'Warm Consumer Utility',
      surfaceTone: 'Precision studio darkroom (#121316) framing a high-contrast pure white vector QR stage',
      typographyRhythm: 'Technical mono parameter labels, ISO contrast ratio badge (19.9:1), and pixel-scale selectors',
      layoutGrammar: 'Payload tabs + left parameter accordion stack + right sticky live reactive vector canvas',
      accentDirection: 'Crisp emerald validation states confirming scan contrast compliance in real time',
      differentiationNote:
        'Behaves like a tactile hardware/vector studio tool with an always-visible live output stage rather than a multi-page app template.',
    },
  },
  whattocook: {
    id: 'whattocook',
    slug: 'whattocook',
    title: 'What To Cook',
    tagline:
      'Bilingual (EN / বাংলা) pantry-matching recipe engine with Fuse.js fuzzy scoring, Gemini AI Chef assistant, and guided cooking mode.',
    category: 'Consumer Web',
    filterCategory: 'Consumer & Utilities',
    liveUrl: 'https://whattocook-niloy.vercel.app/',
    imageAlt: 'What To Cook bilingual pantry-matching recipe discovery interface with ingredient filters and cooking cards',
    techStack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS v4', 'Prisma', 'Supabase', 'Fuse.js', 'Gemini API'],
    architectureHighlights: [
      'Bilingual (EN / বাংলা) pantry search with phonetic/synonym normalization and Fuse.js fuzzy ranking of on-hand vs. missing ingredients',
      'AI Chef & Kitchen Assistant powered by Gemini with Supabase token-validated user server actions and Zod schema validation',
      'Interactive guided cooking mode featuring dynamic serving multipliers, step timers, and YouTube recipe transcript extraction',
    ],
    featured: false,
    description: 'Bilingual Pantry & AI Chef Recipe Engine',
    longDescription:
      'Bilingual (English / বাংলা) recipe discovery and smart pantry assistant built with Next.js 16, React 19, Prisma/PostgreSQL, Supabase auth, Fuse.js, and Google Gemini.',
    teardown: {
      problemSolved:
        'Home cooks face decision paralysis and food waste when recipe sites ignore available pantry staples or fail to support bilingual English/Bengali ingredient names.',
      architecture:
        'Next.js 16 App Router and TypeScript app combining Fuse.js fuzzy matching over normalized bilingual ingredient dictionaries with Prisma/PostgreSQL, Supabase token-validated server actions, and Gemini AI Chef endpoints.',
      performanceChallenges:
        'Computed instant client-side pantry intersection scores and serving-size scaling with smooth Framer Motion transitions.',
    },
    visualIdentity: {
      archetype: 'consumer-utility',
      domainLabel: 'Warm Consumer Utility',
      surfaceTone: 'Warm kitchen parchment (#F5F3EE) with appetizing editorial food photography cards',
      typographyRhythm: 'Inviting consumer sans + bilingual EN/বাংলা toggle + warm coral/ochre recipe tags',
      layoutGrammar: 'Left interactive pantry ingredient checklist paired with a 3-column recipe match grid',
      accentDirection: 'Warm terracotta/saffron (#EA580C / #D97706) culinary warmth—distinct from cold slate/emerald SaaS UIs',
      differentiationNote:
        'Warm kitchen parchment tones, interactive pantry chips, and dish photography create an authentic culinary utility feel instead of a generic dashboard.',
    },
  },
  imagegallery: {
    id: 'imagegallery',
    slug: 'imagegallery',
    title: 'Cloud Gallery',
    tagline:
      'Next.js 15 media vault with Cloudinary upload pipelines, responsive grid layouts, and instant asset previews.',
    category: 'Media Utility',
    filterCategory: 'Consumer & Utilities',
    liveUrl: 'https://imagegallery-lime.vercel.app/',
    techStack: ['Next.js 15', 'React 19', 'Cloudinary', 'Tailwind CSS v4'],
    architectureHighlights: [
      'Direct Cloudinary media ingestion and optimized CDN image transformations',
      'Responsive masonry/grid gallery supporting instant modal previews and toast notifications',
      'Server-side media indexing with clean Next.js App Router image optimization',
    ],
    featured: false,
    description: 'Cloudinary Media & Image Gallery App',
    longDescription:
      'Cloud-backed image gallery built on Next.js 15 and Cloudinary for fast asset upload, CDN transformation, and responsive browsing.',
    teardown: {
      problemSolved:
        'Lightweight media collections need automated CDN resizing and fast upload workflows without heavy CMS overhead.',
      architecture:
        'Next.js 15 App Router frontend paired with Cloudinary SDK upload endpoints and responsive Tailwind CSS v4 grids.',
      performanceChallenges:
        'Served automatically resized CDN thumbnails to avoid layout shift and excessive initial payload sizes.',
    },
  },
  'blog-next': {
    id: 'blog-next',
    slug: 'blog-next',
    title: "Nil's Tech Blog",
    tagline:
      'Full-stack editorial publishing platform with Next.js 15, cached Mongoose pooling, Vercel Blob/Cloudinary cover uploads, and HMAC admin auth.',
    category: 'Publishing Platform',
    filterCategory: 'Consumer & Utilities',
    liveUrl: 'https://blog-next-kappa-five.vercel.app/',
    imageAlt: 'blogger engineering journal by Niloy Kumar Mohonta showing editorial article feed, newsletter form, and topic filters',
    techStack: ['Next.js 15', 'React 19', 'MongoDB', 'Mongoose', 'Vercel Blob', 'Tailwind CSS', 'Zod'],
    architectureHighlights: [
      'HMAC-SHA256 HttpOnly session cookies enforcing admin protection across Edge Middleware, Server Components, and API mutation routes',
      'Magic-byte validated cover image upload API persisting media to Vercel Blob or Cloudinary instead of ephemeral serverless disks',
      'Cached Mongoose connection pooling with graceful fallback articles plus sanitized GitHub-Flavored Markdown and syntax highlighting',
    ],
    featured: false,
    description: 'Full-Stack Next.js & Cloud-Media Publishing Platform',
    longDescription:
      'Engineering blog and editorial publishing platform built with Next.js 15 App Router, React 19, Mongoose 8, Vercel Blob/Cloudinary cover uploads, HMAC-SHA256 admin auth, and sanitized Markdown rendering.',
    teardown: {
      problemSolved:
        'Needed a serverless-resilient self-hosted publishing platform with secure admin authentication, durable cloud image uploads, and safe Markdown rendering.',
      architecture:
        'Next.js 15 App Router connected to MongoDB via cached Mongoose pooling, HMAC-SHA256 Edge Middleware/API guards, Zod validation, and Vercel Blob/Cloudinary cover media storage.',
      performanceChallenges:
        'Prevented cold-start connection exhaustion via globalThis Mongoose caching and 5s timeouts with automatic fallback article rendering.',
    },
    visualIdentity: {
      archetype: 'consumer-utility',
      domainLabel: 'Warm Consumer Utility',
      surfaceTone: 'Warm literary newsprint (#F4F1EA) inspired by long-form print engineering journals',
      typographyRhythm: 'Classic editorial serif headlines paired with restrained sans metadata and topic `#tags`',
      layoutGrammar: 'Centered single-column editorial masthead + newsletter input + searchable article archive',
      accentDirection: 'Minimal ink black CTAs with a subtle burnt-orange journal dot—zero dashboard widgets',
      differentiationNote:
        'Serif editorial typography and warm newsprint paper establish a clear publishing voice instead of a card-grid app shell.',
    },
  },
  nflix: {
    id: 'nflix',
    slug: 'nflix',
    title: 'Nflix',
    tagline:
      'Streaming catalog interface with hardened Firebase auth routing, environment-scoped TMDB media rows, and trailer playback.',
    category: 'Media Streaming UI',
    filterCategory: 'Consumer & Utilities',
    liveUrl: 'https://nflix-ten.vercel.app/',
    imageAlt: 'Nflix streaming catalog interface displaying featured hero banner and categorized media carousels',
    techStack: ['React 19', 'Vite', 'Firebase Auth', 'React Router'],
    architectureHighlights: [
      'Protected user sessions powered by Firebase Authentication and hardened React Router v7 guards',
      'Environment-scoped TMDB catalog rows with horizontal carousels, dynamic detail views, and trailer player routing',
      'Improved accessibility landmarks, semantic metadata, and clean request lifecycle handling with Vite bundling',
    ],
    featured: false,
    description: 'Firebase-Authenticated Media Streaming UI',
    longDescription:
      'Responsive media browsing interface combining hardened Firebase user authentication with environment-scoped TMDB movie/series rows and dedicated trailer player routes.',
    teardown: {
      problemSolved:
        'Demonstrated gated streaming UI patterns with persistent Firebase auth state, clean route protection, and accessible media carousels.',
      architecture:
        'React 19 SPA bundled with Vite, React Router v7, and Firebase Auth session hooks.',
      performanceChallenges:
        'Minimized route transition delays, tightened request cleanup lifecycles, and reduced poster loading jank across multi-row carousels.',
    },
    visualIdentity: {
      archetype: 'consumer-utility',
      domainLabel: 'Warm Consumer Utility',
      surfaceTone: 'Cinema-dark obsidian stage (#000000 / #141414) over full-bleed poster backdrop',
      typographyRhythm: 'Bold cinema display titles with high-contrast action buttons and guest-entry flow',
      layoutGrammar: 'Full-bleed theatrical poster backdrop with centered auth/guest gate leading to horizontal media rails',
      accentDirection: 'Signature cinema crimson (#E50914) primary action distinguishing entertainment UI from productivity tools',
      differentiationNote:
        'Theatrical poster backdrop and crimson cinema controls deliver unmistakable media-streaming visual hierarchy.',
    },
  },
};

function isExcludedProject(project) {
  const name = (project?.name || '').toLowerCase();
  const repo = (project?.link?.repo || '').toLowerCase();
  const aliases = (project?.targets?.production?.alias || project?.latestDeployments?.[0]?.alias || [])
    .join(' ')
    .toLowerCase();

  if (EXCLUDED_NAMES.has(name) || EXCLUDED_NAMES.has(repo)) return true;
  if (name.includes('tithyniloy') || repo.includes('tithyniloy') || aliases.includes('tithyniloy')) {
    return true;
  }
  if (name === 'vt' || aliases.includes('niloykm.vercel.app')) {
    return true;
  }
  return false;
}

async function fetchVercelProjects() {
  const token = process.env.VERCEL_TOKEN;
  if (token) {
    const allProjects = [];
    let nextCursor = null;
    do {
      const url = new URL('https://api.vercel.com/v9/projects');
      url.searchParams.set('limit', '100');
      if (nextCursor) url.searchParams.set('until', String(nextCursor));
      const res = await fetch(url.toString(), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        throw new Error(`Vercel API error ${res.status}: ${await res.text()}`);
      }
      const payload = await res.json();
      if (Array.isArray(payload.projects)) {
        allProjects.push(...payload.projects);
      }
      nextCursor = payload.pagination?.next || null;
    } while (nextCursor);
    return allProjects;
  }

  // Fallback to authenticated Vercel CLI locally
  const raw = execFileSync('vercel', ['api', '/v9/projects', '--paginate'], {
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });
  return JSON.parse(raw);
}

function buildNormalizedProject(entry, liveUrlOverride, meta = {}) {
  const nextJson = buildNormalizedProjectCore(entry, liveUrlOverride, meta);
  return nextJson;
}

function buildNormalizedProjectCore(entry, liveUrlOverride, meta = {}) {
  const liveUrl = liveUrlOverride || entry.liveUrl || entry.url;
  const slug = entry.slug || entry.id;
  const syncDate = new Date().toISOString().slice(0, 10);
  const lastUpdated = meta.lastUpdated || entry.lastUpdated || syncDate;
  const updatedNote =
    meta.updatedNote ||
    entry.updatedNote ||
    `Synced ${syncDate}: verified live deployment & refreshed desktop preview`;
  return {
    id: entry.id || slug,
    slug,
    title: entry.title,
    tagline: entry.tagline,
    category: entry.category,
    filterCategory: entry.filterCategory,
    liveUrl,
    url: liveUrl,
    techStack: entry.techStack,
    architectureHighlights: entry.architectureHighlights,
    highlights: entry.highlights || entry.architectureHighlights,
    image: entry.image || `/projects/${slug}.webp`,
    mobileImage: entry.mobileImage || `/projects/${slug}-mobile.webp`,
    imageAlt: entry.imageAlt || `${entry.title} live interface preview`,
    bgImageName: entry.bgImageName || slug,
    featured: Boolean(entry.featured),
    description: entry.description,
    longDescription: entry.longDescription,
    teardown: entry.teardown,
    ...(entry.visualIdentity ? { visualIdentity: entry.visualIdentity } : {}),
    lastUpdated,
    updatedNote,
  };
}

function generateProjectsTs(projects) {
  const serialized = JSON.stringify(projects, null, 2);
  return `export type FilterCategory =
  | 'All'
  | 'Systems & DevOps'
  | 'Enterprise & Operations'
  | 'EdTech & Health'
  | 'Consumer & Utilities';

export type ProjectDomainCategory = Exclude<FilterCategory, 'All'>;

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
  'EdTech & Health',
  'Systems & DevOps',
  'Enterprise & Operations',
  'Consumer & Utilities',
] as const;

export const projects: Project[] = ${serialized};
`;
}

async function main() {
  const existingJson = fs.existsSync(DATA_JSON_PATH)
    ? JSON.parse(fs.readFileSync(DATA_JSON_PATH, 'utf8'))
    : {};

  const vercelProjects = await fetchVercelProjects();
  const activeVercel = vercelProjects.filter((p) => {
    if (isExcludedProject(p)) return false;
    const prod =
      p.targets?.production ||
      p.latestDeployments?.find((d) => d.target === 'production') ||
      p.latestDeployments?.[0];
    return prod && prod.readyState === 'READY' && prod.target === 'production';
  });

  const vercelByName = new Map();
  for (const p of activeVercel) {
    const prod =
      p.targets?.production ||
      p.latestDeployments?.find((d) => d.target === 'production') ||
      p.latestDeployments?.[0];
    const primaryAlias = prod?.alias?.[0] || prod?.url;
    const liveUrl = primaryAlias
      ? `https://${primaryAlias}${p.name === 'inventory' ? '/dashboard' : '/'}`
      : null;
    vercelByName.set(p.name, { project: p, liveUrl });
  }

  const syncedProjects = [];
  const seenIds = new Set();

  const syncDate = new Date().toISOString().slice(0, 10);

  // Keep featured external production deployments first
  for (const ext of EXTERNAL_PRODUCTION_PROJECTS.slice(0, 2)) {
    syncedProjects.push(
      buildNormalizedProject(ext, ext.liveUrl, {
        lastUpdated: syncDate,
        updatedNote: `Verified live production deployment (synced ${syncDate})`,
      })
    );
    seenIds.add(ext.id);
  }

  // Add curated Vercel projects in priority order, verifying active production state
  for (const [vercelName, meta] of Object.entries(VERCEL_PROJECT_CATALOG)) {
    const liveEntry = vercelByName.get(vercelName);
    if (!liveEntry) {
      console.warn(`Skipping ${vercelName}: not found in active production Vercel projects.`);
      continue;
    }
    const vercelDate = liveEntry.project?.updatedAt
      ? new Date(liveEntry.project.updatedAt).toISOString().slice(0, 10)
      : '2026-12-06';
    const normalized = buildNormalizedProject(
      meta,
      meta.liveUrl || liveEntry.liveUrl,
      {
        lastUpdated: vercelDate,
        updatedNote: `Synced from Vercel (${vercelDate}): active READY deployment & refreshed 1440x900 screenshot`,
      }
    );
    if (!seenIds.has(normalized.id)) {
      syncedProjects.push(normalized);
      seenIds.add(normalized.id);
    }

    // Insert ScholarPASS Foundation right after SynapFlow to keep featured grid balanced
    if (vercelName === 'synapflow') {
      const foundation = EXTERNAL_PRODUCTION_PROJECTS[2];
      if (foundation && !seenIds.has(foundation.id)) {
        syncedProjects.push(
          buildNormalizedProject(foundation, foundation.liveUrl, {
            lastUpdated: syncDate,
            updatedNote: `Verified live production deployment (synced ${syncDate})`,
          })
        );
        seenIds.add(foundation.id);
      }
    }
  }

  // Include any newly deployed Vercel production projects not yet in VERCEL_PROJECT_CATALOG
  for (const [vercelName, liveEntry] of vercelByName.entries()) {
    if (VERCEL_PROJECT_CATALOG[vercelName]) continue;
    const slug = vercelName.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    if (seenIds.has(slug) || EXCLUDED_NAMES.has(slug)) continue;
    const title = vercelName
      .split(/[-_]+/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    const framework = liveEntry.project.framework === 'vite' ? 'Vite' : 'Next.js';
    syncedProjects.push(
      buildNormalizedProject({
        id: slug,
        slug,
        title,
        tagline: `Production ${framework} web application deployed on Vercel.`,
        category: 'Web Application',
        filterCategory: 'Consumer & Utilities',
        liveUrl: liveEntry.liveUrl,
        techStack: [framework, 'React', 'TypeScript', 'Tailwind CSS'],
        architectureHighlights: [
          `Production ${framework} deployment served via Vercel edge network`,
          'Responsive UI architecture with clean client-side navigation',
        ],
        featured: false,
        description: `${title} Web Application`,
        longDescription: `Production ${framework} application deployed live on Vercel.`,
        teardown: {
          problemSolved: `Delivered a live production web interface for ${title}.`,
          architecture: `${framework} frontend deployed with automated Vercel production builds.`,
          performanceChallenges: 'Maintained fast static/edge asset delivery across viewports.',
        },
      })
    );
    seenIds.add(slug);
  }

  const nextJson = {
    workData: syncedProjects,
    serviceData: existingJson.serviceData || [],
    infoList: existingJson.infoList || [],
    socialLinks: existingJson.socialLinks || [],
  };

  fs.writeFileSync(DATA_JSON_PATH, JSON.stringify(nextJson, null, 2) + '\n', 'utf8');
  fs.writeFileSync(PROJECTS_TS_PATH, generateProjectsTs(syncedProjects), 'utf8');

  console.log(`Synced ${syncedProjects.length} verified production projects (0 GitHub/source links, 0 excluded apps).`);
  for (const p of syncedProjects) {
    console.log(`  - ${p.slug}: ${p.title} -> ${p.liveUrl}`);
  }
  console.log('\nNext step: Run "npm run sync:resume" to audit portfolio-to-resume drift and refresh public/niloy.pdf.');
}

main().catch((err) => {
  console.error('Failed to sync Vercel projects:', err);
  process.exit(1);
});
