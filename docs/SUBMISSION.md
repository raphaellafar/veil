# RouteLatch · BNB Privacy Hackathon

**Track** - Nym, Network Privacy for Wallets, Apps and Agents

**Product** - [RouteLatch](https://raphaellafar.github.io/veil/)
**Code** - [GitHub](https://github.com/raphaellafar/veil)
**Demo** - [Captioned video](https://raphaellafar.github.io/veil/#demo)
**Evidence** - [Routing report](https://github.com/raphaellafar/veil/blob/main/ROUTING_REPORT.md)

## Short description

RouteLatch is a Firefox Desktop wallet for BSC Testnet. It routes JSON-RPC through the Nym mixnet, signs locally and blocks requests when the tunnel drops. Judges can reproduce the disconnect test, inspect on-chain receipts and compare DNS and socket observations against a clean profile.

## What to verify

1. Install the temporary extension and connect. Compare exit IPs using the independent probe.
2. Review native and BEP-20 transfers. RouteLatch validates the Transfer event before marking a token payment confirmed.
3. Disconnect and refresh. Check the timestamp, activity log and blocked counter. For an external failure, reproduce the container firewall test.
4. Inspect the cost of routing. Median balance reads were 500.5 ms via Nym and 91.5 ms directly. These are measurements from one environment.

Transactions remain public. The RPC can correlate queries. The gateway sees the client's connection. Test funds only.

## Suggested X post

What happens when wallet privacy drops? RouteLatch blocks the request. We sent WBNB on BSC Testnet through the Nym mixnet, then cut the connection. Try the Firefox demo and inspect the packet tests. #BNBChain #Nym

https://raphaellafar.github.io/veil/
