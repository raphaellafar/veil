"""Compare the two container summaries. Fail closed on unmatched TCP targets."""
from pathlib import Path
import sys

def require(condition, message):
    if not condition:
        raise SystemExit(message)

def read(path):
    data = Path(path).read_text()
    require("0 packets dropped by kernel" in data.splitlines(), "Check packet loss")
    require("publicnode.com" not in data and "ipify.org" not in data, "Direct destination found")
    fields = data.split("Firefox resolver\n")[1]
    hosts, rows = fields.split("DNS questions, TLS SNI, TCP SYN and UDP targets\n")
    dns, sni, connections = set(), {}, set()
    for line in rows.splitlines():
        if "\t" not in line and "|" not in line:
            continue
        query, host, ip, ipv6, tcp, udp = line.replace("\t", "|").split("|")
        if query:
            dns.add(query.removeprefix("_9001._https."))
        elif host:
            sni[host] = (ip or ipv6,tcp)
        elif tcp:
            connections.add((ip or ipv6,tcp))
        else:
            raise SystemExit("Unclassified UDP destination")
    require(connections == set(sni.values()), "Unmatched TCP target")
    require(set(hosts.splitlines()) - {"localhost"} == dns == set(sni), "Resolver, DNS and SNI differ")
    return data, sni

_, base = read(sys.argv[1])
audit, observed = read(sys.argv[2])
for marker in ["CSP blocked", "echo OK", "Gateway port 9001 cut", "first refresh Blocked", "PASS stale balance", '"result":"0x61"']:
    require(marker in audit, "Missing " + marker)
extra = set(observed) - set(base)
require(len(extra)==2 and "validator.nymtech.net" in extra, "Review destination changes")
extra.remove("validator.nymtech.net")
gateway = extra.pop()
require(observed[gateway][1]=="9001", "Unexpected gateway port")
print("Additional hosts: validator.nymtech.net and", gateway)
