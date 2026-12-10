import { type RefObject, useEffect } from "react";

/** Viewport shrink (px) that counts as the soft keyboard being open. */
const KEYBOARD_THRESHOLD_PX = 100;
/** Gap kept between the drawer's top edge and the top of the visible area. */
const TOP_GAP_PX = 16;

/**
 * Keeps a bottom vaul drawer fully visible above the Android soft keyboard.
 *
 * Use together with `repositionInputs={false}` on the Drawer: vaul's own
 * repositioning keeps the drawer at full height while pushing it up by the
 * keyboard height, so its top (and the focused input) ends up off-screen, and
 * it often fails to undo its inline styles once the keyboard closes.
 *
 * Instead, while the keyboard is open this pins the drawer to the top of the
 * keyboard, caps its height to the visible area (its scroll body then scrolls)
 * and scrolls the focused field into view. When the keyboard closes the inline
 * styles are removed, so the drawer returns to its natural layout.
 */
export function useDrawerKeyboardFit(
  contentRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    let frame = 0;
    let fitted = false;

    const fit = () => {
      const content = contentRef.current;
      if (!content) return;

      const keyboard =
        window.innerHeight - viewport.height - viewport.offsetTop;
      if (keyboard < KEYBOARD_THRESHOLD_PX) {
        if (!fitted) return;
        fitted = false;
        content.style.removeProperty("bottom");
        content.style.removeProperty("max-height");
        // The focused field was scrolled into view inside the drawer body;
        // with the full height back, show the step from its top again.
        for (const el of content.querySelectorAll<HTMLElement>("*")) {
          if (el.scrollTop > 0) el.scrollTop = 0;
        }
        return;
      }

      fitted = true;
      content.style.bottom = `${keyboard}px`;
      content.style.maxHeight = `${viewport.height - TOP_GAP_PX}px`;

      const active = document.activeElement;
      if (active instanceof HTMLElement && content.contains(active)) {
        active.scrollIntoView({ block: "center" });
      }
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };

    viewport.addEventListener("resize", schedule);
    viewport.addEventListener("scroll", schedule);
    // Switching between inputs while the keyboard stays open fires no resize.
    document.addEventListener("focusin", schedule);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", schedule);
      viewport.removeEventListener("scroll", schedule);
      document.removeEventListener("focusin", schedule);
    };
  }, [contentRef]);
}
