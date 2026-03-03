# Summarization Flow



## Content flow

```mermaid
flowchart TD
    P[summarize-pdf/inbox]
    C[summarize-file/inbox]
    W[Watcher]
    A[Agent exec]
    S[Skill: summarize]
    I[(skills/summarization/inbox)]
    T[Telegram]

    P --> W
    C --> W
    W -->|sessions_send| A
    A --> S
    S --> I
    I -->|--send-summarizations| T
```

## Send session flow

When the watcher detects a new file, it sends a message to the summarization agent's session via `sessions_send`:

```mermaid
flowchart TD
    F[File added] --> B[Build message]
    B -->|"[SUMMARIZATION_INBOX] node ... --path"| S[sendToSession]
    S --> G["POST /tools/invoke"]
    G --> T["tool: sessions_send"]
    T --> A[summarization-agent session]
    A --> W[Watcher waits 60s]
    W --> M[Move file to send/]
```

