---
name: summarization
version: 1.0.0
description: Summarize .pdf, .txt, .md, .html files and send to Telegram as PDF. Files come from inbox watchers via --path. User says "send summarizations" to send PDFs from inbox/ to Telegram (moved to sent/).
runtime: node.js
entry: index.js
triggers:
  - "summarize"
  - "send summarizations"
  - "send me summarizations"
  - "send summaries"
  - "/summarize"
permissions:
  - "exec"
---

# summarization

Summarizes file content via OpenAI and saves to inbox/. Files come from inbox watchers (--path). Supports .pdf, .txt, .md, .html. User triggers: "send summarizations" to send PDFs from inbox/ to Telegram (moved to sent/).

## Usage

```
node index.js --chat-id <CHAT_ID> --path <file>
```

- **--path:** Path to a file (.pdf, .txt, .md, .html) to summarize
