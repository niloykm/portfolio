"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";

interface SmoothScrollContextValue {
  stop: () => void;
  start: () => void;
  scrollTo: (
    target: string | number | HTMLElement,
    options?: { immediate?: boolean; offset?: number }
  ) => void;
  lenis: null;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  stop: () => {},
  start: () => {},
  scrollTo: () => {},
  lenis: null,
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

/**
 * Provides native browser scrolling with clean, single-offset header-aware
 * anchor navigation. Lenis has been intentionally removed so desktop wheel,
 * trackpad momentum, keyboard navigation, and mobile touch scroll stay 100%
 * native with zero lag or anchor overshoot.
 */
export default function SmoothScrollProvider({
  children,
}: {
  children: ReactNode;
}) {
  const stop = useCallback(() => {
    // Individual overlays (TeardownDrawer, CommandPalette) manage scoped body scroll-lock.
  }, []);

  const start = useCallback(() => {
    // Individual overlays (TeardownDrawer, CommandPalette) release scoped body scroll-lock.
  }, []);

  const scrollTo = useCallback(
    (
      target: string | number | HTMLElement,
      options?: { immediate?: boolean; offset?: number }
    ) => {
      if (typeof window === "undefined") return;

      const prefersReduced =
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      const behavior: ScrollBehavior =
        prefersReduced || options?.immediate ? "auto" : "smooth";

      if (typeof target === "number") {
        window.scrollTo({ top: Math.max(0, Math.round(target)), behavior });
        return;
      }

      const targetEl =
        typeof target === "string"
          ? document.querySelector(target)
          : target instanceof HTMLElement
          ? target
          : null;

      if (!(targetEl instanceof HTMLElement)) return;

      const headerHeight =
        document.querySelector("header")?.getBoundingClientRect().height || 56;
      const top = Math.max(
        0,
        Math.round(
          window.scrollY +
            targetEl.getBoundingClientRect().top -
            headerHeight +
            (options?.offset ?? 0)
        )
      );

      window.scrollTo({ top, behavior });
    },
    []
  );

  const value = useMemo<SmoothScrollContextValue>(
    () => ({
      stop,
      start,
      scrollTo,
      lenis: null,
    }),
    [stop, start, scrollTo]
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
