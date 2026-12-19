# Veil routing evidence · preliminary

19 Dec 2026, Ubuntu 24.04.5, Firefox 161.0.1 Snap headless, Selenium 4.55, Node 22.22.2, mix-fetch 3.1.2. No Git HEAD existed. Measurements are from the keyless feasibility build before UI integration and a subsequent tunnel-state handling change. Repeat on the tagged submission.

## Outbound inventory

| Initiator and timing | Destination and path | Evidence and limits |
|---|---|---|
| Worker startup | HTTPS validator.nymtech.net/api/ directly | One JSON entry-gateway list for WSS validation. SDK also fetched skimmed gateways, active mixnodes, rewarded set, rotation data, described and skimmed nodes during setup. Refresh cadence not measured |
| SDK session | Direct WSS to a listed host and TLS port | nym-exit.ro-2.silentriver.foo:9001 in benchmark. Separate resolver run used nym-exit.ua20.bhsysmx.st:9001. Guard checks worker sockets. CSP allows WSS generally |
| Exit IP button | HTTPS api.ipify.org?format=json via mixFetch | Compared in memory against Python HTTPS on the same host. Different IPs in both runs. No addresses exported |
| Network, balances, simulation | HTTPS bsc-testnet-rpc.publicnode.com via mixFetch POST | eth_chainId, eth_getBalance, eth_call (balanceOf, decimals), eth_estimateGas. Probe used balanceOf and deposit gas. Wallet smoke test refreshed both balances |
| Prepare, publish, check | Same adapter and RPC | eth_gasPrice, eth_getTransactionCount, eth_sendRawTransaction, eth_getTransactionReceipt. Code and simulated tests only. One delayed receipt check then manual or pending recovery. No automatic rebroadcast |
| Local state | No external service | Four-second SDK state check, local vault and pending metadata. No prices, analytics or remote assets |

The RPC sees parameters and can correlate requests. The gateway sees the client. On-chain transfers are public. The echo check only verifies that request.

## Failure and resolver checks

The keyless extension attempted a native fetch to RPC and received a CSP violation. A malformed method produced an error inside the tunnel. After SDK disconnect, balance calls were blocked before and after reload, with internet still enabled. Disconnect is an application-level test, not a packet drop at the gateway.

[Firefox network log summary](evidence/trace.txt) and [clean profile](evidence/baseline.txt) used Firefox resolver/socket logging with TRR disabled, separate from Python controls. No RPC or echo hostname in the filtered extension trace. Counts are log matches, not requests. Mozilla settings, signatures, attachments and archive appear in both. The first filter also matched example.com, mozilla-download.fastly-edge.com, nieistniejacyAdres.pl and a prefixed gateway string. Attribution remains open. Filters differed across runs. This is not a packet capture or proof of zero leaks. Repeat both with the current common resolver filter and inspect sockets independently before release.

## Latency in ms

[Raw run](evidence/times.txt). Each cell shows median / nearest-rank p95. All 20 attempts per cell succeeded. Tunnel setup 4718 ms, echo 8821 ms, initial chain ID 12886 ms. Warm calls exclude these costs. Extra hops and connection reuse may affect timings. Python direct and Firefox Nym use different HTTP stacks. The control starts when Selenium observes each trial and can overlap it.

| Method | Direct | Nym |
|---|---:|---:|
| eth_getBalance | 61 / 172 | 602 / 1134 |
| eth_call | 67.5 / 110 | 671 / 2322 |
| eth_estimateGas | 56 / 130 | 717 / 1735 |

## Repeat locally

On Ubuntu with Snap Firefox and /snap/bin/geckodriver, use an isolated Python environment with selenium==4.55.0. Run npm ci first. Only use the privileged WebDriver flag in the disposable test profile. The probe contains no wallet or keys. Python makes direct requests. The probe intentionally attempts a blocked direct fetch. Neither is included in veil.zip.

    npm run probe | tee run.txt
    python3 tests/stats.py < run.txt
    ROUNDS=1 npm run probe
    BASELINE=1 bash tests/trace.sh
    bash tests/trace.sh
    npm run build

Compare identical cases in tests/cases.json. Verify 20 pairs per method and reload-done. Runs stop on tunnel failure, so preserve partial logs. A Snap permission error during driver shutdown occurred after results were printed. Check for remaining driver processes.
