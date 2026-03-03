import fs from "fs";
import path from "path";
import { sendToSession } from "./send-session.js";
import { ensureDir, localTimestamp } from "./utils.js";

const SEND_DELAY_MS = 60000; // 60s — wait for agent to read file before moving

/**
 * Send message to session, wait 60s, then move file to send dir.
 * @param {string} filePath - Path to the file
 * @param {string} message - Message to send via sessions_send
 * @param {string} sendDir - Directory to move file to after delay
 */
export async function sendAndMove(filePath, message, sendDir) {
  await sendToSession(message, { timeoutSeconds: 0 });
  await new Promise((r) => setTimeout(r, SEND_DELAY_MS));
  ensureDir(sendDir);
  const base = path.basename(filePath, path.extname(filePath));
  const ext = path.extname(filePath);
  const destName = `${base}-${localTimestamp()}${ext}`;
  fs.renameSync(filePath, path.join(sendDir, destName));
}
