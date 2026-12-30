"use client";

import { motion } from "motion/react";
import {
  SPRING_LOGO,
  SPRING_TACTILE,
  TAP_SCALE,
  useCanHover,
  useReducedMotionSafe,
} from "@/lib/motion";

export interface ProjectLogoMarkProps {
  projectId: string;
  size?: number;
  className?: string;
}

/**
 * Renders the genuine geometric SVG brand mark for each project.
 * 16 marks are sourced directly from their sibling repositories under ../
 * (omitting opaque square background rects so they sit cleanly inside the
 * hairline badge container). The 3 external company sites (ScholarPASS,
 * ScholarPASS Foundation, TripBooking.ai) use restrained geometric monograms.
 */
export function ProjectLogoMark({
  projectId,
  size = 18,
  className = "",
}: ProjectLogoMarkProps) {
  const id = projectId.toLowerCase();
  const baseProps = {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 32 32",
    width: size,
    height: size,
    fill: "none",
    "aria-hidden": true as const,
    "data-project-logo": id,
    className: `shrink-0 ${className}`.trim(),
  };

  switch (id) {
    // External site fallback: ScholarPASS (stepped keystone S-ribbon monogram)
    case "scholarpass":
      return (
        <svg {...baseProps}>
          <path
            d="M7 6H25V12H13V15H25V26H7V20H19V17H7V6Z"
            className="fill-[var(--ink-primary)]"
          />
          <rect
            x="21"
            y="6"
            width="4"
            height="4"
            className="fill-[#4F46E5] dark:fill-[#818CF8]"
          />
        </svg>
      );

    // External site fallback: ScholarPASS Foundation (arch & twin pillars)
    case "scholarpass-org":
      return (
        <svg {...baseProps}>
          <path
            d="M6 27V14C6 8.477 10.477 4 16 4C21.523 4 26 8.477 26 14V27H20.5V14.5C20.5 12.015 18.485 10 16 10C13.515 10 11.5 12.015 11.5 14.5V27H6Z"
            className="fill-[var(--ink-primary)]"
          />
          <rect
            x="13.5"
            y="20"
            width="5"
            height="7"
            className="fill-[#C2410C] dark:fill-[#FB923C]"
          />
        </svg>
      );

    // External site fallback: TripBooking.ai (compass waypoint & horizon arc)
    case "tripbooking":
      return (
        <svg {...baseProps}>
          <path
            d="M16 4L27 25H21.2L16 14.4L10.8 25H5L16 4Z"
            className="fill-[var(--ink-primary)]"
          />
          <circle
            cx="16"
            cy="22.5"
            r="3.5"
            className="fill-[#0284C7] dark:fill-[#38BDF8]"
          />
        </svg>
      );

    // Sibling repo: ../newcare/frontend/src/app/icon.svg
    case "newcare":
      return (
        <svg {...baseProps}>
          <path
            className="fill-[#1D4ED8] dark:fill-[#2563EB]"
            d="M 3 13.5 V 12 C 3 7.029 7.029 3 12 3 H 16 V 6.75 C 14.481 6.75 13.25 7.981 13.25 9.5 V 13.5 H 3 Z"
          />
          <path
            className="fill-[#3B82F6] dark:fill-[#60A5FA]"
            d="M 16 3 H 24.5 C 26.985 3 29 5.015 29 7.5 V 13.5 H 18.75 V 9.5 C 18.75 7.981 17.519 6.75 16 6.75 V 3 Z"
          />
          <path
            className="fill-[var(--ink-primary)]"
            d="M 29 18.5 V 20 C 29 24.971 24.971 29 20 29 H 7.5 C 5.015 29 3 26.985 3 24.5 V 18.5 H 13.25 V 22.5 C 13.25 24.019 14.481 25.25 16 25.25 C 17.519 25.25 18.75 24.019 18.75 22.5 V 18.5 H 29 Z"
          />
        </svg>
      );

    // Sibling repo: ../inventory/app/icon.svg
    case "inventory":
      return (
        <svg {...baseProps}>
          <path
            className="fill-[#059669] dark:fill-[#10B981]"
            d="M16 2.5 L20.6 4.8 L13.4 8.4 L17.2 10.3 L24.4 6.7 L27.8 8.4 L16 14.3 L4.2 8.4 Z"
          />
          <path
            className="fill-[var(--ink-primary)]"
            d="M3.5 10.2 L14.9 15.9 V29.2 L3.5 23.5 Z"
          />
          <path
            className="fill-[var(--ink-secondary)]"
            d="M17.1 15.9 L28.5 10.2 V15.8 L17.1 21.5 Z"
          />
          <path
            className="fill-[var(--ink-secondary)]"
            d="M17.1 23.6 L28.5 17.9 V23.5 L17.1 29.2 Z"
          />
        </svg>
      );

    // Sibling repo: ../NexusOps/src/app/icon.svg
    case "nexusops":
      return (
        <svg {...baseProps}>
          <path
            d="M13.4 3.99 L16 2.49 L27.7 9.25 L27.7 16.98 L16 10.23 L13.4 11.73 Z"
            className="fill-[#2563EB] dark:fill-[#60A5FA]"
          />
          <path
            d="M27.7 19.75 L27.7 22.75 L16 29.51 L9.3 25.64 L21 18.89 L21 15.88 Z"
            className="fill-[var(--ink-primary)]"
          />
          <path
            d="M6.9 24.26 L4.3 22.75 L4.3 9.25 L11 5.38 L11 18.89 L13.6 20.39 Z"
            className="fill-[var(--ink-primary)]"
          />
        </svg>
      );

    // Sibling repo: ../synapflow/apps/web/src/app/icon.svg
    case "synapflow":
      return (
        <svg {...baseProps}>
          <path
            d="M5.5 3 H12 V9.5 L9.5 12 H3 V5.5 Z"
            className="fill-[var(--ink-primary)]"
          />
          <path
            d="M22.5 20 H29 V26.5 L26.5 29 H20 V22.5 Z"
            className="fill-[var(--ink-primary)]"
          />
          <path
            d="M12 4.2 C22.5 4.2 14.5 23.2 20 23.2 V26 C10.5 26 17.5 9.4 12 9.4 Z"
            className="fill-[#2563EB] dark:fill-[#60A5FA]"
          />
        </svg>
      );

    // Sibling repo: ../jobcraft-ai/apps/web/src/app/icon.svg
    case "jobcraft-ats":
      return (
        <svg {...baseProps}>
          <path
            className="fill-[var(--ink-primary)]"
            d="M5.5 3H17.5V11.5H26.5V19H21V23.5H16.5V29H5.5V3Z"
          />
          <path
            className="fill-[#C84127] dark:fill-[#E66249]"
            d="M19.5 3L26.5 9.5H19.5V3Z"
          />
          <path
            className="fill-[#C84127] dark:fill-[#E66249]"
            d="M23 21H26.5V29H18.5V25.5H23V21Z"
          />
        </svg>
      );

    // Sibling repo: ../rolecraft-ats/apps/web/src/app/icon.svg
    case "rolecraft-ats":
      return (
        <svg {...baseProps}>
          <path
            className="fill-[var(--ink-primary)]"
            d="M 29 16 A 13 13 0 1 1 16 3 V 6.8 A 9.2 9.2 0 1 0 25.2 16 Z"
          />
          <path
            className="fill-[#0F5C4D] dark:fill-[#2DD4BF]"
            d="M 22.2 16 A 6.2 6.2 0 1 1 16 9.8 V 13.4 A 2.6 2.6 0 1 0 18.6 16 Z"
          />
          <circle
            className="fill-[#0F5C4D] dark:fill-[#2DD4BF]"
            cx="24.8"
            cy="7.2"
            r="4.2"
          />
        </svg>
      );

    // Sibling repo: ../edemy/client/src/app/icon.svg
    case "ndemy":
      return (
        <svg {...baseProps}>
          <path
            className="fill-[var(--ink-primary)]"
            d="M5 27V8L11 5V27H5Z"
          />
          <path
            className="fill-[#B83B14] dark:fill-[#F06438]"
            d="M13 12L27 5V11.4L13 18.4V12Z"
          />
          <path
            className="fill-[var(--ink-primary)]"
            d="M21 16.6L27 13.6V27H21V16.6Z"
          />
        </svg>
      );

    // Sibling repo: ../Nobot/public/favicon.svg
    case "nobot":
      return (
        <svg {...baseProps}>
          <path
            className="fill-[var(--ink-primary)]"
            d="M24.3 5.2 L21.6 2.5 H10.4 L2.5 10.4 V21.6 L5.2 24.3 L8.1 21.3 L6.7 19.9 V12.1 L12.1 6.7 H19.9 L21.3 8.1 Z"
          />
          <path
            className="fill-[var(--ink-primary)]"
            d="M26.8 7.7 L29.5 10.4 V21.6 L21.6 29.5 H10.4 L7.7 26.8 L10.7 23.9 L12.1 25.3 H19.9 L25.3 19.9 V12.1 L23.9 10.7 Z"
          />
          <path
            className="fill-[#059669] dark:fill-[#10B981]"
            d="M14.26 15.74 A3.6 3.6 0 1 1 16.26 17.74 L13.0 21.7 L10.3 19.0 Z"
          />
        </svg>
      );

    // Sibling repo: ../ecwearable/src/app/icon.svg
    case "ecwearable":
      return (
        <svg {...baseProps}>
          <path
            className="fill-[var(--ink-primary)]"
            d="M10.5 2 H21.5 L20.2 4.8 H11.8 Z"
          />
          <path
            className="fill-[var(--ink-primary)]"
            d="M11.8 27.2 H20.2 L21.5 30 H10.5 Z"
          />
          <path
            className="fill-[var(--ink-primary)]"
            fillRule="evenodd"
            d="M11 6.5 H21 C24.6 6.5 26.5 8.4 26.5 12 V20 C26.5 23.6 24.6 25.5 21 25.5 H11 C7.4 25.5 5.5 23.6 5.5 20 V12 C5.5 8.4 7.4 6.5 11 6.5 Z M12.2 9.7 H19.8 C22.1 9.7 23.3 10.9 23.3 13.2 V18.8 C23.3 21.1 22.1 22.3 19.8 22.3 H12.2 C9.9 22.3 8.7 21.1 8.7 18.8 V13.2 C8.7 10.9 9.9 9.7 12.2 9.7 Z"
          />
          <path
            className="fill-[#059669] dark:fill-[#10B981]"
            d="M17.6 11.6 H21.2 L14.4 20.4 H10.8 Z"
          />
        </svg>
      );

    // Sibling repo: ../handson/frontend/src/app/icon.svg
    case "handson":
      return (
        <svg {...baseProps}>
          <path
            d="M3 14.5V10H8.5V4H23.5V10H29V14.5H21.5L16 9L10.5 14.5Z"
            className="fill-[#C2492A] dark:fill-[#E06343]"
          />
          <path
            d="M3 17.5H10.5L16 23L21.5 17.5H29V22H23.5V28H8.5V22H3Z"
            className="fill-[#1D5C43] dark:fill-[#4BB386]"
          />
        </svg>
      );

    // Sibling repo: ../raildesk-bd/frontEnd/public/favicon.svg
    case "nrl":
      return (
        <svg {...baseProps}>
          <path
            className="fill-[var(--ink-primary)]"
            d="M3.5 29 L11.5 3 H14.8 L8.5 29 Z"
          />
          <path
            className="fill-[var(--ink-primary)]"
            d="M28.5 29 L20.5 3 H17.2 L23.5 29 Z"
          />
          <path
            className="fill-[#059669] dark:fill-[#10B981]"
            d="M7.2 21.8 L16 13.2 L24.8 21.8 L23.3 26.2 L16 19 L8.7 26.2 Z"
          />
        </svg>
      );

    // Sibling repo: ../niloy-mrt/public/favicon.svg
    case "niloy-mrt":
      return (
        <svg {...baseProps}>
          <path
            className="fill-[#047857] dark:fill-[#34D399]"
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 7H20A9 9 0 0 1 20 25H12A9 9 0 0 1 12 7ZM12 10.5H20A5.5 5.5 0 0 1 20 21.5H12A5.5 5.5 0 0 1 12 10.5Z"
          />
          <circle
            className="fill-[var(--ink-primary)]"
            cx="10.5"
            cy="8.75"
            r="4.25"
          />
          <circle
            className="fill-[var(--ink-primary)]"
            cx="21.5"
            cy="23.25"
            r="4.25"
          />
        </svg>
      );

    // Sibling repo: ../nqr/public/favicon.svg
    case "nqr":
      return (
        <svg {...baseProps}>
          <path
            className="fill-[var(--ink-primary)]"
            fillRule="evenodd"
            clipRule="evenodd"
            d="M3 3H15V15H3ZM6.5 6.5V11.5H11.5V6.5Z"
          />
          <path
            className="fill-[var(--ink-primary)]"
            d="M19 3H29V12H25V7H19Z"
          />
          <path
            className="fill-[var(--ink-primary)]"
            d="M3 19H7V25H12V29H3Z"
          />
          <path
            className="fill-[#047857] dark:fill-[#10B981]"
            d="M15.5 29L29 15.5V22L22 29Z"
          />
        </svg>
      );

    // Sibling repo: ../whattocook/app/icon.svg
    case "whattocook":
      return (
        <svg {...baseProps}>
          <path
            className="fill-[var(--ink-primary)]"
            d="M4 16H28C27.6 22.4 23.4 26.5 18.8 27.2L19.5 28.5H12.5L13.2 27.2C8.6 26.5 4.4 22.4 4 16Z"
          />
          <path
            className="fill-[#C2410C] dark:fill-[#FB923C]"
            d="M17.4 3.5C16.2 6.8 19.6 8.6 17.8 13.5C16.6 13.9 14.4 13.6 14 12.4C12.8 9.2 16.2 7.2 17.4 3.5Z"
          />
        </svg>
      );

    // Sibling repo: ../blogNext/app/icon.svg
    case "blog-next":
      return (
        <svg {...baseProps}>
          <path className="fill-[var(--ink-primary)]" d="M3 4H22L19 10H3Z" />
          <path className="fill-[var(--ink-primary)]" d="M6 13H17.5L14.5 19H6Z" />
          <path className="fill-[var(--ink-primary)]" d="M3 22H13L10 28H3Z" />
          <path
            className="fill-[#C2410C] dark:fill-[#EA580C]"
            d="M26 4H29V28H14L26 4Z"
          />
        </svg>
      );

    // Sibling repo: ../netflixClone1/public/favicon.svg
    case "nflix":
      return (
        <svg {...baseProps}>
          <path
            className="fill-[#D40812] dark:fill-[#F6121D]"
            d="M6 5H12V27H6L2 23V9Z"
          />
          <path
            className="fill-[var(--ink-primary)]"
            d="M15 5H26L30 9V23L26 27H15L25 16Z"
          />
        </svg>
      );

    // Clean geometric square monogram fallback for any future entry
    default:
      return (
        <svg {...baseProps}>
          <rect
            x="5"
            y="5"
            width="22"
            height="22"
            rx="4"
            className="stroke-[var(--ink-primary)]"
            strokeWidth="2.5"
          />
          <rect
            x="12"
            y="12"
            width="8"
            height="8"
            rx="1.5"
            className="fill-[var(--accent)]"
          />
        </svg>
      );
  }
}

