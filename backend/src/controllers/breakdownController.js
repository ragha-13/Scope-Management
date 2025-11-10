// backend/src/controllers/breakdownController.js
import { runScopeAgent } from "../agent/agentConnector.js";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export async function breakdownHandler(req, res) {
  const { requirement, maxTasks } = req.body;
  if (!requirement || requirement.trim().length < 5) {
    return res.status(400).json({ error: "requirement required" });
  }

  try {
    const prompt = `Break down this requirement into a JSON array of tasks.
Each task object must contain: id, title, description, priority (Critical/High/Medium/Low), estimate_hours (number), assumptions (array), subtasks (array of {title, estimate_hours, notes}), dependencies (array of ids).
Return ONLY a JSON array.

Max top-level tasks: ${maxTasks || 12}

Requirement:
"""${requirement}"""`;

    const raw = await runScopeAgent(prompt);

    if (!raw || raw.trim().length === 0) {
      return res.status(500).json({ error: "Empty response from agent", raw });
    }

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

    const created = [];
    for (const t of tasks) {
      const title = (t.title && String(t.title).slice(0, 255)) || (t.name || "Untitled task");
      const description = (t.description && String(t.description)) || "";
      const metadata = JSON.stringify(t);
      const rec = await prisma.task.create({ data: { title, description, metadata }});
      created.push(rec);
    }

    return res.json({ tasks, createdCount: created.length });
  } catch (err) {
    console.error("breakdownHandler error:", err);
    return res.status(500).json({ error: err.message, raw: err.stdout || err.stderr || null });
  }
}
