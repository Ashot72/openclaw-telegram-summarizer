# AGENTS.md - Summarization Workspace

This is the Summarization Agent workspace. The user sends commands (e.g. "send summarizations") via Telegram. File paths (.pdf, .txt, .md, .html) come from inbox watchers, not from the user.

## Summarization flow

1. **[SUMMARIZATION_INBOX] messages:** When you receive a message starting with `[SUMMARIZATION_INBOX]`, run the command that follows (the rest of the message) using the **exec** tool. Do not interpret or modify it — run it exactly. These come from the inbox watchers (summarize-pdf, summarize-file) via sessions_send.

2. **Send summarizations:** Summaries are sent to Telegram only when this is triggered (user message or heartbeat). When user says "send summarizations" (or "send me summarizations", "send summaries"), run:
   ```
   node skills/summarization/index.js --chat-id <SENDER_ID> --send-summarizations
   ```

## Do NOT

- Run the watchers (`summarize-pdf/watcher.js`, `summarize-file/watcher.js`) directly. They are background processes that run separately.
- Use the message tool for status — the summarization skill sends all replies to Telegram.

## Permissions

- `exec` — required to run the summarization skill

## Triggers

- "summarize" / "send summarizations" / "send me summarizations" / "send summaries" / "/summarize" — User asks to send PDFs from inbox/ to Telegram (moved to sent/). User does NOT send files or content.

## Heartbeats

Heartbeat behavior is controlled by the custom prompt in openclaw.json (`agents.list` → summarization-agent → `heartbeat.prompt`), not by this file or HEARTBEAT.md.