export interface ProjectLogoBadgeProps {
  projectId: string;
  size?: "sm" | "md" | "lg";
  active?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<
  NonNullable<ProjectLogoBadgeProps["size"]>,
  { box: string; icon: number }
> = {
  sm: { box: "w-7 h-7", icon: 16 },
  md: { box: "w-8 h-8", icon: 18 },
  lg: { box: "w-9 h-9", icon: 20 },
};

/**
 * Hairline rounded-lg container around each project's genuine SVG logo.
 * Includes subtle spring lift and optical top-edge border illumination on
 * hover/active without triggering layout shift.
 */
export default function ProjectLogoBadge({
  projectId,
  size = "md",
  active = false,
  className = "",
}: ProjectLogoBadgeProps) {
  const reduceMotion = useReducedMotionSafe();
  const canHover = useCanHover();
  const dims = SIZE_CLASSES[size];

  return (
    <motion.span
      data-project-logo-badge={projectId}
      aria-hidden="true"
      animate={
        reduceMotion
          ? undefined
          : active
          ? { y: -1.5, scale: 1.04 }
          : { y: 0, scale: 1 }
      }
      whileHover={
        canHover && !reduceMotion ? { y: -1.5, scale: 1.04 } : undefined
      }
      whileTap={
        reduceMotion
          ? undefined
          : { scale: TAP_SCALE.icon, transition: SPRING_TACTILE }
      }
      transition={reduceMotion ? { duration: 0 } : SPRING_LOGO}
      className={`inline-flex items-center justify-center shrink-0 rounded-lg bg-[var(--bg-elevated)] border transition-[border-color,box-shadow,background-color] duration-fast ease-ui will-change-transform ${
        dims.box
      } ${
        active
          ? "border-[var(--accent-border)] shadow-[inset_0_1px_0_var(--specular-accent)]"
          : "border-[var(--border-hairline)] shadow-[inset_0_1px_0_var(--specular-top)] group-hover:border-[var(--accent-border)] group-hover:shadow-[inset_0_1px_0_var(--specular-accent)]"
      } ${className}`.trim()}
    >
      <ProjectLogoMark projectId={projectId} size={dims.icon} />
    </motion.span>
  );
}
