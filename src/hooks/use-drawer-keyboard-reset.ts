import { type RefObject, useEffect } from "react";

/** Viewport shrink (px) that counts as the soft keyboard being open. */
const KEYBOARD_THRESHOLD_PX = 150;

/**
 * Restores a vaul drawer to its initial layout once the soft keyboard closes.
 *
 * On Android, vaul's `repositionInputs` sets an inline `height`/`bottom` on
 * the drawer while the keyboard is open, but only undoes them if an input is
 * still focused when the keyboard closes. Tapping a button (e.g. "Review")
 * moves focus first, so the drawer stays shifted up with empty space below.
 * `scrollIntoView` on focused inputs also leaves the drawer body scrolled.
 *
 * When the visual viewport grows back to full height, this clears those
 * inline styles and scrolls the drawer (and window) back to the top.
 */
export function useDrawerKeyboardReset(
  contentRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    let fullHeight = viewport.height;
    let keyboardOpen = false;
    let frame = 0;

    const reset = () => {
      const content = contentRef.current;
      if (!content) return;
      content.style.removeProperty("height");
      content.style.removeProperty("bottom");
      for (const el of content.querySelectorAll<HTMLElement>("*")) {
        if (el.scrollTop > 0) el.scrollTop = 0;
      }
      window.scrollTo(0, 0);
    };

    const onResize = () => {
      const height = viewport.height;
      if (height > fullHeight) fullHeight = height;

      const isOpen = fullHeight - height > KEYBOARD_THRESHOLD_PX;
      if (keyboardOpen && !isOpen) {
        // Run after vaul's own visualViewport handler for this event.
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(reset);
      }
      keyboardOpen = isOpen;
    };

    viewport.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", onResize);
    };
  }, [contentRef]);
}
