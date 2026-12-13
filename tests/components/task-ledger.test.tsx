import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TaskLedger } from "@/components/task-ledger";

/**
 * Mirrors RpStorage.TaskType in contracts-v4. The ledger stores the enum's
 * index, so a member the UI has no title for renders as "Task <n>". Raise
 * this when the contract appends a member.
 */
const LAST_TASK_TYPE = 18; // LIVENESS_ATTESTATION

type LedgerEntry = {
  id: number;
  taskType: number;
  rp: number;
  timestamp: number;
};

const ledger = vi.hoisted(() => ({ entries: [] as LedgerEntry[] }));

vi.mock("@/hooks", () => ({
  useTaskLedger: () => ({
    taskLedger: ledger.entries,
    isTaskLedgerLoading: false,
    isTaskLedgerError: false,
    taskLedgerError: null,
  }),
}));

function entry(taskType: number, rp = 10): LedgerEntry {
  return { id: taskType, taskType, rp, timestamp: 1_765_000_000 };
}

describe("TaskLedger", () => {
  it("titles a liveness attestation (TaskType 18)", () => {
    ledger.entries = [entry(18, 50)];
    render(<TaskLedger />);
    expect(screen.getByText("Earned for liveness check")).toBeInTheDocument();
    expect(screen.getByText("+50")).toBeInTheDocument();
  });

  it("has a title for every TaskType up to the last one", () => {
    ledger.entries = Array.from({ length: LAST_TASK_TYPE + 1 }, (_, type) =>
      entry(type),
    );
    render(<TaskLedger />);
    expect(screen.queryByText(/^Task \d+$/)).not.toBeInTheDocument();
  });
});
