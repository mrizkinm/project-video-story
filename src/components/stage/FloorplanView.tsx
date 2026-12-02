import React from "react";
import { useCurrentFrame } from "remotion";
import { COLORS } from "../../theme/tokens";
import type { VisualPayload } from "../../types/episode";

interface FloorplanViewProps {
  payload?: VisualPayload;
  themeColor: string;
}

export const FloorplanView: React.FC<FloorplanViewProps> = ({
  payload,
  themeColor,
}) => {
  const frame = useCurrentFrame();

  const title = payload?.title ?? "ANOMALI AUDIO TERDETEKSI";
  const subtitle = payload?.subtitle ?? "2 SUMBER SUARA DI DALAM RUANGAN";

  const wave1 = (frame % 40) / 40;
  const wave2 = ((frame + 20) % 40) / 40;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: COLORS.panelBg,
        border: `1px solid ${COLORS.crimson}55`,
        borderRadius: 16,
        padding: 28,
        boxShadow: "inset 0 0 48px rgba(0,0,0,0.75)",
      }}
    >
      {/* Header */}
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
            color: COLORS.crimson,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.12em",
          }}
        >
          ▲ {title}
        </span>
        <span style={{ color: themeColor, fontSize: 18 }}>ACOUSTIC_SCAN_2D</span>
      </div>

      {/* 2D Architectural Floorplan */}
      <div
        style={{
          width: "100%",
          height: 580,
          backgroundColor: "#050912",
          border: "1px solid rgba(148, 163, 184, 0.25)",
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        <svg viewBox="0 0 880 580" width="100%" height="100%">
          {/* Outer Walls */}
          <rect
            x="90"
            y="60"
            width="700"
            height="460"
            fill="#0A1220"
            stroke="#3B557D"
            strokeWidth="5"
          />

          {/* Interior Partition Walls */}
          <g stroke="#3B557D" strokeWidth="4" fill="none">
            {/* Bathroom / Corner Room */}
            <line x1="90" y1="270" x2="350" y2="270" />
            <line x1="350" y1="60" x2="350" y2="200" />
            {/* Doorway Gap between y=200 and y=260 */}
            <line x1="560" y1="60" x2="560" y2="520" />
            <line x1="560" y1="310" x2="790" y2="310" />
          </g>

          {/* Room Labels */}
          <g
            fill="#64748B"
            fontFamily="JetBrains Mono, monospace"
            fontSize="16"
            fontWeight="700"
          >
            <text x="115" y="95">
              KAMAR MANDI
            </text>
            <text x="380" y="95">
              KORIDOR
            </text>
            <text x="590" y="95">
              RUANG TAMU
            </text>
            <text x="115" y="310">
              KAMAR TIDUR
            </text>
          </g>

          {/* Victim Dot (Amber) inside Bathroom */}
          <g transform="translate(210, 170)">
            <circle
              cx="0"
              cy="0"
              r={14 + wave1 * 56}
              fill="none"
              stroke={COLORS.amber}
              strokeWidth="2"
              opacity={1 - wave1}
            />
            <circle cx="0" cy="0" r="12" fill={COLORS.amber} />
            <text
              x="20"
              y="5"
              fill={COLORS.amber}
              fontSize="16"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
            >
              KORBAN
            </text>
          </g>

          {/* Anomaly / Threat Dot (Crimson) outside Door */}
          <g transform="translate(450, 235)">
            <circle
              cx="0"
              cy="0"
              r={16 + wave1 * 90}
              fill="none"
              stroke={COLORS.crimson}
              strokeWidth="2.5"
              opacity={1 - wave1}
            />
            <circle
              cx="0"
              cy="0"
              r={16 + wave2 * 90}
              fill="none"
              stroke={COLORS.crimson}
              strokeWidth="2"
              opacity={1 - wave2}
            />
            <circle cx="0" cy="0" r="13" fill={COLORS.crimson} />
            <text
              x="22"
              y="6"
              fill={COLORS.crimson}
              fontSize="16"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
            >
              ANOMALI
            </text>
          </g>
        </svg>
      </div>

      {/* Footer Subtitle */}
      <div
        style={{
          fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
          color: COLORS.slateWhite,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: "0.1em",
          textAlign: "center",
        }}
      >
        {subtitle}
      </div>
    </div>
  );
};
