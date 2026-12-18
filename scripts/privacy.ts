import { argv, env, stdin, stdout } from "node:process";
import { createInterface, type Interface } from "node:readline/promises";
import { runMaintenance } from "../src/db/maintenance";
import { schedule } from "../src/maintenance/schedule";

function command(args: string[]) {
  const [name, flag] = args;
  if (args.length === 2 && name === "purge" && flag === "--schedule") {
    return "scheduled-purge";
  }
  if (args.length !== 1) return;
  if (name === "purge" || name === "check") return name;
  if (
    (name === "resolve" || name === "remove") &&
    stdin.isTTY &&
    stdout.isTTY
  ) {
    return name;
  }
}

function connection() {
  const { PRIVACY_DATABASE_URL: uri, PRIVACY_EXPECTED_HOST: host } = env;
  if (!uri || (host && new URL(uri).hostname !== host)) {
    throw new Error("Missing or mismatched private connection");
  }
  return uri;
}

async function main() {
  const operation = command(argv.slice(2));
  if (!operation) {
    console.error(
      "Expected resolve or remove (interactive only), purge [--schedule] or check.",
    );
    return 2;
  }

  let terminal: Interface | undefined;
  try {
    const uri = connection();
    if (operation === "scheduled-purge") {
      return await schedule("purge", async () => {
        console.log(await runMaintenance("purge", uri));
      });
    }

    if (operation === "resolve" || operation === "remove") {
      terminal = createInterface({
        input: stdin,
        output: stdout,
        historySize: 0,
      });
    }
    const result = await runMaintenance(
      operation,
      uri,
      terminal?.question.bind(terminal),
    );
    if (result.startsWith("ALERT:")) {
      console.error(result);
      return 1;
    }
    console.log(result);
    if (operation === "remove" && result !== "Removed") return 2;
    if (result === "Cancelled" || result === "Unresolved; escalate") return 2;
    return 0;
  } catch {
    // Driver errors can contain identifiers, input values and credentials.
    console.error(
      `ALERT: ${operation} failed; verify access and reconcile the case or job before retrying.`,
    );
    return 1;
  } finally {
    terminal?.close();
  }
}

process.exitCode = await main();
