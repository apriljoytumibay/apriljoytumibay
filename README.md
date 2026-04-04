# Timesheet Builder

A lightweight browser-based timesheet app for tracking day-to-day project work.

## Features
- Add entries with date, project, task, start/end time, and break minutes.
- Automatic hour calculation per entry and running total.
- Delete individual entries or clear all entries.
- Local persistence using `localStorage`.
- Export all entries as a CSV file.

## Run locally
Because this is a static app, any local server will work:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.
