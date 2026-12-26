import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CoinsMeBanner } from "@/pages/help/components/coinsme-banner";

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

describe("CoinsMeBanner", () => {
  it("invites people to the New Year challenge, reading out only the words", () => {
    const { container } = render(<CoinsMeBanner />);
    expect(screen.getByRole("button")).toHaveAccessibleName(
      /^Start saving this New Year Four weeks\. Four stars\. Become a Captain\. Start challenge ?coins\.me$/,
    );
    const art = container.querySelectorAll('img:not([alt="coins.me"])');
    expect(art.length).toBeGreaterThan(0);
    for (const image of art) expect(image).toHaveAttribute("alt", "");
  });

  it("opens the challenge and tracks the campaign", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    render(<CoinsMeBanner />);
    await userEvent.setup().click(screen.getByRole("button"));
    // No query string: coins.me only returns people here after they sign in
    // when the link is exactly this.
    expect(open).toHaveBeenCalledWith(
      "https://app.coins.me/squad",
      "_blank",
      "noopener,noreferrer",
    );
    expect(track).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        bannerName: "coinsme_swap",
        variant: "new_year_challenge",
        location: "homescreen",
      }),
    );
  });

  it("tracks the screen it is shown on", async () => {
    vi.spyOn(window, "open").mockReturnValue(null);
    render(<CoinsMeBanner location="buy_completed" />);
    await userEvent.setup().click(screen.getByRole("button"));
    expect(track).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        bannerName: "coinsme_swap",
        location: "buy_completed",
      }),
    );
  });
});
