import type { Account } from "thirdweb/wallets";
import { captureError } from "@/lib/sentry";
import type { SwapDirection } from "./api";

/** The wallet that sent the deposit. */
export type DepositSigner = Pick<Account, "address" | "signMessage">;

const DIRECTION_LABEL: Record<SwapDirection, string> = {
  USDC_TO_P2P: "USDC to P2P",
  P2P_TO_USDC: "P2P to USDC",
};

/**
 * The text a customer signs to prove a deposit is theirs. The swap service
 * builds the same text, so any change must ship there too.
 */
export function buildDepositMessage(
  direction: SwapDirection,
  txnHash: string,
  userAddress: string,
): string {
  return [
    "P2P Swap: confirm my deposit",
    "",
    "I own this wallet and I sent this deposit. Signing is free and does not move any money.",
    "",
    `Swap: ${DIRECTION_LABEL[direction]}`,
    "Network: Base (8453)",
    `Wallet: ${userAddress.toLowerCase()}`,
    `Transaction: ${txnHash.toLowerCase()}`,
  ].join("\n");
}

const SIGNING_TIMEOUT_MS = 30_000;

/**
 * Signs a deposit, or returns undefined if the wallet can't or doesn't answer.
 * The money has already been sent by now, so the swap is submitted either way.
 */
export async function signDeposit(
  account: DepositSigner,
  direction: SwapDirection,
  txnHash: string,
): Promise<string | undefined> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error("Signing the deposit timed out")),
      SIGNING_TIMEOUT_MS,
    );
  });
  try {
    const signature = account.signMessage({
      message: buildDepositMessage(direction, txnHash, account.address),
    });
    return await Promise.race([signature, timeout]);
  } catch (error) {
    captureError(error, {
      operation: "p2p-swap",
      component: "signDeposit",
      userId: account.address,
      extra: { direction, txnHash },
    });
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}
