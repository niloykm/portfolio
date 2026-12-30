let lockCount = 0;
let savedOverflow = "";
let savedOverscroll = "";

/**
 * Reference-counted body scroll lock so transitioning directly from one modal
 * (e.g. CommandPalette) into another (e.g. TeardownDrawer) never prematurely
 * restores scrolling while the second overlay is still open.
 */
export function acquireScrollLock(): void {
  if (typeof document === "undefined") return;
  if (lockCount === 0) {
    const current = document.body.style.overflow;
    savedOverflow = current === "hidden" ? "" : current;
    document.body.style.overflow = "hidden";

    const currentOverscroll = document.documentElement.style.overscrollBehavior;
    savedOverscroll = currentOverscroll === "none" ? "" : currentOverscroll;
    document.documentElement.style.overscrollBehavior = "none";
  }
  lockCount += 1;
}

export function releaseScrollLock(): void {
  if (typeof document === "undefined" || lockCount <= 0) return;
  lockCount -= 1;
  if (lockCount === 0) {
    if (savedOverflow) {
      document.body.style.overflow = savedOverflow;
    } else {
      document.body.style.removeProperty("overflow");
    }
    savedOverflow = "";

    if (savedOverscroll) {
      document.documentElement.style.overscrollBehavior = savedOverscroll;
    } else {
      document.documentElement.style.removeProperty("overscroll-behavior");
    }
    savedOverscroll = "";
  }
}
