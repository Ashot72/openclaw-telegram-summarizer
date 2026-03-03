import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import PDFDocument from "pdfkit";
import TelegramBot from "node-telegram-bot-api";
import { ensureDir } from "../../lib/utils.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SENT_DIR = path.join(__dirname, "sent");
const INBOX_DIR = path.join(__dirname, "inbox");

function localTimestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}-${pad(d.getSeconds())}`;
}

function writePdf(text, pdfPath) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(pdfPath);
    doc.pipe(stream);
    doc.fontSize(12).font("Helvetica").text(text);
    doc.end();
    stream.on("finish", resolve);
    stream.on("error", reject);
  });
}

/** Creates PDF from text and saves to inbox/ (pending summaries). Does NOT send to Telegram. */
export async function savePdfToInbox(text, filename = "summary.pdf") {
  ensureDir(INBOX_DIR);
  const base = path.basename(filename, ".pdf");
  const ts = localTimestamp();
  const outPath = path.join(INBOX_DIR, `${base}-${ts}.pdf`);
  await writePdf(text, outPath);
  return outPath;
}

/** Creates PDF from text and saves to sent/. Used for status/error messages. */
export async function savePdfToSent(text, filename = "summary.pdf") {
  ensureDir(SENT_DIR);
  const base = path.basename(filename, ".pdf");
  const ts = localTimestamp();
  const outPath = path.join(SENT_DIR, `${base}-${ts}.pdf`);
  await writePdf(text, outPath);
  return outPath;
}

export async function sendTelegramMessage(token, chatId, text) {
  if (!token || !chatId) return;
  const bot = new TelegramBot(token, { polling: false });
  await bot.sendMessage(chatId, text);
}

export async function sendTelegramFile(token, chatId, filePath, options = {}) {
  if (!token || !chatId) return;
  const filename = options.filename || path.basename(filePath);
  const bot = new TelegramBot(token, { polling: false });
  await bot.sendDocument(chatId, fs.createReadStream(filePath), { caption: options.caption }, { filename });
}
