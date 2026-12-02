import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS } from "../../theme/tokens";
import type { VisualPayload } from "../../types/episode";

interface CityMapRadarProps {
  payload?: VisualPayload;
  themeColor: string;
}

export const CityMapRadar: React.FC<CityMapRadarProps> = ({
  payload,
  themeColor,
}) => {
  const frame = useCurrentFrame();

  const mapRouteActive = payload?.mapRouteActive ?? false;
  const coordinates = payload?.coordinates ?? "-7.2575° S, 112.7521° E";
  const subtitle = payload?.subtitle ?? "TARGET GPS LOCKED";

  // Pulsing radar ring
  const pulse1 = (frame % 45) / 45;
  const pulse2 = ((frame + 22) % 45) / 45;
  const radarSweepDeg = (frame * 4) % 360;

  // Animated dashed route line when mapRouteActive is true
  const dashOffset = -frame * 4;
  const unitProgress = interpolate(frame, [0, 180], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Unit position along route from (160, 520) -> (340, 420) -> (460, 290)
  const unitX = interpolate(unitProgress, [0, 0.5, 1], [160, 340, 460]);
  const unitY = interpolate(unitProgress, [0, 0.5, 1], [520, 420, 290]);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: COLORS.panelBg,
        border: `1px solid ${themeColor}44`,
        borderRadius: 16,
        padding: 28,
        boxShadow: `inset 0 0 48px rgba(0, 0, 0, 0.75)`,
      }}
    >
      {/* Top Coordinates Bar */}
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
            color: themeColor,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "0.14em",
          }}
        >
          SAT_RADAR // DARMO_SECTOR
        </span>
        <span
          style={{
            color: COLORS.amber,
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: "0.08em",
          }}
        >
          {coordinates}
        </span>
      </div>

      {/* Dark Blueprint Vector Map */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: 580,
          backgroundColor: "#050912",
          border: `1px solid ${themeColor}33`,
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        <svg viewBox="0 0 880 580" width="100%" height="100%">
          {/* City Block Grid & Streets */}
          <g stroke="#17253D" strokeWidth="2" fill="none">
            <line x1="0" y1="110" x2="880" y2="110" />
            <line x1="0" y1="240" x2="880" y2="240" />
            <line x1="0" y1="380" x2="880" y2="380" />
            <line x1="0" y1="490" x2="880" y2="490" />
            <line x1="140" y1="0" x2="140" y2="580" />
            <line x1="320" y1="0" x2="320" y2="580" />
            <line x1="520" y1="0" x2="520" y2="580" />
            <line x1="720" y1="0" x2="720" y2="580" />
            {/* Diagonal Arterial Road */}
            <path d="M 40 560 L 320 380 L 520 240 L 840 60" stroke="#1E3354" strokeWidth="4" />
          </g>

          {/* Building Footprints */}
          <g fill="#0D1729" stroke="#1B2B47" strokeWidth="1.5">
            <rect x="170" y="135" width="120" height="80" rx="4" />
            <rect x="350" y="135" width="140" height="80" rx="4" />
            <rect x="550" y="135" width="135" height="80" rx="4" />
            <rect x="170" y="265" width="120" height="90" rx="4" />
            <rect x="550" y="265" width="140" height="90" rx="4" />
            <rect x="350" y="405" width="140" height="65" rx="4" />
          </g>

          {/* Patrol Route (Active when mapRouteActive = true) */}
          {mapRouteActive && (
            <g>
              <path
                d="M 160 520 L 340 420 L 460 290 L 520 240"
                fill="none"
                stroke={COLORS.emerald}
                strokeWidth="5"
                strokeDasharray="14 10"
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
              />
              {/* Patrol Unit Marker */}
              <circle cx={unitX} cy={unitY} r="10" fill={COLORS.emerald} />
              <circle
                cx={unitX}
                cy={unitY}
                r="20"
                fill="none"
                stroke={COLORS.emerald}
                strokeWidth="2"
                opacity="0.7"
              />
              <text
                x={unitX + 18}
                y={unitY + 6}
                fill={COLORS.emerald}
                fontSize="16"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
              >
                UNIT-04
              </text>
            </g>
          )}

          {/* Target Radar Rings at (520, 240) */}
          <g transform="translate(520, 240)">
            {/* Rotating Radar Sweep */}
            <g transform={`rotate(${radarSweepDeg})`}>
              <path
                d="M 0 0 L 140 -40 A 145 145 0 0 1 140 40 Z"
                fill={`${themeColor}22`}
              />
            </g>

            <circle
              cx="0"
              cy="0"
              r={20 + pulse1 * 120}
              fill="none"
              stroke={COLORS.crimson}
              strokeWidth="2.5"
              opacity={1 - pulse1}
            />
            <circle
              cx="0"
              cy="0"
              r={20 + pulse2 * 120}
              fill="none"
              stroke={COLORS.crimson}
              strokeWidth="2"
              opacity={1 - pulse2}
            />
            <circle cx="0" cy="0" r="46" fill="none" stroke={`${themeColor}55`} strokeWidth="1.5" strokeDasharray="6 4" />
            <circle cx="0" cy="0" r="10" fill={COLORS.crimson} />
          </g>
        </svg>
      </div>

      {/* Bottom Status */}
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
            color: mapRouteActive ? COLORS.emerald : COLORS.slateWhite,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          }}
        >
          {subtitle}
        </span>
        <span
          style={{
            color: COLORS.slateMuted,
            fontSize: 18,
          }}
        >
          {mapRouteActive ? "ROUTE: ACTIVE" : "LOCK: TRIANGULATED"}
        </span>
      </div>
    </div>
  );
};
