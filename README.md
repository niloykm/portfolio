# Niloy Kumar Mohonta — Engineering Portfolio

[![Next.js](https://img.shields.io/badge/next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/react-19-blue?style=for-the-badge&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/typescript-5-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/tailwind%20css-3-blue?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/vercel-hosted-black?style=for-the-badge&logo=vercel)](https://vercel.com/)

Full-stack software engineering portfolio showcasing shipped web applications, architectural teardowns, career history, live GitHub telemetry, and direct contact.

- **Live Site:** [https://niloykm.vercel.app/](https://niloykm.vercel.app/)
- **GitHub Profile:** [https://github.com/niloykm](https://github.com/niloykm)
- **GitHub Repository:** [https://github.com/niloykm/portfolio.git](https://github.com/niloykm/portfolio.git)

## Features

- **Dark-First Design System:** Built around `DESIGN.md` with Obsidian Slate (`#09090B`) dark mode default, Warm Paper (`#FAFAFA`) light mode, emerald accents, and WCAG AA contrast.
- **Project Showcase & Teardowns:** Featured production work and filterable shipped systems archive (`data/projects.ts` synchronized with `data/portfolio-data.json`) with Problem → Architecture → Outcome breakdowns.
- **Verified Telemetry & Career Ledger:** Live GitHub repository metrics (`@niloykm`) via ISR and an opt-in interactive workstation CLI (`skills`, `projects`, `cat resume`).
- **Command Palette & Navigation:** Keyboard-accessible command palette (`Cmd+K` / `Ctrl+K`), stack tag filtering, and reduced-motion compliant Framer Motion transitions.
- **Validated Contact & Resume:** Web3Forms inquiry form with client-side validation plus downloadable PDF resume (`/niloy.pdf`).

## Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/niloykm/portfolio.git
   ```

2. **Navigate to the project directory:**

   ```bash
   cd portfolio
   ```

3. **Install dependencies:**

   ```bash
   npm install
   ```

## Development and Build Commands

- **Start the development server:**

  ```bash
  npm run dev
  ```

  Opens at `http://localhost:3000`.

- **Build the project for production:**

  ```bash
  npm run build
  ```

- **Start the production server:**

  ```bash
  npm run start
  ```

- **Run linter:**

  ```bash
  npm run lint
  ```

- **Generate PDF resume:**

  ```bash
  npm run build:resume
  ```

## Deployment

This portfolio is deployed on **Vercel** from the `main` branch.

- `data/projects.ts` and `data/portfolio-data.json` serve as the single source of truth for shipped projects.
- In production (read-only filesystem), `/api/portfolio` disables disk writes cleanly; updates are committed via git in local development.

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & Icons:** Tailwind CSS 3, Lucide React
- **Typography:** Inter (`--font-inter`) & JetBrains Mono (`--font-mono`) via `next/font/google`
- **Animation:** Framer Motion (`prefers-reduced-motion` compliant)
- **Forms & Verification:** Web3Forms, Playwright

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
