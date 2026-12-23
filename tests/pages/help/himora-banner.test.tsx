import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HimoraBanner } from "@/pages/help/components/himora-banner";

const track = vi.hoisted(() => vi.fn());
// Only what the banner takes from these two barrels: the real ones reach the
// PWA virtual module and the wallet.
vi.mock("@/hooks", () => ({ useAnalytics: () => ({ track }) }));
vi.mock("@/components", () => ({
  BannerItem: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

afterEach(() => {
  vi.restoreAllMocks();
  track.mockReset();
});

describe("HimoraBanner", () => {
  it("says what the game is over the 3D art", () => {
    render(<HimoraBanner />);
    const banner = screen.getByRole("button", { name: /Play now/ });
    expect(banner).toHaveTextContent("Browser game · No install");
    expect(banner).toHaveTextContent("Play. Collect stones.");
    expect(banner).toHaveTextContent("Sell them for USDC.");
  });

  it("opens himora.app and tracks which copy was tapped", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    render(<HimoraBanner />);
    await userEvent.setup().click(screen.getByRole("button"));
    expect(open).toHaveBeenCalledWith(
      "https://himora.app/",
      "_blank",
      "noopener,noreferrer",
    );
    expect(track).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        bannerName: "himora",
        variant: "sell_for_usdc",
      }),
    );
  });

  it("keeps the art decorative, so only the words are read out", () => {
    const { container } = render(<HimoraBanner />);
    const images = [...container.querySelectorAll("img")];
    expect(images).toHaveLength(3);
    for (const image of images) expect(image).toHaveAttribute("alt", "");
    expect(screen.getByRole("button")).toHaveAccessibleName(
      /^Browser game · No install Play\. Collect stones\. ?Sell them for USDC\. Play now$/,
    );
  });
});
