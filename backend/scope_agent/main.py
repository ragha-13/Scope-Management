from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from agent import generate_scope
import json

app = FastAPI()

# ✅ CORS for your frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # or ["http://localhost:5173"] if you prefer
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/agent")
async def run_agent(request: Request):
    try:
        body = await request.json()
        prompt = body.get("prompt", "").strip()
        if not prompt:
            return {"error": "Missing 'prompt' in request"}

        # ✅ Generate structured output from Gemini
        output_text = generate_scope(prompt)

        try:
            # Clean up markdown fences if the model adds ```json ... ```
            cleaned = (
                output_text.replace("```json", "")
                .replace("```", "")
                .strip()
            )
            parsed = json.loads(cleaned)
            return {"output": parsed}
        except json.JSONDecodeError:
            # Fallback if it still isn’t perfect JSON
            return {"output": [{"message": cleaned}]}

    except Exception as e:
        return {"error": f"Agent failed: {str(e)}"}
