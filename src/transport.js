import {
  mixFetch,
  setupMixTunnel,
  getTunnelState,
  disconnectMixTunnel,
} from "@nymproject/mix-fetch";
export const endpoint = "https://bsc-testnet-rpc.publicnode.com",
  echo = "https://api.ipify.org?format=json";
export function transport(report) {
  let state = "Blocked",
    id = 0,
    stopped = false;
  const controller = new AbortController();
  window.addEventListener("routelatch-gateway-closed", () => {
    if (state === "Ready") block();
  });
  function block() {
    if (stopped) return;
    stopped = true;
    state = "Blocked";
    controller.abort(Error("Blocked"));
    report("Tunnel", state, 0);
    disconnectMixTunnel().catch(() => {});
  }
  async function check() {
    if (state !== "Ready") throw Error("Blocked");
    if ((await getTunnelState()).state !== "ready" || stopped) {
      block();
      throw Error("Blocked");
    }
  }
  async function timed(label, fn) {
    const start = performance.now();
    let result = "Error";
    try {
      const value = await Promise.race([
        fn(),
        new Promise((_, reject) =>
          setTimeout(() => reject(Error("Timeout")), 90000),
        ),
      ]);
      result = "OK";
      return value;
    } catch (e) {
      if (e.message === "Blocked") result = "Blocked";
      else if (e.message !== "RPC rejected") block();
      throw e;
    } finally {
      report(label, result, Math.round(performance.now() - start));
    }
  }
  async function connect() {
    if (stopped || state !== "Blocked") throw Error("Reload to reconnect");
    state = "Connecting";
    await timed("Connect", async () => {
      await setupMixTunnel({ forceTls: true });
      if ((await getTunnelState()).state !== "ready" || stopped)
        throw Error("Tunnel failed");
      state = "Ready";
    });
  }
  function rpc(method, params = []) {
    return timed(method, async () => {
      await check();
      const n = ++id;
      const response = await mixFetch(endpoint, {
        signal: controller.signal,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: n, method, params }),
      });
      if (!response.ok) throw Error("RPC offline");
      const body = await response.json();
      await check();
      if (body.id !== n || body.jsonrpc !== "2.0" || body.result === undefined)
        throw Error("RPC rejected");
      return body.result;
    });
  }
  function ip() {
    return timed("Exit IP", async () => {
      await check();
      const r = await mixFetch(echo, { signal: controller.signal });
      const { ip } = await r.json();
      if (!/^[a-f0-9.:]+$/i.test(ip)) throw Error("Echo failed");
      return ip;
    });
  }
  return {
    connect,
    rpc,
    ip,
    block,
    get state() {
      return state;
    },
    async poll() {
      if (state === "Ready")
        try {
          await check();
        } catch {
          block();
        }
    },
  };
}
