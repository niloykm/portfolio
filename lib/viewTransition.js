import { flushSync } from "react-dom";

/**
 * Checks whether the browser supports native View Transitions and the user has
 * not opted into reduced motion.
 */
export function supportsViewTransitions() {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return false;
  }
  if (typeof document.startViewTransition !== "function") {
    return false;
  }
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Runs a DOM/React state update inside `document.startViewTransition` when
 * supported, falling back synchronously when unsupported or reduced-motion is active.
 */
export function runViewTransition(updateFn, { onBefore, onFinished } = {}) {
  if (!supportsViewTransitions()) {
    onBefore?.();
    updateFn();
    onFinished?.();
    return {
      usedViewTransition: false,
      finished: Promise.resolve(),
    };
  }

  onBefore?.();

  try {
    const transition = document.startViewTransition(() => {
      flushSync(() => {
        updateFn();
      });
    });

    const safeFinished = transition.finished
      .catch(() => {
        // Ignore skipped/aborted view transitions on rapid user interaction
      })
      .finally(() => {
        onFinished?.();
      });

    return {
      usedViewTransition: true,
      finished: safeFinished,
    };
  } catch {
    updateFn();
    onFinished?.();
    return {
      usedViewTransition: false,
      finished: Promise.resolve(),
    };
  }
}
