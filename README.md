# WatcherGuru — UI Clone

A self-contained, front-end-only clone of the **Watcher Guru** news terminal layout, built as a learning project. It recreates the dense, dark trading-terminal aesthetic with a working news feed, filters, economic calendar, market ticker, and settings — without using any of the original site's code, assets, or data.

> **Note:** This is an independent UI study, not affiliated with Watcher Guru. All headlines and market numbers are fictional demo data. Nothing is fetched from the network at runtime.

## Run locally

No build step or dependencies:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. You can also just open `index.html` in a browser.

## Features

- **News terminal** — source, category, relative timestamp, importance bar, and sentiment per headline
- **Filters** — category chips, importance threshold, Latest/Top sorting, text search (`/` to focus), and All news / This feed tabs
- **Live simulation** — new headlines arrive every ~11 seconds with a flash animation; pause/resume from the header or Settings
- **Economic calendar** — event list with forecast/actual/previous values, impact dots, and its own importance filter
- **Market ticker** — symbol prices that drift gently over time
- **Settings** — compact mode, pause live updates, and light theme
- **Responsive** — collapses to a single column; sidebar becomes a drawer on small screens

## Files

| File | Purpose |
| :--- | :--- |
| `index.html` | Page structure |
| `styles.css` | Theme, layout, responsive rules |
| `app.js` | Demo data and all interactions |

Everything is intentionally isolated in these three files so the project is easy to read and modify.
