import { describe, expect, it, vi } from "vitest";
import { alertsFor, runMaintenance } from "../db/maintenance";
import { schedule } from "./schedule";

describe("independent retention processes", () => {
  it.each([
    ["purge", 60],
    ["check", 15],
  ] as const)(
    "runs %s on its own interval and surfaces a failed run",
    async (job, minutes) => {
      const run = vi
        .fn()
        .mockResolvedValueOnce(undefined)
        .mockRejectedValueOnce(new Error("stopped"));
      const wait = vi.fn().mockResolvedValue(undefined);
      await expect(schedule(job, run, wait)).rejects.toThrow("stopped");
      expect(run).toHaveBeenCalledTimes(2);
      expect(wait).toHaveBeenCalledExactlyOnceWith(minutes * 60_000);
    },
  );

  it("detects missed jobs even without traffic and stale records even after a heartbeat", () => {
    const healthy = {
      last_run_seconds: 0,
      oldest_window_seconds: null,
      overdue_receipts: false,
    };
    expect(alertsFor(healthy)).toEqual([]);
    for (const age of [null, 90 * 60 + 1]) {
      expect(alertsFor({ ...healthy, last_run_seconds: age })).toEqual([
        "missing cleanup heartbeat",
      ]);
    }
    expect(
      alertsFor({
        ...healthy,
        oldest_window_seconds: 195 * 60 + 1,
        overdue_receipts: true,
      }),
    ).toEqual(["stale rate-limit windows", "expired case receipts"]);
  });

  it("rejects an ordinary application connection before requesting case information", async () => {
    const ask = vi.fn();
    await expect(
      runMaintenance("remove", "postgres://web:example@db/test", ask),
    ).rejects.toThrow("Dedicated direct connection");
    expect(ask).not.toHaveBeenCalled();
  });
});
