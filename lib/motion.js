// Restrained, tactile GPU-composited motion tokens (easings, springs, durations, variants)
// Strictly animates transform, opacity, and clip-path; never layout properties (width/height/top/left/margin).

export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT_QUART = [0.76, 0, 0.24, 1];

export const MICRO_TRANSITION = {
  duration: 0.22,
  ease: EASE_OUT_EXPO,
};

export const HERO_TRANSITION = {
  duration: 0.34,
  ease: EASE_OUT_EXPO,
};

export const REVEAL_TRANSITION = {
  duration: 0.4,
  ease: EASE_OUT_EXPO,
};

export const DRAWER_TRANSITION = {
  duration: 0.26,
  ease: EASE_OUT_EXPO,
};

export const MODAL_TRANSITION = {
  duration: 0.25,
  ease: EASE_OUT_EXPO,
};

export const ICON_SWAP_TRANSITION = {
  duration: 0.18,
  ease: EASE_OUT_EXPO,
};

export const FILTER_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 30,
};

export const SNAPPY_SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

export const GENTLE_SPRING = {
  type: "spring",
  stiffness: 300,
  damping: 30,
  mass: 0.9,
};

export const TACTILE_SPRING = {
  type: "spring",
  stiffness: 500,
  damping: 30,
};

export const SCROLL_SPRING = {
  stiffness: 180,
  damping: 32,
  restDelta: 0.001,
};

export const TAB_LAYOUT_TRANSITION = SNAPPY_SPRING;

export const VIEWPORT_CONFIG = {
  once: true,
  amount: "some",
};

export const TACTILE_TAP = {
  scale: 0.975,
};

export const heroContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.02,
    },
  },
};

export const heroItemVariants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: HERO_TRANSITION,
  },
};

// Keeps H1 & portrait at opacity: 1 on mount so initial LCP paint is never delayed
export const heroLcpItemVariants = {
  hidden: {
    opacity: 1,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: HERO_TRANSITION,
  },
};

export const staggerContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.03,
    },
  },
};

export const staggerItemVariants = {
  hidden: {
    opacity: 0,
    y: 14,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: REVEAL_TRANSITION,
  },
};
