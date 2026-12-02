import React from "react";
import { useCurrentFrame } from "remotion";
import { COLORS } from "../../theme/tokens";
import type { CharacterActionState } from "../../types/episode";
import { ArsipCharacter } from "./ArsipCharacter";

interface RigProps {
  actionState: CharacterActionState;
  themeColor: string;
}

export const OperatorRig: React.FC<RigProps> = ({ actionState, themeColor }) => {
  const frame = useCurrentFrame();

  const isSpeaking = actionState === "SPEAKING";
  const isTyping = actionState === "TYPING";
  const isPanic = actionState === "PANIC";

  return (
    <svg viewBox="0 0 880 540" width="100%" height="100%">
      <defs>
        <radialGradient id="op-screen-aura" cx="50%" cy="62%" r="55%">
          <stop offset="0%" stopColor={themeColor} stopOpacity="0.36" />
          <stop offset="100%" stopColor="#050A14" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Dark 112 Control Room Background */}
      <rect width="880" height="540" fill="#060C18" />
      <rect width="880" height="540" fill="url(#op-screen-aura)" />

      {/* Wall Tactical Screens */}
      <g opacity="0.85">
        <rect x="46" y="42" width="220" height="124" rx="12" fill="#0B162B" stroke={themeColor} strokeWidth="2.5" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const h = 18 + Math.abs(Math.sin(frame * 0.18 + i * 0.8)) * 68;
          return (
            <rect
              key={`eq-${i}`}
              x={68 + i * 30}
              y={144 - h}
              width="18"
              height={h}
              rx="4"
              fill={themeColor}
              opacity="0.8"
            />
          );
        })}

        <rect x="615" y="42" width="215" height="124" rx="12" fill="#0B162B" stroke="#1E3A5F" strokeWidth="2.5" />
        <circle cx="722" cy="104" r="38" fill="none" stroke={COLORS.crimson} strokeWidth="2.5" strokeDasharray="8 6" />
        <circle
          cx="722"
          cy="104"
          r={8 + (frame % 30)}
          fill="none"
          stroke={COLORS.crimson}
          strokeWidth="2"
          opacity={1 - (frame % 30) / 30}
        />
        <circle cx="722" cy="104" r="6" fill={COLORS.crimson} />
      </g>

      {/* Raka Character Rig */}
      <g transform="translate(440, 405)">
        <ArsipCharacter
          variant="operator"
          mood={isSpeaking ? "speaking" : isPanic ? "alert" : "focused"}
          isTyping={isTyping}
          headset
          vestAccent={themeColor}
          scale={1.08}
        />
      </g>

      {/* Foreground Console Desk & Glowing Monitor */}
      <g>
        <rect x="40" y="435" width="800" height="105" rx="10" fill="#0A1426" stroke="#1E3A5F" strokeWidth="3.5" />
        <polygon points="270,435 610,435 585,365 295,365" fill="#0F1E36" stroke={themeColor} strokeWidth="3" />
        <rect x="330" y="454" width="220" height="12" rx="4" fill={themeColor} opacity="0.65" />
      </g>
    </svg>
  );
};
