import { Wallet } from "ethers";
import { transport } from "./transport.js";
import { chain, token, fmt } from "./chain.js";
const $ = (id) => document.getElementById(id),
  show = (id, s) => ($(id).textContent = s),
  status = (s) => show("status", s);
// One fixed engraving for all wallets. Each contour twists a little further.
function engrave(lobes = 7, layers = 24, twist = 1.32) {
  const segments = lobes * 32;
  const lines = [];
  for (let i = 0; i < layers; i++) {
    const t = i / (layers - 1);
    for (let j = 0; j < segments; j++) {
      const angle = (2 * Math.PI * j) / segments;
      const ripple = Math.cos(lobes * (angle - twist * t));
      const radius = 52 + 48 * t + (12 + 13 * t) * ripple;
      lines.push(
        j ? "L" : "M",
        (radius * Math.cos(angle)).toFixed(1),
        " ",
        (radius * Math.sin(angle)).toFixed(1),
      );
    }
    lines.push("Z");
  }
  $("guilloche").setAttribute("d", lines.join(""));
}
engrave();
let wallet,
  blocked = 0,
  timer,
  busy = false;
let refreshGroup;
let stopped = false;
function render() {
  document.body.dataset.state = t.state;
  show("state", t.state);
  show(
    "freshness",
    $("time").textContent
      ? stopped
        ? "LAST KNOWN BALANCE"
        : "BALANCE"
      : "BALANCE",
  );
  show("refresh", stopped ? "Try refresh" : "↻ Refresh");
  $("connect").hidden = stopped || t.state === "Ready";
  $("cut").hidden = stopped || t.state !== "Ready";
  $("reload").hidden = !stopped;
  $("ip").disabled = busy || t.state !== "Ready";
  for (const id of [
    "unlock",
    "create",
    "restore",
    "connect",
    "refresh",
    "send",
    "check",
  ])
    $(id).disabled = busy;
  $("send").disabled = busy || !!localStorage.pending;
  $("status").classList.toggle("busy", busy);
}
const t = transport((name, result, ms) => {
  if (result === "Blocked" && name !== "Tunnel") {
    show("count", "Blocked calls · " + ++blocked);
    $("count").classList.add("hit");
  }
  if (name === "Tunnel" && result === "Blocked") {
    stopped = true;
    show("exit", "Not checked");
    status("Nym disconnected · RPC blocked");
  }
  render();
  $("empty").hidden = true;
  const row = document.createElement("li");
  row.classList.toggle("ok", result === "OK");
  const method = document.createElement("code"),
    outcome = document.createElement("b");
  method.textContent = name;
  outcome.textContent = result;
  row.append(
    method,
    result === "Blocked" ? "-" : ms.toLocaleString() + " ms",
    outcome,
  );
  if (refreshGroup && name.startsWith("eth_")) refreshGroup.append(row);
  else $("log").prepend(row);
  if ($("log").childElementCount > 40) $("log").lastChild.remove();
});
const api = chain(t.rpc);
setInterval(() => t.poll(), 4000);
function action(id, fn) {
  $(id).onclick = async () => {
    if (busy) return;
    busy = true;
    render();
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
      render();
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
  $("recipient").hidden = $("asset").value === "Wrap";
};
$("reload").onclick = () => location.reload();
$("vault").onsubmit = (e) => e.preventDefault();
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(wallet.address);
    status("Address copied");
  } catch {
    status("Select the address to copy it manually");
  }
};
function mode(restore) {
  const saved = !!localStorage.vault;
  $("tabs").hidden = saved;
  $("recovery").hidden = !restore;
  $("phrase").value = "";
  $("create").setAttribute("aria-pressed", String(!restore));
  $("restore").setAttribute("aria-pressed", String(restore));
  show(
    "unlock",
    saved ? "Unlock wallet" : restore ? "Restore wallet" : "Create wallet",
  );
  show(
    "greet",
    saved
      ? "Welcome back"
      : restore
        ? "Restore your wallet"
        : "Your test wallet",
  );
}
$("create").onclick = () => mode(false);
$("restore").onclick = () => mode(true);
mode(false);
render();
function pending(m) {
  show("receipt", "Outcome unknown · " + m.hash);
  $("check").hidden = false;
  $("send").disabled = true;
}
action("unlock", async () => {
  const password = $("password").value,
    phrase = $("phrase").value.trim();
  $("password").value = $("phrase").value = "";
  if (!$("recovery").hidden && !phrase)
    throw Error("Enter a test recovery phrase");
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
  $("welcome").hidden = true;
  $("funds").hidden = false;
  $("lock").hidden = false;
  show("address", wallet.address);
  if (localStorage.pending) {
    pending(JSON.parse(localStorage.pending));
    if (t.state === "Ready") return check();
  }
  return "Unlocked · auto-lock in 5 minutes of inactivity";
});
action("connect", async () => {
  const p = t.connect();
  render();
  await p;
  if (wallet && localStorage.pending) return check();
  return "Connected via Nym";
});
action("ip", async () => show("exit", await t.ip()));
async function refresh() {
  const item = document.createElement("li"),
    group = document.createElement("details"),
    title = document.createElement("summary");
  refreshGroup = document.createElement("ol");
  title.textContent = "Refresh balance…";
  group.append(title, refreshGroup);
  item.className = "refreshGroup";
  item.append(group);
  $("log").prepend(item);
  try {
    const [b, w] = await api.balances(wallet.address);
    title.textContent = "Refresh balance · OK";
    show("balance", fmt(b) + " tBNB");
    show("wrapped", fmt(w) + " WBNB");
    show("time", "Updated " + new Date().toLocaleString());
  } catch (error) {
    title.textContent =
      "Refresh balance · " +
      (error.message === "Blocked" ? "Blocked" : "Failed");
    throw error;
  } finally {
    refreshGroup = null;
  }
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
  navigator.locks.request("routelatch-send", async () => {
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
          "Public on BSC · sender, recipient and amount",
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
