import os,time,json,urllib.request,hashlib
from selenium import webdriver
from selenium.webdriver.firefox.service import Service
cases=dict(json.load(open('tests/cases.json')))
def direct(method):
 start=time.monotonic()
 try:
  if method=='echo':
   ip=json.load(urllib.request.urlopen('https://api.ipify.org?format=json',timeout=15))['ip']
   return '.'.join(map(str,hashlib.sha256(ip.encode()).digest()[:8]))
  data=json.dumps(dict(jsonrpc="2.0",id=1,method=method,params=cases[method])).encode()
  req=urllib.request.Request('https://bsc-testnet-rpc.publicnode.com',data,{'Content-Type':'application/json'})
  int(json.load(urllib.request.urlopen(req,timeout=90))['result'],16)
  print('direct',method,'OK',round((time.monotonic()-start)*1000),flush=True)
 except Exception:
  print('direct',method,'error',flush=True)
opts=webdriver.FirefoxOptions()
opts.add_argument('-headless')
opts.set_preference('network.trr.mode',5)
with webdriver.Firefox(options=opts,service=Service('/snap/bin/geckodriver',service_args=['--allow-system-access'])) as d:
 if os.getenv("BASELINE"):
  time.sleep(45)
  quit()
 d.install_addon(os.path.abspath('probe.zip'),temporary=True)
 time.sleep(2)
 d.switch_to.window(d.window_handles[-1])
 d.set_context('chrome')
 last=[]
 for i in range(12000):
  lines=d.execute_script('return gBrowser.selectedTab.label').split('|')
  for line in lines:
   if line in last: continue
   if line.startswith('echo '):
    ip=direct('echo')
    print('different IP',ip is not None and ip!=line.split()[1],flush=True)
   else: print(line,flush=True)
   if line.startswith('trial '):direct(line.split()[2])
   if line in ['failed','reload-done']:quit()
  last=lines
  time.sleep(.25)
