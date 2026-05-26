(() => {
  const form = document.getElementById("chat-form");
  const input = document.getElementById("user-input");
  const list = document.getElementById("messages-list");
  const chatWindow = document.getElementById("chat-window");

  // Track conversation history
  const conversation = [];

  function parseMarkdown(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>");
  }

  // Shared typing animation — works on any <p> element
  // text: raw string (may contain \n and **markdown**)
  // onDone: optional callback when finished
  function typeText(el, text, onDone) {
    el.classList.add("typing-cursor");

    // Split text into tokens: bold chunks, italic chunks, newlines, plain chars
    // We'll type char-by-char on the raw string, then set innerHTML at the end
    // For a smooth effect: build a "visible" substring and re-parse each tick
    let index = 0;

    function tick() {
      if (index < text.length) {
        index++;
        const slice = text.slice(0, index);
        // Convert \n to <br> and parse markdown on the visible slice
        el.innerHTML = parseMarkdown(slice.replace(/\n/g, "<br>"));
        chatWindow.scrollTo({ top: chatWindow.scrollHeight });
        setTimeout(tick, 20);
      } else {
        el.classList.remove("typing-cursor");
        if (onDone) onDone();
      }
    }

    tick();
  }

  function createAIBubble() {
    const wrapper = document.createElement("div");
    wrapper.className = "flex items-start gap-3";
    wrapper.innerHTML = `
      <div class="w-9 h-9 rounded-full border-2 border-[#1E293B] bg-[#FBBF24] flex items-center justify-center flex-shrink-0 hard-shadow-sm overflow-hidden">
        ${AI_AVATAR}
      </div>
      <div class="bg-white border-2 border-[#1E293B] p-4 rounded-2xl rounded-tl-none hard-shadow max-w-[85%] animate-pop">
        <p class="text-[#1E293B] leading-relaxed"></p>
      </div>`;
    return wrapper;
  }

  function createUserMessage(text) {
    const wrapper = document.createElement("div");
    wrapper.className = "flex items-start gap-3 flex-row-reverse";
    wrapper.innerHTML = `
      <div class="w-9 h-9 rounded-full border-2 border-[#1E293B] bg-white flex items-center justify-center flex-shrink-0 hard-shadow-sm overflow-hidden">
        ${USER_AVATAR}
      </div>
      <div class="bg-[#F472B6] border-2 border-[#1E293B] p-4 rounded-2xl rounded-tr-none hard-shadow max-w-[85%] animate-pop">
        <p class="text-[#1E293B] font-medium leading-relaxed">${text}</p>
      </div>`;
    return wrapper;
  }

  function createTypingIndicator() {
    const wrapper = document.createElement("div");
    wrapper.id = "typing-indicator";
    wrapper.className = "flex items-start gap-3";
    wrapper.innerHTML = `
      <div class="w-9 h-9 rounded-full border-2 border-[#1E293B] bg-[#FBBF24] flex items-center justify-center flex-shrink-0 hard-shadow-sm overflow-hidden">
        ${AI_AVATAR}
      </div>
      <div class="bg-white border-2 border-[#1E293B] p-4 rounded-2xl rounded-tl-none hard-shadow animate-pop">
        <p class="text-[#1E293B] leading-relaxed">...</p>
      </div>`;
    return wrapper;
  }

  function setInputDisabled(disabled) {
    input.disabled = disabled;
    form.querySelector("button").disabled = disabled;
  }

  const AI_AVATAR = `<img src="https://api.dicebear.com/9.x/lorelei-neutral/svg?seed=Adrian" alt="avatar" class="w-full h-full" />`;
  const USER_AVATAR = `<img src="https://api.dicebear.com/9.x/open-peeps/svg?flip=true&seed=Sophia" alt="avatar" class="w-full h-full" />`;
  const welcomeEl = document.getElementById("welcome-text");
  const welcomeMsg =
    "Heyy, selamat datang! 👾\n\nAku PIXEL — teman belajar desain kamu yang selalu siap bantu. Mau belajar color theory, typography, layout, atau cari inspirasi? Zona kreatif kita mulai dari sini!\n\nAda yang pengen kamu desain hari ini? 🎨";
  setTimeout(() => typeText(welcomeEl, welcomeMsg), 400);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (!val) return;

    // Show user message
    list.appendChild(createUserMessage(val));
    input.value = "";
    chatWindow.scrollTo({ top: chatWindow.scrollHeight, behavior: "smooth" });

    conversation.push({ role: "user", text: val });

    // Show loading indicator
    const typing = createTypingIndicator();
    list.appendChild(typing);
    chatWindow.scrollTo({ top: chatWindow.scrollHeight, behavior: "smooth" });
    setInputDisabled(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversation: conversation.slice(-10) }),
      });

      if (!response.ok) throw new Error("Server error");

      const data = await response.json();
      const aiText = data.result;

      // Remove loading indicator, create AI bubble, then type the response
      typing.remove();
      const bubble = createAIBubble();
      list.appendChild(bubble);
      const p = bubble.querySelector("p");

      typeText(p, aiText, () => {
        conversation.push({ role: "model", text: aiText });
        setInputDisabled(false);
        input.focus();
      });
    } catch (err) {
      typing.remove();
      const bubble = createAIBubble();
      list.appendChild(bubble);
      typeText(
        bubble.querySelector("p"),
        "Oops, something went wrong. Try again!",
        () => {
          conversation.pop();
          setInputDisabled(false);
          input.focus();
        },
      );
    }
  });
})();
