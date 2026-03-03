const SESSION_KEY = "agent:summarization-agent:main";
const DEFAULT_GATEWAY_URL = "http://127.0.0.1:18789";

export async function sendToSession(message, options = {}) {
  const { timeoutSeconds = 0 } = options; // 0 = fire-and-forget (agent runs in background)
  const token = process.env.OPENCLAW_GATEWAY_TOKEN;
  const url = process.env.OPENCLAW_GATEWAY_URL || DEFAULT_GATEWAY_URL;
  if (!token) {
    throw new Error("OPENCLAW_GATEWAY_TOKEN is required for sessions_send");
  }
  const res = await fetch(`${url}/tools/invoke`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tool: "sessions_send",
      args: {
        sessionKey: SESSION_KEY,
        message,
        timeoutSeconds,
      },
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `HTTP ${res.status}: ${res.statusText}`);
  }
  if (!data.ok) {
    throw new Error(data?.error?.message || "sessions_send failed");
  }

  return data.result;
}
