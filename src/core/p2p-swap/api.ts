import { toast } from "sonner";
import { z } from "zod";
import { i18n } from "@/lib/i18n";
import { type DepositSigner, signDeposit } from "./deposit-signature";
import { isTimeoutError } from "./errors";

export type SwapDirection = "USDC_TO_P2P" | "P2P_TO_USDC";

const SWAP_PATH: Record<SwapDirection, string> = {
  USDC_TO_P2P: "usdc-to-p2p",
  P2P_TO_USDC: "p2p-to-usdc",
};

const BASE_URL = import.meta.env.VITE_P2P_SWAP_URL as string | undefined;

const StepWithTimeSchema = z.object({
  outputAmount: z.string(),
  estimatedTimeInSeconds: z.number().optional(),
});

const StepSchema = z.object({
  outputAmount: z.string(),
  note: z.string().optional(),
});

export const QuoteUsdcToP2PResponseSchema = z.object({
  status: z.literal("ok"),
  inputAmount: z.string(),
  steps: z.object({
    rangoBaseUsdcToSolanaUsdc: StepWithTimeSchema,
    jupiterSolanaUsdcToSolanaP2P: StepSchema,
    wormholeNttSolanaP2PToBaseP2P: StepSchema,
  }),
  estimatedOutputAmount: z.string(),
});

export const QuoteP2PToUsdcResponseSchema = z.object({
  status: z.literal("ok"),
  inputAmount: z.string(),
  steps: z.object({
    wormholeNttBaseP2PToSolanaP2P: StepSchema,
    jupiterSolanaP2PToSolanaUsdc: StepSchema,
    rangoSolanaUsdcToBaseUsdc: StepWithTimeSchema,
  }),
  estimatedOutputAmount: z.string(),
});

export type QuoteUsdcToP2PResponse = z.infer<
  typeof QuoteUsdcToP2PResponseSchema
>;
export type QuoteP2PToUsdcResponse = z.infer<
  typeof QuoteP2PToUsdcResponseSchema
>;

// ─── Response Schemas ─────────────────────────────────────────────────────────

export const InfoSchema = z.object({
  status: z.literal("ok"),
  addresses: z.object({
    base: z.string(),
    solana: z.string(),
  }),
  limits: z.object({
    usdc: z.string(),
    p2p: z.string(),
  }),
});

export const InitiateSwapResponseSchema = z.object({
  status: z.literal("ok"),
  data: z.object({
    swapId: z.number(),
  }),
});

export type Info = z.infer<typeof InfoSchema>;
export type CompanyAddresses = Info["addresses"];
export type SwapLimits = Info["limits"];
export type InitiateSwapResponse = z.infer<typeof InitiateSwapResponseSchema>;

// ─── User Swap History ────────────────────────────────────────────────────────

export const SwapRecordSchema = z.object({
  id: z.number(),
  userAddress: z.string(),
  txnHash: z.string(),
  swapType: z.enum(["usdc_to_p2p", "p2p_to_usdc"]),
  status: z.enum(["pending", "success", "failed"]),
  inputAmount: z.string().nullable(),
  outputAmount: z.string().nullable(),
  outputAmountTxnHash: z.string().nullable(),
  refunded: z.boolean(),
  rebalanced: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const UserSwapsResponseSchema = z.object({
  status: z.literal("ok"),
  swaps: z.array(SwapRecordSchema),
});

export type SwapRecord = z.infer<typeof SwapRecordSchema>;

async function fetchJson(url: string): Promise<unknown> {
  if (!BASE_URL) throw new Error("VITE_P2P_SWAP_URL is not configured");
  const res = await fetch(url);
  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new Error(
      `Expected JSON but got ${contentType || "unknown"} — check VITE_P2P_SWAP_URL`,
    );
  }
  const json = await res.json();
  if (isTimeoutError(json)) {
    throw new Error("REQUEST_TIMEOUT");
  }
  if (!res.ok) {
    throw new Error(json?.message ?? `Request failed: ${res.status}`);
  }
  return json;
}

export async function fetchQuoteUsdcToP2P(
  amountBaseUnits: string,
): Promise<QuoteUsdcToP2PResponse> {
  try {
    const json = await fetchJson(
      `${BASE_URL}/api/quote/usdc-to-p2p?amount=${amountBaseUnits}`,
    );
    return QuoteUsdcToP2PResponseSchema.parse(json);
  } catch (err) {
    if (err instanceof Error && err.message === "REQUEST_TIMEOUT") {
      toast.error(i18n.t("SWAP_QUOTE_TIMEOUT"));
    }
    throw err;
  }
}

export async function fetchQuoteP2PToUsdc(
  amountBaseUnits: string,
): Promise<QuoteP2PToUsdcResponse> {
  try {
    const json = await fetchJson(
      `${BASE_URL}/api/quote/p2p-to-usdc?amount=${amountBaseUnits}`,
    );
    return QuoteP2PToUsdcResponseSchema.parse(json);
  } catch (err) {
    if (err instanceof Error && err.message === "REQUEST_TIMEOUT") {
      toast.error(i18n.t("SWAP_QUOTE_TIMEOUT"));
    }
    throw err;
  }
}

export async function fetchInfo(): Promise<Info> {
  const json = await fetchJson(`${BASE_URL}/api/info/v2`);
  return InfoSchema.parse(json);
}

/** Tells the backend about a deposit the customer has already sent. */
async function initiateSwap(
  direction: SwapDirection,
  txnHash: string,
  account: DepositSigner,
): Promise<InitiateSwapResponse> {
  if (!BASE_URL) throw new Error("VITE_P2P_SWAP_URL is not configured");
  const signature = await signDeposit(account, direction, txnHash);
  const res = await fetch(`${BASE_URL}/api/swap/${SWAP_PATH[direction]}/v2`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ txnHash, userAddress: account.address, signature }),
  });
  const json = await res.json();
  if (!res.ok)
    throw new Error(json?.message ?? `Swap initiation failed: ${res.status}`);
  return InitiateSwapResponseSchema.parse(json);
}

export function initiateUsdcToP2PSwap(
  txnHash: string,
  account: DepositSigner,
): Promise<InitiateSwapResponse> {
  return initiateSwap("USDC_TO_P2P", txnHash, account);
}

export function initiateP2PToUsdcSwap(
  txnHash: string,
  account: DepositSigner,
): Promise<InitiateSwapResponse> {
  return initiateSwap("P2P_TO_USDC", txnHash, account);
}

export async function fetchUserSwaps(userId: string): Promise<SwapRecord[]> {
  const json = await fetchJson(`${BASE_URL}/api/swaps/user/${userId}`);
  return UserSwapsResponseSchema.parse(json).swaps;
}

// ─── Unrecorded Deposits ──────────────────────────────────────────────────────

export const UnrecordedTransferSchema = z.object({
  token: z.string(),
  from: z.string(),
  txHash: z.string(),
  amountRaw: z.string().optional(),
});

const UnrecordedDepositsResponseSchema = z.object({
  transfers: z.array(UnrecordedTransferSchema),
});

export type UnrecordedTransfer = z.infer<typeof UnrecordedTransferSchema>;

export async function fetchUnrecordedDeposits(
  userAddress: string,
): Promise<UnrecordedTransfer[]> {
  const json = await fetchJson(
    `${BASE_URL}/api/deposits/unrecorded/${userAddress}`,
  );
  const parsed = UnrecordedDepositsResponseSchema.parse(json);
  return parsed.transfers.map((t) => ({
    token: t.token,
    from: t.from,
    txHash: t.txHash,
    amountRaw: t.amountRaw,
  }));
}
