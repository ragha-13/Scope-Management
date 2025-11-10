// frontend/src/api.js
const BASE = "http://localhost:5000/api";

export async function callAgent(prompt) {
  const r = await fetch(`${BASE}/agent`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  if (!r.ok) throw new Error(`Agent call failed: ${await r.text()}`);
  return r.json();
}

export async function callBreakdown(requirement) {
  const r = await fetch(`${BASE}/breakdown`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ requirement }),
  });
  if (!r.ok) throw new Error(`Breakdown failed: ${await r.text()}`);
  return r.json();
}
