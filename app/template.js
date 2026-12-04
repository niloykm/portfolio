"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MICRO_TRANSITION } from "@/lib/motion";
import { usePathname } from "next/navigation";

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
      transition={MICRO_TRANSITION}
    >
      {children}
    </motion.div>
  );
}
