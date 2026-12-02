import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS } from "../../theme/tokens";
import type { CharacterActionState } from "../../types/episode";
import { ArsipCharacter } from "./ArsipCharacter";

interface RigProps {
  actionState: CharacterActionState;
  themeColor: string;
}

export const CallerRig: React.FC<RigProps> = ({ actionState, themeColor }) => {
  const frame = useCurrentFrame();

  const isPanic = actionState === "PANIC";
  const isSpeaking = actionState === "SPEAKING";

  const shadowWalkX = Math.sin(frame * 0.06) * 20;
  const handleTurn = Math.sin(frame * 0.22) * 14;
  const redLeakPulse = interpolate(Math.sin(frame * 0.18), [-1, 1], [0.25, 0.78]);

  return (
    <svg viewBox="0 0 880 540" width="100%" height="100%">
      <defs>
        <radialGradient id="sari-phone-glow" cx="34%" cy="52%" r="48%">
          <stop offset="0%" stopColor={themeColor} stopOpacity="0.42" />
          <stop offset="100%" stopColor="#050912" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sari-door-red" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor={COLORS.crimson} stopOpacity="0.55" />
          <stop offset="100%" stopColor="#050912" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Dark Bathroom Background */}
      <rect width="880" height="540" fill="#050A14" />

      {/* Wall Tiles */}
      <g stroke="#111D33" strokeWidth="2" opacity="0.7">
        {[1, 2, 3, 4, 5].map((r) => (
          <line key={`r-${r}`} x1="0" y1={r * 90} x2="585" y2={r * 90} />
        ))}
        {[1, 2, 3, 4, 5, 6].map((c) => (
          <line key={`c-${c}`} x1={c * 95} y1="0" x2={c * 95} y2="540" />
        ))}
      </g>

      {/* Bathroom Door on the Right + Moving Threat Silhouette */}
      <g transform="translate(590, 18)">
        <rect x="0" y="0" width="262" height="522" rx="4" fill="#0A1221" stroke="#1E293B" strokeWidth="4" />
        <rect x="34" y="40" width="194" height="255" rx="6" fill="#170910" stroke="#334155" strokeWidth="3" />
        <rect x="34" y="40" width="194" height="255" rx="6" fill="url(#sari-door-red)" opacity={redLeakPulse} />

        {/* Moving Threat Silhouette Behind Frosted Glass */}
        <g transform={`translate(${130 + shadowWalkX}, 178)`} opacity="0.88">
          <ellipse cx="0" cy="-58" rx="34" ry="40" fill="#030509" />
          <path d="M -72 117 C -68 15, -36 -12, 0 -12 C 36 -12, 68 15, 72 117 Z" fill="#030509" />
        </g>

        {/* Animated Door Handle */}
        <g transform={`translate(26, 338) rotate(${handleTurn})`}>
          <circle cx="0" cy="0" r="10" fill="#475569" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="-4" y="-5" width="42" height="10" rx="5" fill="#94A3B8" stroke="#0F172A" strokeWidth="2.5" />
        </g>

        {/* Red Light Leak Under Door */}
        <rect x="0" y="506" width="262" height="14" fill={COLORS.crimson} opacity={redLeakPulse * 0.8} />
      </g>

      {/* Cyan Smartphone Light Pool */}
      <rect width="880" height="540" fill="url(#sari-phone-glow)" />

      {/* Sari Character Rig */}
      <g transform="translate(275, 345)">
        <ArsipCharacter
          variant="caller"
          mood={isSpeaking ? "speaking" : "panicked"}
          holdingPhone
          sweatDrop
          twitchingEye={isPanic}
          vestAccent={themeColor}
          scale={0.98}
        />
      </g>
    </svg>
  );
};
