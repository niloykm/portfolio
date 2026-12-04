export type FilterCategory =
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

export const projects: Project[] = [
  {
    "id": "scholarpass",
    "slug": "scholarpass",
    "title": "ScholarPASS",
    "tagline": "Production Scholarship-as-a-Service platform connecting K–12 to career learners with AI-assisted matching, tutoring, and LaunchPad portals.",
    "category": "Production EdTech",
    "filterCategory": "EdTech & Health",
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
    "bgImageName": "scholarpass",
    "featured": true,
    "description": "Scholarship-as-a-Service & Multi-Tenant LMS Platform",
    "longDescription": "Production EdTech platform democratizing access to scholarships, tutoring, and career-focused learning from K–12 through career, powered by ScholarPASS LaunchPad.",
    "teardown": {
      "problemSolved": "Students, sponsors, and educational institutions lacked a unified platform to discover, apply for, and manage scholarships alongside tutoring and career programs.",
      "architecture": "Next.js App Router and TypeScript frontend integrated with multi-tenant Node.js/MongoDB services and role-isolated JWT RBAC portals.",
      "performanceChallenges": "Cut curriculum and opportunity catalog query latency by 30% via compound-indexed MongoDB aggregation pipelines while keeping zero layout shift."
    }
  },
  {
    "id": "tripbooking",
    "slug": "tripbooking",
    "title": "TripBooking.ai",
    "tagline": "Production AI-assisted travel and tour booking platform spanning hotels, flights, cruises, car rentals, and curated itineraries.",
    "category": "Production Travel SaaS",
    "filterCategory": "Consumer & Utilities",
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
    "bgImageName": "tripbooking",
    "featured": true,
    "description": "AI-Powered Travel & Tour Booking Platform",
    "longDescription": "Production travel and tour booking platform combining conversational AI travel assistance with multi-vertical hotel, flight, and curated destination booking.",
    "teardown": {
      "problemSolved": "Travelers faced fragmented search and slow booking flows across hotels, flights, and tour packages without unified AI-assisted itinerary planning.",
      "architecture": "Next.js and React/TypeScript frontend with multi-tab search controls, date-range and guest selectors, and typed REST API integrations.",
      "performanceChallenges": "Reduced Largest Contentful Paint (LCP) from 3.2s to 1.5s and eliminated redundant client re-renders with memoized state selectors."
    }
  },
  {
    "id": "newcare",
    "slug": "newcare",
    "title": "NewCare",
    "tagline": "Clinical care coordination portal with three-tier JWT RBAC and atomic MongoDB slot locking to prevent double bookings.",
    "category": "Healthcare Full-Stack",
    "filterCategory": "EdTech & Health",
    "liveUrl": "https://newcare.vercel.app/",
    "url": "https://newcare.vercel.app/",
    "techStack": [
      "Next.js",
      "TypeScript",
      "NestJS",
      "MongoDB",
      "Mongoose",
      "JWT RBAC",
      "Playwright"
    ],
    "architectureHighlights": [
      "Conflict-free doctor appointment reservations enforced via atomic MongoDB conditional $addToSet updates",
      "Strict three-tier RBAC guards isolating Patient, Doctor, and Administrative clinical dashboards",
      "Longitudinal patient medical history ledger with verified digital prescription indexing and Playwright E2E coverage"
    ],
    "highlights": [
      "Conflict-free doctor appointment reservations enforced via atomic MongoDB conditional $addToSet updates",
      "Strict three-tier RBAC guards isolating Patient, Doctor, and Administrative clinical dashboards",
      "Longitudinal patient medical history ledger with verified digital prescription indexing and Playwright E2E coverage"
    ],
    "image": "/projects/newcare.webp",
    "bgImageName": "newcare",
    "featured": true,
    "description": "Healthcare Appointment & Clinical Portal",
    "longDescription": "Role-based healthcare appointment booking and patient record portal featuring doctor schedule discovery, concurrency-safe slot booking, and longitudinal medical history tracking.",
    "teardown": {
      "problemSolved": "Clinics and patients faced fragmented consultation scheduling, double-booked time slots, and disconnected medical histories across roles.",
      "architecture": "Modular NestJS backend with three-tier JWT RBAC guards (Admin, Doctor, Patient) backed by MongoDB and Mongoose atomic conditional $addToSet slot locking.",
      "performanceChallenges": "Prevented concurrent double-bookings under simultaneous reservations and kept specialty filtering under 100ms."
    }
  },
  {
    "id": "inventory",
    "slug": "inventory",
    "title": "Niloy Inventory",
    "tagline": "Enterprise SKU telemetry and multi-location warehouse inventory platform with atomic decrement locks and audit trails.",
    "category": "Enterprise Operations",
    "filterCategory": "Enterprise & Operations",
    "liveUrl": "https://niloyinventory.vercel.app/dashboard",
    "url": "https://niloyinventory.vercel.app/dashboard",
    "techStack": [
      "Next.js 15",
      "React 19",
      "Node.js",
      "Express",
      "MongoDB Atlas",
      "Radix UI"
    ],
    "architectureHighlights": [
      "Transactional inventory mutations using atomic decrement operations to eliminate negative-stock race conditions",
      "End-to-end warehouse ledger covering purchase orders, stock transfers, employee assignments, and audit logs",
      "Real-time replenishment threshold alerts and indexed SKU aggregation queries across multi-location hubs"
    ],
    "highlights": [
      "Transactional inventory mutations using atomic decrement operations to eliminate negative-stock race conditions",
      "End-to-end warehouse ledger covering purchase orders, stock transfers, employee assignments, and audit logs",
      "Real-time replenishment threshold alerts and indexed SKU aggregation queries across multi-location hubs"
    ],
    "image": "/projects/inventory.webp",
    "bgImageName": "niloyinventory",
    "featured": true,
    "description": "Enterprise Inventory & Warehouse Control System",
    "longDescription": "Comprehensive warehouse and stock control platform engineered to track inventory items, product assignments, purchase orders, transfers, and automated audit logs across multi-location hubs.",
    "teardown": {
      "problemSolved": "Warehouse teams suffered from stock discrepancies, untracked internal transfers, and concurrency errors during simultaneous order dispatches.",
      "architecture": "Next.js 15 & React 19 dashboard paired with an Express.js and MongoDB Atlas API using indexed SKU ledgers and transaction-guarded mutations.",
      "performanceChallenges": "Optimized MongoDB aggregation pipelines for real-time SKU telemetry cards, rendering large movement logs smoothly."
    }
  },
  {
    "id": "nexusops",
    "slug": "nexusops",
    "title": "NexusOps",
    "tagline": "Interactive Kubernetes cluster operations simulator and in-memory RAG agent workbench with live log streaming and webhook pipelines.",
    "category": "Cloud & DevOps",
    "filterCategory": "Systems & DevOps",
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
    "bgImageName": "nexusops",
    "featured": true,
    "description": "Interactive Kubernetes & RAG Operations Simulator",
    "longDescription": "Interactive dark-mode operations workbench simulating multi-cluster Kubernetes workload health, pod scaling and restarts, 5-stage autonomous agent traces, in-memory document chunking with cosine retrieval, and webhook automation pipelines.",
    "teardown": {
      "problemSolved": "Engineers and reviewers needed a zero-login interactive workbench to explore Kubernetes incident triage, RAG chunking/retrieval trade-offs, and multi-step agent traces in one dark operations console.",
      "architecture": "Next.js 15 App Router and TypeScript frontend with Zustand state management, simulated multi-cluster telemetry models, in-memory vector chunking/scoring, and rate-limited API routes.",
      "performanceChallenges": "Kept multi-pane telemetry views, live log filtering, and real-time chunk re-indexing responsive across desktop and mobile viewports with zero horizontal overflow."
    }
  },
  {
    "id": "synapflow",
    "slug": "synapflow",
    "title": "SynapFlow",
    "tagline": "Visual DAG workflow composer and interactive pipeline simulator featuring O(V + E) Kahn’s algorithm topological sorting and cycle rejection.",
    "category": "Workflow Orchestration",
    "filterCategory": "Systems & DevOps",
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
    "bgImageName": "synapflow",
    "featured": true,
    "description": "Visual DAG Workflow Composer & Pipeline Simulator",
    "longDescription": "Visual workflow studio for composing, validating, and simulating automated DAG pipelines combining webhook triggers, conditional routers, optional Gemini LLM steps, and step-level execution traces.",
    "teardown": {
      "problemSolved": "Multi-step automation pipelines often rely on brittle glue scripts lacking visual graph validation, cycle rejection, or dry-run trace inspection.",
      "architecture": "Next.js App Router + React Flow studio backed by an O(V + E) Kahn’s algorithm DAG runner, optional Gemini API integration with labeled sandbox simulation, and an optional NestJS + Prisma/PostgreSQL API.",
      "performanceChallenges": "Enforced O(V + E) topological ordering with index-pointer queuing, cycle rejection before execution, and responsive Zustand canvas updates across desktop and mobile viewports."
    }
  },
  {
    "id": "scholarpass-org",
    "slug": "scholarpass-org",
    "title": "ScholarPASS Foundation",
    "tagline": "Education philanthropy portal connecting donors and corporate CSR partners directly with student scholarships and STEM labs.",
    "category": "Production EdTech",
    "filterCategory": "EdTech & Health",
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
    "bgImageName": "scholarpass-org",
    "featured": false,
    "description": "Impact Investing & Education Philanthropy Portal",
    "longDescription": "Philanthropic web platform enabling individual donors and corporate CSR partners to fund student scholarships, laptops, and STEM infrastructure across the USA and Global South.",
    "teardown": {
      "problemSolved": "Donors and corporate CSR teams needed a transparent interface to discover vetted education campaigns and fund student initiatives directly.",
      "architecture": "Next.js and TypeScript web platform featuring structured campaign cards, impact infrastructure sections, and streamlined funding flows.",
      "performanceChallenges": "Optimized hero imagery and campaign media pipelines for fast LCP across variable network conditions."
    }
  },
  {
    "id": "jobcraft-ats",
    "slug": "jobcraft-ats",
    "title": "JobCraft ATS",
    "tagline": "Full-stack job intake and ATS alignment workspace with SSRF-guarded URL parsing, gap breakdown, and PDF packet generation.",
    "category": "Enterprise & Career SaaS",
    "filterCategory": "Enterprise & Operations",
    "liveUrl": "https://jobcraft-ats.vercel.app/",
    "url": "https://jobcraft-ats.vercel.app/",
    "techStack": [
      "Next.js 15",
      "NestJS",
      "TypeScript",
      "Gemini API",
      "pdf-lib",
      "Tailwind CSS"
    ],
    "architectureHighlights": [
      "Ingests pasted job descriptions and URLs with SSRF URL validation and deterministic skill-gap scoring",
      "Generates tailored application packets and ATS-compliant PDF exports using pdf-lib and unpdf",
      "Shared TypeScript domain package enforcing strict schema contracts between Next.js and NestJS"
    ],
    "highlights": [
      "Ingests pasted job descriptions and URLs with SSRF URL validation and deterministic skill-gap scoring",
      "Generates tailored application packets and ATS-compliant PDF exports using pdf-lib and unpdf",
      "Shared TypeScript domain package enforcing strict schema contracts between Next.js and NestJS"
    ],
    "image": "/projects/jobcraft-ats.webp",
    "bgImageName": "jobcraft-ats",
    "featured": false,
    "description": "Job Intake & ATS Alignment Studio",
    "longDescription": "Full-stack job-post intake and application packet studio combining Next.js App Router, NestJS, and a shared TypeScript verification package for grounded ATS gap analysis.",
    "teardown": {
      "problemSolved": "Engineers lacked a deterministic tool to audit job-description skill alignment and assemble tailored application packets without fabricated claims.",
      "architecture": "Monorepo architecture with Next.js 15 frontend, NestJS API, and shared TypeScript validation and SSRF protection guards.",
      "performanceChallenges": "Streamlined PDF parsing and packet synthesis pipelines for sub-second client preview updates."
    }
  },
  {
    "id": "rolecraft-ats",
    "slug": "rolecraft-ats",
    "title": "RoleCraft ATS",
    "tagline": "Grounded job-matching and ATS-aligned resume-tailoring monorepo powered by a Career Evidence Graph and public job board sync.",
    "category": "Enterprise & Career SaaS",
    "filterCategory": "Enterprise & Operations",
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
    "bgImageName": "rolecraft-ats",
    "featured": false,
    "description": "Grounded Job Matching & Tailored Resume Engine",
    "longDescription": "Full-stack job-matching and resume-tailoring platform computing transparent skill overlap against live job boards while strictly preserving verified career facts.",
    "teardown": {
      "problemSolved": "Automated resume tools frequently hallucinate skills or break ATS parsers with multi-column templates.",
      "architecture": "Next.js App Router + NestJS monorepo powered by a pure TypeScript ATS scoring and evidence-graph engine.",
      "performanceChallenges": "Aggregated multi-board listings and computed deterministic overlap rankings with zero ungrounded mutations."
    }
  },
  {
    "id": "ndemy",
    "slug": "ndemy",
    "title": "Ndemy",
    "tagline": "Full-stack Learning Management System built with Next.js, NestJS 10, TypeORM, and PostgreSQL featuring lesson-completion tracking and role-based portals.",
    "category": "EdTech LMS",
    "filterCategory": "EdTech & Health",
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
    "bgImageName": "ndemy1",
    "featured": false,
    "description": "Full-Stack EdTech & LMS Platform",
    "longDescription": "Full-stack Learning Management System built with Next.js App Router and NestJS 10 + TypeORM + PostgreSQL, supporting structured multi-format course catalogs, lesson-completion tracking, Stripe enrollments, and role-based dashboards.",
    "teardown": {
      "problemSolved": "Educators, students, and parents needed a unified LMS supporting multi-format lessons, enrollment workflows, and role-separated dashboards.",
      "architecture": "Next.js 14 App Router client and admin portals paired with a modular NestJS 10 + TypeORM + PostgreSQL API enforcing JWT RBAC, bcrypt password auth, and server-side Stripe pricing.",
      "performanceChallenges": "Replaced per-course N+1 lookups with batched TypeORM IN-clause queries for lessons and ratings alongside fast client catalog filtering."
    }
  },
  {
    "id": "nobot",
    "slug": "nobot",
    "title": "NoBot",
    "tagline": "Interactive client-side bot-detection and browser telemetry sandbox demonstrating real-time Canvas/WebGL heuristics and simulated threat profiles.",
    "category": "Security Sandbox",
    "filterCategory": "Systems & DevOps",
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
    "bgImageName": "nobot",
    "featured": false,
    "description": "Interactive Bot-Detection & Browser Telemetry Sandbox",
    "longDescription": "Interactive client-side bot-detection prototype and telemetry sandbox built with React 19, Vite, and Tailwind CSS v4 that inspects live browser entropy signals alongside simulated threat scenarios.",
    "teardown": {
      "problemSolved": "Security teams and developers need an interactive way to visualize how passive browser telemetry and bot-scoring heuristics differentiate legitimate sessions from automated traffic without visual CAPTCHAs.",
      "architecture": "React 19 and Vite client-side application pairing live browser signal collection (Canvas, WebGL, pointer jitter, hardware/navigator probes) with simulated threat-scenario verdicts and interactive integration previews.",
      "performanceChallenges": "Computed real-time client-side Canvas/WebGL/behavioral heuristics in-browser within milliseconds while maintaining zero horizontal overflow and responsive dark-mode UI."
    }
  },
  {
    "id": "ecwearable",
    "slug": "ecwearable",
    "title": "ECWearable",
    "tagline": "Editorial e-commerce flagship for technical apparel with dual IN/CM & BDT/USD controls, HMAC-protected admin routes, and signed Cloudinary media uploads.",
    "category": "E-Commerce",
    "filterCategory": "Enterprise & Operations",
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
    "bgImageName": "ecwearable",
    "featured": false,
    "description": "Editorial Apparel & Technical Wearables Storefront",
    "longDescription": "Engineered e-commerce flagship delivering an editorial technical apparel storefront with local browser preview persistence, dual IN/CM and BDT/USD controls, HMAC-protected admin studio, signed Cloudinary uploads, and an optional NestJS + Prisma reference backend.",
    "teardown": {
      "problemSolved": "Technical apparel storefronts need fast unit/currency switching, zero-CLS imagery, and secure admin media/catalog controls without exposing unauthenticated mutation endpoints.",
      "architecture": "Next.js 15 App Router frontend with Zustand local preview persistence, HMAC-signed HttpOnly admin session auth, validated Cloudinary upload routes, and an optional NestJS + Prisma backend scaffold.",
      "performanceChallenges": "Eliminated Cumulative Layout Shift (CLS) across dynamic product cards and multi-angle zoom galleries while keeping Next.js AVIF/WebP image optimization and Framer Motion transitions smooth."
    }
  },
  {
    "id": "ecclothing",
    "slug": "ecclothing",
    "title": "Velora Apparel",
    "tagline": "Full-stack apparel storefront and order management platform built with Next.js App Router, REST services, and SQLite/Docker support.",
    "category": "E-Commerce",
    "filterCategory": "Enterprise & Operations",
    "liveUrl": "https://ecclothing.vercel.app/",
    "url": "https://ecclothing.vercel.app/",
    "techStack": [
      "Next.js",
      "TypeScript",
      "Node.js",
      "Tailwind CSS",
      "Docker"
    ],
    "architectureHighlights": [
      "Modular client/server commerce architecture with typed product catalogs, cart state, and order checkout flows",
      "Containerized backend and database setup supporting reproducible local and cloud deployments",
      "Responsive storefront collections with instant category filtering and accessible product detail views"
    ],
    "highlights": [
      "Modular client/server commerce architecture with typed product catalogs, cart state, and order checkout flows",
      "Containerized backend and database setup supporting reproducible local and cloud deployments",
      "Responsive storefront collections with instant category filtering and accessible product detail views"
    ],
    "image": "/projects/ecclothing.webp",
    "bgImageName": "ecclothing",
    "featured": false,
    "description": "Modern Apparel E-Commerce Platform",
    "longDescription": "Full-stack fashion e-commerce platform pairing a Next.js App Router storefront with a dedicated TypeScript backend service and Dockerized deployment workflow.",
    "teardown": {
      "problemSolved": "Apparel storefronts require predictable inventory state, fast collection filtering, and clean separation between storefront UI and order APIs.",
      "architecture": "Split Next.js client and TypeScript Node.js server connected via REST contracts and containerized with Docker Compose.",
      "performanceChallenges": "Reduced catalog hydration overhead and kept collection filtering responsive across desktop and mobile viewports."
    }
  },
  {
    "id": "handson",
    "slug": "handson",
    "title": "HandsOn",
    "tagline": "Community volunteering and mutual aid platform with transactional Prisma seat capacity, organizer hour verification, and map-based event discovery.",
    "category": "Civic & Community",
    "filterCategory": "EdTech & Health",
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
    "bgImageName": "handsOn",
    "featured": false,
    "description": "Community Volunteering & Mutual Aid Platform",
    "longDescription": "Full-stack community volunteering and mutual aid platform enabling organizers to publish local events, enforce seat capacity with Prisma transactions, verify volunteer hours with RBAC, and coordinate neighborhood support.",
    "teardown": {
      "problemSolved": "Community organizers needed a unified system to coordinate local volunteer drives, enforce event capacity, verify contributed hours, and triage neighborhood mutual aid requests.",
      "architecture": "Node.js and Express.js REST API backed by Prisma and SQLite with transactional seat reservations, organizer/admin RBAC guards, and a Next.js App Router frontend.",
      "performanceChallenges": "Maintained responsive grid and Leaflet map filtering across volunteer events, teams, and mutual aid feeds while enforcing atomic seat-capacity checks."
    }
  },
  {
    "id": "nrl",
    "slug": "nrl",
    "title": "NRL (Railway Intelligence)",
    "tagline": "High-density Bangladesh Railway timetable workstation with route progression steppers and instant corridor search.",
    "category": "Transit Utility",
    "filterCategory": "Consumer & Utilities",
    "liveUrl": "https://nrl-zeta.vercel.app/",
    "url": "https://nrl-zeta.vercel.app/",
    "techStack": [
      "React.js",
      "TypeScript",
      "Tailwind CSS",
      "Lucide"
    ],
    "architectureHighlights": [
      "Tabular monospace schedule hierarchy for rapid station, departure, and fare scanning",
      "Vertical route timeline stepper displaying cumulative stops and corridor milestones",
      "Instant client-side timetable filtering (<16ms) with 1-click origin/destination swap"
    ],
    "highlights": [
      "Tabular monospace schedule hierarchy for rapid station, departure, and fare scanning",
      "Vertical route timeline stepper displaying cumulative stops and corridor milestones",
      "Instant client-side timetable filtering (<16ms) with 1-click origin/destination swap"
    ],
    "image": "/projects/nrl.webp",
    "bgImageName": "nrl",
    "featured": false,
    "description": "Railway Journey Intelligence & Timetable Tool",
    "longDescription": "Engineered transit workstation for Bangladesh Railway passengers providing fast journey lookup, live station progression steppers, and fare matrices.",
    "teardown": {
      "problemSolved": "Commuters struggled with slow official train timetable portals lacking clear stop-by-stop route visualization.",
      "architecture": "Lightweight React/TypeScript interface with pre-indexed corridor routes, fare matrices, and bilingual typography.",
      "performanceChallenges": "Delivered sub-16ms schedule rendering without external API blocking using pre-compiled client route indexes."
    }
  },
  {
    "id": "niloy-mrt",
    "slug": "niloy-mrt",
    "title": "Niloy MRT",
    "tagline": "Dhaka Metro Rail (MRT Line 6) fare calculator across all 16 operational stations with official DMTCL fares, 10% MRT/Rapid Pass discounts, and Web NFC card inspection.",
    "category": "Transit Utility",
    "filterCategory": "Consumer & Utilities",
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
    "bgImageName": "niloy-mrt",
    "featured": false,
    "description": "Dhaka Metro Fare & NFC Card Checker",
    "longDescription": "Transit utility built for Dhaka Metro Rail commuters offering instant station-to-station fare lookup and contactless Web NFC card balance inspection.",
    "teardown": {
      "problemSolved": "Daily MRT Line 6 commuters needed a fast offline-capable fare matrix and quick contactless card balance reader.",
      "architecture": "React 19, JavaScript, Vite, and Tailwind CSS v4 frontend paired with an official 16-station DMTCL fare matrix, React Error Boundaries, and Web NFC NDEF readers.",
      "performanceChallenges": "Provided graceful fallback simulation on non-NFC desktop browsers while keeping initial bundle size minimal."
    }
  },
  {
    "id": "nqr",
    "slug": "nqr",
    "title": "NQR (Vector QR Studio)",
    "tagline": "100% client-side vector QR generator with Reed-Solomon error-correction tuning and lossless SVG/PNG export.",
    "category": "Developer Utility",
    "filterCategory": "Consumer & Utilities",
    "liveUrl": "https://nqr.vercel.app/",
    "url": "https://nqr.vercel.app/",
    "techStack": [
      "React.js",
      "TypeScript",
      "Tailwind CSS",
      "HTML5 Canvas",
      "SVG",
      "JSZip"
    ],
    "architectureHighlights": [
      "Zero external network requests — all QR payload encoding runs locally in the browser for complete privacy",
      "Sub-16ms real-time vector rendering across color matrix edits and Reed-Solomon levels (L/M/Q/H)",
      "Lossless SVG, high-DPI PNG, and batch archive exports via client-side Blob serialization"
    ],
    "highlights": [
      "Zero external network requests — all QR payload encoding runs locally in the browser for complete privacy",
      "Sub-16ms real-time vector rendering across color matrix edits and Reed-Solomon levels (L/M/Q/H)",
      "Lossless SVG, high-DPI PNG, and batch archive exports via client-side Blob serialization"
    ],
    "image": "/projects/nqr.webp",
    "bgImageName": "nqr",
    "featured": false,
    "description": "Client-Side Vector QR Code Studio",
    "longDescription": "High-speed browser-based QR code studio with instant payload encoding, custom color matrices, error-correction tuning, and lossless SVG/PNG export.",
    "teardown": {
      "problemSolved": "Many web QR generators route URLs through tracking redirects or lock lossless vector exports behind paywalls.",
      "architecture": "100% client-side encoding pipeline using HTML5 Canvas and SVG matrices with configurable Reed-Solomon error correction.",
      "performanceChallenges": "Sustained 60fps real-time vector updates during continuous color and payload mutations."
    }
  },
  {
    "id": "whattocook",
    "slug": "whattocook",
    "title": "What To Cook",
    "tagline": "Pantry-matching recipe decision engine with Fuse.js fuzzy ingredient scoring and guided step-by-step cooking mode.",
    "category": "Consumer Web",
    "filterCategory": "Consumer & Utilities",
    "liveUrl": "https://whattocook-niloy.vercel.app/",
    "url": "https://whattocook-niloy.vercel.app/",
    "techStack": [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Prisma",
      "Supabase",
      "Fuse.js"
    ],
    "architectureHighlights": [
      "Fuzzy pantry-matching algorithm ranking recipes by ingredient overlap and staple priority in under 5ms",
      "Interactive guided cooking mode with serving multipliers and tabular monospace step timers",
      "Instant dietary filtering with clean responsive cards and zero layout shift"
    ],
    "highlights": [
      "Fuzzy pantry-matching algorithm ranking recipes by ingredient overlap and staple priority in under 5ms",
      "Interactive guided cooking mode with serving multipliers and tabular monospace step timers",
      "Instant dietary filtering with clean responsive cards and zero layout shift"
    ],
    "image": "/projects/whattocook.webp",
    "bgImageName": "whattocook",
    "featured": false,
    "description": "Pantry-Matching Recipe Decision Engine",
    "longDescription": "Culinary web app resolving cooking decision fatigue through real-time pantry inventory matching, duration sorting, and guided recipe workflows.",
    "teardown": {
      "problemSolved": "Home cooks face decision paralysis and food waste when recipe sites require specialized ingredients instead of matching available pantry items.",
      "architecture": "Next.js and TypeScript app combining Fuse.js fuzzy matching over structured ingredient dictionaries with Supabase and Prisma.",
      "performanceChallenges": "Computed ingredient intersection rankings in under 5ms via in-memory client recipe indexes."
    }
  },
  {
    "id": "imagegallery",
    "slug": "imagegallery",
    "title": "Cloud Gallery",
    "tagline": "Next.js 15 media vault with Cloudinary upload pipelines, responsive grid layouts, and instant asset previews.",
    "category": "Media Utility",
    "filterCategory": "Consumer & Utilities",
    "liveUrl": "https://imagegallery-lime.vercel.app/",
    "url": "https://imagegallery-lime.vercel.app/",
    "techStack": [
      "Next.js 15",
      "React 19",
      "Cloudinary",
      "Tailwind CSS v4"
    ],
    "architectureHighlights": [
      "Direct Cloudinary media ingestion and optimized CDN image transformations",
      "Responsive masonry/grid gallery supporting instant modal previews and toast notifications",
      "Server-side media indexing with clean Next.js App Router image optimization"
    ],
    "highlights": [
      "Direct Cloudinary media ingestion and optimized CDN image transformations",
      "Responsive masonry/grid gallery supporting instant modal previews and toast notifications",
      "Server-side media indexing with clean Next.js App Router image optimization"
    ],
    "image": "/projects/imagegallery.webp",
    "bgImageName": "imagegallery",
    "featured": false,
    "description": "Cloudinary Media & Image Gallery App",
    "longDescription": "Cloud-backed image gallery built on Next.js 15 and Cloudinary for fast asset upload, CDN transformation, and responsive browsing.",
    "teardown": {
      "problemSolved": "Lightweight media collections need automated CDN resizing and fast upload workflows without heavy CMS overhead.",
      "architecture": "Next.js 15 App Router frontend paired with Cloudinary SDK upload endpoints and responsive Tailwind CSS v4 grids.",
      "performanceChallenges": "Served automatically resized CDN thumbnails to avoid layout shift and excessive initial payload sizes."
    }
  },
  {
    "id": "blog-next",
    "slug": "blog-next",
    "title": "Nil's Tech Blog",
    "tagline": "Full-stack editorial publishing platform powered by Next.js 15, Mongoose/MongoDB, and category-driven article feeds.",
    "category": "Publishing Platform",
    "filterCategory": "Consumer & Utilities",
    "liveUrl": "https://blog-next-kappa-five.vercel.app/",
    "url": "https://blog-next-kappa-five.vercel.app/",
    "techStack": [
      "Next.js 15",
      "React 19",
      "MongoDB",
      "Mongoose",
      "Axios",
      "Tailwind CSS"
    ],
    "architectureHighlights": [
      "Server-backed article publishing and subscription endpoints backed by Mongoose schemas",
      "Clean editorial reading layout with category filtering and persistent newsletter signup",
      "Admin management flow for creating, listing, and moderating published technical posts"
    ],
    "highlights": [
      "Server-backed article publishing and subscription endpoints backed by Mongoose schemas",
      "Clean editorial reading layout with category filtering and persistent newsletter signup",
      "Admin management flow for creating, listing, and moderating published technical posts"
    ],
    "image": "/projects/blog-next.webp",
    "bgImageName": "blog-next",
    "featured": false,
    "description": "Full-Stack Next.js & MongoDB Publishing Platform",
    "longDescription": "Full-stack blogging platform built with Next.js 15 and Mongoose, featuring category-filtered feeds, dedicated article routes, and an editorial management dashboard.",
    "teardown": {
      "problemSolved": "Needed a self-hosted editorial publishing workflow with structured category filtering and database-backed post management.",
      "architecture": "Next.js 15 App Router API routes connected to MongoDB via Mongoose models and Axios client services.",
      "performanceChallenges": "Structured article queries and asset rendering for fast initial page loads across category views."
    }
  },
  {
    "id": "nflix",
    "slug": "nflix",
    "title": "Nflix",
    "tagline": "Streaming catalog UI featuring Firebase authentication, TMDB-backed media rows, and trailer playback routing.",
    "category": "Media Streaming UI",
    "filterCategory": "Consumer & Utilities",
    "liveUrl": "https://nflix-ten.vercel.app/",
    "url": "https://nflix-ten.vercel.app/",
    "techStack": [
      "React 19",
      "Vite",
      "Firebase Auth",
      "React Router"
    ],
    "architectureHighlights": [
      "Protected user sessions powered by Firebase Authentication and React Router guards",
      "Categorized horizontal media carousels with dynamic detail and player views",
      "Fast Vite client bundling with responsive navigation and toast error handling"
    ],
    "highlights": [
      "Protected user sessions powered by Firebase Authentication and React Router guards",
      "Categorized horizontal media carousels with dynamic detail and player views",
      "Fast Vite client bundling with responsive navigation and toast error handling"
    ],
    "image": "/projects/nflix.webp",
    "bgImageName": "nflix",
    "featured": false,
    "description": "Firebase-Authenticated Media Streaming UI",
    "longDescription": "Responsive media browsing interface combining Firebase user authentication with categorized movie/series rows and dedicated player routes.",
    "teardown": {
      "problemSolved": "Demonstrated gated streaming UI patterns with persistent Firebase auth state and responsive media carousels.",
      "architecture": "React 19 SPA bundled with Vite, React Router v7, and Firebase Auth session hooks.",
      "performanceChallenges": "Minimized route transition delays and poster loading jank across multi-row media carousels."
    }
  },
  {
    "id": "kirjaswappi",
    "slug": "kirjaswappi",
    "title": "KirjaSwappi",
    "tagline": "Peer-to-peer book exchange marketplace enabling readers to list titles, browse genres, and coordinate swaps.",
    "category": "Community Marketplace",
    "filterCategory": "Consumer & Utilities",
    "liveUrl": "https://kirjaswappi.vercel.app/",
    "url": "https://kirjaswappi.vercel.app/",
    "techStack": [
      "React 19",
      "Vite",
      "Tailwind CSS v4",
      "Axios"
    ],
    "architectureHighlights": [
      "Community catalog interface for listing personal books and requesting peer-to-peer swaps",
      "Axios API integration layer with clean search, genre discovery, and swap status tracking",
      "Lightweight Vite + Tailwind CSS v4 frontend built for fast mobile browsing"
    ],
    "highlights": [
      "Community catalog interface for listing personal books and requesting peer-to-peer swaps",
      "Axios API integration layer with clean search, genre discovery, and swap status tracking",
      "Lightweight Vite + Tailwind CSS v4 frontend built for fast mobile browsing"
    ],
    "image": "/projects/kirjaswappi.webp",
    "bgImageName": "kirjaswappi",
    "featured": false,
    "description": "Peer-to-Peer Book Exchange Platform",
    "longDescription": "Community book-swapping web application built with React 19, Vite, and Tailwind CSS v4 to connect readers for local book exchanges.",
    "teardown": {
      "problemSolved": "Readers looking to trade physical books lacked a lightweight, distraction-free interface to list and discover swap candidates.",
      "architecture": "React 19 and Tailwind CSS v4 client communicating with REST exchange endpoints via Axios.",
      "performanceChallenges": "Kept bundle footprint minimal with Vite tree-shaking and responsive card rendering."
    }
  }
];
