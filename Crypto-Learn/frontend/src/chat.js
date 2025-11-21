import {
    loadHistory,
    addToHistoryAndRender,
    addLoadingIndicator,
    removeMessage,
    scrollToBottom,
    clearInput
} from './ui.js';
import { processAI } from '../../backend/core/processAI.js';

let userInput = null;
let sendBtn = null;

const welcomeMessage = 'Ready. Ask me about specific coins (e.g., "Why is Canton down?") or market trends.';

export async function handleUserMessage() {
    const text = userInput?.value?.trim();
    if (!text) return;
    clearInput(userInput);

    addToHistoryAndRender('user', text);
    const loadingId = addLoadingIndicator();
    scrollToBottom();

    try {
        const reply = await processAI(text);
        removeMessage(loadingId);
        addToHistoryAndRender('ai', reply || 'API did not return data.');
    } catch (error) {
        removeMessage(loadingId);
        console.error('processAI error', error);
        addToHistoryAndRender('ai', 'API did not return data.');
    }

    scrollToBottom();
}

function attachEvents() {
    if (sendBtn) {
        sendBtn.addEventListener('click', event => {
            event.preventDefault();
            handleUserMessage();
        });
    }

    if (userInput) {
        userInput.addEventListener('keydown', event => {
            if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                handleUserMessage();
            }
        });
    }
}

function initChat() {
    userInput = document.getElementById('user-input');
    sendBtn = document.getElementById('send-btn');

    const hadHistory = loadHistory();
    if (!hadHistory) {
        addToHistoryAndRender('ai', welcomeMessage);
    }
    attachEvents();
}

document.addEventListener('DOMContentLoaded', initChat);