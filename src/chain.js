import {
  Interface,
  getAddress,
  ZeroAddress,
  parseUnits,
  formatUnits,
  keccak256,
} from "ethers";
export const token = getAddress("0xae13d989dac2f0debff460ac112a837c89baa7cd");
const abi = new Interface([
  "function decimals() view returns(uint8)",
  "function balanceOf(address) view returns(uint256)",
  "function transfer(address,uint256) returns(bool)",
  "event Transfer(address indexed from,address indexed to,uint256 amount)",
]);
export const fmt = (n, d = 18) => formatUnits(n, d);
export function chain(rpc) {
  async function network() {
    if ((await rpc("eth_chainId")) !== "0x61") throw Error("Wrong network");
  }
  async function balances(from) {
    await network();
    const call = (name, args) =>
      rpc("eth_call", [
        { to: token, data: abi.encodeFunctionData(name, args) },
        "latest",
      ]);
    const [bnb, wrapped, d] = await Promise.all([
      rpc("eth_getBalance", [from, "latest"]),
      call("balanceOf", [from]),
      call("decimals", []),
    ]);
    if (BigInt(d) !== 18n) throw Error("Unexpected decimals");
    return [BigInt(bnb), BigInt(wrapped)];
  }
  async function prepare(from, asset, address, input) {
    const wrap = asset === "Wrap",
      send = asset === "WBNB";
    const to = wrap ? token : getAddress(address);
    if (to === ZeroAddress || (!wrap && to === token))
      throw Error("Invalid destination");
    if (!/^\d+(\.\d{1,18})?$/.test(input)) throw Error("Invalid amount");
    const amount = parseUnits(input, 18);
    if (!amount) throw Error("Zero amount");
    const [bnb, w] = await balances(from);
    if (send && amount > w) throw Error("Insufficient WBNB");
    if (bnb <= (send ? 0n : amount))
      throw Error("Insufficient tBNB for amount and gas");
    const value = send ? 0n : amount,
      data = send
        ? abi.encodeFunctionData("transfer", [to, amount])
        : wrap
          ? "0xd0e30db0"
          : "0x";
    const target = send ? token : to;
    const [gas, price, count] = await Promise.all([
      rpc("eth_estimateGas", [
        { from, to: target, value: "0x" + value.toString(16), data },
      ]),
      rpc("eth_gasPrice"),
      rpc("eth_getTransactionCount", [from, "pending"]),
    ]);
    const gasLimit = (BigInt(gas) * 12n) / 10n,
      gasPrice = BigInt(price),
      fee = gasPrice * gasLimit;
    if (bnb < fee + value) throw Error("Insufficient tBNB for amount and gas");
    return {
      tx: {
        chainId: 97,
        type: 0,
        to: target,
        value,
        data,
        gasLimit,
        gasPrice,
        nonce: Number(BigInt(count)),
      },
      meta: { from, to, asset, amount: amount.toString() },
      fee,
    };
  }
  async function receipt(m) {
    await network();
    const r = await rpc("eth_getTransactionReceipt", [m.hash]);
    if (!r) return "Unknown";
    if (
      r.transactionHash !== m.hash ||
      getAddress(r.from) !== m.from ||
      getAddress(r.to) !== (m.asset === "WBNB" ? token : m.to)
    )
      throw Error("Unexpected receipt");
    if (r.status === "0x0") return "Reverted";
    if (r.status !== "0x1") throw Error("Invalid receipt");
    if (
      m.asset === "WBNB" &&
      !r.logs.some((l) => {
        if (getAddress(l.address) !== token) return false;
        const event = abi.parseLog(l);
        return (
          event?.name === "Transfer" &&
          event.args.from === m.from &&
          event.args.to === m.to &&
          event.args.amount === BigInt(m.amount)
        );
      })
    )
      throw Error("Transfer mismatch");
    return "Confirmed";
  }
  async function publish(wallet, plan, save) {
    await network();
    const raw = await wallet.signTransaction(plan.tx),
      hash = keccak256(raw);
    save({ ...plan.meta, hash });
    if ((await rpc("eth_sendRawTransaction", [raw])) !== hash)
      throw Error("Hash mismatch");
  }
  return { balances, prepare, receipt, publish };
}
