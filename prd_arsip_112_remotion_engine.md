# Product Requirements Document (PRD) — FINAL

## Proyek: ARSIP 112: SHIFT MALAM — Modular Storytelling Video Engine (Remotion)

| Metadata | Detail |
| :--- | :--- |
| **Versi Dokumen** | 2.1.0 (Implemented Engine + 2D Flat Character Rigs & Audio Pipeline) |
| **Target Platform** | YouTube Shorts, TikTok, Instagram Reels (Vertical 9:16) |
| **Tech Stack Utama** | Remotion v4+, React 18+, TypeScript, Tailwind CSS, `@remotion/media-utils` |
| **Arsitektur Produksi** | **Shared Engine + Isolated Episode Bundles** (`config.json` + aset per folder episode via `--props`) |

---

## 1. Ringkasan Produk & Visi

**Arsip 112: Shift Malam** adalah seri konten video pendek berkonsep *Second-Person POV* di mana penonton berperan sebagai Operator Layanan Darurat 112 (Operator #07 — "Raka") di kota fiktif **Kota Pelabuhan Darmo**.

Sistem ini dirancang sebagai **mesin render video modular berbasis JSON**. Seluruh komponen UI, animasi HUD, *kinetic subtitles*, dan blok visual dasar dikelola oleh satu mesin Remotion terpusat, sementara setiap episode berdiri sebagai folder mandiri berisi `config.json`, `vo.mp3`, dan aset ilustrasi SVG khusus (opsional). Hal ini memungkinkan:
1. **Regenerasi instan** untuk episode mana pun tanpa menyentuh kode komponen.
2. **Kebebasan urutan *scene*** di setiap episode layaknya menyusun balok modular.
3. **Skalabilitas ratusan episode** tanpa pembengkakan ukuran basis kode.

---

## 2. Spesifikasi Teknis & Safe Zone

* **Dimensi Kanvas:** `1080px` (lebar) x `1920px` (tinggi) — Rasio `9:16`.
* **Frame Rate:** `30 fps`.
* **Durasi Dinamis:** Dihitung otomatis via `calculateMetadata` berdasarkan `endSec` pada *scene* terakhir (`Math.ceil((lastScene.endSec + 1.0) * fps)`).
* **Safe Zone UI (Wajib Dipatuhi):**
  * **Margin Atas (`160px`):** Area aman dari bilah status ponsel & ikon header platform.
  * **Margin Bawah (`280px`):** Area aman dari caption video, tombol interaksi kanan, dan bar navigasi bawah.
  * **Margin Samping (`64px` kiri & kanan).**

---

## 3. Sistem Desain & Kustomisasi Tema

### 3.1. Palet Warna Dasar & Dinamis
* **Canvas Background:** `#070B14` dengan pola grid mikro (`1px` garis `#162033` berjarak `40px x 40px`) dan *vignette* tepi gelap.
* **Scanline Overlay:** Efek garis horizontal monitor halus (`opacity: 0.04`).
* **Episode Accent Color (`episodeThemeColor`):** Dapat diatur di tiap `config.json` (default: `#38BDF8` Cyan; bisa diubah ke `#10B981` untuk nuansa horor/supranatural atau `#EF4444` untuk episode konspirasi/darurat merah).
* **Kode Warna Peran (`SpeakerRole`):**
  * `OPERATOR` (Kamu / Raka): `#38BDF8` (Cyan Tactical)
  * `CALLER` (Penelepon / Korban): `#FACC15` (Amber Alert)
  * `THREAT` (Ancaman / Pelaku / Anomali): `#EF4444` (Crimson Red)
  * `DISPATCH` (Unit Lapangan / Sersan Bima): `#22C55E` (Emerald Tactical)
  * `NARRATOR` (Narasi Utama): `#F8FAFC` (Slate White)

### 3.2. Tipografi
* **HUD, Koordinat & Label Teknis:** `JetBrains Mono` (jam, koordinat, sinyal) & `Chakra Petch` (judul kasus, header terminal, kartu taktis).
* **Kinetic Subtitles:** `Inter` / `Montserrat` (Black `900`, uppercase, kontras tinggi dengan *Evidence Highlight* blok solid).

---

## 4. Arsitektur Folder Proyek & Episode Mandiri

```text
arsip-112-engine/
├── public/
│   ├── sfx/                              # Aset suara global untuk semua episode
│   │   ├── dark-ambient-drone.mp3
│   │   ├── phone-ring.mp3
│   │   ├── static-ht.mp3
│   │   ├── alert-beep.mp3
│   │   ├── heartbeat.mp3
│   │   └── hangup.mp3
│   └── episodes/                         # Folder mandiri per episode (bisa di-regenerate)
│       ├── ep-001/
│       │   ├── config.json               # Skrip, urutan scene, dan metadata EP 001
│       │   └── vo.mp3                    # Audio Voice-Over EP 001
│       ├── ep-002/ ... ep-005/           # Episode lanjutan (Kasus #001 Part 2 s/d Finale)
├── docs/
│   └── kasus_001_story_bible.md          # Story Bible Kasus #001 & format seri episodik
├── scripts/
│   ├── generate-sfx.mjs                  # Generator SFX starter pack sintetis (MP3)
│   ├── generate-vo-edge.mjs              # Generator VO Edge-TTS (gratis) + sinkronisasi config.json
│   └── generate-vo.mjs                   # Generator VO Gemini TTS (membutuhkan GEMINI_API_KEY)
├── src/
│   ├── types/
│   │   └── episode.ts                    # Definisi interface TypeScript
│   ├── theme/
│   │   └── tokens.ts                     # Konstanta warna & konfigurasi tema
│   ├── components/
│   │   ├── background/
│   │   │   └── TacticalGridBg.tsx        # Latar belakang grid + efek scanline
│   │   ├── characters/
│   │   │   ├── ArsipCharacter.tsx        # Rig 2D Flat modular (bernapas, kedip, jalan, bicara)
│   │   │   ├── OperatorRig.tsx           # Raka (Operator #07 di konsol 112)
│   │   │   ├── CallerRig.tsx             # Sari / Saksi di ruangan gelap + bayangan pintu
│   │   │   ├── DispatchRig.tsx           # Sersan Bima + 2 anggota tim patroli berseragam beda
│   │   │   └── ThreatRig.tsx             # Sosok Anomali berjubah + lengan menjangkau pintu
│   │   ├── hud/
│   │   │   └── HudHeader.tsx             # Bar status atas (REC / PLAYBACK, Kasus, Jam, Sinyal)
│   │   ├── stage/
│   │   │   ├── TacticalStage.tsx         # Router visual + transisi FEED_SWITCH 4 frame
│   │   │   ├── CharacterActionStage.tsx  # Stage karakter 2D Flat + PIP OP-07 + Mini-HUD strip
│   │   │   ├── HookCard.tsx              # Kartu pembuka angka/jam besar
│   │   │   ├── AudioWaveform.tsx         # Gelombang suara audio-reactive + fallback SIM_WAVE
│   │   │   ├── CityMapRadar.tsx          # Peta vektor jalanan & rute unit patroli
│   │   │   ├── FloorplanView.tsx         # Denah ruangan 2D & deteksi posisi
│   │   │   ├── LessonCard.tsx            # Kartu prinsip psikologi/keamanan
│   │   │   ├── CustomSvgStage.tsx        # Renderer aset SVG unik per episode
│   │   │   └── CliffhangerCode.tsx       # Layar penutup & dekripsi kode arsip
│   │   ├── overlays/
│   │   │   ├── KineticSubtitle.tsx       # Subtitle dinamis 3-4 kata + blok Evidence Highlight
│   │   │   └── DialogTerminal.tsx        # Kotak transkrip dialog bawah
│   │   └── audio/
│   │       └── AudioController.tsx       # Manajemen BGM, VO, dan pemicu SFX aman (getStaticFiles)
│   ├── compositions/
│   │   └── EpisodeComposition.tsx        # Komposisi utama penggabung semua layer
│   ├── Root.tsx                          # Registrasi komposisi + calculateMetadata
│   └── index.ts                          # Entry point Remotion
├── package.json
└── tailwind.config.js
```

---

## 5. Spesifikasi Skema Data (`src/types/episode.ts`)

```typescript
export type SpeakerRole = 'OPERATOR' | 'CALLER' | 'DISPATCH' | 'THREAT' | 'NARRATOR';

export type SignalStrength = 'STRONG' | 'WEAK' | 'CRITICAL';

export type VisualType =
  | 'HOOK_CARD'
  | 'WAVEFORM'
  | 'CITY_MAP'
  | 'FLOORPLAN'
  | 'LESSON_CARD'
  | 'CUSTOM_SVG'
  | 'CLIFFHANGER_CODE'
  | 'CHARACTER_ACTION';

export type CharacterId = 'OPERATOR' | 'CALLER' | 'DISPATCH' | 'THREAT';

export type CharacterActionState =
  | 'IDLE'
  | 'PANIC'
  | 'SPEAKING'
  | 'TYPING'
  | 'APPROACHING'
  | 'PATROL';

export type MiniHudType = 'NONE' | 'WAVEFORM' | 'RADAR' | 'FLOORPLAN';

export type SfxType =
  | 'PHONE_RING'
  | 'STATIC_HT'
  | 'ALERT_BEEP'
  | 'HEARTBEAT'
  | 'HANGUP';

export interface VisualPayload {
  title?: string;
  subtitle?: string;
  coordinates?: string;
  signalStrength?: SignalStrength;
  lessonNumber?: string;
  lessonTitle?: string;
  lessonBody?: string;
  codeReveal?: string;
  mapRouteActive?: boolean;
  customSvgPath?: string; // Path relatif dari public/, misal: "episodes/ep-002/assets/cctv.svg"
  svgAnimationMode?: 'PULSE' | 'SCAN' | 'ZOOM_IN';
  character?: CharacterId;
  actionState?: CharacterActionState;
  miniHud?: MiniHudType;
}

export interface SceneItem {
  id: string;
  startSec: number;
  endSec: number;
  speaker: SpeakerRole;
  speakerLabel: string;
  narrationText: string;
  highlightWords?: string[];
  dialogBoxText?: string;
  visualType: VisualType;
  visualPayload?: VisualPayload;
  sfx?: SfxType;
}

export type EpisodeData = {
  episodeId: string;
  caseNumber: string;
  locationName: string;
  startTimeClock: string; // Format "HH:MM"
  hudMode?: 'LIVE' | 'PLAYBACK'; // Mode PLAYBACK untuk adegan kilas balik/arsip
  archiveDateLabel?: string;     // Contoh: "14 NOV 2021"
  episodeThemeColor?: string; // Opsional, default "#38BDF8"
  audioTrackUrl: string; // Path relatif dari public/, misal: "episodes/ep-001/vo.mp3"
  bgmTrackUrl: string;   // Default: "sfx/dark-ambient-drone.mp3"
  scenes: SceneItem[];
};
```

---

## 6. Spesifikasi Fungsional Komponen

### 6.1. `Root.tsx` & `calculateMetadata`
* Mendaftarkan satu komposisi utama bernama `Arsip112`.
* Menggunakan `defaultProps` yang menunjuk ke `public/episodes/ep-001/config.json` agar dapat langsung di-preview saat menjalankan `npm run dev`.
* Menggunakan fungsi `calculateMetadata={({ props }) => ...}` untuk menghitung `durationInFrames` secara otomatis dari `props.scenes` terbaru, sehingga ketika perintah CLI dijalankan dengan `--props` menunjuk ke episode lain, panjang video langsung menyesuaikan durasi episode tersebut.

### 6.2. `<TacticalGridBg />`
* Latar `#070B14` dengan pola grid SVG bergerak perlahan sepanjang durasi video.
* Garis *scanner* horizontal tipis berwarna sesuai `episodeThemeColor` (opacity `0.15`) yang menyapu layar dari atas ke bawah setiap 4 detik.

### 6.3. `<HudHeader />`
* Posisi: `top: 160px`, padding horizontal `64px`.
* **Kiri:** Indikator `● REC` merah berkedip setiap 15 frame (atau badge amber `▶ PLAYBACK` jika `hudMode: "PLAYBACK"`) + `ARSIP 112 • {caseNumber}`.
* **Sub-bar:** Nama lokasi (`LOC // {locationName}`, atau `{archiveDateLabel} • {locationName}` pada mode `PLAYBACK`).
* **Kanan:** Jam digital simulasi yang bertambah sesuai progres detik video dari `startTimeClock` + indikator bar sinyal 4 tingkat (`STRONG`, `WEAK`, `CRITICAL`).

### 6.4. `<TacticalStage />` (Area Kanvas Tengah: `top: 320px` s/d `1150px`)
Merender blok visual berdasarkan `scene.visualType` (urutan dan kombinasi bebas per episode) dengan transisi masuk `spring({ fps, frame: localFrame, config: { damping: 14 } })` serta efek kilatan **`FEED_SWITCH`** pada 4 frame awal tiap *scene*:
1. **`HOOK_CARD`:** Teks angka/jam raksasa (`110px` monospace) dengan efek *glitch* ringan 10 frame pertama + *badge* peringatan menyala di bawahnya.
2. **`WAVEFORM`:** Equalizer 40 batang simetris berbasis `useAudioData` & `visualizeAudio`. Warna mengikuti `SpeakerRole`. Memiliki komponen fallback `SIM_WAVE` apabila file audio belum tersedia.
3. **`CITY_MAP`:** Peta vektor kota bergaya *dark blueprint* dengan radar berdenyut di titik target dan animasi garis rute putus-putus (`strokeDashoffset`) jika `mapRouteActive: true`.
4. **`FLOORPLAN`:** Denah arsitektur 2D minimalis yang menampilkan titik kuning (`KORBAN`) dan titik merah (`ANOMALI`) dengan gelombang deteksi akustik.
5. **`LESSON_CARD`:** Kartu taktis berbingkai ganda aksen Amber (`#FACC15`) berisi `{lessonNumber}`, `{lessonTitle}`, dan `{lessonBody}`.
6. **`CUSTOM_SVG`:** Memuat aset ilustrasi vektor khusus episode dari `visualPayload.customSvgPath` menggunakan `<Img src={staticFile(customSvgPath)} />` di dalam bingkai monitor taktis, dilengkapi animasi kamera (`ZOOM_IN`, `SCAN`, atau `PULSE`) serta keterangan `{title}` dan `{subtitle}`.
7. **`CLIFFHANGER_CODE`:** Efek kilatan peringatan merah gelap dengan teks dekripsi karakter acak yang terkunci pada `{codeReveal}` dan `{title}`.
8. **`CHARACTER_ACTION`:** Menampilkan karakter **2D Flat** bersendi (`OperatorRig`, `CallerRig`, `DispatchRig` bersama 2 anggota tim patroli berseragam berbeda, atau `ThreatRig`) dengan gerakan alami (*breathing*, *blinking*, *walk cycle*, *typing*, *speaking*), jendela PIP `OP-07 // LIVE` saat menyorot feed eksternal, indikator status saluran (`ENCRYPTED_LINE` / `TRACE_ACTIVE` / `UNIT_LINK`), dan strip `Mini-HUD` opsional (`WAVEFORM`, `RADAR`, `FLOORPLAN`) di bawah panggung.

### 6.5. `<KineticSubtitle />` & `<DialogTerminal />`
* **`<KineticSubtitle />` (`top: 1180px`):** Memecah `narrationText` menjadi potongan **3–4 kata** yang muncul bergantian secara proporsional sepanjang durasi *scene*. Kata yang ada di `highlightWords` ditampilkan dengan gaya **Evidence Highlight** (blok solid kuning `#FACC15` atau merah `#EF4444` dengan teks gelap `#070B14`) serta margin aman agar tidak saling menempel.
* **`<DialogTerminal />` (`bottom: 300px`):** Kotak transkrip bawah berbingkai kiri `6px` sesuai warna `SpeakerRole`. Hanya tampil jika `dialogBoxText` terisi, dengan efek ketikan cepat (*typewriter*) di 15 frame awal *scene*.

### 6.6. `<AudioController />`
* Menggunakan `getStaticFiles()` untuk memastikan aset audio yang belum tersedia tidak menyebabkan error render.
* Memutar `staticFile(audioTrackUrl)` pada volume `1.0` dan `staticFile(bgmTrackUrl)` secara *loop* pada volume `0.12`.
* Memicu efek suara melalui `SFX_FILE_MAP` (`staticFile("sfx/phone-ring.mp3")`, dll.) via `<Sequence>` tepat pada `scene.startSec * fps` dengan volume `0.45`.

---

## 7. Alur Kerja Produksi & Regenerasi per Episode (CLI Workflow)

Untuk membuat atau merender ulang episode baru tanpa mengubah kode aplikasi:

1. **Buat Folder Episode:** Buat direktori `public/episodes/ep-002/`.
2. **Siapkan Audio & Aset:** Masukkan `vo.mp3` (dan file SVG tambahan di subfolder `assets/` jika diperlukan).
3. **Buat `config.json`:** Susun array `scenes` sesuai alur cerita episode tersebut (bebas menentukan urutan `visualType`, jumlah *scene*, maupun `episodeThemeColor`).
4. **Render / Regenerate via Terminal:**
   ```bash
   # Render Episode 1
   npx remotion render src/index.ts Arsip112 out/ep-001.mp4 --props=./public/episodes/ep-001/config.json

   # Render Episode 2 (menggunakan mesin yang sama)
   npx remotion render src/index.ts Arsip112 out/ep-002.mp4 --props=./public/episodes/ep-002/config.json
   ```

---

## 8. Data Pengujian Awal (`public/episodes/ep-001/config.json`)

```json
{
  "episodeId": "ep-001",
  "caseNumber": "KASUS #001",
  "locationName": "SEKTOR TIMUR • JL. MELATI",
  "startTimeClock": "01:14",
  "episodeThemeColor": "#38BDF8",
  "audioTrackUrl": "episodes/ep-001/vo.mp3",
  "bgmTrackUrl": "sfx/dark-ambient-drone.mp3",
  "scenes": [
    {
      "id": "scene-1",
      "startSec": 0,
      "endSec": 4,
      "speaker": "NARRATOR",
      "speakerLabel": "ARSIP 112",
      "narrationText": "Pukul satu empat belas dini hari. Panggilan masuk ke 112. Tapi dia justru memesan pizza.",
      "highlightWords": ["112", "memesan", "pizza"],
      "visualType": "HOOK_CARD",
      "visualPayload": {
        "title": "01:14 WIB",
        "subtitle": "PANGGILAN DARURAT • PESANAN PIZZA?",
        "signalStrength": "STRONG"
      },
      "sfx": "PHONE_RING"
    },
    {
      "id": "scene-2",
      "startSec": 4,
      "endSec": 11,
      "speaker": "CALLER",
      "speakerLabel": "PENELEPON (ID: SARI)",
      "narrationText": "Suaranya terdengar ceria, tapi napasnya terlalu terburu-buru.",
      "highlightWords": ["ceria", "terburu-buru"],
      "dialogBoxText": "\"Halo, saya mau pesan satu pizza besar. Tolong antar cepat ke Jalan Melati nomor 14.\"",
      "visualType": "WAVEFORM",
      "visualPayload": {
        "signalStrength": "STRONG"
      }
    },
    {
      "id": "scene-3",
      "startSec": 11,
      "endSec": 19,
      "speaker": "NARRATOR",
      "speakerLabel": "SISTEM PELACAK GPS",
      "narrationText": "Layar radar mengunci lokasi. Sistem GPS menunjukkan dia bersembunyi di dalam kamar mandi.",
      "highlightWords": ["radar", "GPS", "kamar", "mandi"],
      "visualType": "CITY_MAP",
      "visualPayload": {
        "coordinates": "-7.2575° S, 112.7521° E",
        "subtitle": "LOKASI TERKUNCI: JL. MELATI NO. 14",
        "signalStrength": "WEAK",
        "mapRouteActive": false
      },
      "sfx": "ALERT_BEEP"
    },
    {
      "id": "scene-4",
      "startSec": 19,
      "endSec": 26,
      "speaker": "THREAT",
      "speakerLabel": "ANALISA AUDIO LATAR",
      "narrationText": "Mikrofon menangkap langkah kaki berat dan gesekan logam. Dia tidak sendirian.",
      "highlightWords": ["langkah", "kaki", "gesekan", "logam", "sendirian"],
      "visualType": "FLOORPLAN",
      "visualPayload": {
        "title": "ANOMALI AUDIO TERDETEKSI",
        "subtitle": "2 SUMBER SUARA DI DALAM RUANGAN",
        "signalStrength": "WEAK"
      },
      "sfx": "HEARTBEAT"
    },
    {
      "id": "scene-5",
      "startSec": 26,
      "endSec": 35,
      "speaker": "NARRATOR",
      "speakerLabel": "PROTOKOL OPERASI",
      "narrationText": "Saat korban di bawah ancaman, jangan minta dia menjelaskan. Gunakan pertanyaan tertutup ya atau tidak.",
      "highlightWords": ["ancaman", "pertanyaan", "tertutup", "ya", "tidak"],
      "visualType": "LESSON_CARD",
      "visualPayload": {
        "lessonNumber": "PRINSIP 112 #01",
        "lessonTitle": "KODE BAHASA TERSIRAT",
        "lessonBody": "Alihkan laporan bahaya menjadi pertanyaan pilihan sederhana agar pelaku tidak menyadari korban sedang meminta tolong.",
        "signalStrength": "WEAK"
      }
    },
    {
      "id": "scene-6",
      "startSec": 35,
      "endSec": 43,
      "speaker": "OPERATOR",
      "speakerLabel": "KAMU (OPERATOR #07)",
      "narrationText": "Kamu memancing konfirmasi tanpa memicu kecurigaan pelaku di luar pintu.",
      "highlightWords": ["memancing", "konfirmasi"],
      "dialogBoxText": "\"Kalau alamatnya benar dan ada orang bersenjata di rumah Anda, katakan saja ekstra keju.\"",
      "visualType": "WAVEFORM",
      "visualPayload": {
        "signalStrength": "WEAK"
      }
    },
    {
      "id": "scene-7",
      "startSec": 43,
      "endSec": 49,
      "speaker": "CALLER",
      "speakerLabel": "PENELEPON (ID: SARI)",
      "narrationText": "Hening tiga detik. Lalu suaranya bergetar pelan menjawab kodemu.",
      "highlightWords": ["Hening", "tiga", "detik", "bergetar"],
      "dialogBoxText": "\"Iya Mas... tolong pakai ekstra keju.\"",
      "visualType": "WAVEFORM",
      "visualPayload": {
        "signalStrength": "CRITICAL"
      }
    },
    {
      "id": "scene-8",
      "startSec": 49,
      "endSec": 57,
      "speaker": "DISPATCH",
      "speakerLabel": "UNIT PATROLI 04 (SERSAN BIMA)",
      "narrationText": "Kamu langsung mengirim Unit Patroli 04 tanpa sirine menuju titik koordinat.",
      "highlightWords": ["Unit", "Patroli", "04", "tanpa", "sirine"],
      "dialogBoxText": "\"Unit 04 diterima. Bergerak senyap ke Melati 14, estimasi tiba dua menit.\"",
      "visualType": "CITY_MAP",
      "visualPayload": {
        "subtitle": "UNIT 04 EN ROUTE • MODE SENYAP",
        "signalStrength": "CRITICAL",
        "mapRouteActive": true
      },
      "sfx": "STATIC_HT"
    },
    {
      "id": "scene-9",
      "startSec": 57,
      "endSec": 68,
      "speaker": "THREAT",
      "speakerLabel": "REKAMAN TERAKHIR • ANOMALI",
      "narrationText": "Sebelum sambungan terputus, bisikan pria di luar pintu menyebut nomor loker arsip terlarang di kantormu.",
      "highlightWords": ["terputus", "bisikan", "pria", "loker", "arsip", "terlarang"],
      "dialogBoxText": "\"Pastikan barang untuk Loker 09 sudah siap sebelum jam dua.\"",
      "visualType": "CLIFFHANGER_CODE",
      "visualPayload": {
        "title": "KODE TERDETEKSI: LOKER-09",
        "subtitle": "SAMBUNGAN TERPUTUS • LANJUT KE KASUS #004",
        "codeReveal": "ARSIP RAHASIA // PROTOKOL KELABU",
        "signalStrength": "CRITICAL"
      },
      "sfx": "HANGUP"
    }
  ]
}
```