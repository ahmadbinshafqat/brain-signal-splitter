# Signal Splitter

Signal Splitter is a lightweight single-page productivity app that turns a noisy pasted transcript into readable, speaker-labeled dialogue. The MVP runs fully in the browser: paste text, split it with local heuristics, edit the result, and copy it out.

## Core feature

- Paste raw transcript text or use the sample transcript.
- Click **Split signal**.
- The app detects explicit speaker prefixes when present, otherwise alternates likely speaker turns using punctuation, line breaks, and conversational cues.
- Edit speaker labels or dialogue lines inline.
- Copy a clean transcript to the clipboard.

## Architecture

```mermaid
flowchart LR
    User[User] -->|Pastes raw transcript| UI[React SPA]
    UI -->|Calls splitTranscript| Heuristic[Local heuristic splitter]
    Heuristic -->|Segments + labels| UI
    UI -->|Editable state| Editor[Dialogue editor]
    Editor -->|Formatted text| Clipboard[Browser Clipboard API]
    UI -->|Persist latest transcript| LocalStorage[(localStorage)]
```

## Run instructions

Prerequisites: Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Build

```bash
npm run build
npm run preview
```

## Smoke test

```bash
npm test
```

## Environment variables

Copy `.env.example` to `.env` if you want to document local configuration:

```bash
cp .env.example .env
```

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_ENABLE_LLM_CLEANUP` | No | Reserved for future optional LLM cleanup. The MVP does not call an LLM. |
| `VITE_LLM_API_KEY` | No | Reserved placeholder for a future provider key. Leave empty for this MVP. |

## Data model

The browser stores the latest transcript in `localStorage` using this shape:

```ts
type Transcript = {
  id: string;
  rawText: string;
  processedText: string;
  createdAt: string;
  optionalSpeakerLabels: string[];
};
```

No server or database is required for the MVP.
