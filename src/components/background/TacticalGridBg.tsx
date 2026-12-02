import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../../theme/tokens";

interface TacticalGridBgProps {
  themeColor: string;
}

export const TacticalGridBg: React.FC<TacticalGridBgProps> = ({ themeColor }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();

  // Slow continuous drift for the 40x40 grid
  const offsetX = (frame * 0.35) % 40;
  const offsetY = (frame * 0.5) % 40;

  // Horizontal scanner sweeps top-to-bottom every 4 seconds
  const scanPeriodFrames = fps * 4;
  const scanProgress = (frame % scanPeriodFrames) / scanPeriodFrames;
  const scanY = interpolate(scanProgress, [0, 1], [-20, height + 20]);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.canvasBg, overflow: "hidden" }}>
      {/* Moving SVG 40x40 Micro Grid */}
      <svg
        width="100%"
        height="100%"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <pattern
            id="tactical-grid-pattern"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${offsetX}, ${offsetY})`}
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke={COLORS.gridLine}
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#tactical-grid-pattern)" />
      </svg>

      {/* Dark Edge Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(7,11,20,0) 35%, rgba(3,5,10,0.85) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Subtle Monitor Scanline Overlay */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.6) 0px, rgba(255,255,255,0.6) 1px, transparent 1px, transparent 4px)",
          opacity: 0.04,
          pointerEvents: "none",
        }}
      />

      {/* Horizontal Scanner Line every 4s */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: scanY,
          height: 3,
          background: `linear-gradient(90deg, transparent 0%, ${themeColor} 50%, transparent 100%)`,
          boxShadow: `0 0 24px 4px ${themeColor}`,
          opacity: 0.15,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
