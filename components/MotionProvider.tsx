"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";

export default function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>{children}</SmoothScrollProvider>
    </MotionConfig>
  );
}
