# ARSIP 112: SHIFT MALAM — Modular Storytelling Video Engine

Mesin render video vertikal (`9:16` / `1080×1920`, `30 fps`) berbasis **Remotion v4**, **React 18**, **TypeScript**, dan **Tailwind CSS** untuk seri konten *Second-Person POV* layanan darurat 112.

Seluruh komponen UI, animasi HUD, karakter 2D Flat bersendi, subtitle kinetik, dan pengontrol audio dikelola secara terpusat—setiap episode cukup didefinisikan melalui folder mandiri `public/episodes/<ep-id>/config.json` dan `vo.mp3`.

---

## Fitur Utama
- **Shared Engine + Isolated Episode Bundles:** Tambah/render episode baru tanpa mengubah kode komponen via `--props`.
- **2D Flat Articulated Character Rigs (`CHARACTER_ACTION`):**
  - **Raka (`OPERATOR`):** Operator #07 di konsol 112 (mengetik, berbicara, memantau).
  - **Sari / Saksi (`CALLER`):** Ekspresi panik, berkedip, *sweat drop*, *eyelid twitch*, memegang ponsel.
  - **Sersan Bima & Tim (`DISPATCH`):** Formasi tim patroli dengan seragam pangkat berbeda, *walk cycle*, dan sorot senter.
  - **Anomali (`THREAT`):** Sosok berjubah berjalan mendekat dan menjangkau pintu.
- **Tactical HUD & Overlays:**
  - `HudHeader`: Mode `● REC` (Live) dan `▶ PLAYBACK` (Kilas Balik/Arsip), jam simulasi otomatis, dan bar sinyal.
  - `CharacterActionStage`: PIP `OP-07 // LIVE`, status saluran (`ENCRYPTED_LINE` / `TRACE_ACTIVE` / `UNIT_LINK`), dan strip `Mini-HUD` (`WAVEFORM`, `RADAR`, `FLOORPLAN`).
  - `KineticSubtitle`: Potongan 3–4 kata dengan gaya blok **Evidence Highlight**.
  - `DialogTerminal`: Transkrip dialog karakter dengan efek *typewriter*.
  - Transisi `FEED_SWITCH` di awal tiap scene.
- **Audio & Voiceover Pipeline:** Generator SFX sintetis (`generate-sfx.mjs`) serta generator Voice-Over otomatis dengan sinkronisasi `startSec`/`endSec` ke `config.json` (`generate-vo-edge.mjs` & `generate-vo.mjs`).

---

## Struktur Direktori
```text
├── docs/
│   └── kasus_001_story_bible.md   # Story Bible Kasus #001 (5 episode) & format antologi
├── public/
│   ├── sfx/                       # Aset BGM & SFX global (.mp3)
│   └── episodes/
│       ├── ep-001/                # Kasus #001 • Part 1 (config.json + vo.mp3)
│       ├── ep-002/                # Kasus #001 • Part 2
│       ├── ep-003/                # Kasus #001 • Part 3 (mode PLAYBACK 2021)
│       ├── ep-004/                # Kasus #001 • Part 4
│       └── ep-005/                # Kasus #001 • Finale
├── scripts/
│   ├── generate-sfx.mjs           # Generator SFX starter pack
│   ├── generate-vo-edge.mjs       # Generator VO via msedge-tts + sync config.json
│   └── generate-vo.mjs            # Generator VO via Gemini TTS
├── src/
│   ├── components/
│   │   ├── audio/                 # AudioController
│   │   ├── background/            # TacticalGridBg
│   │   ├── characters/            # ArsipCharacter & 4 rig peran
│   │   ├── hud/                   # HudHeader
│   │   ├── overlays/              # KineticSubtitle & DialogTerminal
│   │   └── stage/                 # TacticalStage & 8 visual views
│   ├── compositions/              # EpisodeComposition
│   ├── theme/                     # tokens.ts (warna, safe zone, SFX map)
│   ├── types/                     # episode.ts (EpisodeData, SceneItem, dll.)
│   ├── Root.tsx                   # Registrasi komposisi + calculateMetadata
│   └── index.ts
└── prd_arsip_112_remotion_engine.md
```

---

## Instalasi & Menjalankan

```bash
npm install
```

### Preview di Remotion Studio
```bash
npm run dev
```

### Typecheck & Bundle
```bash
npm run typecheck
npm run build
```

### Generate SFX & Voice-Over
```bash
# Generate 6 file MP3 di public/sfx/
npm run gen:sfx

# Generate vo.mp3 & sinkronisasi timing config.json (Edge-TTS, gratis)
node scripts/generate-vo-edge.mjs public/episodes/ep-001
```
*(Opsional: untuk Gemini TTS, isi `GEMINI_API_KEY=...` di `.env` lalu jalankan `node scripts/generate-vo.mjs public/episodes/ep-001`.)*

### Render Video MP4
```bash
# Render Episode 1
npx remotion render src/index.ts Arsip112 out/ep-001.mp4 --props=./public/episodes/ep-001/config.json

# Render Episode 2..5
npx remotion render src/index.ts Arsip112 out/ep-002.mp4 --props=./public/episodes/ep-002/config.json
```
*(Di Windows, jika diperlukan, tambahkan `--browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"`.)*
