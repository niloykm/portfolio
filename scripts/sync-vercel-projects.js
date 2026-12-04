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
  },
];

// Curated engineering metadata keyed by Vercel project name or slug
const VERCEL_PROJECT_CATALOG = {
  newcare: {
    id: 'newcare',
    slug: 'newcare',
    title: 'NewCare',
    tagline:
      'Clinical care coordination portal with three-tier JWT RBAC and transactional PostgreSQL slot locking to prevent double bookings.',
    category: 'Healthcare Full-Stack',
    filterCategory: 'EdTech & Health',
    liveUrl: 'https://newcare.vercel.app/',
    techStack: ['Next.js', 'TypeScript', 'NestJS', 'PostgreSQL', 'JWT RBAC', 'Playwright'],
    architectureHighlights: [
      'Conflict-free doctor appointment reservations enforced via PostgreSQL transactional constraints',
      'Strict three-tier RBAC guards isolating Patient, Doctor, and Administrative clinical dashboards',
      'Longitudinal patient medical history ledger with verified digital prescription indexing and Playwright E2E coverage',
    ],
    featured: true,
    description: 'Healthcare Appointment & Clinical Portal',
    longDescription:
      'Role-based healthcare appointment booking and patient record portal featuring doctor schedule discovery, concurrency-safe slot booking, and longitudinal medical history tracking.',
    teardown: {
      problemSolved:
        'Clinics and patients faced fragmented consultation scheduling, double-booked time slots, and disconnected medical histories across roles.',
      architecture:
        'Modular NestJS backend with three-tier JWT RBAC guards (Admin, Doctor, Patient) backed by transactional PostgreSQL slot constraints.',
      performanceChallenges:
        'Prevented concurrent double-bookings under simultaneous reservations and kept specialty filtering under 100ms.',
    },
  },
  inventory: {
    id: 'inventory',
    slug: 'inventory',
    title: 'Niloy Inventory',
    tagline:
      'Enterprise SKU telemetry and multi-location warehouse inventory platform with atomic decrement locks and audit trails.',
    category: 'Enterprise Operations',
    filterCategory: 'Enterprise & Operations',
    liveUrl: 'https://niloyinventory.vercel.app/dashboard',
    bgImageName: 'niloyinventory',
    techStack: ['Next.js 15', 'React 19', 'Node.js', 'Express', 'MongoDB Atlas', 'Radix UI'],
    architectureHighlights: [
      'Transactional inventory mutations using atomic decrement operations to eliminate negative-stock race conditions',
      'End-to-end warehouse ledger covering purchase orders, stock transfers, employee assignments, and audit logs',
      'Real-time replenishment threshold alerts and indexed SKU aggregation queries across multi-location hubs',
    ],
    featured: true,
    description: 'Enterprise Inventory & Warehouse Control System',
    longDescription:
      'Comprehensive warehouse and stock control platform engineered to track inventory items, product assignments, purchase orders, transfers, and automated audit logs across multi-location hubs.',
    teardown: {
      problemSolved:
        'Warehouse teams suffered from stock discrepancies, untracked internal transfers, and concurrency errors during simultaneous order dispatches.',
      architecture:
        'Next.js 15 & React 19 dashboard paired with an Express.js and MongoDB Atlas API using indexed SKU ledgers and transaction-guarded mutations.',
      performanceChallenges:
        'Optimized MongoDB aggregation pipelines for real-time SKU telemetry cards, rendering large movement logs smoothly.',
    },
  },
  nexusops: {
    id: 'nexusops',
    slug: 'nexusops',
    title: 'NexusOps',
    tagline:
      'Multi-cloud Kubernetes telemetry plane and pgvector RAG workflow control surface engineered for real-time cluster observability.',
    category: 'Cloud & DevOps',
    filterCategory: 'Systems & DevOps',
    liveUrl: 'https://nexusops-six.vercel.app/',
    techStack: ['Next.js 15', 'TypeScript', 'Tailwind CSS', 'Zustand', 'Prometheus OTel'],
    architectureHighlights: [
      'Continuous multi-cluster telemetry streaming with 60fps SVG saturation gauges and failover alerts',
      'Sub-50ms pgvector RAG semantic pipeline explorer with live execution tracing',
      'Client-side node topology layout with batched requestAnimationFrame updates to keep the main thread responsive',
    ],
    featured: true,
    description: 'Kubernetes Telemetry & RAG Control Plane',
    longDescription:
      'High-performance cloud telemetry and AI orchestration platform enabling real-time cluster health monitoring, live vector index exploration, and container pipeline telemetry.',
    teardown: {
      problemSolved:
        'Platform engineers needed a single low-latency control surface to inspect distributed container telemetry alongside RAG pipeline execution traces.',
      architecture:
        'Next.js 15 App Router frontend with Zustand state stores, Prometheus/OTel metric parsers, and pgvector similarity inspection views.',
      performanceChallenges:
        'Eliminated UI thread jank by batching high-frequency metric updates with requestAnimationFrame and virtualizing cluster node lists.',
    },
  },
  synapflow: {
    id: 'synapflow',
    slug: 'synapflow',
    title: 'SynapFlow',
    tagline:
      'Visual DAG workflow composer and webhook dispatch engine featuring O(V + E) Kahn’s algorithm cycle validation.',
    category: 'Workflow Orchestration',
    filterCategory: 'Systems & DevOps',
    liveUrl: 'https://synapflow-three.vercel.app/',
    techStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'DAG Kahn Engine', 'Gemini API'],
    architectureHighlights: [
      'Implements Kahn’s Algorithm in O(V + E) for strict topological execution ordering and proactive cycle detection',
      'Structured LLM reasoning orchestrator with deterministic simulation fallback states',
      'Asynchronous webhook dispatch queue with retry backoff policies and step-level trace inspection',
    ],
    featured: true,
    description: 'Visual DAG Workflow & Webhook Engine',
    longDescription:
      'Multi-tenant visual workflow composer allowing engineering teams to design, simulate, and deploy automated pipelines combining HTTP webhooks, LLM agents, and conditional routers.',
    teardown: {
      problemSolved:
        'Multi-step automation pipelines often rely on brittle glue scripts lacking visual verification, cycle prevention, or dry-run simulation.',
      architecture:
        'Topological DAG engine built on Kahn’s Algorithm paired with structured LLM clients and deterministic execution traces.',
      performanceChallenges:
        'Prevented cyclic deadlocks during interactive graph editing via proactive validation and sub-10ms canvas state updates.',
    },
  },
  'jobcraft-ats': {
    id: 'jobcraft-ats',
    slug: 'jobcraft-ats',
    title: 'JobCraft ATS',
    tagline:
      'Full-stack job intake and ATS alignment workspace with SSRF-guarded URL parsing, gap breakdown, and PDF packet generation.',
    category: 'Enterprise & Career SaaS',
    filterCategory: 'Enterprise & Operations',
    liveUrl: 'https://jobcraft-ats.vercel.app/',
    techStack: ['Next.js 15', 'NestJS', 'TypeScript', 'Gemini API', 'pdf-lib', 'Tailwind CSS'],
    architectureHighlights: [
      'Ingests pasted job descriptions and URLs with SSRF URL validation and deterministic skill-gap scoring',
      'Generates tailored application packets and ATS-compliant PDF exports using pdf-lib and unpdf',
      'Shared TypeScript domain package enforcing strict schema contracts between Next.js and NestJS',
    ],
    featured: false,
    description: 'Job Intake & ATS Alignment Studio',
    longDescription:
      'Full-stack job-post intake and application packet studio combining Next.js App Router, NestJS, and a shared TypeScript verification package for grounded ATS gap analysis.',
    teardown: {
      problemSolved:
        'Engineers lacked a deterministic tool to audit job-description skill alignment and assemble tailored application packets without fabricated claims.',
      architecture:
        'Monorepo architecture with Next.js 15 frontend, NestJS API, and shared TypeScript validation and SSRF protection guards.',
      performanceChallenges:
        'Streamlined PDF parsing and packet synthesis pipelines for sub-second client preview updates.',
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
  },
  'ndemy-frontend': {
    id: 'ndemy',
    slug: 'ndemy',
    title: 'Ndemy',
    tagline:
      'Full-stack Learning Management System with video completion telemetry, student enrollments, and instructor authoring studios.',
    category: 'EdTech LMS',
    filterCategory: 'EdTech & Health',
    liveUrl: 'https://ndemy-frontend.vercel.app/',
    bgImageName: 'ndemy1',
    techStack: ['React.js', 'Next.js', 'Node.js', 'Express.js', 'MongoDB Atlas', 'JWT RBAC'],
    architectureHighlights: [
      'Granular video lesson completion tracking with heartbeat progression sync',
      'Multi-tier course authoring studio with curriculum reordering and instructor publishing workflows',
      'Sub-100ms multi-facet catalog filtering backed by covered MongoDB compound indexes',
    ],
    featured: false,
    description: 'Full-Stack EdTech & LMS Platform',
    longDescription:
      'Feature-rich Learning Management System with structured course catalogs, video lesson progression telemetry, student enrollment pipelines, and instructor publishing studios.',
    teardown: {
      problemSolved:
        'Educators and learners needed a scalable LMS supporting structured video curricula, lesson progress tracking, and role-separated publishing.',
      architecture:
        'Node.js/Express and MongoDB backend with compound-indexed collections for courses, enrollments, and lecture telemetry guarded by JWT RBAC.',
      performanceChallenges:
        'Cut catalog search and curriculum query latency by 30% via covered aggregation pipelines and lazy-loaded lecture modules.',
    },
  },
  nobot: {
    id: 'nobot',
    slug: 'nobot',
    title: 'NoBot',
    tagline:
      'Passive bot detection and threat classification engine using sub-10ms browser fingerprinting and JA4 TLS inspection.',
    category: 'Security & Edge',
    filterCategory: 'Systems & DevOps',
    liveUrl: 'https://nobot.vercel.app/',
    techStack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Canvas Fingerprint', 'JA4 TLS'],
    architectureHighlights: [
      'Sub-10ms passive client telemetry combining canvas entropy, audio latency, and WebGL signals',
      'Silent cryptographic proof-of-work verification replacing invasive visual CAPTCHAs',
      'Real-time threat matrix classifying automated scrapers and credential-stuffing patterns',
    ],
    featured: false,
    description: 'Invisible Bot Detection & Threat Mitigation',
    longDescription:
      'Zero-friction bot defense system that inspects connection signatures, client-side entropy, and behavioral heuristics without visual CAPTCHA friction.',
    teardown: {
      problemSolved:
        'Visual CAPTCHAs hurt user conversion while basic IP rate limits fail against distributed automated scrapers.',
      architecture:
        'Multi-vector client telemetry collector (Canvas, WebGL, AudioContext) paired with JA4 TLS signature inspection and proof-of-work checks.',
      performanceChallenges:
        'Kept full client entropy collection under 10ms without blocking main-thread rendering or dropping frames.',
    },
  },
  ecwearable: {
    id: 'ecwearable',
    slug: 'ecwearable',
    title: 'ECWearable (Aurelia Studio)',
    tagline:
      'Editorial e-commerce flagship for technical apparel with zero-CLS product grids and optimistic cart persistence.',
    category: 'E-Commerce',
    filterCategory: 'Enterprise & Operations',
    liveUrl: 'https://ecwearable.vercel.app/',
    techStack: ['Next.js 15', 'React 19', 'Tailwind CSS', 'Framer Motion', 'Zustand'],
    architectureHighlights: [
      'Zero-CLS editorial product grid with responsive gallery zoom and instant variant switching',
      'Optimistic client-side cart state with local persistence and sub-100ms drawer updates',
      'High-contrast typographic storefront engineered for fast mobile browsing and clean checkout flow',
    ],
    featured: false,
    description: 'Editorial Apparel & Technical Wearables Storefront',
    longDescription:
      'Engineered e-commerce flagship delivering a responsive editorial shopping experience for technical garments with fast cart state management.',
    teardown: {
      problemSolved:
        'Fashion storefronts frequently suffer from image layout shifts, heavy asset bundles, and sluggish cart interactions.',
      architecture:
        'Next.js 15 App Router frontend with lightweight Zustand state slices, responsive images, and smooth drawer transitions.',
      performanceChallenges:
        'Eliminated Cumulative Layout Shift (CLS) across dynamic product cards and slide-over basket updates.',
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
      'Community workshop and developer event platform with atomic seat capacity constraints and multi-track scheduling.',
    category: 'EdTech & Events',
    filterCategory: 'EdTech & Health',
    liveUrl: 'https://handsoncom.vercel.app/',
    bgImageName: 'handsOn',
    techStack: ['Next.js', 'React.js', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB'],
    architectureHighlights: [
      'Real-time workshop seat reservations protected by atomic capacity counters and waitlist queues',
      'Organizer RBAC dashboard for publishing multi-track technical sessions and tracking attendance',
      'Responsive schedule filters with optimistic registration mutations and zero mobile overflow',
    ],
    featured: false,
    description: 'Developer Workshop & Event Platform',
    longDescription:
      'Event management and hands-on workshop platform enabling organizers to coordinate community workshops, enforce seat capacity, and manage multi-track schedules.',
    teardown: {
      problemSolved:
        'Community organizers lacked a unified system to coordinate volunteer workshops, enforce seat limits, and sync multi-track schedules.',
      architecture:
        'Node.js and Express.js REST API backed by normalized MongoDB collections for event registrations, RBAC guards, and atomic seat counters.',
      performanceChallenges:
        'Eliminated redundant client re-renders across filterable event feeds using memoized selectors and optimistic UI mutations.',
    },
  },
  nrl: {
    id: 'nrl',
    slug: 'nrl',
    title: 'NRL (Railway Intelligence)',
    tagline:
      'High-density Bangladesh Railway timetable workstation with route progression steppers and instant corridor search.',
    category: 'Transit Utility',
    filterCategory: 'Consumer & Utilities',
    liveUrl: 'https://nrl-zeta.vercel.app/',
    techStack: ['React.js', 'TypeScript', 'Tailwind CSS', 'Lucide'],
    architectureHighlights: [
      'Tabular monospace schedule hierarchy for rapid station, departure, and fare scanning',
      'Vertical route timeline stepper displaying cumulative stops and corridor milestones',
      'Instant client-side timetable filtering (<16ms) with 1-click origin/destination swap',
    ],
    featured: false,
    description: 'Railway Journey Intelligence & Timetable Tool',
    longDescription:
      'Engineered transit workstation for Bangladesh Railway passengers providing fast journey lookup, live station progression steppers, and fare matrices.',
    teardown: {
      problemSolved:
        'Commuters struggled with slow official train timetable portals lacking clear stop-by-stop route visualization.',
      architecture:
        'Lightweight React/TypeScript interface with pre-indexed corridor routes, fare matrices, and bilingual typography.',
      performanceChallenges:
        'Delivered sub-16ms schedule rendering without external API blocking using pre-compiled client route indexes.',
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
  },
  nqr: {
    id: 'nqr',
    slug: 'nqr',
    title: 'NQR (Vector QR Studio)',
    tagline:
      '100% client-side vector QR generator with Reed-Solomon error-correction tuning and lossless SVG/PNG export.',
    category: 'Developer Utility',
    filterCategory: 'Consumer & Utilities',
    liveUrl: 'https://nqr.vercel.app/',
    techStack: ['React.js', 'TypeScript', 'Tailwind CSS', 'HTML5 Canvas', 'SVG', 'JSZip'],
    architectureHighlights: [
      'Zero external network requests — all QR payload encoding runs locally in the browser for complete privacy',
      'Sub-16ms real-time vector rendering across color matrix edits and Reed-Solomon levels (L/M/Q/H)',
      'Lossless SVG, high-DPI PNG, and batch archive exports via client-side Blob serialization',
    ],
    featured: false,
    description: 'Client-Side Vector QR Code Studio',
    longDescription:
      'High-speed browser-based QR code studio with instant payload encoding, custom color matrices, error-correction tuning, and lossless SVG/PNG export.',
    teardown: {
      problemSolved:
        'Many web QR generators route URLs through tracking redirects or lock lossless vector exports behind paywalls.',
      architecture:
        '100% client-side encoding pipeline using HTML5 Canvas and SVG matrices with configurable Reed-Solomon error correction.',
      performanceChallenges:
        'Sustained 60fps real-time vector updates during continuous color and payload mutations.',
    },
  },
  whattocook: {
    id: 'whattocook',
    slug: 'whattocook',
    title: 'What To Cook',
    tagline:
      'Pantry-matching recipe decision engine with Fuse.js fuzzy ingredient scoring and guided step-by-step cooking mode.',
    category: 'Consumer Web',
    filterCategory: 'Consumer & Utilities',
    liveUrl: 'https://whattocook-niloy.vercel.app/',
    techStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Prisma', 'Supabase', 'Fuse.js'],
    architectureHighlights: [
      'Fuzzy pantry-matching algorithm ranking recipes by ingredient overlap and staple priority in under 5ms',
      'Interactive guided cooking mode with serving multipliers and tabular monospace step timers',
      'Instant dietary filtering with clean responsive cards and zero layout shift',
    ],
    featured: false,
    description: 'Pantry-Matching Recipe Decision Engine',
    longDescription:
      'Culinary web app resolving cooking decision fatigue through real-time pantry inventory matching, duration sorting, and guided recipe workflows.',
    teardown: {
      problemSolved:
        'Home cooks face decision paralysis and food waste when recipe sites require specialized ingredients instead of matching available pantry items.',
      architecture:
        'Next.js and TypeScript app combining Fuse.js fuzzy matching over structured ingredient dictionaries with Supabase and Prisma.',
      performanceChallenges:
        'Computed ingredient intersection rankings in under 5ms via in-memory client recipe indexes.',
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
      'Full-stack editorial publishing platform powered by Next.js 15, Mongoose/MongoDB, and category-driven article feeds.',
    category: 'Publishing Platform',
    filterCategory: 'Consumer & Utilities',
    liveUrl: 'https://blog-next-kappa-five.vercel.app/',
    techStack: ['Next.js 15', 'React 19', 'MongoDB', 'Mongoose', 'Axios', 'Tailwind CSS'],
    architectureHighlights: [
      'Server-backed article publishing and subscription endpoints backed by Mongoose schemas',
      'Clean editorial reading layout with category filtering and persistent newsletter signup',
      'Admin management flow for creating, listing, and moderating published technical posts',
    ],
    featured: false,
    description: 'Full-Stack Next.js & MongoDB Publishing Platform',
    longDescription:
      'Full-stack blogging platform built with Next.js 15 and Mongoose, featuring category-filtered feeds, dedicated article routes, and an editorial management dashboard.',
    teardown: {
      problemSolved:
        'Needed a self-hosted editorial publishing workflow with structured category filtering and database-backed post management.',
      architecture:
        'Next.js 15 App Router API routes connected to MongoDB via Mongoose models and Axios client services.',
      performanceChallenges:
        'Structured article queries and asset rendering for fast initial page loads across category views.',
    },
  },
  nflix: {
    id: 'nflix',
    slug: 'nflix',
    title: 'Nflix',
    tagline:
      'Streaming catalog UI featuring Firebase authentication, TMDB-backed media rows, and trailer playback routing.',
    category: 'Media Streaming UI',
    filterCategory: 'Consumer & Utilities',
    liveUrl: 'https://nflix-ten.vercel.app/',
    techStack: ['React 19', 'Vite', 'Firebase Auth', 'React Router'],
    architectureHighlights: [
      'Protected user sessions powered by Firebase Authentication and React Router guards',
      'Categorized horizontal media carousels with dynamic detail and player views',
      'Fast Vite client bundling with responsive navigation and toast error handling',
    ],
    featured: false,
    description: 'Firebase-Authenticated Media Streaming UI',
    longDescription:
      'Responsive media browsing interface combining Firebase user authentication with categorized movie/series rows and dedicated player routes.',
    teardown: {
      problemSolved:
        'Demonstrated gated streaming UI patterns with persistent Firebase auth state and responsive media carousels.',
      architecture:
        'React 19 SPA bundled with Vite, React Router v7, and Firebase Auth session hooks.',
      performanceChallenges:
        'Minimized route transition delays and poster loading jank across multi-row media carousels.',
    },
  },
  kirjaswappi: {
    id: 'kirjaswappi',
    slug: 'kirjaswappi',
    title: 'KirjaSwappi',
    tagline:
      'Peer-to-peer book exchange marketplace enabling readers to list titles, browse genres, and coordinate swaps.',
    category: 'Community Marketplace',
    filterCategory: 'Consumer & Utilities',
    liveUrl: 'https://kirjaswappi.vercel.app/',
    techStack: ['React 19', 'Vite', 'Tailwind CSS v4', 'Axios'],
    architectureHighlights: [
      'Community catalog interface for listing personal books and requesting peer-to-peer swaps',
      'Axios API integration layer with clean search, genre discovery, and swap status tracking',
      'Lightweight Vite + Tailwind CSS v4 frontend built for fast mobile browsing',
    ],
    featured: false,
    description: 'Peer-to-Peer Book Exchange Platform',
    longDescription:
      'Community book-swapping web application built with React 19, Vite, and Tailwind CSS v4 to connect readers for local book exchanges.',
    teardown: {
      problemSolved:
        'Readers looking to trade physical books lacked a lightweight, distraction-free interface to list and discover swap candidates.',
      architecture:
        'React 19 and Tailwind CSS v4 client communicating with REST exchange endpoints via Axios.',
      performanceChallenges:
        'Kept bundle footprint minimal with Vite tree-shaking and responsive card rendering.',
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

function buildNormalizedProject(entry, liveUrlOverride) {
  const liveUrl = liveUrlOverride || entry.liveUrl || entry.url;
  const slug = entry.slug || entry.id;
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
    bgImageName: entry.bgImageName || slug,
    featured: Boolean(entry.featured),
    description: entry.description,
    longDescription: entry.longDescription,
    teardown: entry.teardown,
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
  featured: boolean;
  // Compatibility fields
  description: string;
  longDescription: string;
  url: string;
  bgImageName: string;
  highlights: string[];
  teardown: ProjectTeardown;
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

  // Keep featured external production deployments first
  for (const ext of EXTERNAL_PRODUCTION_PROJECTS.slice(0, 2)) {
    syncedProjects.push(buildNormalizedProject(ext));
    seenIds.add(ext.id);
  }

  // Add curated Vercel projects in priority order, verifying active production state
  for (const [vercelName, meta] of Object.entries(VERCEL_PROJECT_CATALOG)) {
    const liveEntry = vercelByName.get(vercelName);
    if (!liveEntry) {
      console.warn(`Skipping ${vercelName}: not found in active production Vercel projects.`);
      continue;
    }
    const normalized = buildNormalizedProject(meta, meta.liveUrl || liveEntry.liveUrl);
    if (!seenIds.has(normalized.id)) {
      syncedProjects.push(normalized);
      seenIds.add(normalized.id);
    }

    // Insert ScholarPASS Foundation right after SynapFlow to keep featured grid balanced
    if (vercelName === 'synapflow') {
      const foundation = EXTERNAL_PRODUCTION_PROJECTS[2];
      if (foundation && !seenIds.has(foundation.id)) {
        syncedProjects.push(buildNormalizedProject(foundation));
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
}

main().catch((err) => {
  console.error('Failed to sync Vercel projects:', err);
  process.exit(1);
});
