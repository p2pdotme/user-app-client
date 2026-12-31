import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CoinsMeInvestBanner } from "@/pages/help/components/coinsme-invest-banner";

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

describe("CoinsMeInvestBanner", () => {
  it("offers tokenised stocks and gold, reading out only the words", () => {
    render(<CoinsMeInvestBanner />);
    expect(screen.getByRole("button")).toHaveAccessibleName(
      /^Buy tokenised stocks and gold Nvidia, Apple, Tesla and PAXG gold\. Pay with USDC\. Start investing ?coins\.me$/,
    );
  });

  it("opens US Stocks on coins.me and tracks the tap", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    render(<CoinsMeInvestBanner />);
    await userEvent.setup().click(screen.getByRole("button"));
    expect(open).toHaveBeenCalledWith(
      "https://app.coins.me/invest?tab=stocks",
      "_blank",
      "noopener,noreferrer",
    );
    expect(track).toHaveBeenCalledWith(expect.anything(), {
      status: "banner_clicked",
      bannerName: "coinsme_invest",
      location: "homescreen",
    });
  });
});
