import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import MotionProvider from "@/components/MotionProvider";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://niloykm.vercel.app"),
  title: {
    default: "Niloy Kumar Mohonta | Full-Stack Software Engineer",
    template: "%s | Niloy Kumar Mohonta",
  },
  description:
    "Full-Stack Software Engineer building production Next.js, TypeScript, Node.js/NestJS, PostgreSQL, and MongoDB web applications with strict performance and reliability standards.",
  keywords: [
    "Niloy Kumar Mohonta",
    "Full-Stack Software Engineer",
    "Frontend Engineer",
    "React.js Developer",
    "Next.js Developer",
    "NestJS Developer",
    "TypeScript",
    "PostgreSQL",
    "MongoDB",
    "Docker",
    "Tailwind CSS",
    "niloykm",
  ],
  authors: [{ name: "Niloy Kumar Mohonta", url: "https://github.com/niloykm" }],
  creator: "Niloy Kumar Mohonta",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://niloykm.vercel.app",
    siteName: "Niloy Kumar Mohonta Portfolio",
    title: "Niloy Kumar Mohonta | Full-Stack Software Engineer",
    description:
      "Full-Stack Software Engineer shipping resilient Next.js, TypeScript, Node.js/NestJS, PostgreSQL, and MongoDB applications.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Niloy Kumar Mohonta | Full-Stack Software Engineer",
    description:
      "Full-Stack Software Engineer shipping resilient Next.js, TypeScript, Node.js/NestJS, PostgreSQL, and MongoDB applications.",
    creator: "@niloykmohonta",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F4F3EF",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Niloy Kumar Mohonta",
  url: "https://niloykm.vercel.app",
  email: "mailto:niloykumarmohonta@gmail.com",
  jobTitle: "Full-Stack Software Engineer",
  worksFor: {
    "@type": "Organization",
    name: "ScholarPASS",
  },
  knowsAbout: [
    "TypeScript",
    "Next.js",
    "React.js",
    "Node.js",
    "NestJS",
    "Express.js",
    "PostgreSQL",
    "MongoDB",
    "Docker",
    "Tailwind CSS",
    "Web Performance",
    "Accessibility",
  ],
  sameAs: [
    "https://github.com/niloykm",
    "https://www.linkedin.com/in/niloykumarmohonta000/",
    "https://x.com/niloykmohonta",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="icon" href="/favicon.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className="bg-[var(--bg-paper)] text-[var(--ink-primary)] font-sans antialiased overflow-x-clip"
        suppressHydrationWarning
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[var(--ink-primary)] focus:text-[var(--bg-paper)] focus:border focus:border-[var(--border-strong)] focus:outline-none text-xs font-mono uppercase tracking-[0.08em]"
        >
          Skip to main content
        </a>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
