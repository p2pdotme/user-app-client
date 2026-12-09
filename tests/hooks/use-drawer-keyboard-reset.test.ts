import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDrawerKeyboardReset } from "@/hooks/use-drawer-keyboard-reset";

class FakeViewport extends EventTarget {
  height = 800;
  resizeTo(height: number) {
    this.height = height;
    this.dispatchEvent(new Event("resize"));
  }
}

function makeDrawer() {
  const content = document.createElement("div");
  const scroller = document.createElement("div");
  content.appendChild(scroller);
  content.style.height = "420px";
  content.style.bottom = "300px";
  scroller.scrollTop = 250;
  return { content, scroller };
}

describe("useDrawerKeyboardReset", () => {
  let viewport: FakeViewport;

  beforeEach(() => {
    viewport = new FakeViewport();
    vi.stubGlobal("visualViewport", viewport);
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("clears vaul's inline styles and scroll when the keyboard closes", () => {
    const { content, scroller } = makeDrawer();
    renderHook(() => useDrawerKeyboardReset({ current: content }));

    viewport.resizeTo(450); // keyboard opens
    expect(content.style.height).toBe("420px");

    viewport.resizeTo(800); // keyboard closes
    expect(content.style.height).toBe("");
    expect(content.style.bottom).toBe("");
    expect(scroller.scrollTop).toBe(0);
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it("ignores small viewport changes that are not the keyboard", () => {
    const { content } = makeDrawer();
    renderHook(() => useDrawerKeyboardReset({ current: content }));

    viewport.resizeTo(760);
    viewport.resizeTo(800);
    expect(content.style.height).toBe("420px");
  });

  it("does nothing when the drawer is not mounted", () => {
    renderHook(() => useDrawerKeyboardReset({ current: null }));
    viewport.resizeTo(450);
    expect(() => viewport.resizeTo(800)).not.toThrow();
  });
});
