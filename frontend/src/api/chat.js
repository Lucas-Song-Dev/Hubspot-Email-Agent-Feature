/**
 * POST to /api/chat with messages and emailState. Returns { message, toolCalls }.
 * In dev with Vite, /api is proxied to localhost:3000. Optional: set VITE_API_URL (e.g. http://localhost:3000) to call the API directly.
 */
const API_BASE = import.meta.env.VITE_API_URL || '';

export async function sendChatRequest(messages, emailState) {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, emailState }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || res.statusText);
  }
  return res.json();
}
