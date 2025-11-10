// src/controllers/agentController.js
import { runScopeAgent } from "../agent/agentConnector.js";

/**
 * POST /api/agent
 * Body: { prompt: "..." }
 * Returns agent stdout (parsed to JSON if possible)
 */
export const handleAgentCall = async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: "prompt required" });

    const out = await runScopeAgent(prompt);
    // try parse JSON
    try {
      const parsed = JSON.parse(out);
      return res.json({ result: parsed });
    } catch {
      return res.json({ result: out });
    }
  } catch (err) {
    console.error("handleAgentCall error:", err);
    return res.status(500).json({ error: err.message, raw: err.stdout || err.stderr || null });
  }
};

/**
 * POST /api/breakdown
 * Body: { requirement: "...", maxTasks?: number }
 * Sends a structured prompt to the agent, expects a JSON array back.
 */
export const handleBreakdown = async (req, res) => {
  try {
    const { requirement, maxTasks } = req.body;
    if (!requirement || requirement.trim().length < 5) {
      return res.status(400).json({ error: "requirement required" });
    }

    const prompt = `Break down this requirement into a JSON array of tasks.
Each task must have: id, title, description, priority (Critical|High|Medium|Low), estimate_hours (number), assumptions (array), subtasks (array of {title, estimate_hours, notes}), dependencies (array of ids).
Return ONLY a JSON array (no commentary).

Max top-level tasks: ${maxTasks || 12}

Requirement:
"""${requirement}"""`;

    const raw = await runScopeAgent(prompt);

    if (!raw || raw.trim().length === 0) {
      return res.status(500).json({ error: "Empty response from agent", raw });
    }

    // Extract JSON array if embedded in text
    let jsonText = raw.trim();
    if (!jsonText.startsWith("[")) {
      const first = jsonText.indexOf("[");
      const last = jsonText.lastIndexOf("]");
      if (first !== -1 && last !== -1) jsonText = jsonText.slice(first, last + 1);
    }

    let tasks;
    try {
      tasks = JSON.parse(jsonText);
      if (!Array.isArray(tasks)) throw new Error("Parsed result is not an array");
    } catch (parseErr) {
      return res.status(500).json({ error: "Failed to parse JSON from agent", parseError: parseErr.message, raw });
    }

    return res.json({ tasks });
  } catch (err) {
    console.error("handleBreakdown error:", err);
    return res.status(500).json({ error: err.message, raw: err.stdout || err.stderr || null });
  }
};
