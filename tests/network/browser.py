import sys, time, zipfile
from selenium import webdriver
from selenium.webdriver.firefox.service import Service

opts = webdriver.FirefoxOptions()
opts.add_argument("-headless")
opts.set_preference("network.trr.mode", 5)
opts.set_preference("network.proxy.type", 0)
service = Service("/usr/local/bin/geckodriver", log_path="/tmp/driver.log", service_args=["--allow-system-access"])
with webdriver.Firefox(options=opts, service=service) as driver:
    print(driver.capabilities["browserVersion"], flush=True)
    if sys.argv[1] == "baseline":
        time.sleep(int(sys.argv[2]))
        sys.exit()
    with zipfile.ZipFile("/routelatch.zip") as src, zipfile.ZipFile("/tmp/test.zip","w") as out:
        for name in src.namelist():
            content = src.read(name)
            if name == "app.js":
                content += b"\n" + open("scenario.js","rb").read()
            out.writestr(name,content)
    driver.install_addon("/tmp/test.zip",temporary=True)
    time.sleep(2)
    driver.switch_to.window(driver.window_handles[-1])
    driver.set_context("chrome")
    last = ""
    for i in range(1100):
        label = driver.execute_script("return gBrowser.selectedTab.label")
        if label != last:
            print(label,flush=True)
            last = label
        if label == "CUT":
            open("/tmp/cut","w").close()
        if label.startswith("PASS"):
            sys.exit()
        if label.startswith("FAIL"):
            sys.exit(1)
        time.sleep(.25)
    sys.exit("timeout")
