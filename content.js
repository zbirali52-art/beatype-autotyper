// BEA Type Auto-Typer — content script.
// The site tracks typing purely via a window "keydown" listener that reads
// event.key, so we dispatch synthetic KeyboardEvents and read the target
// text / progress straight from the rendered .bt-type-char spans.
(() => {
  let running = false;
  let wpm = 52;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // Read the paragraph and how many chars are already typed from the DOM.
  // Spans with --correct/--wrong are typed; the first span without either
  // class is the "current" (next expected) character.
  function readState() {
    const spans = Array.from(document.querySelectorAll(".bt-type-char"));
    if (!spans.length) return null;
    const text = spans
      .map((s) => (s.textContent || "").replace(/\u00a0/g, " "))
      .join("");
    let idx = spans.findIndex(
      (s) =>
        !s.classList.contains("bt-type-char--correct") &&
        !s.classList.contains("bt-type-char--wrong")
    );
    if (idx === -1) idx = spans.length; // everything typed
    return { text, idx };
  }

  function press(ch) {
    const ev = new KeyboardEvent("keydown", {
      key: ch,
      bubbles: true,
      cancelable: true,
    });
    // Dispatch on body so the event bubbles up through document to window,
    // where the site's listener is attached.
    document.body.dispatchEvent(ev);
  }

  // Floating indicator so it's obvious the bot is running.
  let badge = null;
  function showBadge(on) {
    if (on && !badge) {
      badge = document.createElement("div");
      badge.textContent = `AUTO-TYPING @ ${wpm} WPM`;
      badge.style.cssText =
        "position:fixed;top:8px;right:8px;z-index:99999;background:#0f766e;color:#fff;" +
        "font:600 12px/1 system-ui,sans-serif;padding:8px 12px;border-radius:999px;" +
        "box-shadow:0 4px 14px rgba(0,0,0,.25);pointer-events:none;";
      document.body.appendChild(badge);
    } else if (!on && badge) {
      badge.remove();
      badge = null;
    }
  }

  async function run() {
    // Target WPM -> ms per character. WPM = (correct chars / 5) / minutes,
    // so wpm chars-per-minute = wpm * 5, i.e. 60000 / (wpm * 5) ms per char.
    const delay = 60000 / (wpm * 5);
    const start = performance.now();
    let n = 0;
    while (running) {
      const st = readState();
      if (!st) {
        await sleep(300);
        continue;
      }
      if (st.idx >= st.text.length) break; // paragraph finished
      press(st.text[st.idx]);
      n++;
      // Drift-corrected scheduling keeps the long-run rate exact at the
      // target WPM; the small jitter just makes it less metronomic.
      const jitter = (Math.random() * 2 - 1) * delay * 0.08;
      const target = start + n * delay;
      const wait = Math.max(10, target - performance.now() + jitter);
      await sleep(wait);
    }
    running = false;
    showBadge(false);
  }

  function start(w) {
    wpm = Math.max(1, Math.min(300, Number(w) || 52));
    if (!running) {
      running = true;
      showBadge(true);
      run();
    }
    return { ok: true, running, wpm };
  }

  function stop() {
    running = false;
    showBadge(false);
    return { ok: true, running, wpm };
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === "start") {
      sendResponse(start(msg.wpm));
    } else if (msg.type === "stop") {
      sendResponse(stop());
    } else if (msg.type === "toggle") {
      sendResponse(running ? stop() : start(msg.wpm));
    } else if (msg.type === "getStatus") {
      sendResponse({ ok: true, running, wpm });
    }
    return true;
  });
})();
