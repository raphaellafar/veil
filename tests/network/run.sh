#!/bin/bash
set -eu
cd /work
tcpdump -Q out -Z root -ni eth0 -U -w /tmp/net.pcap >/tmp/cap.log 2>&1 &
cap=$!
sleep 1
kill -0 "$cap"
start=$SECONDS
runuser -u tester -- env MOZ_LOG=nsHostResolver:5 MOZ_LOG_FILE=/tmp/resolve python3 browser.py "$@" &
browser=$!
cut=0
while kill -0 "$browser" 2>/dev/null; do
 if [[ -f /tmp/cut && $cut == 0 ]]; then
   cut=1
   ss -Htn state established '( dport = :9001 )' | grep -q ':9001' || { echo "No live gateway on 9001"; exit 1; }
   iptables -I OUTPUT -p tcp --dport 9001 -j REJECT --reject-with tcp-reset
   ss -Ktn "( dport = :9001 )" >/dev/null
   echo "Gateway port 9001 cut at ${SECONDS}s"
 fi
 sleep .15
done
rc=0
wait "$browser" || rc=$?
echo "Duration $((SECONDS-start))s"
kill -INT "$cap"
wait "$cap"
cat /tmp/cap.log
echo "Firefox resolver"
sed -n 's/.*Resolving host \[\([^]]*\)\].*/\1/p' /tmp/resolve* | sort -u
echo "DNS questions, TLS SNI, TCP SYN and UDP targets"
tshark -n -r /tmp/net.pcap -Y 'dns.flags.response==0 || tls.handshake.type==1 || (tcp.flags.syn==1 && tcp.flags.ack==0) || (udp && !dns)' -T fields -e dns.qry.name -e tls.handshake.extensions_server_name -e ip.dst -e ipv6.dst -e tcp.dstport -e udp.dstport | sort -u
if [[ $1 == audit ]]; then
 test "$cut" = 1
 curl -fsS --max-time 10 -H 'Content-Type: application/json' -d '{"jsonrpc":"2.0","id":1,"method":"eth_chainId","params":[]}' https://bsc-testnet-rpc.publicnode.com | grep '0x61'
fi
exit "$rc"
