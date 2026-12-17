/**
 * Persistent AI Portfolio Assistant
 * Connects to FastAPI /api/chat streaming endpoint (Groq-backed, grounded in profile.json).
 */
export function initAssistant() {
  const triggerBtn = document.getElementById("ai-trigger-btn");
  const drawer = document.getElementById("assistant-drawer");
  const closeBtn = document.getElementById("assistant-close");
  const messagesEl = document.getElementById("assistant-messages");
  const form = document.getElementById("assistant-form");
  const input = document.getElementById("assistant-input");
  const suggestionBtns = document.querySelectorAll(".suggestion-chip");

  if (!triggerBtn || !drawer || !messagesEl || !form || !input) return;

  const history = [];
  let isStreaming = false;

  function toggleDrawer(forceOpen) {
    const open = typeof forceOpen === "boolean" ? forceOpen : !drawer.classList.contains("is-open");
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    if (open) {
      setTimeout(() => input.focus(), 180);
    }
  }

  function appendMessage(role, text) {
    const div = document.createElement("div");
    div.className = `chat-msg chat-msg--${role}`;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  async function sendQuestion(text) {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    isStreaming = true;
    input.value = "";
    appendMessage("user", trimmed);
    const assistantBubble = appendMessage("assistant", "Thinking...");

    let fullReply = "";

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: history.slice(-8),
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error(`Server responded with ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      assistantBubble.textContent = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullReply += chunk;
        assistantBubble.textContent = fullReply;
        messagesEl.scrollTop = messagesEl.scrollHeight;
      }

      history.push({ role: "user", content: trimmed });
      history.push({ role: "assistant", content: fullReply });
    } catch (err) {
      assistantBubble.textContent =
        "Unable to reach the AI assistant backend right now. Please make sure the FastAPI server is running or reach Stevon at stevonmachado00@gmail.com.";
    } finally {
      isStreaming = false;
    }
  }

  triggerBtn.addEventListener("click", () => toggleDrawer());
  closeBtn?.addEventListener("click", () => toggleDrawer(false));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("is-open")) {
      toggleDrawer(false);
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    sendQuestion(input.value);
  });

  suggestionBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      sendQuestion(btn.dataset.question || btn.textContent || "");
    });
  });
}
