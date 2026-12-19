(async () => {
  const el = (id) => document.getElementById(id);
  window.confirm = () => true;
  el("password").value = crypto.randomUUID();
  await el("unlock").onclick();
  if (!el("address").textContent) throw Error("unlock");
  document.title = "Account created";
  await el("connect").onclick();
  if (el("state").textContent !== "Ready") throw Error("connect");
  document.title = "Connected";
  await el("refresh").onclick();
  if (!el("time").textContent) throw Error("balance");
  el("cut").click();
  await el("refresh").onclick();
  document.title = el("count").textContent.endsWith("1")
    ? "reload-done"
    : "failed";
})().catch((e) => {
  document.title = e.message + "|failed";
});
