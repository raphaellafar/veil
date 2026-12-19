(async () => {
  const ui = (id) => document.getElementById(id);
  const read = (id) => ui(id).textContent;
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  async function signal(msg) {
    document.title = msg;
    await pause(900);
  }
  let blocked = false;
  document.addEventListener("securitypolicyviolation", (e) => {
    if (e.blockedURI.startsWith("https://bsc-testnet-rpc.publicnode.com/"))
      blocked = true;
  });
  await fetch("https://bsc-testnet-rpc.publicnode.com/").catch(() => {});
  await pause(350);
  if (!blocked) throw Error("CSP");
  await signal("CSP blocked");
  window.confirm = () => true;
  ui("password").value = crypto.randomUUID();
  await ui("unlock").onclick();
  if (!read("address")) throw Error("unlock");
  await ui("connect").onclick();
  if (read("state") !== "Ready") throw Error("connect");
  await ui("ip").onclick();
  if (read("exit").includes("Not checked")) throw Error("echo");
  await signal("echo OK");
  await ui("refresh").onclick();
  const stamp = read("time");
  if (!stamp) throw Error("initial balance");
  await signal("CUT");
  await pause(6000);
  await ui("refresh").onclick();
  await signal("first refresh " + read("state") + " " + read("status"));
  await ui("refresh").onclick();
  if (
    read("state") !== "Blocked" ||
    stamp !== read("time") ||
    !read("count").match(/[1-9]/)
  )
    throw Error("fallback");
  await signal("PASS stale balance " + read("count"));
})().catch((e) => (document.title = "FAIL " + e.message));
