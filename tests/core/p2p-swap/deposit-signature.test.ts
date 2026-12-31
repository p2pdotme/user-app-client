import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const captureError = vi.hoisted(() => vi.fn());
vi.mock("@/lib/sentry", () => ({ captureError }));
vi.mock("@/lib/i18n", () => ({ i18n: { t: (key: string) => key } }));
vi.mock("sonner", () => ({ toast: {} }));

const TXN = `0x${"Ab".repeat(32)}`;
const ADDRESS = `0x${"Cd".repeat(20)}`;

const load = () => import("@/core/p2p-swap");
const fetchMock = vi.fn();

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("VITE_P2P_SWAP_URL", "https://swap.test");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockResolvedValue(
    Response.json({ status: "ok", data: { swapId: 7 } }),
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const sentBody = () => JSON.parse(fetchMock.mock.calls[0][1].body);

describe("buildDepositMessage", () => {
  // The swap service builds the same text, so both must change together.
  it("matches the text the swap service expects", async () => {
    const { buildDepositMessage } = await load();
    expect(buildDepositMessage("USDC_TO_P2P", TXN, ADDRESS)).toBe(
      [
        "P2P Swap: confirm my deposit",
        "",
        "I own this wallet and I sent this deposit. Signing is free and does not move any money.",
        "",
        "Swap: USDC to P2P",
        "Network: Base (8453)",
        `Wallet: 0x${"cd".repeat(20)}`,
        `Transaction: 0x${"ab".repeat(32)}`,
      ].join("\n"),
    );
  });
});

describe("starting a swap", () => {
  it.each([
    ["initiateUsdcToP2PSwap", "usdc-to-p2p", "USDC to P2P"],
    ["initiateP2PToUsdcSwap", "p2p-to-usdc", "P2P to USDC"],
  ] as const)("%s sends the signed deposit", async (name, path, direction) => {
    const api = await load();
    const signMessage = vi.fn().mockResolvedValue("0xsigned");

    await api[name](TXN, { address: ADDRESS, signMessage });

    expect(signMessage.mock.calls[0][0].message).toContain(
      `Swap: ${direction}`,
    );
    expect(fetchMock.mock.calls[0][0]).toBe(
      `https://swap.test/api/swap/${path}/v2`,
    );
    expect(sentBody()).toEqual({
      txnHash: TXN,
      userAddress: ADDRESS,
      signature: "0xsigned",
    });
  });

  it("submits the deposit unsigned when the wallet never answers", async () => {
    vi.useFakeTimers();
    const { initiateUsdcToP2PSwap } = await load();
    const signMessage = vi.fn(() => new Promise<never>(() => {}));

    const swap = initiateUsdcToP2PSwap(TXN, { address: ADDRESS, signMessage });
    await vi.advanceTimersByTimeAsync(30_000);
    await swap;

    expect(sentBody()).toEqual({ txnHash: TXN, userAddress: ADDRESS });
    expect(captureError).toHaveBeenCalledTimes(1);
  });

  it("still submits the deposit when signing fails, and reports the failure", async () => {
    const { initiateUsdcToP2PSwap } = await load();
    const error = new Error("signer offline");
    const signMessage = vi.fn().mockRejectedValue(error);

    await initiateUsdcToP2PSwap(TXN, { address: ADDRESS, signMessage });

    expect(sentBody()).toEqual({ txnHash: TXN, userAddress: ADDRESS });
    expect(captureError).toHaveBeenCalledWith(error, expect.anything());
  });
});
