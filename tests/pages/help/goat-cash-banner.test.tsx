import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { GoatCashBanner } from "@/pages/help/components/goat-cash-banner";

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

it("counts GOAT.CASH taps as Home unless told otherwise", async () => {
  vi.spyOn(window, "open").mockReturnValue(null);
  render(<GoatCashBanner />);
  await userEvent.setup().click(screen.getByRole("button"));
  expect(track).toHaveBeenCalledWith(
    expect.anything(),
    expect.objectContaining({
      bannerName: "goat_cash",
      location: "homescreen",
    }),
  );
});
