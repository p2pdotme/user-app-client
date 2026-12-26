import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PandaBanner } from "@/pages/help/components/panda-banner";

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

describe("PandaBanner", () => {
  it.each([
    [undefined, "homescreen"],
    ["prize_draw", "prize_draw"],
  ] as const)(
    "opens panda.fun and tracks location %s as %s",
    async (location, tracked) => {
      const open = vi.spyOn(window, "open").mockReturnValue(null);
      render(<PandaBanner location={location} />);
      await userEvent.setup().click(screen.getByRole("button"));
      expect(open).toHaveBeenCalledWith(
        "https://panda.fun/",
        "_blank",
        "noopener,noreferrer",
      );
      expect(track).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ bannerName: "panda_fun", location: tracked }),
      );
    },
  );
});
