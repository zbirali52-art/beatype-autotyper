// Forwards the Alt+Shift+T shortcut to the active tab's content script.
chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-autotype") return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  const { wpm } = await chrome.storage.local.get("wpm");
  try {
    // Only the typing-test page has the content script, so a successful
    // message means we're on the right page.
    await chrome.tabs.sendMessage(tab.id, { type: "toggle", wpm: wpm || 52 });
  } catch {
    // not on the typing-test page (or page needs a reload) — ignore
  }
});
