// Playwright UI mode opens a second HTTP server on a random port for the
// live browser frame. Docker can only publish ports chosen in advance,
// so the first listen(0) is pinned to 9324, which the wrapper publishes
// on 127.0.0.1 next to the UI port.
import http from "node:http";

const listen = http.Server.prototype.listen;
let pinned = false;

http.Server.prototype.listen = function (port, host, backlog, callback) {
  const pinnedPort = !pinned && port === 0 ? 9324 : port;
  if (pinnedPort !== port) pinned = true;
  return listen.call(this, pinnedPort, host, backlog, callback);
};
