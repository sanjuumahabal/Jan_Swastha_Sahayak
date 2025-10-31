# Security guidance — Gemini API key and env files

This repository contains demo code that calls the Gemini API from browser code. Please read the notes below and follow the recommendations.

## Why this matters
- The current frontend initializes the Gemini client and the Vite config injects the `GEMINI_API_KEY` into the client bundle. If you run the app in a browser with that key present, the API key can be exposed to end users.

## What I changed
- `.env` and `.env.local` were added (explicitly) to `.gitignore` so you won't accidentally commit your environment files.

## What you should do
1. Never commit your API keys. Keep them in a local `.env.local` (or `.env`) file that is excluded by `.gitignore`.

2. Move API calls server-side. Create a small server endpoint (Express, Fastify, or serverless function) that holds the Gemini key and forwards client requests to Gemini. The client should call your server endpoint instead of calling Gemini directly.

3. Rotate keys if they were committed. If you ever committed a key to the repository, rotate it immediately and remove it from history.

## Example `.env.local`

```
GEMINI_API_KEY=sk-xxxx-your-key-xxxx
```

## Need help?
If you'd like, I can scaffold a minimal server proxy (Express or a serverless handler) and update the client to call that endpoint. This will close the risk of exposing the API key in the browser.
