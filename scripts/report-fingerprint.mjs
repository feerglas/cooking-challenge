// Run offline on the link holder's device. No database or application imports.
import { createHash } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

export function fingerprint(token) {
  if (!/^[A-Za-z2-7]{26,}$/.test(token)) throw new Error("Invalid token");
  return createHash("sha256").update(token, "utf8").digest("hex");
}

if (import.meta.main) {
  const { stdin, stdout } = process;
  if (process.argv.length !== 2 || !stdin.isTTY || !stdout.isTTY) {
    console.error("Use a private interactive terminal without arguments.");
    process.exitCode = 2;
  } else {
    // Readline handles terminal editing in raw mode. Discard all echo.
    const terminal = createInterface({
      input: stdin,
      output: new Writable({ write: (_, __, done) => done() }),
      terminal: true,
      historySize: 0,
    });
    try {
      stdout.write("Exact token only (hidden; Enter cancels): ");
      const token = await terminal.question("");
      stdout.write("\n");
      if (token) console.log(fingerprint(token));
    } catch {
      console.error("No fingerprint produced. Check the token, not a URL.");
      process.exitCode = 2;
    } finally {
      terminal.close();
    }
  }
}
