import os
import google.generativeai as genai
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any

# --- CONFIGURATION ---
# Your provided API Key
GEMINI_KEY = "API-KEY"
genai.configure(api_key=GEMINI_KEY)

# Updated to use Gemini 2.0 series for 2026 standards
# If gemini-2.5-flash is active in your region, you can swap the string here.
ai_model = genai.GenerativeModel('gemini-2.0-flash')

# --- SCHEMAS ---
class ChatMessage(BaseModel):
    message: str
    profile_context: Dict[str, Any]

app = FastAPI()

# Enable CORS for frontend connectivity
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-frontend-link.vercel.app"], # Update this!
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/chat")
async def chat_logic(request: ChatMessage):
    try:
        ctx = request.profile_context
        # Contextual prompt for better advisor personality
        prompt = (
            f"You are a professional Study Abroad Advisor. "
            f"Student Name: {ctx.get('name', 'Student')}. "
            f"Field: {ctx.get('field', 'General')} | GPA: {ctx.get('gpa', 'N/A')}. "
            f"Institution: {ctx.get('institution', 'N/A')}. "
            f"Question: {request.message}. "
            f"Provide a helpful, concise answer in 2-3 sentences."
        )
        
        response = ai_model.generate_content(prompt)
        
        if response and response.text:
            return {"response": response.text}
        else:
            return {"response": "I'm here, but I couldn't process a response. Could you rephrase your question?"}

    except Exception as e:
        print(f"Backend Error: {e}")
        return {"response": f"AI Connection Error: {str(e)}"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)