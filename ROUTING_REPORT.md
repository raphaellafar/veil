# RouteLatch routing evidence

## Firefox ESR verification · 19 December 2026

The [wallet capture](evidence/routelatch-audit.txt) used Firefox ESR 153.9.0 and the container procedure below. The input routelatch.zip SHA-256 was `66ecd2f75b65fc65ab268324f112c15a81cec06e7d260b71f277fa409e4d2ec0`. The harness appended an automated UI scenario in memory. The [clean profile](evidence/routelatch-baseline.txt) captured 1070 outbound packets in 74 seconds. The wallet captured 3687 in 33 seconds. Both reported zero kernel drops. Compare destinations only.

The only additional hosts were validator.nymtech.net and silentrelay11.testnet25.capetown. We observed no direct RPC or echo DNS lookup or connection during this run. CSP blocked a native RPC fetch. At 26 seconds the firewall blocked TCP 9001 and the test closed the established socket. Both refresh attempts were blocked and the balance timestamp stayed unchanged. A separate client reached chain 97 after capture with the rule still active. This run covered setup, echo and balance reads. Historical transfers below were separate. An earlier attempt stopped at the echo check before the fault test. These observations cannot rule out every leak.

### Keyless probe · median / p95 in milliseconds

| Method | Direct | Nym |
|---|---:|---:|
| eth_getBalance | 91.5 / 151 | 500.5 / 1554 |
| eth_call | 101.5 / 182 | 651 / 868 |
| eth_estimateGas | 99.5 / 219 | 582 / 1083 |

[Samples](evidence/routelatch-times.txt) from a separate Firefox ESR container run of tests/firefox.py with the container geckodriver path and log location. All 20 attempts per cell succeeded. The echo service saw different IPs. Setup took 4334 ms, echo 4880 ms and first chain ID 8748 ms. The warm measurements use Python for direct controls and Firefox for Nym, so differences include client overhead. Compute nearest-rank p95 with `python3 tests/stats.py < evidence/routelatch-times.txt`.

## Historical RouteLatch measurements


19 Dec 2026, Ubuntu 24.04.5, Firefox 161.0.1 Snap headless, Selenium 4.55, Node 22.22.2, mix-fetch 3.1.2. No Git HEAD existed. Measurements are from the keyless feasibility build before UI integration and a subsequent tunnel-state handling change. Repeat on the tagged submission.

## Outbound inventory

| Initiator and timing | Destination and path | Evidence and limits |
|---|---|---|
| Worker startup | HTTPS validator.nymtech.net/api/ directly | One JSON entry-gateway list for WSS validation. SDK also fetched skimmed gateways, active mixnodes, rewarded set, rotation data, described and skimmed nodes during setup. Refresh cadence not measured |
| SDK session | Direct WSS to a listed host and TLS port | nym-exit.ro-2.silentriver.foo:9001 in benchmark. Separate resolver run used nym-exit.ua20.bhsysmx.st:9001. Guard checks worker sockets. CSP allows WSS generally |
| Exit IP button | HTTPS api.ipify.org?format=json via mixFetch | Compared in memory against Python HTTPS on the same host. Different IPs in both runs. No addresses exported |
| Network, balances, simulation | HTTPS bsc-testnet-rpc.publicnode.com via mixFetch POST | eth_chainId, eth_getBalance, eth_call (balanceOf, decimals), eth_estimateGas. Probe used balanceOf and deposit gas. Wallet smoke test refreshed both balances |
| Prepare, publish, check | Same adapter and RPC | eth_gasPrice, eth_getTransactionCount, eth_sendRawTransaction, eth_getTransactionReceipt. Exercised in [three live transactions](evidence/testnet-2026-12-19.md). The live run did not include a separate packet capture. One delayed receipt check then manual or pending recovery. No automatic rebroadcast |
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

On Ubuntu with Snap Firefox and /snap/bin/geckodriver, use an isolated Python environment with selenium==4.55.0. Run npm ci first. Only use the privileged WebDriver flag in the disposable test profile. The probe contains no wallet or keys. Python makes direct requests. The probe intentionally attempts a blocked direct fetch. Neither is included in routelatch.zip.

    npm run probe | tee run.txt
    python3 tests/stats.py < run.txt
    ROUNDS=1 npm run probe
    BASELINE=1 bash tests/trace.sh
    bash tests/trace.sh
    npm run build

Compare identical cases in tests/cases.json. Verify 20 pairs per method and reload-done. Runs stop on tunnel failure, so preserve partial logs. A Snap permission error during driver shutdown occurred after results were printed. Check for remaining driver processes.

## External gateway failure and packet capture · 19 December 2026

Firefox ESR 153.9.0, Debian Bookworm, geckodriver 0.36.0, isolated Docker network namespaces. The [clean profile](evidence/network-baseline.txt) ran for 58 s (840 outbound packets). The [wallet profile](evidence/network-audit.txt) ran for 35 s (3877 outbound packets). Both reported zero kernel drops. Compare destinations, not packet rates. Test input ZIP SHA-256 was 0d0412b8f792bbd35c64979a4ebd2e09d28093e0f664f202b4803dc64efd46eb. The harness appended a disposable UI scenario to app.js in memory.

- Both profiles contacted Firefox remote settings, attachments and content signature services. CDN addresses varied. Firefox resolver logs, plaintext DNS questions (TRR disabled), TLS SNI and TCP destinations agreed. Localhost is local automation.
- Only two additional remote names appeared with RouteLatch. Topology used validator.nymtech.net at 92.39.63.14:443. WSS used gw-nl-01.nym.aethergate.org at 152.53.105.109:9001. The _9001._https DNS question refers to that same gateway. No local DNS or direct socket to PublicNode or ipify was observed. A native RPC fetch produced a CSP violation.
- After echo and balance reads, at 27 s the container firewall rejected TCP 9001 and ss destroyed the established connection. Both refresh attempts were blocked and the displayed balance timestamp stayed unchanged. The first attempt was about seven seconds after the cut. After capture stopped, a separate curl request in that namespace returned chain 97 while the firewall rule remained active.
- [Before the fix](evidence/network-before.txt), the first refresh waited for a 90 s timeout. The worker now reports socket closure to its own wallet tab, which blocks and aborts waiting requests. A previously broadcast transaction can still settle.
- Scope covers startup, echo, balances and an external disconnect on ESR. The previous live transfers and stable Snap run were separate. An earlier attempt stopped at the echo check before the fault test. These observations cannot establish the contents of encrypted streams or rule out every possible leak. The test only handles gateways on port 9001 and fails if none is connected. Earlier Snap-only host discrepancies were absent here and remain unattributed.

### Reproduce from repository root on Linux x86-64

    npm ci && npm run build
    docker build -t routelatch-audit tests/network
    bash tests/network/audit.sh baseline 55 > baseline.txt
    bash tests/network/audit.sh audit > audit.txt
    python3 tests/network/check.py baseline.txt audit.txt

Use an isolated Docker bridge, never host networking. NET_ADMIN is scoped to the disposable container. Only the test scripts and ZIP are mounted read-only. The runner captures outgoing eth0 traffic and deletes the raw PCAP with the container. Public summaries replace tabs with pipes. Field order is DNS question, TLS SNI, IPv4, IPv6, TCP port, UDP port. Review any unmatched destinations manually. A clean comparison does not authenticate a gateway independently of Nym topology.
