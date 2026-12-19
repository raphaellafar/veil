import { transport, endpoint } from "../src/transport.js";
import cases from "./cases.json";
let events = [];
function log(...args) {
  events.push(args.join(" "));
  document.title = events.slice(-5).join("|");
}
new BroadcastChannel("route").onmessage = (e) => {
  if (e.data.startsWith("wss")) log(e.data);
};
const t = transport(log);
async function run() {
  document.onsecuritypolicyviolation = (e) => log("CSP", e.blockedURI);
  await fetch(endpoint).catch(() => {});
  await t.rpc(...cases[0]).catch(() => {});
  if (sessionStorage.cut) {
    log("reload-done");
    return;
  }
  await t.connect();
  const ip = await t.ip();
  log(
    "echo",
    Array.from(
      new Uint8Array(
        await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip)),
      ),
    )
      .slice(0, 8)
      .join("."),
  );
  if ((await t.rpc("eth_chainId")) !== "0x61") throw Error("wrong chain");
  await t.rpc("eth_invalidMethod").catch(() => {});
  for (let i = 0; i < ROUNDS; i++)
    for (const c of cases) {
      log("trial", i, c[0]);
      const result = await t.rpc(...c);
      if (!/^0x[0-9a-f]+$/i.test(result)) throw Error("invalid");
    }
  t.block();
  await t.rpc(...cases[0]).catch(() => {});
  sessionStorage.cut = "yes";
  setTimeout(() => location.reload(), 1500);
}
run().catch(() => log("failed"));
