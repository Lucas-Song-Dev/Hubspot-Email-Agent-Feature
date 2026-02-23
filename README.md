# HubSpot AI Email Editor

A take-home style MVP: a HubSpot-style email editor with an AI assistant (Claude) that **directly edits** the email via tool calls—add or replace blocks, edit content, or fill out the whole email—instead of only suggesting text to paste.

**Stack:** React (JavaScript) frontend, Python backend—same stack as HubSpot. Monorepo deployed on Vercel.

## Features

- **Static UI:** Single-page email creator with Add panel (modules), email canvas (metadata + blocks), and AI chat sidebar.
- **Modular email:** Block types include Text, Button, Image, Video, Divider, Footer, HTML, Social, and Ecommerce placeholders.
- **AI tool calls:** Claude uses tools to `replace_block_content`, `add_block`, `remove_block`, or `set_full_email`. The frontend applies tool results and persists the draft in `localStorage`.

## Project structure

- `frontend/` – Vite + React app (Tailwind CSS).
- `api/` – Python serverless (Vercel); single endpoint `POST /api/chat` that calls Anthropic with tools and returns assistant message + tool calls.

## Environment

- **`ANTHROPIC_API_KEY`** – Required for the chat API. Set in Vercel (Project → Settings → Environment Variables) and locally when running the API.

## Local development

1. **Backend (API)** – use a virtualenv and install deps:
   ```bash
   cd api
   python -m venv venv
   # Windows:
   .\venv\Scripts\activate
   # macOS/Linux:
   source venv/bin/activate
   pip install -r requirements.txt
   # Set key: Windows set ANTHROPIC_API_KEY=your_key | macOS/Linux export ANTHROPIC_API_KEY=your_key
   python local_server.py
   ```
   API runs at `http://localhost:3000`.

2. **Frontend**
   ```bash
   cd frontend && npm install && npm run dev
   ```
   Opens at `http://localhost:5173`. The dev server proxies `/api` to port 3000 (see `frontend/vite.config.js`).

3. **Tests (backend)**
   ```bash
   # From repo root (uses api/venv):
   npm run test
   # Or from api with venv activated:
   cd api && .\venv\Scripts\python.exe -m pytest tests/ -v
   ```

4. **Full stack with Vercel CLI (optional)**
   ```bash
   npm i -g vercel
   vercel dev
   ```
   Serves the built frontend and the Python API together.

## Deploy to Vercel

1. Push the repo to GitHub and import the project in Vercel.
2. Add `ANTHROPIC_API_KEY` in Project Settings → Environment Variables.
3. Deploy. Build uses `frontend` (build command and output directory are set in `vercel.json`); `api/*.py` is deployed as serverless functions.

## License

MIT.
