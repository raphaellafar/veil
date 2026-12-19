function openWallet() {
  browser.tabs.create({ url: "index.html" });
}
browser.browserAction.onClicked.addListener(openWallet);
browser.runtime.onInstalled.addListener(openWallet);
