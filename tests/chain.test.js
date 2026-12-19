import test from "node:test";
import assert from "node:assert/strict";
import { Wallet, Transaction, Interface } from "ethers";
import { chain, token } from "../src/chain.js";
const w = Wallet.createRandom(),
  to = Wallet.createRandom().address;
let receipt;
const mock = async (method, args) =>
  ({
    eth_chainId: "0x61",
    eth_getBalance: "0x100000000000000000",
    eth_call: args?.[0]?.data?.startsWith("0x313ce567")
      ? "0x12"
      : "0x100000000000000000",
    eth_estimateGas: "0x10000",
    eth_gasPrice: "0x100",
    eth_getTransactionCount: "0x1",
    eth_getTransactionReceipt: receipt,
  })[method];
for (const asset of ["WBNB", "tBNB", "Wrap"])
  test(asset + " signature and lost response", async () => {
    let saved, signed;
    const api = chain(async (m, a) => {
      if (m === "eth_sendRawTransaction") {
        signed = Transaction.from(a[0]);
        throw Error("timeout");
      }
      return mock(m, a);
    });
    const plan = await api.prepare(w.address, asset, to, "1.01");
    await assert.rejects(
      api.publish(w, plan, (m) => (saved = m)),
      /timeout/,
    );
    assert.equal(signed.hash, saved.hash);
    assert.equal(signed.from, w.address);
    assert.equal(signed.chainId, 97n);
    receipt = null;
    assert.equal(await api.receipt(saved), "Unknown");
    receipt = {
      transactionHash: saved.hash,
      from: w.address,
      to: signed.to,
      status: "0x1",
      logs: [],
    };
    if (asset === "WBNB") {
      await assert.rejects(api.receipt(saved), /mismatch/);
      const abi = new Interface([
        "event Transfer(address indexed from,address indexed to,uint256 amount)",
      ]);
      receipt.logs.push({
        address: token,
        ...abi.encodeEventLog("Transfer", [
          w.address,
          to,
          1010000000000000000n,
        ]),
      });
    }
    assert.equal(await api.receipt(saved), "Confirmed");
    receipt.status = "0x0";
    assert.equal(await api.receipt(saved), "Reverted");
  });
test("wrong chain, address, amount and insufficient funds", async () => {
  await assert.rejects(
    chain(async () => "0x38").balances(w.address),
    /Wrong network/,
  );
  for (const [address, value] of [
    ["bad", "1"],
    [to, "0"],
    [to, "1e4"],
    [to, "100000"],
  ])
    await assert.rejects(
      chain(mock).prepare(w.address, "tBNB", address, value),
    );
});

test("empty account stops before gas estimation", async () => {
  const calls = [];
  const api = chain(async (method, args) => {
    calls.push(method);
    return method === "eth_getBalance" ? "0x0" : mock(method, args);
  });
  await assert.rejects(api.prepare(w.address, "tBNB", to, "0.0001"), /Insufficient tBNB/);
  assert.ok(!calls.includes("eth_estimateGas"));
});
