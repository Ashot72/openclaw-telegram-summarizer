#### 🚀 OpenClaw Summarization Agent: Auto PDF & Doc Summaries to Telegram

This app is an OpenClaw summarization skill that turns documents into short summaries and sends them to you over Telegram.
You don’t send files directly to the bot. Instead you drop them into watched folders: PDFs go into one inbox, and text, Markdown, or HTML files go into another. Background watchers detect new files and pass their paths to the summarization agent, which reads the content, uses OpenAI to summarize it, and saves each summary as a PDF in its own inbox.

You can receive summaries on demand by sending a simple "send summarizations" message in Telegram, or let the app handle everything automatically through a scheduled heartbeat that checks for new files and delivers summaries at regular intervals. Perfect for busy users who want fast, hands-free document summaries.

For demo purposes, files are added to watched folders manually to show the full workflow. In practice, the app can also gather content automatically, like crawling websites or ingesting PDFs from other sources, then summarize and deliver them the same way. The demo reflects the real workflow: gather, convert, summarize, and deliver.



The app uses sessions to centralize all commands in one place. Different watchers, like file system watchers, Telegram messages, or scheduled heartbeats, send their messages into the same session, and the agent reads them to decide what to do. This lets multiple sources trigger the same agent without each needing to run the summarization logic themselves.

A session is like the agent’s inbox or conversation space. It receives messages or commands from watchers, Telegram, or other sources, and the agent reads these messages to decide what actions to take, such as summarizing a file or sending a summary.

It is a showcase where the summarization agent is triggered by file system events instead of Telegram messages, demonstrating that OpenClaw agents can receive work from many different sources.

You can test it from anywhere in the world using Telegram, as long as your Telegram is connected to the internet, your home PC is on, Windows is not in sleep mode, and the gateway is running.

#### 👉 Links & Resources

- [OpenClaw](https://openclaw.ai/)  
- [Telegram](https://telegram.org/)  

---

You have to watch the video to understand how to run the app (skills).

#### 🚀 Clone and Run

```bash
# Clone the repository
git clone https://github.com/Ashot72/openclaw-telegram-summarizer

# Navigate into the project directory
cd openclaw-telegram-summarizer

# Copy .env.example to create a new .env file, then add your keys.
cp .env.example .env

# Install dependencies (each skill has its own node_modules)
npm install
cd skills/openclaw-telegram-summarizer && npm install

# Run watchers
npm run watch

```

📺 **Video** [Watch on YouTube](https://youtu.be/j9ZIkI-VcFw) 