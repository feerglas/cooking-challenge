import { createInterface } from "node:readline/promises";
import { runMaintenance } from "../src/db/maintenance";
import { schedule } from "../src/maintenance/schedule";

const [job, ...extra] = process.argv.slice(2);
const { stdin, stdout } = process;
const scheduled = extra.length === 1 && extra[0] === "--schedule";

if (
  (extra.length && !scheduled) ||
  (job !== "remove" && job !== "purge" && job !== "check") ||
  (job === "remove" && (scheduled || !stdin.isTTY || !stdout.isTTY))
) {
  console.error(
    "Expected remove (interactive only), purge [--schedule] or check [--schedule].",
  );
  process.exitCode = 2;
} else {
  const terminal =
    job === "remove" ? createInterface({ input: stdin, output: stdout }) : null;
  const run = async () => {
    const result = await runMaintenance(
      job,
      process.env.PRIVACY_DATABASE_URL ?? "",
      terminal ? (question) => terminal.question(question) : undefined,
    );
    if (result.startsWith("ALERT:")) {
      console.error(result);
      throw new Error("Unhealthy");
    } else {
      console.log(result);
      if (job === "remove" && result !== "Removed") process.exitCode = 2;
    }
  };
  try {
    if (scheduled && job !== "remove") await schedule(job, run);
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
