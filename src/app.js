import { Wallet } from "ethers";
import { transport } from "./transport.js";
import { chain, token, fmt } from "./chain.js";
const $ = (id) => document.getElementById(id),
  show = (id, s) => ($(id).textContent = s),
  status = (s) => show("status", s);
let wallet,
  blocked = 0,
  timer,
  busy = false;
const t = transport((name, result, ms) => {
  if (result === "Blocked" && name !== "Tunnel")
    show("count", "Blocked attempts · " + ++blocked);
  show("state", t.state);
  show(
    "log",
    [
      name + " · " + result + " · " + ms + " ms",
      ...$("log").textContent.split("\n"),
    ]
      .slice(0, 40)
      .join("\n"),
  );
});
const api = chain(t.rpc);
setInterval(() => t.poll(), 4000);
function action(id, fn) {
  $(id).onclick = async () => {
    if (busy) return;
    busy = true;
    status("Working · " + $(id).textContent + "…");
    try {
      status((await fn()) || "Done");
    } catch (e) {
      status(
        localStorage.pending
          ? "Outcome unknown · check receipt before sending again"
          : e.code
            ? "Check password, phrase, address or amount"
            : e instanceof TypeError
              ? "Request failed"
              : e.message?.slice(0, 90) || "Failed",
      );
    } finally {
      busy = false;
      show("state", t.state);
    }
  };
}
function reset() {
  clearTimeout(timer);
  timer = setTimeout(() => location.reload(), 300000);
}
for (const event of ["pointerdown", "keydown"]) addEventListener(event, reset);
reset();
$("lock").onclick = () => location.reload();
$("cut").onclick = () => {
  t.block();
  status("Blocked · reload to reconnect");
};
$("asset").onchange = () => {
  $("to").hidden = $("asset").value === "Wrap";
};
$("phrase").hidden = !!localStorage.vault;
show("unlock", localStorage.vault ? "Unlock" : "Create or restore");
function pending(m) {
  show("receipt", "Outcome unknown · " + m.hash);
  $("check").hidden = false;
  $("send").disabled = true;
}
action("unlock", async () => {
  const password = $("password").value,
    phrase = $("phrase").value.trim();
  $("password").value = $("phrase").value = "";
  if (password.length < 12) throw Error("Use 12+ characters");
  if (localStorage.vault)
    wallet = await Wallet.fromEncryptedJson(localStorage.vault, password);
  else {
    const w = phrase ? Wallet.fromPhrase(phrase) : Wallet.createRandom();
    if (
      !phrase &&
      !confirm(
        "Write down this TEST backup privately. Never share it.\n\n" +
          w.mnemonic.phrase +
          "\n\nSaved?",
      )
    )
      return "Cancelled";
    localStorage.vault = await w.encrypt(password);
    wallet = w;
  }
  $("vault").hidden = true;
  $("account").hidden = false;
  show("address", wallet.address);
  if (localStorage.pending) {
    pending(JSON.parse(localStorage.pending));
    if (t.state === "Ready") return check();
  }
  return "Unlocked · auto-lock in 5 minutes of inactivity";
});
action("connect", async () => {
  const p = t.connect();
  show("state", t.state);
  await p;
  if (wallet && localStorage.pending) return check();
  return "Connected via Nym";
});
action("ip", async () => show("exit", "Exit IP · " + (await t.ip())));
async function refresh() {
  const [b, w] = await api.balances(wallet.address);
  show("balance", fmt(b) + " tBNB");
  show("wrapped", fmt(w) + " WBNB");
  show("time", "Updated " + new Date().toLocaleString());
}
action("refresh", refresh);
async function check() {
  const m = JSON.parse(localStorage.pending);
  if (!m || m.from !== wallet.address) throw Error("No matching transaction");
  const result = await api.receipt(m);
  if (result === "Unknown") return "Outcome unknown · check again later";
  show("receipt", result + " · " + m.hash);
  localStorage.removeItem("pending");
  $("check").hidden = true;
  $("send").disabled = false;
  await refresh();
  return result;
}
action("check", check);
action("send", () =>
  navigator.locks.request("veil-send", async () => {
    if (localStorage.pending) return "Check pending transaction";
    const plan = await api.prepare(
      wallet.address,
      $("asset").value,
      $("to").value.trim(),
      $("amount").value,
    );
    const { asset, to, amount } = plan.meta;
    if (
      !confirm(
        [
          "BSC Testnet · 97",
          asset + " · " + fmt(amount),
          "To " + to,
          asset === "tBNB" ? "" : "Contract " + token,
          "Max fee " + fmt(plan.fee) + " tBNB",
          "Sign and send?",
        ].join("\n"),
      )
    )
      return "Cancelled";
    await api.publish(wallet, plan, (m) => {
      localStorage.pending = JSON.stringify(m);
      pending(m);
    });
    status("Broadcast · waiting for receipt…");
    await new Promise((r) => setTimeout(r, 3000));
    return check();
  }),
);
