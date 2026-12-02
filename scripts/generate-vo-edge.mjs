import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const PCM_SAMPLE_RATE = 24000;
const SCENE_GAP_SEC = 0.35;
const DIALOG_GAP_SEC = 0.2;

const FFMPEG_PATH = path.resolve(
  "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"
);

const VOICE_PROFILES = {
  NARRATOR: { voice: "id-ID-ArdiNeural", rate: "+4%", pitch: "-6Hz" },
  OPERATOR: { voice: "id-ID-ArdiNeural", rate: "+8%", pitch: "+0Hz" },
  CALLER: { voice: "id-ID-GadisNeural", rate: "+10%", pitch: "+4Hz" },
  DISPATCH: { voice: "id-ID-ArdiNeural", rate: "+4%", pitch: "-12Hz" },
  THREAT: { voice: "id-ID-ArdiNeural", rate: "-10%", pitch: "-20Hz" },
};

function escapeXml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function synthesizeEdgeClip(text, profile, tmpDir, clipName, attempt = 1) {
  const cachedPcmPath = path.join(tmpDir, `${clipName}.cached.pcm`);
  if (fs.existsSync(cachedPcmPath)) {
    return fs.readFileSync(cachedPcmPath);
  }

  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(
      profile.voice,
      OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3
    );

    const mp3Path = path.join(tmpDir, `${clipName}.mp3`);
    const wavPath = path.join(tmpDir, `${clipName}.wav`);

    const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="id-ID"><voice name="${profile.voice}"><prosody rate="${profile.rate}" pitch="${profile.pitch}">${escapeXml(text)}</prosody></voice></speak>`;

    const { audioStream } = tts.rawToStream(ssml);
    const chunks = [];
    for await (const chunk of audioStream) {
      chunks.push(chunk);
    }
    fs.writeFileSync(mp3Path, Buffer.concat(chunks));
    tts.close();

    execFileSync(
      FFMPEG_PATH,
      [
        "-y",
        "-i",
        mp3Path,
        "-f",
        "wav",
        "-acodec",
        "pcm_s16le",
        "-ar",
        String(PCM_SAMPLE_RATE),
        "-ac",
        "1",
        wavPath,
      ],
      { stdio: "ignore" }
    );

    const wavBuf = fs.readFileSync(wavPath);
    const dataMarkerIdx = wavBuf.indexOf("data");
    const pcmStart = dataMarkerIdx !== -1 ? dataMarkerIdx + 8 : 44;
    const pcm = wavBuf.subarray(pcmStart);
    fs.unlinkSync(mp3Path);
    fs.unlinkSync(wavPath);
    fs.writeFileSync(cachedPcmPath, pcm);
    return pcm;
  } catch (err) {
    try {
      tts.close();
    } catch {
      // ignore close error
    }
    if (attempt < 4) {
      console.log(`    Retrying ${clipName} (attempt ${attempt + 1})...`);
      await new Promise((r) => setTimeout(r, 1200));
      return synthesizeEdgeClip(text, profile, tmpDir, clipName, attempt + 1);
    }
    throw err;
  }
}

function pcmToWavBuffer(pcmBuffer, sampleRate = PCM_SAMPLE_RATE) {
  const header = Buffer.alloc(44);
  const dataSize = pcmBuffer.length;
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, pcmBuffer]);
}

function silencePcm(seconds, sampleRate = PCM_SAMPLE_RATE) {
  return Buffer.alloc(Math.floor(seconds * sampleRate) * 2);
}

async function main() {
  const epArg = process.argv[2] || "public/episodes/ep-001";
  const epDir = path.resolve(epArg);
  const configPath = path.join(epDir, "config.json");

  if (!fs.existsSync(configPath)) {
    throw new Error(`config.json not found at: ${configPath}`);
  }

  const tmpDir = path.join(epDir, ".tmp-vo");
  fs.mkdirSync(tmpDir, { recursive: true });

  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  const pcmChunks = [];
  let cursorSec = 0;

  console.log(`Generating Edge-TTS voiceover for ${config.episodeId}...`);

  for (const scene of config.scenes) {
    const startSec = Number(cursorSec.toFixed(2));
    const scenePcmParts = [];

    if (scene.narrationText?.trim()) {
      console.log(`  [${scene.id}] Narrator (${VOICE_PROFILES.NARRATOR.voice})...`);
      const narPcm = await synthesizeEdgeClip(
        scene.narrationText,
        VOICE_PROFILES.NARRATOR,
        tmpDir,
        `${scene.id}-nar`
      );
      scenePcmParts.push(narPcm);
    }

    if (scene.dialogBoxText?.trim()) {
      const profile = VOICE_PROFILES[scene.speaker] || VOICE_PROFILES.NARRATOR;
      console.log(`  [${scene.id}] ${scene.speaker} (${profile.voice})...`);
      if (scenePcmParts.length > 0) {
        scenePcmParts.push(silencePcm(DIALOG_GAP_SEC));
      }
      const cleanDialog = scene.dialogBoxText.replace(/^"|"$/g, "");
      const dlgPcm = await synthesizeEdgeClip(
        cleanDialog,
        profile,
        tmpDir,
        `${scene.id}-dlg`
      );
      scenePcmParts.push(dlgPcm);
    }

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

  const tmpWavPath = path.join(tmpDir, "vo.tmp.wav");
  const outMp3Path = path.join(epDir, "vo.mp3");

  fs.writeFileSync(tmpWavPath, fullWav);
  execFileSync(
    FFMPEG_PATH,
    ["-y", "-i", tmpWavPath, "-codec:a", "libmp3lame", "-b:a", "192k", outMp3Path],
    { stdio: "ignore" }
  );
  fs.rmSync(tmpDir, { recursive: true, force: true });

  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + "\n", "utf8");
  console.log(
    `Done! Saved ${outMp3Path} (${cursorSec.toFixed(2)}s) and synced config.json.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
