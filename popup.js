const wpmInput = document.getElementById("wpm");
const btn = document.getElementById("toggle");
const status = document.getElementById("status");

chrome.storage.local.get("wpm", ({ wpm }) => {
  wpmInput.value = wpm || 52;
});

async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

// The content script only exists on the typing-test page, so the most
// reliable "am I on the right page?" check is probing it directly.
async function probe(tab) {
  if (!tab?.id) return null;
  try {
    return await chrome.tabs.sendMessage(tab.id, { type: "getStatus" });
  } catch {
    return null;
  }
}

async function refresh() {
  const tab = await activeTab();
  const res = await probe(tab);
  if (!res) {
    btn.disabled = true;
    btn.textContent = "Start auto-type";
    const onTestUrl = /beatype\.co\.uk\/typing-test/.test(tab?.url || "");
    status.textContent = onTestUrl
      ? "Content script not loaded — reload the typing-test page."
      : "Open beatype.co.uk/typing-test first.";
    return;
  }
  btn.disabled = false;
  status.textContent = res.running
    ? `Auto-typing at ${res.wpm} WPM…`
    : "Ready — pick a WPM and start.";
  btn.textContent = res.running ? "Stop" : "Start auto-type";
}

btn.addEventListener("click", async () => {
  const wpm = Number(wpmInput.value) || 52;
  await chrome.storage.local.set({ wpm });
  const tab = await activeTab();
  try {
    const res = await chrome.tabs.sendMessage(tab.id, { type: "toggle", wpm });
    status.textContent = res?.running ? `Auto-typing at ${wpm} WPM…` : "Stopped.";
    btn.textContent = res?.running ? "Stop" : "Start auto-type";
  } catch {
    status.textContent = "Content script not loaded — reload the typing-test page.";
  }
});

refresh();
setInterval(refresh, 1000);
