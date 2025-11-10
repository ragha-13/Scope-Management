import dotenv from 'dotenv';
dotenv.config();
import { GenAI } from '@google/genai';
// Lightweight agent wrapper for breakdown
const apiKey = process.env.GEMINI_API_KEY;
if(!apiKey) throw new Error('GEMINI_API_KEY not set in .env');
const client = new GenAI({ apiKey });

function makePrompt(requirement, maxTasks=12){
  return `You are an expert software project analyst. Output ONLY a JSON array of tasks when given a requirement.

Rules:
1) Output only valid JSON array.
2) Each task: id, title, description, priority, estimate_hours, assumptions (array), subtasks (array), dependencies (array)
3) Max top-level tasks: ${maxTasks}

Requirement:
"""${requirement}"""
`;
}

export async function callAgentBreakdown(requirement, maxTasks=12){
  const prompt = makePrompt(requirement, maxTasks);
  // Using the simple generate_content call; SDK shapes differ — adapt if needed
  const res = await client.models.generate_content({
    model: 'gemini-2.5-flash',
    contents: prompt
  });
  // attempt to extract text
  const out = res?.output?.[0]?.content || res?.text || JSON.stringify(res);
  // sanitize to JSON array
  const first = out.indexOf('[');
  const last = out.lastIndexOf(']');
  if(first===-1||last===-1) throw new Error('Model did not return JSON array');
  return out.slice(first, last+1);
}
