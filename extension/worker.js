chrome.action.onClicked.addListener(async () => {
  const url = new URL((await (await fetch(chrome.runtime.getURL("link.txt"))).text()).trim());
  if (url.origin === "https://contactout.com") chrome.tabs.create({url:url.href});
});
const store = chrome.storage.session;
chrome.tabs.onRemoved.addListener(id => store.remove(String(id)));
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  const key = String(sender.tab.id);
  const op = msg.save ? store.set({[key]:msg.save}).then(()=>true)
                      : store.get(key).then(data=>data[key] || null);
  op.then(reply, () => reply(false));
  return true;
});
