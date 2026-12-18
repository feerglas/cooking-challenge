// Standalone by design: the link holder needs only Node and this file.
import { hash } from "node:crypto";
import { argv, stdin, stdout } from "node:process";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";

/** @param {string} token */
export function fingerprint(token) {
  if (
    typeof token !== "string" ||
    token.length < 26 ||
    /[^A-Za-z2-7]/.test(token)
  ) {
    throw new Error("Invalid token");
  }
  return hash("sha256", token, "hex");
}

async function readToken() {
  // Keep raw terminal editing, but send all of readline's echo to a sink.
  const silent = new Writable({
    write(_chunk, _encoding, complete) {
      complete();
    },
  });
  const lines = createInterface({
    input: stdin,
    output: silent,
    terminal: true,
    historySize: 0,
  });
  try {
    stdout.write("Exact token only (hidden; Enter cancels): ");
    for await (const line of lines) return line;
  } finally {
    lines.close();
    stdout.write("\n");
  }
}

async function main() {
  if (!stdin.isTTY || !stdout.isTTY || argv.length !== 2) {
    console.error("Use a private interactive terminal without arguments.");
    return 2;
  }
  try {
    const token = await readToken();
    if (token) stdout.write(`${fingerprint(token)}\n`);
    return 0;
  } catch {
    console.error("No fingerprint produced. Check the token, not a URL.");
    return 2;
  }
}

if (import.meta.main) process.exitCode = await main();
