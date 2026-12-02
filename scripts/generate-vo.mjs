import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const GEMINI_MODEL = "gemini-2.5-flash-preview-tts";
const PCM_SAMPLE_RATE = 24000;
const SCENE_GAP_SEC = 0.35;
const DIALOG_GAP_SEC = 0.2;

const FFMPEG_PATH = path.resolve(
  "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"
);

// Distinct Gemini prebuilt voices per SpeakerRole
const VOICE_MAP = {
  NARRATOR: "Charon",
  OPERATOR: "Fenrir",
  CALLER: "Aoede",
  DISPATCH: "Orus",
  THREAT: "Puck",
};

function loadEnvKey() {
  if (process.env.GEMINI_API_KEY) {
    return process.env.GEMINI_API_KEY;
  }
  const envPath = path.resolve(".env");
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const match = line.match(/^GEMINI_API_KEY=(.+)$/);
      if (match) {
        return match[1].trim().replace(/^["']|["']$/g, "");
      }
    }
  }
  return null;
}

async function synthesizeGeminiTts(apiKey, text, voiceName, attempt = 1) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: `Read the following Indonesian line aloud clearly and naturally:\n\n${text}`,
            },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini TTS API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const candidate = data?.candidates?.[0];
  const inlineData = candidate?.content?.parts?.[0]?.inlineData;

  if (!inlineData?.data) {
    if (attempt < 3) {
      await new Promise((r) => setTimeout(r, 800));
      return synthesizeGeminiTts(apiKey, text, voiceName, attempt + 1);
    }
    throw new Error(
      `Gemini TTS response did not include audio data (finishReason=${candidate?.finishReason ?? "unknown"}).`
    );
  }

  return Buffer.from(inlineData.data, "base64");
}

function pcmToWavBuffer(pcmBuffer, sampleRate = PCM_SAMPLE_RATE) {
  const header = Buffer.alloc(44);
  const dataSize = pcmBuffer.length;
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // Mono
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, pcmBuffer]);
}

function silencePcm(seconds, sampleRate = PCM_SAMPLE_RATE) {
  const byteLen = Math.floor(seconds * sampleRate) * 2;
  return Buffer.alloc(byteLen);
}

async function main() {
  const epArg = process.argv[2] || "public/episodes/ep-001";
  const epDir = path.resolve(epArg);
  const configPath = path.join(epDir, "config.json");

  if (!fs.existsSync(configPath)) {
    throw new Error(`config.json not found at: ${configPath}`);
  }

  const apiKey = loadEnvKey();
  if (!apiKey) {
    console.error(
      "Error: GEMINI_API_KEY tidak ditemukan. Set environment variable GEMINI_API_KEY atau buat file .env berisi GEMINI_API_KEY=..."
    );
    process.exit(1);
  }

  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  const pcmChunks = [];
  let cursorSec = 0;

  console.log(`Generating Gemini TTS voiceover for ${config.episodeId}...`);

  for (const scene of config.scenes) {
    const startSec = Number(cursorSec.toFixed(2));
    const scenePcmParts = [];

    // 1. Narrator line
    if (scene.narrationText?.trim()) {
      console.log(`  [${scene.id}] Narrator (${VOICE_MAP.NARRATOR})...`);
      const narPcm = await synthesizeGeminiTts(
        apiKey,
        scene.narrationText,
        VOICE_MAP.NARRATOR
      );
      scenePcmParts.push(narPcm);
    }

    // 2. Character dialog line (if present)
    if (scene.dialogBoxText?.trim()) {
      const charVoice = VOICE_MAP[scene.speaker] || VOICE_MAP.NARRATOR;
      console.log(`  [${scene.id}] ${scene.speaker} (${charVoice})...`);
      if (scenePcmParts.length > 0) {
        scenePcmParts.push(silencePcm(DIALOG_GAP_SEC));
      }
      const cleanDialog = scene.dialogBoxText.replace(/^"|"$/g, "");
      const dlgPcm = await synthesizeGeminiTts(apiKey, cleanDialog, charVoice);
      scenePcmParts.push(dlgPcm);
    }

    // Trailing pause per scene
    scenePcmParts.push(silencePcm(SCENE_GAP_SEC));

    const combinedScenePcm = Buffer.concat(scenePcmParts);
    const sceneDurSec = combinedScenePcm.length / 2 / PCM_SAMPLE_RATE;

    scene.startSec = startSec;
    cursorSec += sceneDurSec;
    scene.endSec = Number(cursorSec.toFixed(2));

    pcmChunks.push(combinedScenePcm);
  }

  const fullPcm = Buffer.concat(pcmChunks);
  const fullWav = pcmToWavBuffer(fullPcm);

  const tmpWavPath = path.join(epDir, "vo.tmp.wav");
  const outMp3Path = path.join(epDir, "vo.mp3");

  fs.writeFileSync(tmpWavPath, fullWav);
  execFileSync(
    FFMPEG_PATH,
    ["-y", "-i", tmpWavPath, "-codec:a", "libmp3lame", "-b:a", "192k", outMp3Path],
    { stdio: "ignore" }
  );
  fs.unlinkSync(tmpWavPath);

  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + "\n", "utf8");
  console.log(`Done! Saved ${outMp3Path} (${cursorSec.toFixed(2)}s) and synced config.json.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
