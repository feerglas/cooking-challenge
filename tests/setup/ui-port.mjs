import { Server } from "node:http";

// Playwright UI's live view requests a second ephemeral HTTP listener.
// Publish a predictable port for that listener only, not in child servers.
if (process.argv[1]?.includes("playwright") && process.argv.includes("--ui")) {
  const original = Server.prototype.listen;
  Server.prototype.listen = function (...args) {
    if (args[0] === 0) {
      Server.prototype.listen = original;
      args[0] = 9324;
    }
    return original.apply(this, args);
  };
}
