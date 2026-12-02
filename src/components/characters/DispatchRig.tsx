import React from "react";
import { useCurrentFrame } from "remotion";
import { COLORS } from "../../theme/tokens";
import type { CharacterActionState } from "../../types/episode";
import { ArsipCharacter } from "./ArsipCharacter";

interface RigProps {
  actionState: CharacterActionState;
  themeColor: string;
}

export const DispatchRig: React.FC<RigProps> = ({ actionState }) => {
  const frame = useCurrentFrame();

  const isPatrol = actionState === "PATROL";
  const isSpeaking = actionState === "SPEAKING";

  return (
    <svg viewBox="0 0 880 540" width="100%" height="100%">
      {/* Dark Rainy Alley Background */}
      <rect width="880" height="540" fill="#050912" />

      {/* Moving Buildings & Streetlights */}
      <g opacity="0.7">
        {[0, 1, 2, 3].map((i) => {
          const bx = ((i * 290 - frame * 6) % 1160 + 1160) % 1160 - 140;
          return (
            <g key={`bld-${i}`} transform={`translate(${bx}, 60)`}>
              <rect x="0" y="0" width="180" height="390" fill="#0A1324" stroke="#182947" strokeWidth="3" />
              <circle cx="90" cy="40" r="10" fill={COLORS.emerald} opacity="0.5" />
            </g>
          );
        })}
        <rect x="0" y="440" width="880" height="100" fill="#08101E" stroke="#1E3354" strokeWidth="3" />
      </g>

      {/* Rear Flank Unit Member 1 (Left) */}
      <g transform="translate(175, 316)" opacity="0.82">
        <ArsipCharacter
          variant="dispatch"
          mood="determined"
          isWalking={isPatrol}
          holdingFlashlight
          tacticalCap
          isTeamMember
          vestAccent={COLORS.emerald}
          scale={0.76}
        />
      </g>

      {/* Rear Flank Unit Member 2 (Right) */}
      <g transform="translate(615, 316)" opacity="0.82">
        <ArsipCharacter
          variant="dispatch"
          mood="determined"
          isWalking={isPatrol}
          tacticalCap
          isTeamMember
          vestAccent={COLORS.emerald}
          scale={0.76}
        />
      </g>

      {/* Sersan Bima (Lead in Foreground) */}
      <g transform="translate(385, 336)">
        <ArsipCharacter
          variant="dispatch"
          mood={isSpeaking ? "speaking" : "determined"}
          isWalking={isPatrol}
          holdingFlashlight
          tacticalCap
          vestAccent={COLORS.emerald}
          scale={0.96}
        />
      </g>

      {/* Falling Rain Streaks */}
      <g stroke="#94A3B8" strokeWidth="2" opacity="0.32">
        {Array.from({ length: 22 }, (_, i) => {
          const rx = ((i * 83 + frame * 4) % 920) - 20;
          const ry = ((i * 97 + frame * 20) % 580) - 40;
          return <line key={`rn-${i}`} x1={rx} y1={ry} x2={rx - 10} y2={ry + 26} />;
        })}
      </g>
    </svg>
  );
};
