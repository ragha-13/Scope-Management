import os
from google import genai
from dotenv import load_dotenv

# Load your .env file explicitly
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), ".env"))

api_key = os.getenv("GOOGLE_API_KEY")
if not api_key:
    raise RuntimeError("❌ GOOGLE_API_KEY missing. Check backend/scope_agent/.env")

# Initialize Gemini client
client = genai.Client(api_key=api_key)

def generate_scope(prompt: str) -> str:
    """
    Generates structured JSON breakdown using Gemini.
    Works with older google-genai (bundled in google-adk).
    """
    # Build the full instruction as a single text string
    full_prompt = f"""
You are a project scope breakdown assistant.

Given a project goal or requirement, return ONLY a JSON array of structured tasks.

Each task must contain:
- id (integer)
- title (string)
- description (string)
- priority ("Critical" | "High" | "Medium" | "Low")
- estimate_hours (number)
- assumptions (array of strings)
- subtasks (array of {{ title, estimate_hours, notes }})
- dependencies (array of ids)

Never return plain text or markdown. Always output pure JSON.

Requirement:
{prompt}
"""

    # 🧠 OLD client expects a single text value, not a list of dicts
    response = client.models.generate_content(
        model="gemini-2.0-flash",
        contents=full_prompt
    )

    return response.text.strip()
