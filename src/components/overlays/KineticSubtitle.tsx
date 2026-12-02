import React, { useMemo } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SAFE_ZONE } from "../../theme/tokens";
import type { SpeakerRole } from "../../types/episode";

interface KineticSubtitleProps {
  text: string;
  highlightWords?: string[];
  speaker: SpeakerRole;
  sceneDurationFrames: number;
}

const normalizeWord = (word: string): string =>
  word.toLowerCase().replace(/[^a-z0-9\u00c0-\u024f-]/gi, "");

const splitIntoChunks = (text: string, minSize = 3, maxSize = 4): string[][] => {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const chunks: string[][] = [];
  let i = 0;

  while (i < words.length) {
    const remaining = words.length - i;
    if (remaining <= maxSize) {
      chunks.push(words.slice(i));
      break;
    }
    const take = remaining === maxSize + 1 ? minSize : maxSize;
    chunks.push(words.slice(i, i + take));
    i += take;
  }

  return chunks;
};

export const KineticSubtitle: React.FC<KineticSubtitleProps> = ({
  text,
  highlightWords = [],
  speaker,
  sceneDurationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const chunks = useMemo(() => splitIntoChunks(text, 3, 4), [text]);
  const highlightSet = useMemo(
    () => new Set(highlightWords.map(normalizeWord)),
    [highlightWords]
  );

  if (chunks.length === 0) {
    return null;
  }

  const framesPerChunk = Math.max(1, sceneDurationFrames / chunks.length);
  const currentChunkIndex = Math.min(
    chunks.length - 1,
    Math.floor(frame / framesPerChunk)
  );
  const activeChunk = chunks[currentChunkIndex];
  const chunkLocalFrame = Math.max(0, frame - currentChunkIndex * framesPerChunk);

  const popScale = spring({
    fps,
    frame: chunkLocalFrame,
    config: { damping: 14, stiffness: 220, mass: 0.6 },
  });

  const scale = interpolate(popScale, [0, 1], [0.9, 1]);
  const opacity = interpolate(chunkLocalFrame, [0, 4], [0, 1], {
    extrapolateRight: "clamp",
  });

  const highlightColor = speaker === "THREAT" ? COLORS.crimson : COLORS.amber;

  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_ZONE.subtitleTop,
        left: SAFE_ZONE.horizontal,
        right: SAFE_ZONE.horizontal,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: 150,
        zIndex: 25,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "14px 28px",
          transform: `scale(${scale})`,
          opacity,
          fontFamily: "Inter, Montserrat, sans-serif",
          fontWeight: 900,
          fontSize: 54,
          lineHeight: 1.2,
          letterSpacing: "0.01em",
          textAlign: "center",
          textTransform: "uppercase",
          textShadow:
            "0 4px 12px rgba(0, 0, 0, 0.95), 0 0 24px rgba(0, 0, 0, 0.85)",
        }}
      >
        {activeChunk.map((word, idx) => {
          const isHighlighted = highlightSet.has(normalizeWord(word));
          return (
            <span
              key={`${currentChunkIndex}-${idx}-${word}`}
              style={{
                color: isHighlighted ? COLORS.canvasBg : COLORS.slateWhite,
                backgroundColor: isHighlighted ? highlightColor : "transparent",
                padding: isHighlighted ? "2px 14px" : "0",
                borderRadius: isHighlighted ? 8 : 0,
                textShadow: isHighlighted
                  ? "none"
                  : "0 4px 12px rgba(0, 0, 0, 0.95), 0 0 24px rgba(0, 0, 0, 0.85)",
                boxShadow: isHighlighted
                  ? `0 0 18px ${highlightColor}55`
                  : "none",
                transform: isHighlighted ? "scale(1.06)" : "scale(1)",
                margin: isHighlighted ? "0 6px" : "0",
                display: "inline-block",
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
