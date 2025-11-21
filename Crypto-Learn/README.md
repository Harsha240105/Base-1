# Crypto-Learn

## Overview
Crypto-Learn is a liquid-glass chat assistant that answers crypto questions with live CoinGecko data.
The UI stays entirely client-side but the AI logic is now modularized across a simple frontend/back split for clarity and future reuse.

## Running
1. Edit `config/environment.js` to override the `COINGECKO_BASE_URL` or `API_KEY` if needed.
2. Open `frontend/public/index.html` in a browser or serve the `frontend` folder through a static server.
3. The page loads `environment.js` first, then the ES module entry point at `frontend/src/chat.js`.

## Project structure
- `frontend/public/index.html` — Tailwind + liquid-glass markup with the input area, header, and history container.
- `frontend/public/style.css` — All of the previously inline styles (typography, blobs, bubbles) extracted into a standalone file.
- `frontend/src/ui.js` — Renders chat bubbles, keeps history in `localStorage`, and exposes helpers for the loader and scroll anchoring.
- `frontend/src/chat.js` — Entry module that wires the UI helpers to `processAI`, clears inputs before requests, and seeds the welcome message.
- `backend/api/*.js` — CoinGecko helpers (`search`, `price`, `history`, `trending`, `profile`) that consistently send the `X-API-KEY` header.
- `backend/core/*.js` — Intent detection, coin detection, formatting, and the `processAI` orchestrator that routes requests to the right response type.
- `config/environment.js` — Provides the shared `window.ENV` containing the API key and base URL.

## Notes
- Coin detection handles symbols, names, partial queries, and typos through fuzzy matching plus `/search` results.
- Intent detection understands greetings, profile questions, trending context, timeframe requests (24h/7/30/90d), price movement signals, and casual rejections.
- Formatters deliver beginner-friendly profile summaries, timeframe motion recaps, trending context explanations, and price/analysis cards.
- The interface still keeps the original design, loading dots, and chat history behavior while the logic now rides on ES modules.
