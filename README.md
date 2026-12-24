# beatype-autotyper

Manifest V3 Chrome/Edge extension for automated WPM-calibrated typing test execution.

![CI](https://github.com/zbirali52-art/beatype-autotyper/actions/workflows/ci.yml/badge.svg) ![License](https://img.shields.io/badge/License-MIT-yellow.svg) ![Stack](https://img.shields.io/badge/Stack-Browser%20Extension%20%28Manifest%20V3%29-blue)

## Problem & Use Case

Manifest V3 Chrome/Edge extension for automated WPM-calibrated typing test execution. Built and maintained by `zbirali52-art` as a focused, production-oriented tool — see the architecture and original notes below for the exact workflow it serves.

## Architecture & Features

- `.env.example`
- `.github`
- `.gitignore`
- `LICENSE`
- `README.md`
- `background.js`
- `content.js`

```mermaid
flowchart LR
    User[User / Operator]
    envexample[.env.example]
    github[.github]
    gitignore[.gitignore]
    LICENSE[LICENSE]
    READMEmd[README.md]
    backgroundjs[background.js]
    contentjs[content.js]
    User --> envexample
    envexample --> github
    github --> gitignore
    gitignore --> LICENSE
    LICENSE --> READMEmd
    READMEmd --> backgroundjs
    backgroundjs --> contentjs
```

## Tech Stack & Project Structure

- **Primary stack:** Browser Extension (Manifest V3)
- **License:** MIT

```
.github/
  workflows/
    ci.yml
.env.example
.gitignore
background.js
content.js
LICENSE
manifest.json
popup.html
popup.js
README.md
```

## Quick Start

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this repository folder.
4. Reload the extension after any code change (no build step).

```bash
node --test tests/   # validate manifest + JS syntax
```

## Configuration

All configuration is via environment variables. Copy `.env.example` to `.env` and fill in values — real secrets are never committed.

## Roadmap / Security Notes

- Keep dependencies pinned and environment-variable driven; rotate any credential that was ever committed.
- Run the test suite and CI on every change; keep entrypoints (`index.html`, `manifest.json`, deployment configs) intact.


## Original Project Documentation

# BEA Type Auto-Typer

A Chrome/Edge extension (Manifest V3) that auto-types the typing test at
https://beatype.co.uk/typing-test at a configurable speed (default **52 WPM**).

## How it works

- The site tracks typing via a `keydown` listener on `window` and reads
  `event.key`, so the content script dispatches synthetic `KeyboardEvent`s.
- The target paragraph and current position are read live from the rendered
  `.bt-type-char` spans, so it survives restarts (Esc) and "new text" (Tab).
- WPM math: the site scores `correctChars / 5 / minutes`, so typing one char
  every `60000 / (WPM * 5)` ms yields exactly that WPM
  (52 WPM → 260 chars/min → ~231 ms per keystroke). Scheduling is
  drift-corrected with a small random jitter.

## Install

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select this folder (`beatype-autotyper`).
4. Open https://beatype.co.uk/typing-test on a desktop browser.

## Use

- Click the extension icon in the toolbar, set the WPM (52 by default), and
  click **Start auto-type** — or just press **Alt+Shift+T** on the test page.
- A teal "AUTO-TYPING @ 52 WPM" badge appears top-right while running.
- Press the shortcut again (or **Stop**) to halt.

## Files

- `manifest.json` — MV3 manifest, content script on the typing-test page
- `content.js` — reads the text from the DOM and dispatches key events
- `popup.html` / `popup.js` — WPM picker + start/stop
- `background.js` — handles the Alt+Shift+T command

Note: results are submitted to the site like a normal test, so an auto-typed
score isn't real typing — great for beating your own personal best, just don't
present it as genuine proof of typing speed (e.g. on a certificate).
