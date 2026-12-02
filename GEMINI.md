# GEMINI.md — Project Context & Engineering Guidelines

## Project Overview
**ARSIP 112: SHIFT MALAM** is a modular 9:16 (`1080×1920`, `30 fps`) vertical storytelling video engine built with **Remotion v4**, **React 18**, **TypeScript**, and **Tailwind CSS**.
- Every episode is data-driven via `public/episodes/<ep-id>/config.json` (`EpisodeData` schema in `src/types/episode.ts`) passed via `--props`.
- Story format follows **Kasus Mandiri per Arc (Antologi Episodik)**: 3–5 episodes per case (`KASUS #001 • PART 1` through `FINALE`), with **Raka (Operator #07)** and **Sersan Bima (Unit 04)** as recurring core characters. See `docs/kasus_001_story_bible.md`.

## Key Architecture & Conventions
- **Canvas & Safe Zones (`src/theme/tokens.ts`):**
  - `1080×1920` at `30 fps`. Duration is computed dynamically in `src/Root.tsx` via `calculateMetadata` (`lastScene.endSec + 1.0`).
  - Respect safe zones: `top: 160px`, `bottom: 280px`, `horizontal: 64px`.
- **2D Flat Character System (`src/components/characters/`):**
  - Characters use **pure 2D Flat** vector styling (no `<linearGradient>` / `<radialGradient>` on character fills) to match the tactical 112 HUD aesthetic.
  - `ArsipCharacter.tsx` provides articulated motion (breathing, blinking, walking cycle, typing, speaking mouth, sweat drop, eyelid twitch).
  - `DispatchRig.tsx` renders Sersan Bima (Emerald vest, gold star, 3 sergeant chevrons) leading 2 team members (`isTeamMember` in dark slate-navy).
- **Stage & HUD (`src/components/stage/`, `src/components/hud/`):**
  - `TacticalStage.tsx` routes 8 `VisualType`s (`HOOK_CARD`, `WAVEFORM`, `CITY_MAP`, `FLOORPLAN`, `LESSON_CARD`, `CUSTOM_SVG`, `CLIFFHANGER_CODE`, `CHARACTER_ACTION`) and plays a 4-frame `FEED_SWITCH` transition.
  - `HudHeader.tsx` supports `hudMode: "LIVE" | "PLAYBACK"` (`● REC` vs amber `▶ PLAYBACK` with `archiveDateLabel` for flashbacks like `ep-003`).
  - `KineticSubtitle.tsx` uses `Inter, Montserrat` (`fontWeight: 900`, uppercase) with solid-block **Evidence Highlight** badges (`highlightWords`).
- **Audio Safety (`AudioController.tsx`, `AudioWaveform.tsx`):**
  - Always guard `staticFile()` audio assets with `getStaticFiles()` before rendering `<Audio>` or calling `useAudioData(src)` (`useAudioData` throws if `src` is null/empty; split into a child component like `LiveAudioWaveform` when audio exists).

## Windows Environment & CLI Notes
- In PowerShell on this machine, `npm.ps1` / `npx.ps1` may be blocked by ExecutionPolicy — use `npm.cmd` and `npx.cmd`.
- Remotion's bundled `ffmpeg.exe` (`node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe`) supports `wav` and `mp3` muxers (not raw `s16le`).
- For `remotion still` / `remotion render` without downloading Chromium Headless Shell, pass `--browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"`.

## Verification Commands
- Typecheck: `npm.cmd run typecheck` (`tsc --noEmit`)
- Bundle check: `npm.cmd run build` (`remotion bundle`)
- Generate SFX: `npm.cmd run gen:sfx`
- Generate VO & sync `config.json`: `node scripts/generate-vo-edge.mjs public/episodes/<ep-id>`
