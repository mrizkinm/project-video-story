import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const SAMPLE_RATE = 44100;
const OUT_DIR = path.resolve("public/sfx");
const FFMPEG_PATH = path.resolve(
  "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"
);

fs.mkdirSync(OUT_DIR, { recursive: true });

function writeWavAndConvertMp3(name, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  // RIFF header
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); // PCM
  buffer.writeUInt16LE(1, 20); // Linear PCM
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  const wavPath = path.join(OUT_DIR, `${name}.wav`);
  const mp3Path = path.join(OUT_DIR, `${name}.mp3`);
  fs.writeFileSync(wavPath, buffer);

  execFileSync(
    FFMPEG_PATH,
    ["-y", "-i", wavPath, "-codec:a", "libmp3lame", "-b:a", "192k", mp3Path],
    { stdio: "ignore" }
  );
  fs.unlinkSync(wavPath);
  console.log(`Generated: ${mp3Path}`);
}

function makeSamples(durationSec, fn) {
  const len = Math.floor(durationSec * SAMPLE_RATE);
  const arr = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    arr[i] = fn(i / SAMPLE_RATE, i, len);
  }
  return arr;
}

// 1. Dark Ambient Drone (12s loopable)
writeWavAndConvertMp3(
  "dark-ambient-drone",
  makeSamples(12.0, (t) => {
    const lfo = 0.5 + 0.5 * Math.sin((2 * Math.PI * t) / 12.0);
    const sub = Math.sin(2 * Math.PI * 55 * t) * 0.45;
    const fifth = Math.sin(2 * Math.PI * 82.41 * t) * 0.22;
    const eerie = Math.sin(2 * Math.PI * 110.5 * t) * (0.12 + 0.08 * lfo);
    const detune = Math.sin(2 * Math.PI * 55.3 * t) * 0.25;
    return (sub + fifth + eerie + detune) * 0.6;
  })
);

// 2. Phone Ring (2.6s tactical emergency ring)
writeWavAndConvertMp3(
  "phone-ring",
  makeSamples(2.6, (t) => {
    const ring1 = t >= 0.05 && t <= 0.75;
    const ring2 = t >= 1.15 && t <= 1.85;
    if (!ring1 && !ring2) return 0;
    const localT = ring1 ? t - 0.05 : t - 1.15;
    const env = Math.min(1, localT / 0.02) * Math.min(1, (0.7 - localT) / 0.03);
    const warble = Math.sin(2 * Math.PI * 20 * t) > 0 ? 1 : 0.85;
    const tone =
      0.5 * Math.sin(2 * Math.PI * 440 * t) +
      0.5 * Math.sin(2 * Math.PI * 480 * t);
    return tone * env * warble * 0.65;
  })
);

// 3. Alert Beep (1.2s 3-pulse radar lock beep)
writeWavAndConvertMp3(
  "alert-beep",
  makeSamples(1.2, (t) => {
    const pulses = [0.05, 0.28, 0.51];
    for (const p of pulses) {
      if (t >= p && t <= p + 0.14) {
        const lt = t - p;
        const env = Math.min(1, lt / 0.01) * Math.exp(-lt * 10);
        return Math.sin(2 * Math.PI * 1320 * t) * env * 0.7;
      }
    }
    return 0;
  })
);

// 4. Heartbeat (2.8s tense lub-dub)
writeWavAndConvertMp3(
  "heartbeat",
  makeSamples(2.8, (t) => {
    const beats = [0.1, 0.34, 1.05, 1.29, 2.0, 2.24];
    let val = 0;
    for (let idx = 0; idx < beats.length; idx++) {
      const dt = t - beats[idx];
      if (dt >= 0 && dt < 0.22) {
        const isLub = idx % 2 === 0;
        const freq = isLub ? 52 - dt * 120 : 64 - dt * 140;
        const env = Math.exp(-dt * (isLub ? 18 : 24));
        val += Math.sin(2 * Math.PI * Math.max(25, freq) * dt) * env * (isLub ? 0.85 : 0.6);
      }
    }
    return val;
  })
);

// 5. Static HT (1.5s walkie-talkie squelch + roger beep)
writeWavAndConvertMp3(
  "static-ht",
  makeSamples(1.5, (t) => {
    // Initial squelch click
    if (t < 0.04) {
      return (Math.random() * 2 - 1) * 0.6;
    }
    // Filtered static burst
    if (t >= 0.04 && t < 1.1) {
      const noise = (Math.random() * 2 - 1) * 0.28;
      const hum = Math.sin(2 * Math.PI * 180 * t) * 0.06;
      return noise + hum;
    }
    // Roger beep
    if (t >= 1.12 && t <= 1.32) {
      const dt = t - 1.12;
      const env = Math.min(1, dt / 0.01) * Math.exp(-dt * 12);
      return Math.sin(2 * Math.PI * 1750 * t) * env * 0.55;
    }
    return 0;
  })
);

// 6. Hangup (1.4s disconnect click + dead line tone)
writeWavAndConvertMp3(
  "hangup",
  makeSamples(1.4, (t) => {
    if (t < 0.03) {
      return (Math.random() * 2 - 1) * 0.7 * Math.exp(-t * 80);
    }
    if (t >= 0.08 && t < 1.35) {
      const fade = Math.max(0, 1 - (t - 0.08) / 1.27);
      return Math.sin(2 * Math.PI * 425 * t) * 0.45 * fade;
    }
    return 0;
  })
);
