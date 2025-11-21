const chatHistory = document.getElementById('chat-history');

const HISTORY_KEY = 'crypto_learn_history_v1';
let history = [];

function saveHistory() {
    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (error) {
        console.error('saveHistory error', error);
    }
}

function loadHistory() {
    try {
        const raw = localStorage.getItem(HISTORY_KEY);
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return false;
        history = parsed;
        parsed.forEach(item => renderMessage(item.sender, item.content, false));
        setTimeout(() => scrollToBottom(true), 50);
        return history.length > 0;
    } catch (error) {
        history = [];
        return false;
    }
}

function renderMessage(sender, htmlContent, animate = true) {
    const wrapper = document.createElement('div');
    wrapper.className = `flex items-start gap-4 w-full ${sender === 'user' ? 'flex-row-reverse justify-end' : ''}`;
    if (animate) wrapper.classList.add('message-appear');

    const avatar = document.createElement('div');
    avatar.className = `w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs border border-white/10 ${sender === 'user' ? 'avatar-user' : 'avatar-ai'}`;
    avatar.innerHTML = sender === 'user' ? '<i class="fa-solid fa-user"></i>' : 'AI';

    const bubbleWrap = document.createElement('div');
    bubbleWrap.className = `flex flex-col gap-1 max-w-[80%] ${sender === 'user' ? 'items-end' : ''}`;

    const bubble = document.createElement('div');
    if (sender === 'user') {
        bubble.className = 'bg-white/10 text-white backdrop-blur-lg border border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.4)] px-4 py-3 rounded-2xl rounded-tr-none';
    } else {
        bubble.className = 'bubble-common bubble-ai';
    }
    bubble.innerHTML = htmlContent;

    bubbleWrap.appendChild(bubble);
    wrapper.appendChild(avatar);
    wrapper.appendChild(bubbleWrap);
    chatHistory.appendChild(wrapper);
    bubble.scrollIntoView({ behavior: 'smooth', block: 'end' });
}

function addLoadingIndicator() {
    const id = 'loading-' + Date.now();
    const wrapper = document.createElement('div');
    wrapper.id = id;
    wrapper.className = 'flex items-start gap-4 message-appear';
    wrapper.innerHTML = `
        <div class="w-8 h-8 rounded-full bg-white/10 flex-shrink-0 flex items-center justify-center text-xs border border-white/10">AI</div>
        <div class="bubble-common rounded-2xl rounded-tl-none flex items-center gap-2">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        </div>
    `;
    chatHistory.appendChild(wrapper);
    wrapper.scrollIntoView({ behavior: 'smooth', block: 'end' });
    return id;
}

function removeMessage(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function scrollToBottom(jump = false) {
    if (!chatHistory) return;
    if (jump) chatHistory.scrollTop = chatHistory.scrollHeight;
    else chatHistory.scrollTo({ top: chatHistory.scrollHeight, behavior: 'smooth' });
}

function addToHistoryAndRender(sender, content) {
    const item = { sender, content, ts: Date.now() };
    history.push(item);
    saveHistory();
    renderMessage(sender, content, true);
}

function clearInput(input) {
    if (input) input.value = '';
}

export {
    loadHistory,
    addToHistoryAndRender,
    addLoadingIndicator,
    removeMessage,
    scrollToBottom,
    clearInput
};