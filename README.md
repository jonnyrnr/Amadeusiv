# Amadeus Focus

A wellness / focus app with a built-in synth and story layer: a guided **breathing mode**, a **terminal-style synthesizer** (FM, wavetable, string and granular oscillators, filter, presets, MIDI-learn), clip recording, and a hidden narrative "RPG terminal" that unlocks story fragments and achievements as you play.

<!-- Screenshot: add a capture of the running app at docs/screenshot.png and uncomment the line below -->
<!-- ![Screenshot](docs/screenshot.png) -->

## Features

- Three UI modes: **Wellness** (breathing), **Terminal** synth, **RPG terminal**
- Web Audio synth: oscillator types incl. wavetable/string/granular, cutoff, FM depth/ratio, grain size/density
- **Web MIDI** input with MIDI-learn mappings for knobs
- Presets, modulators, automation and audio clip capture
- Multiple user profiles saved to `localStorage`
- **AI mastering assistant:** Gemini suggests gain/cutoff/FM settings for the current patch
- Animated three.js background

## Tech stack

React 19 · TypeScript · Vite 6 · Tailwind CSS 4 · Web Audio + Web MIDI · three.js · Motion · `@google/genai`

## Getting started

**Prerequisites:** Node.js 18+ and a free [Gemini API key](https://aistudio.google.com/app/apikey) for the AI features.

```bash
npm install
cp .env.example .env.local   # or create .env.local
# then put your key in .env.local:
# GEMINI_API_KEY=your_key_here
npm run dev                  # http://localhost:3000 (or the port Vite prints)
```

Production build:

```bash
npm run build && npm run preview
```

> **Security note:** Vite inlines `GEMINI_API_KEY` into the browser bundle, so this setup is for local use and demos. For a public deployment, move the Gemini calls behind a small server/proxy so the key never ships to the browser. Never commit `.env.local`.

## Status

Builds and type-checks cleanly. Most logic lives in one large `src/App.tsx` (~2,000 lines).

**Next steps:** split `App.tsx` into components/hooks, add WAV export of clips, and remove unused template dependencies (`express`, `better-sqlite3`).

## License

MIT — see [LICENSE](LICENSE).
