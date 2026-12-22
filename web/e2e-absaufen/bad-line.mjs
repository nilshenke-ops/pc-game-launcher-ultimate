// A bad line between browser and game server: DELAY ms per direction, and LOSS of the messages are "lost".
// On TCP a lost packet is sent again, so everything behind it waits as well (here 200 ms plus a round trip).
import { WebSocketServer, WebSocket } from "ws";
import { createServer } from "node:http";
const { PORT = "2579", TARGET = "2577", DELAY = "75", LOSS = "0.02" } = process.env, delay = Number(DELAY), loss = Number(LOSS);
const http = createServer((_, res) => res.end("ok")), wss = new WebSocketServer({ server: http });
function pipe(to) {
  let free = 0;
  return (data) => {
    const at = Math.max(free, performance.now() + delay + Math.random() * 15 + (Math.random() < loss ? 200 + delay * 2 : 0));
    free = at;
    setTimeout(() => { if (to.readyState === WebSocket.OPEN) to.send(data.toString()); }, at - performance.now());
  };
}
wss.on("connection", (a, req) => {
  const b = new WebSocket(`ws://127.0.0.1:${TARGET}${req.url}`), wait = [], up = pipe(b), down = pipe(a);
  a.on("message", (d) => (b.readyState === WebSocket.OPEN ? up(d) : wait.push(d)));
  b.on("open", () => wait.splice(0).forEach(up));
  b.on("message", down);
  a.on("close", () => b.close()); b.on("close", () => setTimeout(() => a.close(), delay));
  a.on("error", () => b.close()); b.on("error", () => a.close());
});
http.listen(Number(PORT));
