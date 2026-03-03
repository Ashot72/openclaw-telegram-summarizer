import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { sendAndMove } from "../lib/inbox.js";
import { ensureDir, escapeForMessage } from "../lib/utils.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
dotenv.config({ path: path.join(root, ".env") });

const INBOX = path.join(__dirname, "inbox");
const SEND = path.join(__dirname, "send");
const CHAT_ID = process.env.SUMMARIZATION_OUTPUT_CHAT_ID;
const CONTENT_EXTS = [".txt", ".md", ".html"];

async function processFile(filePath) {
  if (!CHAT_ID) return console.error("SUMMARIZATION_OUTPUT_CHAT_ID not set");
  const absPath = path.resolve(filePath);
  const msg = `[SUMMARIZATION_INBOX] node skills/summarization/index.js --chat-id ${CHAT_ID} --path "${escapeForMessage(absPath)}"`;
  try {
    await sendAndMove(filePath, msg, SEND);
    console.log("Sent File, moved to send:", path.basename(filePath));
  } catch (err) {
    console.error("sessions_send :", err.message);
  }
}

async function main() {
  ensureDir(INBOX);
  ensureDir(SEND);

  const chokidar = await import("chokidar");
  chokidar.watch(INBOX, { ignoreInitial: false }).on("add", (p) => {
    if (CONTENT_EXTS.includes(path.extname(p).toLowerCase())) {
      console.log("Content detected:", p);
      processFile(p);
    }
  });

  console.log("Watching", INBOX, "for .txt, .md, .html (sending via sessions_send)...");
}

main();
