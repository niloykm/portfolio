"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { DURATION, EASE_EDITORIAL } from "@/lib/motion";

let hasMountedOnce = false;

export default function Template({ children }) {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    hasMountedOnce = true;
  }, []);

  return (
    <motion.div
      key={pathname}
      initial={
        hasMountedOnce && !shouldReduceMotion ? { opacity: 0, y: 6 } : false
      }
      animate={{ opacity: 1, y: 0 }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { duration: DURATION.fast, ease: EASE_EDITORIAL }
      }
    >
      {children}
    </motion.div>
  );
}
