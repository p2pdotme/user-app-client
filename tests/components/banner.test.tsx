import { screen } from "@testing-library/react";
import { renderWithProviders } from "@tests/helpers/render";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Banner } from "@/components/banner";

const settingsState = { currency: { currency: "NGN" } };

vi.mock("@/contexts", () => ({
  usePWA: () => ({
    isInstallPromptVisible: false,
    handleInstallClick: vi.fn(),
  }),
  useSettings: () => ({ settings: settingsState }),
}));
vi.mock("@/hooks", () => ({
  useAnalytics: () => ({ track: vi.fn() }),
  useRewardsConfig: () => ({ data: undefined }),
  useTypewriter: (text: string) => text,
}));
// The slides take BannerItem from the barrel, which also reaches the PWA
// virtual module and the wallet.
vi.mock("@/components", () => ({
  BannerItem: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/partner-drawer", () => ({
  PartnerDrawer: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
// Embla measures the page, which jsdom cannot do.
vi.mock("@/components/ui/carousel", () => ({
  Carousel: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  CarouselContent: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
  CarouselItem: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
}));

describe("home banner carousel", () => {
  afterEach(() => {
    settingsState.currency = { currency: "NGN" };
  });

  it.each(["INR", "NGN", "BRL", "ARS"])("shows Panda.fun in %s", (code) => {
    settingsState.currency = { currency: code };
    renderWithProviders(<Banner />);
    expect(screen.getByAltText("Panda.fun")).toBeInTheDocument();
  });

  it.each(["INR", "NGN", "BRL", "ARS"])(
    "shows coins.me stocks and gold first in %s",
    (code) => {
      settingsState.currency = { currency: code };
      renderWithProviders(<Banner />);
      expect(screen.getAllByRole("button")[0]).toHaveAccessibleName(
        /^Buy tokenised stocks and gold/,
      );
    },
  );

  it.each(["INR", "NGN", "BRL", "ARS"])(
    "does not show the coins.me New Year challenge in %s",
    (code) => {
      settingsState.currency = { currency: code };
      renderWithProviders(<Banner />);
      expect(
        screen.queryByText("Start saving this New Year"),
      ).not.toBeInTheDocument();
    },
  );
});
