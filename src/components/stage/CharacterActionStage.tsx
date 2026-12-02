import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { COLORS, SPEAKER_COLORS } from "../../theme/tokens";
import type { SceneItem } from "../../types/episode";
import { ArsipCharacter } from "../characters/ArsipCharacter";
import { CallerRig } from "../characters/CallerRig";
import { DispatchRig } from "../characters/DispatchRig";
import { OperatorRig } from "../characters/OperatorRig";
import { ThreatRig } from "../characters/ThreatRig";

interface CharacterActionStageProps {
  scene: SceneItem;
  themeColor: string;
}

export const CharacterActionStage: React.FC<CharacterActionStageProps> = ({
  scene,
  themeColor,
}) => {
  const frame = useCurrentFrame();

  const payload = scene.visualPayload;
  const character = payload?.character ?? "OPERATOR";
  const actionState = payload?.actionState ?? "IDLE";
  const miniHud = payload?.miniHud ?? "NONE";
  const accentColor = SPEAKER_COLORS[scene.speaker];

  // Subtle camera zoom & shake for tension
  const camZoom = interpolate(frame, [0, 180], [1, 1.06], {
    extrapolateRight: "clamp",
  });
  const shakeAmount =
    actionState === "PANIC" || actionState === "APPROACHING" ? 2.5 : 0.6;
  const camX = (random(`cx-${frame}`) - 0.5) * shakeAmount;
  const camY = (random(`cy-${frame}`) - 0.5) * shakeAmount;

  const renderRig = () => {
    switch (character) {
      case "OPERATOR":
        return <OperatorRig actionState={actionState} themeColor={themeColor} />;
      case "CALLER":
        return <CallerRig actionState={actionState} themeColor={themeColor} />;
      case "DISPATCH":
        return <DispatchRig actionState={actionState} themeColor={themeColor} />;
      case "THREAT":
        return <ThreatRig actionState={actionState} themeColor={themeColor} />;
      default:
        return <OperatorRig actionState={actionState} themeColor={themeColor} />;
    }
  };

  const hasMiniHud = miniHud !== "NONE";
  const showOperatorPip = character !== "OPERATOR";
  const isVoiceActive = actionState === "SPEAKING" || actionState === "PANIC";
  const voicePulse = isVoiceActive
    ? 0.45 + Math.abs(Math.sin(frame * 0.35)) * 0.55
    : 0.35;
  const lineStatusLabel =
    character === "DISPATCH"
      ? "UNIT_LINK"
      : payload?.signalStrength === "CRITICAL"
        ? "TRACE_ACTIVE"
        : "ENCRYPTED_LINE";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 16,
        backgroundColor: COLORS.panelBg,
        border: `1.5px solid ${accentColor}`,
        borderRadius: 16,
        padding: 20,
        boxShadow: `inset 0 0 48px rgba(0, 0, 0, 0.8), 0 0 ${isVoiceActive ? 36 : 20}px ${accentColor}${isVoiceActive ? "33" : "1A"}`,
      }}
    >
      {/* Top Feed Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
        }}
      >
        <span
          style={{
            color: accentColor,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          ● CAM_FEED // {scene.speakerLabel}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              color: themeColor,
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: "0.1em",
              opacity: voicePulse,
            }}
          >
            {lineStatusLabel}
          </span>
          <span
            style={{
              color: COLORS.slateMuted,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.12em",
              border: `1px solid ${accentColor}44`,
              padding: "3px 10px",
              borderRadius: 4,
            }}
          >
            {actionState}
          </span>
        </div>
      </div>

      {/* Main Rigged Character Viewport */}
      <div
        style={{
          position: "relative",
          width: "100%",
          flex: hasMiniHud ? "1 1 68%" : "1 1 100%",
          borderRadius: 10,
          overflow: "hidden",
          border: `1px solid ${accentColor}33`,
          backgroundColor: "#040811",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            transform: `translate(${camX}px, ${camY}px) scale(${camZoom})`,
          }}
        >
          {renderRig()}
        </div>

        {/* Optional Scene Title Overlay Badge */}
        {payload?.title && (
          <div
            style={{
              position: "absolute",
              top: 14,
              left: 14,
              backgroundColor: "rgba(7, 11, 20, 0.82)",
              border: `1px solid ${accentColor}88`,
              borderRadius: 6,
              padding: "6px 14px",
              fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
              fontSize: 18,
              fontWeight: 700,
              color: COLORS.slateWhite,
              letterSpacing: "0.1em",
            }}
          >
            {payload.title}
          </div>
        )}

        {/* Operator #07 Live PIP Box when viewing external feeds */}
        {showOperatorPip && (
          <div
            style={{
              position: "absolute",
              top: 14,
              right: 14,
              width: 152,
              height: 126,
              backgroundColor: "rgba(6, 12, 24, 0.9)",
              border: `1.5px solid ${themeColor}AA`,
              borderRadius: 8,
              overflow: "hidden",
              boxShadow: "0 8px 20px rgba(0, 0, 0, 0.75)",
            }}
          >
            <div
              style={{
                backgroundColor: "rgba(15, 23, 42, 0.9)",
                borderBottom: `1px solid ${themeColor}44`,
                padding: "3px 8px",
                fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
                fontSize: 11,
                fontWeight: 700,
                color: themeColor,
                letterSpacing: "0.1em",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span>OP-07 // LIVE</span>
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  backgroundColor: COLORS.emerald,
                }}
              />
            </div>
            <svg viewBox="-120 -310 240 240" width="100%" height="104">
              <ArsipCharacter
                variant="operator"
                mood={payload?.signalStrength === "CRITICAL" ? "alert" : "focused"}
                headset
                vestAccent={themeColor}
                scale={0.85}
              />
            </svg>
          </div>
        )}
      </div>

      {/* Optional Mini-HUD Strip (Hybrid Opsi C) */}
      {hasMiniHud && (
        <div
          style={{
            height: 165,
            backgroundColor: "#050912",
            border: `1px solid ${themeColor}33`,
            borderRadius: 10,
            padding: "12px 18px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
          }}
        >
          {miniHud === "WAVEFORM" && (
            <>
              <div
                style={{
                  fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
                  color: accentColor,
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  minWidth: 160,
                }}
              >
                AUDIO_LINK
                <div style={{ color: COLORS.slateMuted, fontSize: 14, marginTop: 4 }}>
                  {payload?.subtitle ?? "LIVE CHANNEL"}
                </div>
              </div>
              <div
                style={{
                  flex: 1,
                  height: 110,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                {Array.from({ length: 28 }, (_, i) => {
                  const amp =
                    0.2 +
                    Math.abs(Math.sin(frame * 0.28 + i * 0.45)) * 0.8;
                  return (
                    <div
                      key={i}
                      style={{
                        width: 9,
                        height: Math.round(amp * 96),
                        borderRadius: 4,
                        backgroundColor: accentColor,
                        opacity: 0.7 + amp * 0.3,
                      }}
                    />
                  );
                })}
              </div>
            </>
          )}

          {miniHud === "RADAR" && (
            <>
              <div
                style={{
                  fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
                  flex: 1,
                }}
              >
                <div style={{ color: themeColor, fontSize: 16, fontWeight: 700 }}>
                  GPS_LOCK // {payload?.coordinates ?? "-7.2575° S, 112.7521° E"}
                </div>
                <div style={{ color: COLORS.slateWhite, fontSize: 18, marginTop: 6, fontWeight: 700 }}>
                  {payload?.subtitle ?? "TARGET TERKUNCI"}
                </div>
              </div>
              <svg viewBox="0 0 180 120" width="180" height="120">
                <rect width="180" height="120" rx="6" fill="#081020" stroke="#1E3354" />
                <line x1="0" y1="60" x2="180" y2="60" stroke="#16243D" />
                <line x1="90" y1="0" x2="90" y2="120" stroke="#16243D" />
                {payload?.mapRouteActive && (
                  <line
                    x1="25"
                    y1="100"
                    x2="115"
                    y2="52"
                    stroke={COLORS.emerald}
                    strokeWidth="3"
                    strokeDasharray="6 4"
                    strokeDashoffset={-frame * 2}
                  />
                )}
                <circle
                  cx="115"
                  cy="52"
                  r={6 + (frame % 24)}
                  fill="none"
                  stroke={COLORS.crimson}
                  strokeWidth="1.5"
                  opacity={1 - (frame % 24) / 24}
                />
                <circle cx="115" cy="52" r="5" fill={COLORS.crimson} />
              </svg>
            </>
          )}

          {miniHud === "FLOORPLAN" && (
            <>
              <div
                style={{
                  fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
                  flex: 1,
                }}
              >
                <div style={{ color: COLORS.crimson, fontSize: 16, fontWeight: 700 }}>
                  {payload?.title ?? "ANOMALI AUDIO TERDETEKSI"}
                </div>
                <div style={{ color: COLORS.slateWhite, fontSize: 18, marginTop: 6, fontWeight: 700 }}>
                  {payload?.subtitle ?? "2 SUMBER SUARA"}
                </div>
              </div>
              <svg viewBox="0 0 180 120" width="180" height="120">
                <rect x="12" y="12" width="156" height="96" fill="#081020" stroke="#3B557D" strokeWidth="2" />
                <line x1="80" y1="12" x2="80" y2="108" stroke="#3B557D" strokeWidth="2" />
                <circle cx="46" cy="55" r="6" fill={COLORS.amber} />
                <circle
                  cx="115"
                  cy="60"
                  r={6 + (frame % 20)}
                  fill="none"
                  stroke={COLORS.crimson}
                  strokeWidth="1.5"
                  opacity={1 - (frame % 20) / 20}
                />
                <circle cx="115" cy="60" r="6" fill={COLORS.crimson} />
              </svg>
            </>
          )}
        </div>
      )}
    </div>
  );
};
