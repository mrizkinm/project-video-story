import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { COLORS } from "../../theme/tokens";
import type { VisualPayload } from "../../types/episode";

interface HookCardProps {
  payload?: VisualPayload;
  themeColor: string;
}

export const HookCard: React.FC<HookCardProps> = ({ payload, themeColor }) => {
  const frame = useCurrentFrame();

  const title = payload?.title ?? "00:00 WIB";
  const subtitle = payload?.subtitle ?? "PANGGILAN DARURAT MASUK";

  // Subtle glitch effect for the first 10 frames
  const isGlitching = frame < 10;
  const glitchX = isGlitching ? (random(`gx-${frame}`) - 0.5) * 18 : 0;
  const glitchY = isGlitching ? (random(`gy-${frame}`) - 0.5) * 8 : 0;
  const rgbSplit = isGlitching ? 5 : 0;

  const badgePulse = interpolate(Math.sin(frame * 0.2), [-1, 1], [0.75, 1]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 32,
        padding: "0 24px",
      }}
    >
      {/* Tactical Frame Tag */}
      <div
        style={{
          fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
          fontSize: 20,
          fontWeight: 700,
          letterSpacing: "0.24em",
          color: themeColor,
          textTransform: "uppercase",
          opacity: 0.85,
        }}
      >
        [ INCOMING_TRANSMISSION // 112 ]
      </div>

      {/* Giant 110px Monospace Time/Number with Glitch */}
      <div
        style={{
          position: "relative",
          transform: `translate(${glitchX}px, ${glitchY}px)`,
        }}
      >
        {isGlitching && (
          <>
            <div
              style={{
                position: "absolute",
                inset: 0,
                fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
                fontSize: 110,
                fontWeight: 800,
                color: COLORS.crimson,
                transform: `translate(${rgbSplit}px, -2px)`,
                opacity: 0.65,
                whiteSpace: "nowrap",
              }}
            >
              {title}
            </div>
            <div
              style={{
                position: "absolute",
                inset: 0,
                fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
                fontSize: 110,
                fontWeight: 800,
                color: themeColor,
                transform: `translate(${-rgbSplit}px, 2px)`,
                opacity: 0.65,
                whiteSpace: "nowrap",
              }}
            >
              {title}
            </div>
          </>
        )}

        <div
          style={{
            position: "relative",
            fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
            fontSize: 110,
            fontWeight: 800,
            color: COLORS.slateWhite,
            letterSpacing: "0.04em",
            textShadow: `0 0 32px ${themeColor}88, 0 6px 20px rgba(0,0,0,0.9)`,
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </div>
      </div>

      {/* Glowing Warning Badge */}
      <div
        style={{
          opacity: badgePulse,
          backgroundColor: "rgba(239, 68, 68, 0.14)",
          border: `2px solid ${COLORS.crimson}`,
          borderRadius: 8,
          padding: "14px 32px",
          boxShadow: `0 0 28px rgba(239, 68, 68, 0.35)`,
        }}
      >
        <span
          style={{
            fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: COLORS.amber,
            textTransform: "uppercase",
          }}
        >
          ▲ {subtitle}
        </span>
      </div>
    </div>
  );
};
