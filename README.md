<div align="center">
<img src="docs/banner.svg" alt="Amadeus Focus" width="100%">

<a href="https://jonnyrnr.github.io/Amadeusiv/"><img alt="demo live" src="https://img.shields.io/badge/demo-live-00c27a?style=for-the-badge&logo=githubpages&logoColor=fff"></a>
<a href="https://github.com/jonnyrnr/Amadeusiv/actions"><img alt="deploy" src="https://img.shields.io/github/actions/workflow/status/jonnyrnr/Amadeusiv/pages.yml?style=for-the-badge&label=build"></a>
<a href="LICENSE"><img alt="license MIT" src="https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge"></a>

<img alt="React" src="https://img.shields.io/badge/React-20232a?style=flat-square&logo=react&logoColor=61DAFB">
<img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=fff">
<img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=fff">
<img alt="Tailwind" src="https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=fff">
<img alt="Web Audio" src="https://img.shields.io/badge/Web_Audio-ff6f00?style=flat-square&logo=webaudio&logoColor=fff">
<img alt="MIDI" src="https://img.shields.io/badge/MIDI-ffcc00?style=flat-square&logo=midi&logoColor=000">
<img alt="Gemini" src="https://img.shields.io/badge/Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=fff">

### "Algorithmic wellness for the modern worker"… until you break through the surface into an underground terminal synth and a cyberpunk story.

**[▶ Open the live app](https://jonnyrnr.github.io/Amadeusiv/)** · tap **BREATHE** five times fast…

</div>

<p align="center"><img src="docs/screenshot.png" alt="Amadeus Focus screenshot" width="820"></p>

On the surface it is a calm breathing app from "the Directorate". Tap the orb five times quickly and the UI glitches into **FR33D0M_1S_A_GL1TCH**: a full browser synthesizer with FM, wavetable, string and granular engines, a modulation matrix, MIDI learn, automation, clip recording and an RPG layer of bounties, data fragments and achievements.

## ✨ Features

- **Synth engine** (Web Audio): saw/sine/square/tri, wavetable, physical-model string, granular; FM depth/ratio, feedback, cutoff
- **Modulation matrix**: add LFOs and route them to any parameter
- **Web MIDI learn**: map hardware CCs to cutoff, FM, grain density…
- **Automation lane + audio clips**: record, play back and save takes
- **Story / RPG layer**: bounties (e.g. carve a 2–2.5 kHz notch to decrypt a hidden signal), lore fragments, achievements, user profiles
- **Three UI modes**: Terminal, Wellness, RPG Terminal
- **AI mastering assistant** (Gemini) that suggests settings for your patch
- Profiles, presets and sessions persist in `localStorage`

<table><tr><td width="50%"><img src="docs/surface.png" alt="The surface: Amadeus Focus"><br><sub>The surface: Amadeus Focus</sub></td><td width="50%"><img src="docs/screenshot.png" alt="The underground: terminal synth"><br><sub>The underground: terminal synth</sub></td></tr></table>

## 🧠 How it works

```mermaid
stateDiagram-v2
  [*] --> Wellness: "Breathe"
  Wellness --> Glitch: 5 fast taps
  Glitch --> Underground
  state Underground {
    Synth --> ModMatrix
    Synth --> MIDILearn
    Synth --> Automation
    Bounties --> Synth: decrypt signals
    Synth --> AIMastering: Gemini
  }
```
Everything runs client-side in one React app (`src/App.tsx`) on the Web Audio API; Web MIDI is optional and asks for permission only when used.

## 🚀 Run it

```bash
git clone https://github.com/jonnyrnr/Amadeusiv.git && cd Amadeusiv
npm install
npm run dev
```

### 🔑 AI features & your API key

The public site ships **without any API key** and every screen works without one: AI buttons fall back to built-in demo output that is labelled as such. To use real Gemini output, tap **🔑 Add AI key** (bottom-right), paste a free key from [aistudio.google.com/apikey](https://aistudio.google.com/app/apikey) and press **Save & test**: the key is checked against Google's model list, a current model the key can use is picked automatically (e.g. `gemini-3.5-flash-lite`), and calls go straight from your browser to `generativelanguage.googleapis.com`. The key is stored only in this browser's `localStorage`. If Google rejects a call, its error message is shown in the app.

> For a production deployment, move Gemini calls behind a small server proxy so no key ever reaches the browser.


## 🗺️ Roadmap

- [ ] Split the 2,000-line `App.tsx` into engine / UI / story modules
- [ ] WAV export of recorded clips
- [ ] More bounties and story chapters
- [ ] Drop unused template dependencies

## 📄 License

MIT © Jonathan Wiese ([@jonnyrnr](https://github.com/jonnyrnr)). See [LICENSE](LICENSE).
