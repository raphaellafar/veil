const audit = new BroadcastChannel("route");
const api = "https://validator.nymtech.net/api/";
const nativeFetch = self.fetch.bind(self);
self.fetch = (url, init) => {
  const target = new URL(url.url || url);
  if (!target.href.startsWith(api)) throw Error("Unexpected SDK host");
  audit.postMessage(target.pathname);
  return nativeFetch(url, { ...init, redirect: "error" });
};
const gateways = new Set();
self.WebSocket = class extends WebSocket {
  constructor(url, ...args) {
    if (!gateways.has(new URL(url).href)) throw Error("Unlisted gateway");
    audit.postMessage(url);
    super(url, ...args);
    this.addEventListener("close", () =>
      self.postMessage({ kind: "RouteLatchGatewayClosed" }),
    );
  }
};
async function start() {
  const r = await fetch(
    api + "v2/unstable/nym-nodes/skimmed/entry-gateways?page=0",
  );
  for (const { entry } of (await r.json()).nodes.data) {
    if (entry?.wss_port && /^[a-z0-9.-]+$/i.test(entry.hostname))
      gateways.add(
        new URL("wss://" + entry.hostname + ":" + entry.wss_port).href,
      );
  }
}
