import { setTimeout as sleep } from "node:timers/promises";

const intervalMs = { purge: 3_600_000, check: 900_000 };

// Local rehearsals only. Hosted cleanup runs once per workflow invocation.
export async function schedule(
  operation: keyof typeof intervalMs,
  execute: () => Promise<void>,
  pause: (milliseconds: number) => Promise<void> = sleep,
): Promise<never> {
  // Start immediately and measure the interval from completion, never queueing ticks.
  while (true) {
    await execute();
    await pause(intervalMs[operation]);
  }
}
