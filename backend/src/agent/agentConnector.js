// src/agent/agentConnector.js
import { spawn } from "child_process";
import path from "path";
import fs from "fs";

async function whichPythonCommand() {
  // prefer explicit env override
  if (process.env.PYTHON_EXE_PATH && process.env.PYTHON_EXE_PATH.trim()) {
    return process.env.PYTHON_EXE_PATH;
  }
  // try 'python' then 'py'
  return new Promise((resolve) => {
    const cmds = ["python", "py"];
    const tryCmd = (i) => {
      if (i >= cmds.length) return resolve(cmds[0]);
      const c = spawn(cmds[i], ["--version"]);
      c.on("error", () => tryCmd(i + 1));
      c.on("close", (code) => {
        if (code === 0) resolve(cmds[i]);
        else tryCmd(i + 1);
      });
    };
    tryCmd(0);
  });
}

export async function runScopeAgent(promptText) {
  // agent script expected at ../scope_agent/agent.py relative to backend folder
  const agentRel = "../scope_agent/agent.py";
  const agentPath = path.resolve(process.cwd(), agentRel);
  if (!fs.existsSync(agentPath)) {
    throw new Error(`Agent script not found at ${agentPath}`);
  }

  const pythonCmd = await whichPythonCommand();

  return new Promise((resolve, reject) => {
    // spawn with single argument (prompt)
    const proc = spawn(pythonCmd, [agentPath, promptText], { windowsHide: true });

    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (d) => { stdout += d.toString(); });
    proc.stderr.on("data", (d) => { stderr += d.toString(); });

    proc.on("close", (code) => {
      if (code === 0) resolve(stdout.trim());
      else {
        const err = new Error(`Agent failed (code ${code}): ${stderr || stdout || "no output"}`);
        err.stdout = stdout; err.stderr = stderr; err.code = code;
        reject(err);
      }
    });

    proc.on("error", (err) => reject(err));
  });
}
