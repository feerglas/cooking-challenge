import { expect, test, vi } from "vitest";
import { alertsFor } from "@/db/maintenance";
import { schedule } from "@/maintenance/schedule";

test.each([
  ["purge", 3_600_000],
  ["check", 900_000],
] as const)(
  "%s starts immediately, waits after completion and stops on failure",
  async (job, interval) => {
    const firstRun = Promise.withResolvers<void>();
    const failure = new Error("operation failed");
    const execute = vi
      .fn<() => Promise<void>>()
      .mockReturnValueOnce(firstRun.promise)
      .mockRejectedValueOnce(failure);
    const pause = vi
      .fn<(milliseconds: number) => Promise<void>>()
      .mockResolvedValue(undefined);

    const loop = schedule(job, execute, pause);
    expect(execute).toHaveBeenCalledTimes(1);
    expect(pause).not.toHaveBeenCalled();
    firstRun.resolve();
    await expect(loop).rejects.toBe(failure);
    expect(execute).toHaveBeenCalledTimes(2);
    expect(pause).toHaveBeenCalledExactlyOnceWith(interval);
  },
);

const empty = {
  last_run_seconds: 0,
  oldest_window_seconds: null,
  overdue_receipts: false,
};

test("no traffic is healthy only when cleanup is running", () => {
  expect(alertsFor(empty)).toEqual([]);
  for (const seconds of [null, 5_401]) {
    expect(alertsFor({ ...empty, last_run_seconds: seconds })).toEqual([
      "missing cleanup heartbeat",
    ]);
  }
});

test("heartbeat and window thresholds are inclusive; old data is reported even after a fresh run", () => {
  expect(
    alertsFor({
      ...empty,
      last_run_seconds: 5_400,
      oldest_window_seconds: 11_700,
    }),
  ).toEqual([]);
  expect(
    alertsFor({
      ...empty,
      oldest_window_seconds: 11_701,
      overdue_receipts: true,
    }),
  ).toEqual(["stale rate-limit windows", "expired case receipts"]);
});
