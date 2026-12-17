import { createInterface } from "node:readline/promises";
import { runMaintenance } from "../src/db/maintenance";
import { schedule } from "../src/maintenance/schedule";

const [job, ...extra] = process.argv.slice(2);
const { stdin, stdout } = process;
const scheduled = extra.length === 1 && extra[0] === "--schedule";
const interactive = job === "remove" || job === "resolve";

if (
  (extra.length && (!scheduled || job !== "purge")) ||
  (!interactive && job !== "purge" && job !== "check") ||
  (interactive && (scheduled || !stdin.isTTY || !stdout.isTTY))
) {
  console.error(
    "Expected resolve or remove (interactive only), purge [--schedule] or check.",
  );
  process.exitCode = 2;
} else {
  const terminal = interactive
    ? createInterface({ input: stdin, output: stdout, historySize: 0 })
    : null;
  const run = async () => {
    const connection = process.env.PRIVACY_DATABASE_URL ?? "";
    const expectedHost = process.env.PRIVACY_EXPECTED_HOST;
    if (expectedHost && new URL(connection).hostname !== expectedHost)
      throw new Error("Unexpected database host");
    const result = await runMaintenance(
      job,
      connection,
      terminal ? (question) => terminal.question(question) : undefined,
    );
    if (result.startsWith("ALERT:")) {
      console.error(result);
      throw new Error("Unhealthy");
    } else {
      console.log(result);
      if (job === "remove" && result !== "Removed") process.exitCode = 2;
      if (
        job === "resolve" &&
        ["Cancelled", "Unresolved; escalate"].includes(result)
      )
        process.exitCode = 2;
    }
  };
  try {
    if (scheduled && job === "purge") await schedule(job, run);
    else await run();
  } catch {
    // Never surface connection details, query parameters or database errors.
    console.error(
      `ALERT: ${job} failed; verify access and reconcile the case or job before retrying.`,
    );
    process.exitCode = 1;
  } finally {
    terminal?.close();
  }
}
