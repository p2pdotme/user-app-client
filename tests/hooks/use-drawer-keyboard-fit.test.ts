import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDrawerKeyboardFit } from "@/hooks/use-drawer-keyboard-fit";

const WINDOW_HEIGHT = 800;

class FakeViewport extends EventTarget {
  height = WINDOW_HEIGHT;
  offsetTop = 0;
  resizeTo(height: number, offsetTop = 0) {
    this.height = height;
    this.offsetTop = offsetTop;
    this.dispatchEvent(new Event("resize"));
  }
}

function makeDrawer() {
  const content = document.createElement("div");
  const scroller = document.createElement("div");
  const input = document.createElement("input");
  scroller.appendChild(input);
  content.appendChild(scroller);
  document.body.appendChild(content);
  input.scrollIntoView = vi.fn();
  return { content, scroller, input };
}

describe("useDrawerKeyboardFit", () => {
  let viewport: FakeViewport;

  beforeEach(() => {
    viewport = new FakeViewport();
    vi.stubGlobal("visualViewport", viewport);
    vi.stubGlobal("innerHeight", WINDOW_HEIGHT);
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });
  });

  afterEach(() => {
    document.body.innerHTML = "";
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("pins the drawer above the keyboard and shows the focused field", () => {
    const { content, input } = makeDrawer();
    renderHook(() => useDrawerKeyboardFit({ current: content }));

    input.focus();
    viewport.resizeTo(450); // 350px keyboard

    expect(content.style.bottom).toBe("350px");
    expect(content.style.maxHeight).toBe("434px");
    expect(input.scrollIntoView).toHaveBeenCalledWith({ block: "center" });
  });

  it("accounts for the visual viewport being panned", () => {
    const { content } = makeDrawer();
    renderHook(() => useDrawerKeyboardFit({ current: content }));

    viewport.resizeTo(450, 100);
    expect(content.style.bottom).toBe("250px");
  });

  it("restores the natural layout and scroll when the keyboard closes", () => {
    const { content, scroller } = makeDrawer();
    renderHook(() => useDrawerKeyboardFit({ current: content }));

    viewport.resizeTo(450);
    scroller.scrollTop = 120;
    viewport.resizeTo(WINDOW_HEIGHT);

    expect(content.style.bottom).toBe("");
    expect(content.style.maxHeight).toBe("");
    expect(scroller.scrollTop).toBe(0);
  });

  it("ignores small viewport changes that are not the keyboard", () => {
    const { content, scroller } = makeDrawer();
    renderHook(() => useDrawerKeyboardFit({ current: content }));

    scroller.scrollTop = 120;
    viewport.resizeTo(760);
    viewport.resizeTo(WINDOW_HEIGHT);

    expect(content.style.bottom).toBe("");
    expect(scroller.scrollTop).toBe(120);
  });

  it("does nothing when the drawer is not mounted", () => {
    renderHook(() => useDrawerKeyboardFit({ current: null }));
    expect(() => viewport.resizeTo(450)).not.toThrow();
  });
});
