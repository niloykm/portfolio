"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Lenis from "lenis";

interface SmoothScrollContextValue {
  stop: () => void;
  start: () => void;
  scrollTo: (
    target: string | number | HTMLElement,
    options?: { immediate?: boolean; offset?: number }
  ) => void;
  lenis: Lenis | null;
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

export default function SmoothScrollProvider({
  children,
}: {
  children: ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const finePointerQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    );

    let rafId = 0;

    const destroyLenis = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
        setLenisInstance(null);
      }
    };

    const syncLenis = () => {
      const shouldEnable =
        finePointerQuery.matches && !reducedMotionQuery.matches;

      if (!shouldEnable) {
        destroyLenis();
        return;
      }

      if (lenisRef.current) {
        return;
      }

      const lenis = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 1,
      });

      lenisRef.current = lenis;
      setLenisInstance(lenis);

      const raf = (time: number) => {
        lenis.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };

      rafId = window.requestAnimationFrame(raf);
    };

    syncLenis();

    reducedMotionQuery.addEventListener("change", syncLenis);
    finePointerQuery.addEventListener("change", syncLenis);

    return () => {
      reducedMotionQuery.removeEventListener("change", syncLenis);
      finePointerQuery.removeEventListener("change", syncLenis);
      destroyLenis();
    };
  }, []);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const scrollTo = useCallback(
    (
      target: string | number | HTMLElement,
      options?: { immediate?: boolean; offset?: number }
    ) => {
      if (typeof window === "undefined") return;

      const prefersReduced =
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

      const targetEl =
        typeof target === "string"
          ? document.querySelector(target)
          : target instanceof HTMLElement
          ? target
          : null;
      const scrollMarginTop =
        targetEl instanceof HTMLElement
          ? Number.parseFloat(getComputedStyle(targetEl).scrollMarginTop) || 0
          : 0;
      const scrollPaddingTop =
        Number.parseFloat(
          getComputedStyle(document.documentElement).scrollPaddingTop
        ) || 0;
      const effectiveOffset =
        options?.offset !== undefined
          ? options.offset
          : scrollMarginTop || scrollPaddingTop
          ? 0
          : -56;

      if (lenisRef.current && !prefersReduced) {
        lenisRef.current.scrollTo(target, {
          immediate: options?.immediate,
          offset: effectiveOffset,
          duration: 0.85,
          easing: (t) => 1 - Math.pow(1 - t, 3),
        });
        return;
      }

      const behavior: ScrollBehavior =
        prefersReduced || options?.immediate ? "auto" : "smooth";

      if (typeof target === "number") {
        window.scrollTo({ top: Math.max(0, target), behavior });
        return;
      }

      if (targetEl instanceof HTMLElement) {
        const top = Math.max(
          0,
          window.scrollY +
            targetEl.getBoundingClientRect().top -
            scrollMarginTop -
            scrollPaddingTop +
            effectiveOffset
        );
        window.scrollTo({ top, behavior });
      }
    },
    []
  );

  const value = useMemo(
    () => ({
      stop,
      start,
      scrollTo,
      lenis: lenisInstance,
    }),
    [stop, start, scrollTo, lenisInstance]
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
