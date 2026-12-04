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
export function runViewTransition(
  updateFn,
  { onBefore, onFinished, disableCssTransitions = false } = {}
) {
  const rootEl =
    typeof document !== "undefined" ? document.documentElement : null;

  const begin = () => {
    if (disableCssTransitions && rootEl) {
      rootEl.classList.add("theme-switching");
    }
    onBefore?.();
  };

  const cleanup = () => {
    if (disableCssTransitions && rootEl) {
      rootEl.classList.remove("theme-switching");
    }
    onFinished?.();
  };

  if (!supportsViewTransitions()) {
    begin();
    updateFn();
    if (disableCssTransitions && typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => {
        requestAnimationFrame(cleanup);
      });
    } else {
      cleanup();
    }
    return {
      usedViewTransition: false,
      finished: Promise.resolve(),
    };
  }

  begin();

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
        cleanup();
      });

    return {
      usedViewTransition: true,
      finished: safeFinished,
    };
  } catch {
    updateFn();
    cleanup();
    return {
      usedViewTransition: false,
      finished: Promise.resolve(),
    };
  }
}
