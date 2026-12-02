import React from "react";
import { AudioData, useAudioData, visualizeAudio } from "@remotion/media-utils";
import { getStaticFiles, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SPEAKER_COLORS } from "../../theme/tokens";
import type { SpeakerRole, VisualPayload } from "../../types/episode";

interface AudioWaveformProps {
  speaker: SpeakerRole;
  speakerLabel: string;
  audioTrackUrl?: string;
  payload?: VisualPayload;
  sceneStartSec: number;
}

const BAR_COUNT = 40;

interface WaveformViewProps {
  speaker: SpeakerRole;
  speakerLabel: string;
  audioData: AudioData | null;
  payload?: VisualPayload;
  sceneStartSec: number;
}

const WaveformView: React.FC<WaveformViewProps> = ({
  speaker,
  speakerLabel,
  audioData,
  payload,
  sceneStartSec,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const barColor = SPEAKER_COLORS[speaker];
  const globalFrame = Math.floor(sceneStartSec * fps) + localFrame;

  let samples: number[];

  if (audioData) {
    const spectrum = visualizeAudio({
      fps,
      frame: globalFrame,
      audioData,
      numberOfSamples: 64,
    });
    const half = BAR_COUNT / 2;
    const halfSamples = Array.from({ length: half }, (_, idx) => {
      const val = spectrum[idx] ?? 0;
      return Math.min(1, Math.max(0.08, Math.pow(val, 0.55) * 1.4));
    });
    samples = [...halfSamples.slice().reverse(), ...halfSamples];
  } else {
    // Fallback sine-wave animation when audio file is not loaded/present
    const half = BAR_COUNT / 2;
    const halfSamples = Array.from({ length: half }, (_, idx) => {
      const wave1 = Math.sin(localFrame * 0.25 + idx * 0.45);
      const wave2 = Math.cos(localFrame * 0.16 - idx * 0.3);
      const centerWeight = 1 - (idx / half) * 0.45;
      const normalized = ((wave1 + wave2) * 0.25 + 0.5) * centerWeight;
      return Math.min(1, Math.max(0.1, normalized));
    });
    samples = [...halfSamples.slice().reverse(), ...halfSamples];
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 36,
        backgroundColor: COLORS.panelBg,
        border: `1px solid ${barColor}44`,
        borderRadius: 16,
        padding: "40px 36px",
        boxShadow: `inset 0 0 48px rgba(0, 0, 0, 0.7), 0 0 32px ${barColor}1A`,
      }}
    >
      {/* Channel Header */}
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
          borderBottom: `1px solid ${barColor}33`,
          paddingBottom: 14,
        }}
      >
        <span
          style={{
            color: barColor,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          ● VOICE_STREAM // {speakerLabel}
        </span>
        <span
          style={{
            color: COLORS.slateMuted,
            fontSize: 18,
            letterSpacing: "0.1em",
          }}
        >
          {audioData ? "LIVE_DSP" : "SIM_WAVE"}
        </span>
      </div>

      {/* 40-Bar Symmetric Equalizer */}
      <div
        style={{
          width: "100%",
          height: 360,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}
      >
        {samples.map((amp, i) => {
          const barHeight = Math.round(amp * 320);
          return (
            <div
              key={i}
              style={{
                width: 12,
                height: barHeight,
                borderRadius: 6,
                backgroundColor: barColor,
                opacity: 0.75 + amp * 0.25,
                boxShadow: `0 0 14px ${barColor}77`,
              }}
            />
          );
        })}
      </div>

      {/* Optional Title / Subtitle */}
      {(payload?.title || payload?.subtitle) && (
        <div
          style={{
            textAlign: "center",
            fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
          }}
        >
          {payload.title && (
            <div
              style={{
                color: COLORS.slateWhite,
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: "0.1em",
              }}
            >
              {payload.title}
            </div>
          )}
          {payload.subtitle && (
            <div
              style={{
                color: COLORS.slateMuted,
                fontSize: 20,
                marginTop: 6,
                letterSpacing: "0.08em",
              }}
            >
              {payload.subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface LiveAudioWaveformProps extends Omit<WaveformViewProps, "audioData"> {
  src: string;
}

const LiveAudioWaveform: React.FC<LiveAudioWaveformProps> = ({ src, ...rest }) => {
  const audioData = useAudioData(src);
  return <WaveformView {...rest} audioData={audioData} />;
};

export const AudioWaveform: React.FC<AudioWaveformProps> = ({
  speaker,
  speakerLabel,
  audioTrackUrl,
  payload,
  sceneStartSec,
}) => {
  const availableFiles = new Set(getStaticFiles().map((file) => file.name));
  const hasAudioFile = Boolean(audioTrackUrl && availableFiles.has(audioTrackUrl));

  if (hasAudioFile && audioTrackUrl) {
    return (
      <LiveAudioWaveform
        src={staticFile(audioTrackUrl)}
        speaker={speaker}
        speakerLabel={speakerLabel}
        payload={payload}
        sceneStartSec={sceneStartSec}
      />
    );
  }

  return (
    <WaveformView
      speaker={speaker}
      speakerLabel={speakerLabel}
      audioData={null}
      payload={payload}
      sceneStartSec={sceneStartSec}
    />
  );
};
