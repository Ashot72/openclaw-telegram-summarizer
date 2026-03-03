# HEARTBEAT.md

Instructions for the summarization agent when a heartbeat fires. Edit this file to customize behavior.

## On every heartbeat: send summaries

**You must run this command.** Use the exec tool. Do not reply HEARTBEAT_OK without running it first.

```
node skills/summarization/index.js --send-summarizations
```

Uses `SUMMARIZATION_OUTPUT_CHAT_ID` from .env. Sends up to 10 most recent PDFs from `inbox/` (moved to `sent/` after sending).

## When to stay quiet (HEARTBEAT_OK)

- Late night (23:00–08:00) unless urgent — you may skip the send and reply `HEARTBEAT_OK` instead. Otherwise always run the command above.

## Inbox files

- If there are unprocessed files in `summarize-pdf/inbox/` or `summarize-file/inbox/`, the watcher will trigger sessions_send — no action needed.

---

## Heartbeat interval (not in this file)

The **interval** (how often heartbeats fire) is configured in OpenClaw, not here. Current: 1m in openclaw.json.

- **Dashboard:** OpenClaw Control UI → Agents → summarization-agent → check for cron/reminders
- **openclaw.json:** Look for `agents.list` → summarization-agent → `heartbeat.every`
- **CLI:** `openclaw config` or `openclaw system heartbeat` for enable/disable

This file only defines *what* to do when a heartbeat runs. The *when* (interval) is in OpenClaw config.
