import sys,math,statistics
from collections import defaultdict
samples=defaultdict(list)
for line in sys.stdin:
 parts=line.strip().split()
 route='Nym'
 if parts[:1]==['direct']:
  parts=parts[1:]
  route='Direct'
 if len(parts)>=2 and parts[0] in ('eth_getBalance','eth_call','eth_estimateGas') and parts[1]!='Blocked':
  samples[parts[0],route].append(int(parts[2]) if parts[1]=='OK' else None)
for key,values in sorted(samples.items()):
 ok=sorted(x for x in values if x is not None)
 print(*key,len(ok),len(values),statistics.median(ok) if ok else '-',ok[math.ceil(.95*len(ok))-1] if ok else '-')
