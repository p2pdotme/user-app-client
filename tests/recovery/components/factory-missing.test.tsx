import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FactoryMissing } from "@/recovery/components/account-states";
import { RecoveryError } from "@/recovery/core/errors";

const OWNER = "0x00000000000000000000000000000000000000a1";

type MutateOptions = {
  onSuccess?: () => void;
  onError?: (error: RecoveryError) => void;
};

const deploy = vi.hoisted(() => ({
  error: null as RecoveryError | null,
  outcome: null as RecoveryError | null,
}));

vi.mock("@/recovery/hooks", () => ({
  useDeployFactory: () => ({
    isPending: false,
    error: deploy.error,
    mutate: (_: unknown, options?: MutateOptions) => {
      if (deploy.outcome) options?.onError?.(deploy.outcome);
      else options?.onSuccess?.();
    },
  }),
}));

beforeEach(() => {
  deploy.error = null;
  deploy.outcome = null;
});

describe("FactoryMissing", () => {
  it("asks for gas money at the owner address when the owner can't pay the fee", async () => {
    deploy.outcome = new RecoveryError("InsufficientGas", "no gas", {
      fundingAddress: OWNER,
    });
    render(<FactoryMissing network="arc" />);

    fireEvent.click(
      screen.getByRole("button", { name: "Enable on this network" }),
    );

    expect(
      await screen.findByText("Add USDC for the network fee"),
    ).toBeInTheDocument();
    expect(screen.getByText(OWNER)).toBeInTheDocument();
  });

  it("keeps other failures inline without opening the funding drawer", () => {
    const failure = new RecoveryError("FactoryDeployFailed", "reverted");
    deploy.outcome = failure;
    deploy.error = failure;
    render(<FactoryMissing network="arc" />);

    fireEvent.click(screen.getByRole("button", { name: "Try Again" }));

    expect(
      screen.getByText("Couldn't enable this network."),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Add USDC for the network fee"),
    ).not.toBeInTheDocument();
  });
});
