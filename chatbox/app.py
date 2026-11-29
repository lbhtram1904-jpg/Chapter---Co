import uuid
from flask import Flask, request, jsonify, send_from_directory
from google import genai
from google.genai import types

app = Flask(__name__)
client = genai.Client()  # reads GEMINI_API_KEY from the environment
chats = {}  # session_id -> chat (in-memory; use a database for production)

CONFIG = types.GenerateContentConfig(
    system_instruction="You are a friendly, concise assistant."
)

@app.get("/")
def home():
    return send_from_directory(".", "index.html")

@app.post("/api/chat")
def chat():
    data = request.get_json()
    session_id = data.get("session_id") or str(uuid.uuid4())
    message = (data.get("message") or "").strip()
    if not message:
        return jsonify(error="Empty message"), 400

    if session_id not in chats:
        chats[session_id] = client.chats.create(
            model="gemini-3.5-flash", config=CONFIG
        )
    try:
        reply = chats[session_id].send_message(message)
        return jsonify(reply=reply.text, session_id=session_id)
    except Exception as e:
        return jsonify(error=str(e)), 500

if __name__ == "__main__":
    app.run(debug=True)