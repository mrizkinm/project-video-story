import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { COLORS } from "../../theme/tokens";
import type { VisualPayload } from "../../types/episode";

interface CliffhangerCodeProps {
  payload?: VisualPayload;
}

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*-";

const scrambleText = (target: string, frame: number, lockDuration = 35): string => {
  const lockedCount = Math.floor(
    interpolate(frame, [0, lockDuration], [0, target.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  return target
    .split("")
    .map((char, idx) => {
      if (char === " " || idx < lockedCount) {
        return char;
      }
      const randIdx = Math.floor(random(`dec-${frame}-${idx}`) * CHARS.length);
      return CHARS[randIdx];
    })
    .join("");
};

export const CliffhangerCode: React.FC<CliffhangerCodeProps> = ({ payload }) => {
  const frame = useCurrentFrame();

  const title = payload?.title ?? "KODE TERDETEKSI";
  const subtitle = payload?.subtitle ?? "SAMBUNGAN TERPUTUS";
  const codeReveal = payload?.codeReveal ?? "ARSIP RAHASIA";

  const flashOpacity =
    frame < 20
      ? interpolate(Math.sin(frame * 0.9), [-1, 1], [0.05, 0.3])
      : 0.08;

  const decodedCode = scrambleText(codeReveal, frame, 40);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 32,
        backgroundColor: "rgba(15, 6, 10, 0.92)",
        border: `2px solid ${COLORS.crimson}`,
        borderRadius: 16,
        padding: "40px 32px",
        overflow: "hidden",
        boxShadow: `0 0 50px rgba(239, 68, 68, 0.28)`,
      }}
    >
      {/* Red Warning Flash Overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: COLORS.crimson,
          opacity: flashOpacity,
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: "0.22em",
          color: COLORS.crimson,
          textTransform: "uppercase",
        }}
      >
        [ CRITICAL_ARCHIVE_OVERRIDE ]
      </div>

      {/* Main Title */}
      <div
        style={{
          position: "relative",
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: 48,
          fontWeight: 700,
          color: COLORS.slateWhite,
          textAlign: "center",
          letterSpacing: "0.06em",
          textShadow: `0 0 24px ${COLORS.crimson}88`,
        }}
      >
        {title}
      </div>

      {/* Decrypted Code Box */}
      <div
        style={{
          position: "relative",
          width: "100%",
          backgroundColor: "rgba(0, 0, 0, 0.75)",
          border: `1px solid ${COLORS.crimson}88`,
          borderRadius: 10,
          padding: "24px 20px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
            fontSize: 32,
            fontWeight: 800,
            letterSpacing: "0.14em",
            color: COLORS.amber,
          }}
        >
          {decodedCode}
        </div>
      </div>

      {/* Subtitle / Next Episode Teaser */}
      <div
        style={{
          position: "relative",
          fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: "0.14em",
          color: COLORS.slateMuted,
          textAlign: "center",
        }}
      >
        {subtitle}
      </div>
    </div>
  );
};
