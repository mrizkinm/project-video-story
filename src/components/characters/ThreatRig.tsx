import React from "react";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../../theme/tokens";
import type { CharacterActionState } from "../../types/episode";

interface RigProps {
  actionState: CharacterActionState;
  themeColor: string;
}

export const ThreatRig: React.FC<RigProps> = ({ actionState }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isApproaching = actionState === "APPROACHING";

  const walkPhase = (frame / fps) * Math.PI * 3.2;
  const legLeft = Math.sin(walkPhase) * 16;
  const legRight = -Math.sin(walkPhase) * 16;
  const stepBob = Math.abs(Math.sin(walkPhase)) * 6;
  const breathY = Math.sin((frame / fps) * Math.PI * 1.4) * 2.5;

  const loomScale = isApproaching
    ? interpolate(frame, [0, 160], [0.88, 1.06], { extrapolateRight: "clamp" })
    : 0.96;

  const reachAngle = Math.sin(frame * 0.1) * 6;
  const glitchX = frame % 38 < 2 ? (random(`gx-${frame}`) - 0.5) * 10 : 0;

  return (
    <svg viewBox="0 0 880 540" width="100%" height="100%">
      {/* Dark Narrow Hallway (Flat 2D) */}
      <rect width="880" height="540" fill="#04070f" />

      {/* Corridor Perspective & Door on Right */}
      <g stroke="#291218" strokeWidth="2.5" fill="none">
        <line x1="0" y1="0" x2="220" y2="95" />
        <line x1="880" y1="0" x2="660" y2="95" />
        <line x1="0" y1="540" x2="220" y2="435" />
        <line x1="880" y1="540" x2="660" y2="435" />
        <rect x="220" y="95" width="440" height="340" fill="#08060b" />
      </g>

      {/* Bathroom Door & Metallic Handle on Right */}
      <g transform="translate(650, 75)">
        <polygon points="0,20 175,-45 175,445 0,360" fill="#0c0910" stroke="#3d1820" strokeWidth="3" />
        <circle cx="32" cy="218" r="10" fill="#64748b" stroke="#0f172a" strokeWidth="2.5" />
        <rect x="26" y="214" width="28" height="8" rx="4" fill="#94a3b8" />
      </g>

      {/* Flat 2D Articulated Stalker Character */}
      <g transform={`translate(${415 + glitchX}, ${315 - stepBob}) scale(${loomScale})`}>
        {/* Flat Ground Shadow */}
        <ellipse cx="0" cy="195" rx="92" ry="13" fill="rgba(0, 0, 0, 0.45)" />

        {/* Articulated Legs */}
        <g transform="translate(0, 30)">
          <g transform={`rotate(${legLeft}, -26, 0)`}>
            <path d="M -42 0 L -46 155 L -16 155 L -12 0 Z" fill="#090c14" />
            <path d="M -52 150 L -8 150 C -4 150 -4 166 -14 166 L -54 166 Z" fill="#05070c" />
          </g>
          <g transform={`rotate(${legRight}, 26, 0)`}>
            <path d="M 12 0 L 16 155 L 46 155 L 42 0 Z" fill="#0d111c" />
            <path d="M 10 150 L 54 150 C 58 150 58 166 48 166 L 8 166 Z" fill="#05070c" />
          </g>
        </g>

        {/* Upper Body + Flat Trench Coat */}
        <g transform={`translate(0, ${breathY})`}>
          <path
            d="M -66 -130 Q -92 -60 -78 15"
            stroke="#0e111b"
            strokeWidth="26"
            strokeLinecap="round"
            fill="none"
          />

          <path
            d="M -68 -144 C -90 -60 -94 35 -82 95 L 82 95 C 94 35 90 -60 68 -144 C 34 -158 -34 -158 -68 -144 Z"
            fill="#141824"
            stroke="#3f1722"
            strokeWidth="3"
          />
          <polygon points="-36,-148 -14,-80 0,-118 14,-80 36,-148" fill="#1c2130" stroke="#2d131b" strokeWidth="2" />
          <line x1="0" y1="-118" x2="0" y2="95" stroke="#06080d" strokeWidth="3.5" />

          {/* Hooded Head */}
          <g transform="translate(0, -206)">
            <path
              d="M -56 -20 C -62 -102 62 -102 56 -20 C 54 22 36 52 0 58 C -36 52 -54 22 -56 -20 Z"
              fill="#191d2b"
              stroke="#4c1d28"
              strokeWidth="3"
            />
            <path
              d="M -38 -18 C -40 20 -24 46 0 50 C 24 46 40 20 38 -18 C 38 -64 -38 -64 -38 -18 Z"
              fill="#09080d"
            />
            <path
              d="M 32 -10 C 34 18 22 38 6 46"
              fill="none"
              stroke={COLORS.crimson}
              strokeWidth="2.5"
              opacity="0.55"
            />
            <path d="M -24 -6 L -8 -2 L -20 2 Z" fill={COLORS.crimson} opacity="0.85" />
            <path d="M 24 -6 L 8 -2 L 20 2 Z" fill={COLORS.crimson} opacity="0.85" />
          </g>

          {/* Articulated Reaching Arm */}
          <g transform={`translate(64, -130) rotate(${reachAngle})`}>
            <path
              d="M 0 0 Q 48 20 82 32"
              stroke="#141824"
              strokeWidth="26"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M 82 32 Q 118 40 148 44"
              stroke="#11141f"
              strokeWidth="22"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="152" cy="44" r="13" fill="#0d0f17" stroke="#4c1d28" strokeWidth="2.5" />
          </g>
        </g>
      </g>
    </svg>
  );
};
