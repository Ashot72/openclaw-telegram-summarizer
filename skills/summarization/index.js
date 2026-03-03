import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import OpenAI from "openai";
import { ensureDir } from "../../lib/utils.js";
import { savePdfToInbox, sendTelegramFile, sendTelegramMessage } from "./send-telegram.js";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "../..");
dotenv.config({ path: path.join(root, ".env") });

const INBOX_DIR = path.join(__dirname, "inbox");
const SENT_DIR = path.join(__dirname, "sent");
const DEBUG = path.join(__dirname, "debug.txt");

const exit = (msg, code = 1) => {
  process.stderr.write(msg + "\n");
  process.exit(code);
};

function parseArgs() {
  const args = process.argv.slice(2);
  let chatId, pathArg, sendSummarizations = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--chat-id" && args[i + 1]) chatId = args[++i];
    else if (args[i] === "--path" && args[i + 1]) pathArg = args[++i];
    else if (args[i] === "--send-summarizations") sendSummarizations = true;
  }
  return { chatId, pathArg, sendSummarizations };
}

async function summarize(text) {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY required");
  const truncated = text.length > 120000 ? text.slice(0, 120000) + "\n\n[... truncated ...]" : text;
  const res = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "Summarize concisely. If the input contains HTML, focus on the main text content. Return only the summary, no preamble." },
      { role: "user", content: truncated },
    ],
    max_tokens: 1500,
  });
  return res.choices[0]?.message?.content?.trim() || "No summary generated.";
}

function debugLog(msg) {
  fs.appendFileSync(DEBUG, new Date().toISOString() + " " + msg + "\n", "utf8");
}

async function sendSummarizationsToTelegram(token, chatId) {
  if (!fs.existsSync(INBOX_DIR)) return;
  const files = fs.readdirSync(INBOX_DIR)
    .filter((f) => f.endsWith(".pdf"))
    .map((f) => ({ name: f, path: path.join(INBOX_DIR, f), mtime: fs.statSync(path.join(INBOX_DIR, f)).mtime }))
    .sort((a, b) => b.mtime - a.mtime)
    .slice(0, 10);
      if (files.length === 0) return;

  ensureDir(SENT_DIR);
  for (const { path: filePath, name } of files) {
    await sendTelegramFile(token, chatId, filePath, { filename: name });
    fs.renameSync(filePath, path.join(SENT_DIR, name));
  }
}

async function getTextFromPath(pathArg) {
  const ext = path.extname(pathArg).toLowerCase();
  if (ext === ".pdf") {
    const parsed = await pdfParse(fs.readFileSync(pathArg));
    const text = parsed.text?.trim() || "";
    if (text.length < 10) {
      const pages = parsed?.numpages ?? "?";
      exit(`PDF has no extractable text (${pages} pages). It may be image-only/scanned. Use a PDF with selectable text, or add OCR.`);
    }
    return text;
  }
  return fs.readFileSync(pathArg, "utf8");
}

async function run() {
  const { chatId, pathArg, sendSummarizations } = parseArgs();
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const effectiveChatId = chatId || process.env.SUMMARIZATION_OUTPUT_CHAT_ID;

  if (sendSummarizations) {
    if (!effectiveChatId) exit("SUMMARIZATION_OUTPUT_CHAT_ID or --chat-id required for --send-summarizations");
    try {
      await sendSummarizationsToTelegram(token, effectiveChatId);
    } catch (err) {
      if (token && effectiveChatId) {
        await sendTelegramMessage(token, effectiveChatId, "Error: " + err.message);
      }
      exit("Error: " + err.message);
    }
    return;
  }

  debugLog(JSON.stringify({ chatId, pathArg, sendSummarizations }));

  try {
    if (!pathArg || !fs.existsSync(pathArg)) {
      exit(pathArg ? `File not found: ${pathArg}` : "Provide --path <file> to summarize.");
    }
    const textToSummarize = await getTextFromPath(pathArg);
    if (!textToSummarize || textToSummarize.length < 10) {
      exit("File has no extractable text or is too short.");
    }
    const summary = await summarize(textToSummarize);
    await savePdfToInbox(summary, "summary.pdf");
  } catch (err) {
    exit("Error: " + err.message);
  }
}

run();
