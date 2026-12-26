import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { makeOrder } from "@tests/helpers/factories";
import { renderWithProviders } from "@tests/helpers/render";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BuyCompleted } from "@/pages/order/buy/completed";
import { PayCompleted } from "@/pages/order/pay/completed";
import { SellCompleted } from "@/pages/order/sell/completed";

const track = vi.hoisted(() => vi.fn());

// Keep the receipts off the chain, the wallet and the network.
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
  RequestProofCard: () => <div>proof card</div>,
}));
vi.mock("@/components/cashback-reward-card", () => ({
  CashbackRewardCard: () => <div>cashback card</div>,
}));
vi.mock("@/components/dispute-escalation-card", () => ({
  DisputeEscalationCard: () => null,
}));
vi.mock("@/pages/order/help-drawer", () => ({ HelpDrawer: () => null }));
vi.mock("@/components/receipt-payment-id-field", () => ({
  ReceiptPaymentIdField: () => null,
}));

const follows = (first: Element, second: Element) =>
  !!(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);

const RECEIPTS = [
  {
    screenName: "buy",
    Completed: BuyCompleted,
    above: "draw card",
    logo: () => screen.getByAltText("coins.me"),
    otherLogo: () => screen.queryByText("GOAT.CASH"),
    bannerName: "coinsme_swap",
    location: "buy_completed",
    url: "https://app.coins.me/squad",
  },
  {
    screenName: "sell",
    Completed: SellCompleted,
    above: "draw card",
    logo: () => screen.getByAltText("coins.me"),
    otherLogo: () => screen.queryByText("GOAT.CASH"),
    bannerName: "coinsme_swap",
    location: "sell_completed",
    url: "https://app.coins.me/squad",
  },
  {
    screenName: "pay",
    Completed: PayCompleted,
    above: "cashback card",
    logo: () => screen.getByText("GOAT.CASH"),
    otherLogo: () => screen.queryByAltText("coins.me"),
    bannerName: "goat_cash",
    location: "pay_completed",
    url: "https://goat.cash",
  },
];

describe.each(RECEIPTS)("$screenName receipt banner", (receipt) => {
  const { Completed } = receipt;
  const order = makeOrder({ status: "COMPLETED" });

  afterEach(() => {
    vi.restoreAllMocks();
    track.mockReset();
  });

  it("sits above the tip card, one partner per receipt", () => {
    renderWithProviders(<Completed order={order} />);
    const banner = receipt.logo();
    expect(follows(screen.getByText(receipt.above), banner)).toBe(true);
    expect(follows(banner, screen.getByText("tip card"))).toBe(true);
    expect(receipt.otherLogo()).not.toBeInTheDocument();
  });

  it("opens the partner and counts the tap for this screen", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    renderWithProviders(<Completed order={order} />);
    await userEvent.setup().click(receipt.logo());
    expect(open).toHaveBeenCalledWith(
      receipt.url,
      "_blank",
      "noopener,noreferrer",
    );
    expect(track).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        bannerName: receipt.bannerName,
        location: receipt.location,
      }),
    );
  });
});
