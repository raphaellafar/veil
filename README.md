# RouteLatch · Firefox Desktop × Nym × BSC Testnet

[Download RouteLatch](https://raphaellafar.github.io/veil/) · [Watch the demo](https://raphaellafar.github.io/veil/#demo) · [Routing report](ROUTING_REPORT.md)

RouteLatch routes wallet RPC through Nym and blocks new requests if the tunnel drops. Transfers remain public. The video opens with a replay of the gateway test, followed by the Firefox walkthrough.

**Changing from the previous build** — Firefox treats the new extension ID as a separate installation. Keep your previous profile and offline test backup. Resolve pending transactions before switching. The new installation cannot read the old vault or pending state. Never run both wallets for the same account at once.

| Jury criterion | Evidence |
|---|---|
| Routing coverage 30% | [Transport](src/transport.js), [gateway check](src/guard.js), [packet audit](evidence/routelatch-audit.txt), [baseline](evidence/routelatch-baseline.txt) |
| Report 25% | [IP, CSP and latency](ROUTING_REPORT.md), [samples](evidence/routelatch-times.txt) |
| BSC workflow 25% | [Signing and recovery tests](tests/chain.test.js). [Live testnet receipts](evidence/testnet-2026-12-19.md) |
| BNB technology 20% | [Chain 97, native transfer, deposit, BEP-20 Transfer validation](src/chain.js) |

WBNB [0xae13d989dac2f0debff460ac112a837c89baa7cd](https://testnet.bscscan.com/address/0xae13d989dac2f0debff460ac112a837c89baa7cd). External pages use your ordinary connection. Never use real funds or an existing recovery phrase.

Confirmed through Nym on 19 December 2026 - [tBNB](https://testnet.bscscan.com/tx/0x4cfae61d4417c803c23f842fbc1f62f716a3d5909670a8da381e70ad81770edc) · [Wrap](https://testnet.bscscan.com/tx/0x25a6972245cee67249953a89e0e9daa995236ab8583e5253590cb68a2dae29bd) · [WBNB](https://testnet.bscscan.com/tx/0x3818befd94f2e22f40be87f0da0d6d73dc9d7b311d7eb0b1d6910940604238bc)

## Reproduce

1. Node 22, npm and zip. Run `npm ci && npm test && npm run build`. Unzip routelatch.zip or use dist directly. Firefox Desktop → about:debugging → This Firefox → Load Temporary Add-on → manifest.json. Reload the temporary extension after restarting Firefox. Keep a disposable backup offline as temporary storage may disappear.
2. Use one wallet tab. Choose a unique password of at least 12 characters. Select **Create wallet** to generate a disposable account or **Restore wallet** to import an English test BIP39 phrase at m/44'/60'/0'/0/0. Ethers encrypts the local JSON keystore. Lock reloads the tab, also after five idle minutes.
3. Connect to Nym → Check IP → Refresh. Use only your public address at the [BNB testnet faucet](https://www.bnbchain.org/en/testnet-faucet). Availability and eligibility vary. No payout verified here.
4. Send a small tBNB amount to another test address. Review and approve. Choose Wrap to deposit some remaining tBNB for WBNB, leaving gas for both calls. Send less than the resulting WBNB balance. Record both transfer hashes and compare amounts and balances in the testnet explorer. Wrap is a separate transaction.
5. If the result is unknown, use Check receipt or reload, unlock and reconnect. Never resend blindly. An indefinitely missing receipt blocks further sends. Disconnect → Refresh should increment the blocked count without changing the timestamp. Reload and reconnect.
6. See [measurements](ROUTING_REPORT.md). Run `npm run site` to assemble the static download page in site/. Only publish after the release checks in [the brief](docs/BNB-Privacy-Hackathon-Nym-Firefox.md). [Deferred work](docs/PO_HAKATONIE.md).

Testnet only. No independent security audit or production guarantees.
