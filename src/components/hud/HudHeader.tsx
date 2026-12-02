import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SAFE_ZONE, SIGNAL_COLORS } from "../../theme/tokens";
import type { SignalStrength } from "../../types/episode";

interface HudHeaderProps {
  caseNumber: string;
  locationName: string;
  startTimeClock: string;
  signalStrength: SignalStrength;
  themeColor: string;
  hudMode?: "LIVE" | "PLAYBACK";
  archiveDateLabel?: string;
}

const formatSimulatedClock = (startClock: string, elapsedSeconds: number): string => {
  const parts = startClock.split(":");
  const baseHours = Number.parseInt(parts[0] ?? "0", 10) || 0;
  const baseMinutes = Number.parseInt(parts[1] ?? "0", 10) || 0;
  const totalSeconds = baseHours * 3600 + baseMinutes * 60 + Math.floor(elapsedSeconds);

  const hh = Math.floor((totalSeconds / 3600) % 24)
    .toString()
    .padStart(2, "0");
  const mm = Math.floor((totalSeconds % 3600) / 60)
    .toString()
    .padStart(2, "0");
  const ss = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, "0");

  return `${hh}:${mm}:${ss}`;
};

const SIGNAL_LEVELS: Record<SignalStrength, number> = {
  STRONG: 4,
  WEAK: 2,
  CRITICAL: 1,
};

export const HudHeader: React.FC<HudHeaderProps> = ({
  caseNumber,
  locationName,
  startTimeClock,
  signalStrength,
  themeColor,
  hudMode = "LIVE",
  archiveDateLabel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const elapsedSeconds = frame / fps;
  const clockDisplay = formatSimulatedClock(startTimeClock, elapsedSeconds);

  // Blink REC/PLAYBACK indicator every 15 frames
  const recVisible = Math.floor(frame / 15) % 2 === 0;
  const isPlayback = hudMode === "PLAYBACK";

  const activeBars = SIGNAL_LEVELS[signalStrength];
  const signalColor = SIGNAL_COLORS[signalStrength];
  const criticalBlink =
    signalStrength === "CRITICAL" ? (Math.floor(frame / 10) % 2 === 0 ? 1 : 0.35) : 1;

  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_ZONE.top,
        left: SAFE_ZONE.horizontal,
        right: SAFE_ZONE.horizontal,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
        zIndex: 20,
      }}
    >
      {/* Top Status Row */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1px solid ${themeColor}40`,
          paddingBottom: 12,
        }}
      >
        {/* Left: REC / PLAYBACK + Case Number */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              backgroundColor: isPlayback
                ? "rgba(250, 204, 21, 0.14)"
                : "rgba(239, 68, 68, 0.14)",
              border: isPlayback
                ? "1px solid rgba(250, 204, 21, 0.55)"
                : "1px solid rgba(239, 68, 68, 0.5)",
              padding: "4px 10px",
              borderRadius: 4,
            }}
          >
            {isPlayback ? (
              <span
                style={{
                  color: COLORS.amber,
                  fontSize: 16,
                  opacity: recVisible ? 1 : 0.35,
                }}
              >
                ▶
              </span>
            ) : (
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  backgroundColor: COLORS.crimson,
                  opacity: recVisible ? 1 : 0.15,
                  boxShadow: recVisible ? `0 0 10px ${COLORS.crimson}` : "none",
                }}
              />
            )}
            <span
              style={{
                color: isPlayback ? COLORS.amber : COLORS.crimson,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: "0.14em",
              }}
            >
              {isPlayback ? "PLAYBACK" : "REC"}
            </span>
          </div>

          <span
            style={{
              fontFamily: '"Chakra Petch", sans-serif',
              color: COLORS.slateWhite,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: "0.12em",
            }}
          >
            ARSIP 112 <span style={{ color: themeColor }}>•</span> {caseNumber}
          </span>
        </div>

        {/* Right: Simulated Clock + 4-level Signal Bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <span
            style={{
              color: themeColor,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.12em",
            }}
          >
            {clockDisplay}
          </span>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 4,
              height: 22,
              opacity: criticalBlink,
            }}
          >
            {[1, 2, 3, 4].map((bar) => {
              const isActive = bar <= activeBars;
              return (
                <div
                  key={bar}
                  style={{
                    width: 6,
                    height: 6 + bar * 4,
                    borderRadius: 2,
                    backgroundColor: isActive ? signalColor : "rgba(148, 163, 184, 0.25)",
                    boxShadow: isActive ? `0 0 8px ${signalColor}80` : "none",
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Sub-bar: Location Name */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span
          style={{
            color: isPlayback ? COLORS.amber : COLORS.slateMuted,
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          {isPlayback && archiveDateLabel ? `${archiveDateLabel} • ` : "LOC // "}
          {locationName}
        </span>
        <span
          style={{
            color: signalColor,
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: "0.12em",
          }}
        >
          SIG: {signalStrength}
        </span>
      </div>
    </div>
  );
};
