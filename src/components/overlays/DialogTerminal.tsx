import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS, SAFE_ZONE, SPEAKER_COLORS } from "../../theme/tokens";
import type { SpeakerRole } from "../../types/episode";

interface DialogTerminalProps {
  speaker: SpeakerRole;
  speakerLabel: string;
  dialogBoxText?: string;
}

export const DialogTerminal: React.FC<DialogTerminalProps> = ({
  speaker,
  speakerLabel,
  dialogBoxText,
}) => {
  const frame = useCurrentFrame();

  if (!dialogBoxText || dialogBoxText.trim().length === 0) {
    return null;
  }

  const accentColor = SPEAKER_COLORS[speaker];

  // Fast typewriter effect over the first 15 frames of the scene
  const visibleChars = Math.floor(
    interpolate(frame, [0, 15], [0, dialogBoxText.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const displayedText = dialogBoxText.slice(0, visibleChars);
  const boxOpacity = interpolate(frame, [0, 5], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: SAFE_ZONE.dialogBottom,
        left: SAFE_ZONE.horizontal,
        right: SAFE_ZONE.horizontal,
        opacity: boxOpacity,
        zIndex: 25,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(7, 11, 20, 0.88)",
          borderLeft: `6px solid ${accentColor}`,
          borderTop: "1px solid rgba(148, 163, 184, 0.2)",
          borderRight: "1px solid rgba(148, 163, 184, 0.2)",
          borderBottom: "1px solid rgba(148, 163, 184, 0.2)",
          borderRadius: "0 8px 8px 0",
          padding: "18px 24px",
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.75)",
          backdropFilter: "blur(6px)",
        }}
      >
        <div
          style={{
            fontFamily: '"Chakra Petch", sans-serif',
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: accentColor,
            marginBottom: 8,
            textTransform: "uppercase",
          }}
        >
          {speakerLabel}
        </div>
        <div
          style={{
            fontFamily: '"Space Grotesk", sans-serif',
            fontSize: 30,
            fontWeight: 600,
            lineHeight: 1.38,
            color: COLORS.slateWhite,
          }}
        >
          {displayedText}
          {visibleChars < dialogBoxText.length && (
            <span
              style={{
                display: "inline-block",
                width: 10,
                height: 26,
                backgroundColor: accentColor,
                marginLeft: 4,
                verticalAlign: "middle",
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
