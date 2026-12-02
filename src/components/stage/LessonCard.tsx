import React from "react";
import { COLORS } from "../../theme/tokens";
import type { VisualPayload } from "../../types/episode";

interface LessonCardProps {
  payload?: VisualPayload;
}

export const LessonCard: React.FC<LessonCardProps> = ({ payload }) => {
  const lessonNumber = payload?.lessonNumber ?? "PRINSIP 112 #01";
  const lessonTitle = payload?.lessonTitle ?? "PROTOKOL DARURAT";
  const lessonBody = payload?.lessonBody ?? "";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: 16,
      }}
    >
      {/* Outer Double Border */}
      <div
        style={{
          width: "100%",
          border: `2px solid ${COLORS.amber}`,
          borderRadius: 16,
          padding: 10,
          backgroundColor: "rgba(250, 204, 21, 0.05)",
          boxShadow: "0 0 40px rgba(250, 204, 21, 0.15)",
        }}
      >
        {/* Inner Tactical Frame */}
        <div
          style={{
            border: `1px solid ${COLORS.amber}88`,
            borderRadius: 10,
            padding: "48px 40px",
            backgroundColor: "rgba(7, 11, 20, 0.92)",
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          <div
            style={{
              display: "inline-block",
              alignSelf: "flex-start",
              backgroundColor: "rgba(250, 204, 21, 0.15)",
              border: `1px solid ${COLORS.amber}`,
              borderRadius: 6,
              padding: "6px 16px",
              fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: COLORS.amber,
            }}
          >
            {lessonNumber}
          </div>

          <div
            style={{
              fontFamily: '"Chakra Petch", sans-serif',
              fontSize: 44,
              fontWeight: 700,
              lineHeight: 1.15,
              color: COLORS.slateWhite,
              textTransform: "uppercase",
              letterSpacing: "0.04em",
            }}
          >
            {lessonTitle}
          </div>

          <div
            style={{
              height: 2,
              width: "100%",
              background: `linear-gradient(90deg, ${COLORS.amber} 0%, transparent 100%)`,
            }}
          />

          <div
            style={{
              fontFamily: '"Space Grotesk", sans-serif',
              fontSize: 30,
              fontWeight: 500,
              lineHeight: 1.5,
              color: "#E2E8F0",
            }}
          >
            {lessonBody}
          </div>
        </div>
      </div>
    </div>
  );
};
