# Veil · Firefox Desktop × Nym × BSC Testnet

| Jury criterion | Evidence |
|---|---|
| Routing coverage 30% | [Transport](src/transport.js), [gateway check](src/guard.js), [Firefox trace](evidence/trace.txt) |
| Report 25% | [IP, CSP and latency](ROUTING_REPORT.md), [samples](evidence/times.txt) |
| BSC workflow 25% | [Signing and recovery tests](tests/chain.test.js). Live transaction hashes outstanding |
| BNB technology 20% | [Chain 97, native transfer, deposit, BEP-20 Transfer validation](src/chain.js) |

WBNB [0xae13d989dac2f0debff460ac112a837c89baa7cd](https://testnet.bscscan.com/address/0xae13d989dac2f0debff460ac112a837c89baa7cd). External pages use your ordinary connection. Never use real funds or an existing recovery phrase.

## Reproduce

1. Node 22, npm and zip. Run `npm ci && npm test && npm run build`. Unzip veil.zip or use dist directly. Firefox Desktop → about:debugging → This Firefox → Load Temporary Add-on → manifest.json. Reload the temporary extension after restarting Firefox. Keep a disposable backup offline as temporary storage may disappear.
2. Use one wallet tab. Choose a unique password of at least 12 characters. Leave the phrase blank to generate a disposable account or restore an English test BIP39 phrase at m/44'/60'/0'/0/0. Ethers encrypts the local JSON keystore. Lock reloads the tab, also after five idle minutes.
3. Connect → Check exit IP → Refresh balances. Use only your public address at the [BNB testnet faucet](https://www.bnbchain.org/en/testnet-faucet). Availability and eligibility vary. No payout verified here.
4. Send a small tBNB amount to another test address. Review and approve. Choose Wrap to deposit some remaining tBNB for WBNB, leaving gas for both calls. Send less than the resulting WBNB balance. Record both transfer hashes and compare amounts and balances in the testnet explorer. Wrap is a separate transaction.
5. If the result is unknown, use Check receipt or reload, unlock and reconnect. Never resend blindly. An indefinitely missing receipt blocks further sends. Disconnect → Refresh balances should increment the blocked count without changing the timestamp. Reload and reconnect.
6. See [measurements](ROUTING_REPORT.md). Run `npm run site` to assemble the static download page in site/. Only publish after the release checks in [the brief](docs/BNB-Privacy-Hackathon-Nym-Firefox.md). [Deferred work](docs/PO_HAKATONIE.md).

No mainnet, audit or production guarantees. Demo transfers, independent replay, final traffic review, publication, video and X post remain open.
