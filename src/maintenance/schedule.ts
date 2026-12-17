import { setTimeout as delay } from "node:timers/promises";

// Run as two independently supervised processes. A failed check/job stops
// its process with a non-zero status so the supervisor can notify the owner.
export async function schedule(
  job: "purge" | "check",
  run: () => Promise<void>,
  wait: (ms: number) => Promise<void> = delay,
) {
  const period = (job === "purge" ? 60 : 15) * 60_000;
  for (;;) {
    await run();
    await wait(period);
  }
}
