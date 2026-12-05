
import {
    askChapterAI,
    resetChapterAI
} from "./chatbot.js";


// =========================================
// CREATE CHAPTER AI INTERFACE
// =========================================

const widget = document.createElement("div");
widget.id = "chapter-ai-widget";

widget.innerHTML = `
    <button id="chapter-ai-toggle"
            aria-label="Open Chapter AI"
            title="Chat with Chapter AI">
        ♡
    </button>

    <section id="chapter-ai-window"
             aria-label="Chapter AI chat">

        <header class="chapter-ai-header">

            <div class="chapter-ai-heading">
                <h3>Chapter AI ♡</h3>
                <span>Your little book companion</span>
            </div>

            <div class="chapter-ai-actions">
                <button id="chapter-ai-new"
                        title="New conversation"
                        aria-label="New conversation">
                    ↻
                </button>

                <button id="chapter-ai-close"
                        title="Close chat"
                        aria-label="Close chat">
                    ×
                </button>
            </div>

        </header>

        <div id="chapter-ai-messages"
             aria-live="polite">

            <div class="chapter-ai-message bot">
                Hello, lovely reader! ♡ I'm Chapter AI.

                Need a book recommendation, a new trope to explore,
                or help understanding a story? I'm here to help!
            </div>

        </div>

        <form class="chapter-ai-input-area"
              id="chapter-ai-form">

            <input
                id="chapter-ai-input"
                type="text"
                placeholder="Ask me anything about books..."
                autocomplete="off"
                aria-label="Your message"
            >

            <button id="chapter-ai-send"
                    type="submit"
                    aria-label="Send message">
                ➤
            </button>

        </form>

    </section>
`;

document.body.appendChild(widget);


// =========================================
// ELEMENTS
// =========================================

const toggleButton =
    document.getElementById("chapter-ai-toggle");

const chatWindow =
    document.getElementById("chapter-ai-window");

const closeButton =
    document.getElementById("chapter-ai-close");

const newChatButton =
    document.getElementById("chapter-ai-new");

const chatForm =
    document.getElementById("chapter-ai-form");

const chatInput =
    document.getElementById("chapter-ai-input");

const sendButton =
    document.getElementById("chapter-ai-send");

const messages =
    document.getElementById("chapter-ai-messages");


// =========================================
// OPEN AND CLOSE CHAT
// =========================================

toggleButton.addEventListener("click", () => {
    chatWindow.classList.toggle("open");

    if (chatWindow.classList.contains("open")) {
        chatInput.focus();
    }
});

closeButton.addEventListener("click", () => {
    chatWindow.classList.remove("open");
});


// =========================================
// DISPLAY MESSAGES
// =========================================

function addMessage(text, sender, extraClass = "") {

    const message = document.createElement("div");

    message.className =
        `chapter-ai-message ${sender} ${extraClass}`;

    // Use textContent so AI responses are displayed safely
    message.textContent = text;

    messages.appendChild(message);

    messages.scrollTop = messages.scrollHeight;

    return message;
}


// =========================================
// SEND MESSAGE TO GEMINI
// =========================================

chatForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const userMessage = chatInput.value.trim();

    if (!userMessage || sendButton.disabled) {
        return;
    }

    addMessage(userMessage, "user");

    chatInput.value = "";

    sendButton.disabled = true;
    chatInput.disabled = true;

    const thinkingMessage =
        addMessage("Chapter AI is thinking... ♡", "bot");

    try {

        const answer = await askChapterAI(userMessage);

        thinkingMessage.textContent = answer;

    } catch (error) {

        console.error("Chapter AI error:", error);

        thinkingMessage.textContent =
            "Oh no! I couldn't get a response right now. Please try again.";

        thinkingMessage.classList.add("error");

    } finally {

        sendButton.disabled = false;
        chatInput.disabled = false;
        chatInput.focus();

        messages.scrollTop = messages.scrollHeight;
    }

});


// =========================================
// START A NEW CONVERSATION
// =========================================

newChatButton.addEventListener("click", () => {

    resetChapterAI();

    messages.innerHTML = "";

    addMessage(
        "A fresh page! ♡ What would you like to talk about today?",
        "bot"
    );

    chatInput.focus();
});
