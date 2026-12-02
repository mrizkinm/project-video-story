import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS } from "../../theme/tokens";
import type { VisualPayload } from "../../types/episode";

interface CustomSvgStageProps {
  payload?: VisualPayload;
  themeColor: string;
}

export const CustomSvgStage: React.FC<CustomSvgStageProps> = ({
  payload,
  themeColor,
}) => {
  const frame = useCurrentFrame();

  const customSvgPath = payload?.customSvgPath;
  const mode = payload?.svgAnimationMode ?? "PULSE";

  let transform = "scale(1)";
  if (mode === "ZOOM_IN") {
    const scale = interpolate(frame, [0, 180], [1, 1.15], {
      extrapolateRight: "clamp",
    });
    transform = `scale(${scale})`;
  } else if (mode === "PULSE") {
    const scale = 1 + Math.sin(frame * 0.1) * 0.03;
    transform = `scale(${scale})`;
  } else if (mode === "SCAN") {
    const translateY = Math.sin(frame * 0.08) * 12;
    transform = `translateY(${translateY}px)`;
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: COLORS.panelBg,
        border: `1px solid ${themeColor}55`,
        borderRadius: 16,
        padding: 28,
        boxShadow: "inset 0 0 48px rgba(0,0,0,0.75)",
      }}
    >
      {/* Monitor Header */}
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
          VISUAL_FEED // {mode}
        </span>
        {payload?.title && (
          <span
            style={{
              color: COLORS.slateWhite,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.08em",
            }}
          >
            {payload.title}
          </span>
        )}
      </div>

      {/* SVG Viewport */}
      <div
        style={{
          width: "100%",
          height: 580,
          backgroundColor: "#050912",
          border: `1px solid ${themeColor}33`,
          borderRadius: 10,
          overflow: "hidden",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {customSvgPath ? (
          <Img
            src={staticFile(customSvgPath)}
            style={{
              width: "90%",
              height: "90%",
              objectFit: "contain",
              transform,
            }}
          />
        ) : (
          <div
            style={{
              fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
              color: COLORS.slateMuted,
              fontSize: 22,
            }}
          >
            [ NO CUSTOM_SVG_PATH PROVIDED ]
          </div>
        )}
      </div>

      {/* Footer Subtitle */}
      <div
        style={{
          fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
          color: COLORS.slateMuted,
          fontSize: 20,
          textAlign: "center",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
        }}
      >
        {payload?.subtitle ?? "ARSIP VISUAL TERVERIFIKASI"}
      </div>
    </div>
  );
};
