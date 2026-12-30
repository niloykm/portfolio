import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import MotionProvider from "@/components/MotionProvider";
import ThemeProvider from "@/components/ThemeProvider";

const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk-latin.woff2",
  weight: "500 700",
  style: "normal",
  variable: "--font-display",
  display: "swap",
  declarations: [{ prop: "font-family", value: "'Space Grotesk'" }],
});

const manrope = localFont({
  src: "./fonts/manrope-latin.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-sans",
  display: "swap",
  declarations: [{ prop: "font-family", value: "'Manrope'" }],
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "400 500",
  style: "normal",
  variable: "--font-mono",
  display: "swap",
  declarations: [{ prop: "font-family", value: "'JetBrains Mono'" }],
});

const themeInitScript = `(function(){try{var t=localStorage.getItem("theme");if(t!=="dark"&&t!=="light"){t="dark";}document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;}catch(e){document.documentElement.dataset.theme="dark";document.documentElement.style.colorScheme="dark";}})();`;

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
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F4EF" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0D12" },
  ],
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
      data-theme="dark"
      className={`${spaceGrotesk.variable} ${manrope.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className="bg-[var(--bg-canvas)] text-[var(--ink-primary)] font-sans antialiased overflow-x-clip"
        suppressHydrationWarning
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-md focus:bg-[var(--ink-primary)] focus:text-[var(--bg-canvas)] focus:outline-none text-xs font-mono uppercase tracking-[0.08em]"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <MotionProvider>{children}</MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
