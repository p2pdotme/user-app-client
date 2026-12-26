import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { makeOrder } from "@tests/helpers/factories";
import { renderWithProviders } from "@tests/helpers/render";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BuyCompleted } from "@/pages/order/buy/completed";

const track = vi.hoisted(() => vi.fn());

// Keep the receipt off the chain, the wallet and the network.
vi.mock("@p2pdotme/sdk/react", () => ({
  useOrders: () => ({
    decryptPaymentAddress: async () => ({ isErr: () => true }),
  }),
}));
vi.mock("@lottiefiles/dotlottie-react", () => ({ DotLottieReact: () => null }));
vi.mock("@/core/adapters/thirdweb/chain", () => ({ viemChain: {} }));
vi.mock("@/core/fees", () => ({
  getOrderFeeDetails: () => ({
    match: async (onOk: (details: unknown) => unknown) =>
      onOk({ fixedFeePaid: 0, actualUsdtAmount: 100, actualFiatAmount: 8500 }),
  }),
}));
vi.mock("@/hooks", () => ({
  useAnalytics: () => ({ track, trackWithDedupe: vi.fn() }),
}));
vi.mock("@/hooks/use-event-timestamp", () => ({
  useUsdcTransferTxHash: () => ({ data: undefined, isLoading: false }),
}));
vi.mock("@/hooks/use-receipt-share", () => ({
  useReceiptShare: () => ({ shareReceipt: vi.fn(), isSharing: false }),
}));
vi.mock("@/components", () => ({
  BannerItem: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/prizerail-draw-card", () => ({
  PrizerailDrawCard: () => <div>draw card</div>,
}));
vi.mock("@/components/tip-merchant-card", () => ({
  TipMerchantCard: () => <div>tip card</div>,
}));
vi.mock("@/components/request-proof-card", () => ({
  OnchainProofCard: () => <div>proof card</div>,
}));
vi.mock("@/components/receipt-payment-id-field", () => ({
  ReceiptPaymentIdField: () => null,
}));

const follows = (first: Element, second: Element) =>
  !!(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);

describe("BuyCompleted", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    track.mockReset();
  });

  it("shows coins.me between the draw card and the tip card", () => {
    renderWithProviders(
      <BuyCompleted order={makeOrder({ status: "COMPLETED" })} />,
    );
    const banner = screen.getByAltText("coins.me");
    expect(follows(screen.getByText("draw card"), banner)).toBe(true);
    expect(follows(banner, screen.getByText("tip card"))).toBe(true);
    // Never two partner banners on a receipt.
    expect(screen.queryByAltText("Panda.fun")).not.toBeInTheDocument();
  });

  it("counts taps apart from the home carousel's", async () => {
    vi.spyOn(window, "open").mockReturnValue(null);
    renderWithProviders(
      <BuyCompleted order={makeOrder({ status: "COMPLETED" })} />,
    );
    await userEvent.setup().click(screen.getByAltText("coins.me"));
    expect(track).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        bannerName: "coinsme_swap",
        location: "buy_completed",
      }),
    );
  });
});
