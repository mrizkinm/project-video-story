import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type ArsipMood =
  | "focused"
  | "speaking"
  | "panicked"
  | "alert"
  | "determined";

export type ArsipRoleVariant = "operator" | "caller" | "dispatch";

export interface ArsipCharacterProps {
  variant: ArsipRoleVariant;
  mood?: ArsipMood;
  holdingPhone?: boolean;
  holdingFlashlight?: boolean;
  isWalking?: boolean;
  isTyping?: boolean;
  sweatDrop?: boolean;
  twitchingEye?: boolean;
  headset?: boolean;
  tacticalCap?: boolean;
  isTeamMember?: boolean;
  vestAccent?: string;
  flipX?: boolean;
  scale?: number;
}

export const ArsipCharacter: React.FC<ArsipCharacterProps> = ({
  variant,
  mood = "focused",
  holdingPhone = false,
  holdingFlashlight = false,
  isWalking = false,
  isTyping = false,
  sweatDrop = false,
  twitchingEye = false,
  headset = false,
  tacticalCap = false,
  isTeamMember = false,
  vestAccent = "#38BDF8",
  flipX = false,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isPanic = mood === "panicked" || mood === "alert";
  const isSpeaking = mood === "speaking";

  // 1. Natural Breathing Motion
  const breathFreq = isPanic ? 2.4 : 1.5;
  const breathY = interpolate(
    Math.sin((frame / fps) * Math.PI * breathFreq),
    [-1, 1],
    [-3.5, 3.5]
  );

  // 2. Walking Cycle
  const walkSpeed = 6.2;
  const walkCycle = isWalking ? Math.sin((frame / fps) * Math.PI * walkSpeed) : 0;
  const legAngleLeft = walkCycle * 24;
  const legAngleRight = -walkCycle * 24;
  const walkBobY = isWalking
    ? Math.abs(Math.sin((frame / fps) * Math.PI * walkSpeed)) * -14
    : 0;
  const armSwingLeft = isWalking ? -walkCycle * 20 : 0;
  const armSwingRight = isWalking ? walkCycle * 20 : 0;

  // 3. Eye Blinking (~3.5s)
  const blinkCycle = frame % 105;
  const isBlinking = blinkCycle >= 99 && blinkCycle <= 104;

  // 4. Head Tilt & Hover
  const headTilt =
    mood === "panicked"
      ? Math.sin(frame * 0.14) * 3 + 4
      : mood === "alert"
        ? -4
        : mood === "determined"
          ? -3
          : 0;

  const hoverY = isWalking
    ? 0
    : interpolate(Math.sin((frame / fps) * Math.PI * 1.0), [-1, 1], [-2, 2]);

  // 5. Typing / Speaking
  const typingLeftY = isTyping ? Math.sin(frame * 0.55) * 8 : 0;
  const typingRightY = isTyping ? Math.cos(frame * 0.55) * 8 : 0;
  const mouthOpenRy = isSpeaking
    ? interpolate(Math.abs(Math.sin(frame * 0.48)), [0, 1], [3, 10])
    : 2.5;

  // 6. Eyelid Twitch
  const twitchCycle = frame % 22;
  const isSpasming = twitchingEye && twitchCycle < 14;
  const squintAmount = isSpasming
    ? Math.max(0, Math.sin(frame * 3.75)) * 2.8
    : 0;

  // Pure 2D Flat Muted Night Palette per Character
  const skinColor =
    variant === "caller"
      ? "#c9977b"
      : variant === "dispatch"
        ? "#a3704d"
        : "#bd8b68";
  const skinStroke =
    variant === "caller"
      ? "#96664c"
      : variant === "dispatch"
        ? "#73472b"
        : "#8c5f40";

  const shirtColor =
    variant === "caller"
      ? "#6b132b"
      : variant === "dispatch"
        ? isTeamMember
          ? "#1e293b"
          : "#14532d"
        : "#1e3a5f";
  const shirtDark =
    variant === "caller"
      ? "#3b0716"
      : variant === "dispatch"
        ? isTeamMember
          ? "#0f172a"
          : "#052e16"
        : "#0f172a";

  const hairColor =
    variant === "caller"
      ? "#26120e"
      : variant === "dispatch"
        ? "#0f172a"
        : "#131322";
  const hairDark =
    variant === "caller"
      ? "#140907"
      : variant === "dispatch"
        ? "#020617"
        : "#080812";
  const hairHighlight =
    variant === "caller"
      ? "#6b382e"
      : variant === "dispatch"
        ? "#334155"
        : "#3730a3";

  const pantsColor = variant === "caller" ? "#1e293b" : "#141d2e";

  // Unique Face Jawline Paths
  const facePath =
    variant === "caller"
      ? "M -46 -28 C -48 20 -28 54 0 58 C 28 54 48 20 46 -28 C 46 -84 -46 -84 -46 -28 Z"
      : variant === "dispatch"
        ? "M -54 -30 C -55 18 -40 56 0 64 C 40 56 55 18 54 -30 C 54 -90 -54 -90 -54 -30 Z"
        : "M -50 -30 C -52 22 -32 58 0 63 C 32 58 52 22 50 -30 C 50 -88 -50 -88 -50 -30 Z";

  return (
    <g transform={`scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Flat Ground Shadow */}
      <ellipse
        cx="0"
        cy="200"
        rx={92 + (isWalking ? 14 : 0)}
        ry="13"
        fill="rgba(0, 0, 0, 0.38)"
      />

      {/* 1. LEGS */}
      <g transform="translate(0, 15)">
        <g transform={`rotate(${legAngleLeft}, -30, 0)`}>
          <path d="M -45 0 L -49 175 L -18 175 L -14 0 Z" fill={pantsColor} />
          <g transform="translate(-60, 170)">
            <path d="M 0 20 L 52 20 C 60 20 58 6 45 6 L 10 6 Z" fill={shirtDark} />
            <rect x="0" y="19" width="54" height="9" rx="3.5" fill="#94a3b8" />
          </g>
        </g>

        <g transform={`rotate(${legAngleRight}, 30, 0)`}>
          <path d="M 14 0 L 18 175 L 49 175 L 45 0 Z" fill={pantsColor} />
          <g transform="translate(15, 170)">
            <path d="M 0 6 L 35 6 C 48 6 46 20 55 20 L 0 20 Z" fill={shirtDark} />
            <rect x="-3" y="19" width="60" height="9" rx="3.5" fill="#94a3b8" />
          </g>
        </g>
      </g>

      {/* 2. UPPER BODY & HEAD */}
      <g transform={`translate(0, ${breathY + walkBobY + hoverY})`}>
        {/* Neck */}
        <rect
          x={variant === "caller" ? -13 : -16}
          y="-190"
          width={variant === "caller" ? 26 : 32}
          height="46"
          rx="7"
          fill={skinColor}
        />
        <ellipse cx="0" cy="-154" rx="18" ry="5" fill="rgba(0, 0, 0, 0.18)" />

        {/* Torso / Outfit (Flat 2D) */}
        {variant === "caller" ? (
          <g>
            <path
              d="M -60 -148 C -72 -80 -62 0 -46 30 L 46 30 C 62 0 72 -80 60 -148 C 32 -158 -32 -158 -60 -148 Z"
              fill={shirtColor}
              stroke={shirtDark}
              strokeWidth="4"
            />
            <path d="M -24 -152 Q 0 -132 24 -152" stroke="#fda4af" strokeWidth="5" strokeLinecap="round" fill="none" />
          </g>
        ) : variant === "operator" ? (
          <g>
            <path
              d="M -70 -148 C -84 -80 -72 0 -54 30 L 54 30 C 72 0 84 -80 70 -148 C 36 -162 -36 -162 -70 -148 Z"
              fill={shirtColor}
              stroke={shirtDark}
              strokeWidth="4"
            />
            <line x1="0" y1="-140" x2="0" y2="28" stroke="#38bdf8" strokeWidth="3" opacity="0.55" />
            <path d="M -28 -156 L -12 -136 L 0 -144 L 12 -136 L 28 -156" stroke="#38bdf8" strokeWidth="4" fill="none" strokeLinejoin="round" />
            <rect x="22" y="-114" width="26" height="12" rx="3" fill="#38bdf8" opacity="0.8" />
          </g>
        ) : (
          <g>
            <path
              d="M -72 -148 C -86 -80 -74 0 -56 30 L 56 30 C 74 0 86 -80 72 -148 C 38 -162 -38 -162 -72 -148 Z"
              fill="#1e293b"
              stroke="#0f172a"
              strokeWidth="4"
            />
            <rect
              x="-52"
              y="-146"
              width="104"
              height="148"
              rx="14"
              fill={shirtColor}
              stroke={isTeamMember ? "#475569" : vestAccent}
              strokeWidth="2.8"
            />
            <line x1="-50" y1="-92" x2="50" y2="-92" stroke={isTeamMember ? "#0f172a" : "#052e16"} strokeWidth="4" />
            {!isTeamMember ? (
              <>
                <polygon
                  points="26,-128 32,-120 40,-120 34,-113 36,-104 26,-109 16,-104 18,-113 12,-120 20,-120"
                  fill="#eab308"
                  stroke="#854d0e"
                  strokeWidth="1.5"
                />
                {/* Sergeant 3-chevron rank on chest */}
                <path d="M -34 -126 L -24 -132 L -14 -126" stroke="#eab308" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <path d="M -34 -119 L -24 -125 L -14 -119" stroke="#eab308" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <path d="M -34 -112 L -24 -118 L -14 -112" stroke="#eab308" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              </>
            ) : (
              <rect x="16" y="-124" width="22" height="10" rx="2" fill="#64748b" />
            )}
            <rect x="-68" y="-142" width="18" height="34" rx="4" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
            <circle
              cx="-59"
              cy="-134"
              r="4"
              fill="#22c55e"
              opacity={Math.floor(frame / 10) % 2 === 0 ? 1 : 0.25}
            />
          </g>
        )}

        {/* HEAD GROUP */}
        <g transform={`translate(0, -210) rotate(${headTilt})`}>
          {/* Caller Back Hair + Side Ponytail */}
          {variant === "caller" && (
            <g>
              {/* Smooth shoulder-length back hair behind head & neck */}
              <path
                d="M -46 -32 C -62 4 -58 52 -42 74 C -18 58 18 58 42 74 C 58 52 62 4 46 -32 Z"
                fill={hairDark}
              />
              {/* Side ponytail tucked cleanly on the left */}
              <path
                d="M -44 -20 Q -78 -4 -70 46 Q -52 38 -42 10 Z"
                fill={hairColor}
                stroke={hairDark}
                strokeWidth="2.5"
              />
              <circle cx="-46" cy="-16" r="5.5" fill="#9f1239" />
            </g>
          )}

          {/* Ears */}
          <path
            d="M -52 -8 C -61 -14 -61 12 -52 18"
            stroke={skinStroke}
            strokeWidth="4"
            fill={skinColor}
          />
          <path
            d="M 52 -8 C 61 -14 61 12 52 18"
            stroke={skinStroke}
            strokeWidth="4"
            fill={skinColor}
          />

          {/* Unique Flat Face */}
          <path
            d={facePath}
            fill={skinColor}
            stroke={skinStroke}
            strokeWidth="3.5"
          />

          {/* Bima Stubble (Sergeant only) */}
          {variant === "dispatch" && !isTeamMember && (
            <g opacity="0.55">
              <path
                d="M -32 32 Q 0 58 32 32 Q 18 52 0 55 Q -18 52 -32 32 Z"
                fill="#1e293b"
              />
              <path d="M -14 28 Q 0 23 14 28" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            </g>
          )}

          {/* Unique Flat Hairstyles */}
          {variant === "operator" && (
            <g>
              {/* Sleek modern side-swept / textured undercut fitting cleanly under headset */}
              <path
                d="M -49 -18 C -52 -74 -24 -88 0 -86 C 28 -88 52 -72 49 -18 C 44 -28 34 -34 24 -28 C 12 -42 -4 -44 -16 -22 C -26 -16 -38 -26 -49 -18 Z"
                fill={hairColor}
                stroke={hairDark}
                strokeWidth="2.5"
              />
              {/* Clean side-part highlight */}
              <path d="M -18 -64 Q 8 -74 32 -58" stroke={hairHighlight} strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.5" />
            </g>
          )}

          {variant === "caller" && (
            <g>
              <path
                d="M -47 -22 C -50 -92 50 -92 47 -22 C 36 -14 24 -12 16 -20 C 8 -28 2 -36 0 -36 C -2 -36 -8 -28 -16 -20 C -24 -12 -36 -14 -47 -22 Z"
                fill={hairColor}
                stroke={hairDark}
                strokeWidth="2.5"
              />
              <path d="M -22 -70 Q 0 -80 22 -70" stroke={hairHighlight} strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.5" />
            </g>
          )}

          {variant === "dispatch" && (
            <path d="M -54 -24 C -54 -60 54 -60 54 -24 Z" fill={hairDark} />
          )}

          {/* Tactical Cap */}
          {tacticalCap && (
            <g>
              <path
                d="M -56 -32 C -54 -96 54 -96 56 -32 Z"
                fill="#0f172a"
                stroke={isTeamMember ? "#475569" : vestAccent}
                strokeWidth="3"
              />
              <path d="M -52 -32 Q 0 -22 66 -26 Q 12 -44 -52 -32 Z" fill="#1e293b" />
            </g>
          )}

          {/* Cheek Blush & Nose */}
          {variant === "caller" && (
            <>
              <ellipse cx="-28" cy="20" rx="10" ry="5.5" fill="#e11d48" opacity="0.2" />
              <ellipse cx="28" cy="20" rx="10" ry="5.5" fill="#e11d48" opacity="0.2" />
            </>
          )}
          <path
            d="M 0 6 L 0 20 L 5 23"
            stroke={skinStroke}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          {/* Eyes & Mouth */}
          {isBlinking ? (
            <g stroke={hairDark} strokeWidth="4" strokeLinecap="round" fill="none">
              <path d="M -33 6 Q -22 -1 -12 6" />
              <path d="M 12 6 Q 22 -1 33 6" />
            </g>
          ) : (
            <g>
              <path
                d={
                  isPanic
                    ? "M -34 -6 Q -22 -22 -10 -12"
                    : variant === "dispatch"
                      ? "M -35 -12 L -10 -7"
                      : "M -33 -10 Q -22 -15 -10 -8"
                }
                stroke={hairDark}
                strokeWidth={variant === "dispatch" ? 5 : 4}
                strokeLinecap="round"
                fill="none"
              />
              <path
                d={
                  isPanic
                    ? "M 10 -12 Q 22 -22 34 -6"
                    : variant === "dispatch"
                      ? "M 10 -7 L 35 -12"
                      : "M 10 -8 Q 22 -15 33 -10"
                }
                stroke={hairDark}
                strokeWidth={variant === "dispatch" ? 5 : 4}
                strokeLinecap="round"
                fill="none"
              />

              <ellipse
                cx="-21"
                cy="6"
                rx={variant === "caller" ? 9.5 : 8.5}
                ry={variant === "caller" ? 11 : 9.5}
                fill="#e2e8f0"
                stroke={hairDark}
                strokeWidth="2.5"
              />
              <ellipse
                cx="21"
                cy="6"
                rx={variant === "caller" ? 9.5 : 8.5}
                ry={variant === "caller" ? 11 : 9.5}
                fill="#e2e8f0"
                stroke={hairDark}
                strokeWidth="2.5"
              />

              {variant === "caller" && (
                <>
                  <path d="M -31 0 L -35 -4" stroke={hairDark} strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M 31 0 L 35 -4" stroke={hairDark} strokeWidth="2.5" strokeLinecap="round" />
                </>
              )}

              <circle cx={variant === "caller" ? -17 : -20} cy="6" r={isPanic ? 4.5 : 5.5} fill="#0f172a" />
              <circle cx={variant === "caller" ? 25 : 22} cy="6" r={isPanic ? 4.5 : 5.5} fill="#0f172a" />
              <circle cx={variant === "caller" ? -19 : -22} cy="3.5" r="2" fill="#e2e8f0" />
              <circle cx={variant === "caller" ? 23 : 20} cy="3.5" r="2" fill="#e2e8f0" />
            </g>
          )}

          {/* Raka Glasses */}
          {variant === "operator" && (
            <g stroke="#94a3b8" strokeWidth="2.8" fill="rgba(56, 189, 248, 0.08)">
              <rect x="-35" y="-6" width="28" height="22" rx="5" />
              <rect x="7" y="-6" width="28" height="22" rx="5" />
              <line x1="-7" y1="5" x2="7" y2="5" strokeWidth="2.8" />
            </g>
          )}

          {/* Mouth */}
          {isSpeaking ? (
            <ellipse
              cx="0"
              cy={variant === "caller" ? 37 : 40}
              rx="10"
              ry={mouthOpenRy}
              fill="#9f1239"
              stroke="#0f172a"
              strokeWidth="2.5"
            />
          ) : isPanic ? (
            <path
              d="M -13 38 Q -4 32 0 38 Q 4 44 13 35"
              stroke="#0f172a"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <path
              d="M -12 39 Q 0 43 12 39"
              stroke="#0f172a"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {/* Flat Sweat Drop */}
          {sweatDrop && (
            <g transform="translate(45, -35)">
              <path
                d="M 0 -17 C -11 -6 -11 11 0 11 C 11 11 11 -6 0 -17 Z"
                fill="#38bdf8"
                stroke="#0284c7"
                strokeWidth="2.5"
              />
            </g>
          )}

          {/* Eyelid Twitch */}
          {twitchingEye && (
            <g transform="translate(21, 6)">
              <path
                d={`M -9 8 Q 0 ${8 - squintAmount} 9 8`}
                stroke="#0f172a"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )}

          {/* Operator Headset */}
          {headset && (
            <g>
              <path
                d="M -56 -20 C -62 -92 62 -92 56 -20"
                fill="none"
                stroke="#334155"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <rect x="-64" y="-12" width="14" height="34" rx="6" fill="#0f172a" stroke={vestAccent} strokeWidth="2.5" />
              <rect x="50" y="-12" width="14" height="34" rx="6" fill="#0f172a" stroke={vestAccent} strokeWidth="2.5" />
              <path d="M -56 14 Q -42 44 -14 40" fill="none" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
              <circle cx="-12" cy="40" r="5.5" fill={isSpeaking ? "#22c55e" : vestAccent} />
            </g>
          )}
        </g>

        {/* 3. ARTICULATED ARMS & HELD PROPS (Flat 2D) */}
        <g transform={`translate(0, ${typingLeftY}) rotate(${armSwingLeft}, -68, -140)`}>
          <path
            d={
              isTyping
                ? "M -66 -140 Q -92 -82 -52 -36"
                : "M -66 -140 Q -88 -60 -72 0"
            }
            stroke={shirtColor}
            strokeWidth="26"
            strokeLinecap="round"
            fill="none"
          />
          <circle
            cx={isTyping ? -52 : -72}
            cy={isTyping ? -36 : 6}
            r="13"
            fill={skinColor}
            stroke={skinStroke}
            strokeWidth="2.5"
          />
        </g>

        {holdingPhone ? (
          <g>
            <path
              d="M 60 -140 Q 102 -130 70 -194"
              stroke={shirtColor}
              strokeWidth="24"
              strokeLinecap="round"
              fill="none"
            />
            <g transform="translate(68, -204)">
              <rect x="-10" y="-26" width="22" height="44" rx="5" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
              <rect x="-6" y="-20" width="14" height="32" rx="2.5" fill="#38bdf8" opacity="0.85" />
              <circle cx="0" cy="4" r="12.5" fill={skinColor} stroke={skinStroke} strokeWidth="2.5" />
            </g>
          </g>
        ) : holdingFlashlight ? (
          <g transform={`rotate(${Math.sin(frame * 0.1) * 10}, 66, -140)`}>
            <path
              d="M 66 -140 Q 104 -100 120 -66"
              stroke={shirtColor}
              strokeWidth="26"
              strokeLinecap="round"
              fill="none"
            />
            <g transform="translate(120, -66)">
              {/* Flat 2D Translucent Flashlight Beam */}
              <polygon points="24,-8 460,-130 460,130 24,8" fill="rgba(226, 232, 240, 0.14)" />
              <polygon points="24,-5 320,-75 320,75 24,5" fill="rgba(226, 232, 240, 0.14)" />
              <rect x="-6" y="-10" width="38" height="20" rx="5" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
              <circle cx="0" cy="0" r="13" fill={skinColor} stroke={skinStroke} strokeWidth="2.5" />
              <ellipse cx="32" cy="0" rx="4" ry="8" fill="#e2e8f0" />
            </g>
          </g>
        ) : (
          <g transform={`translate(0, ${typingRightY}) rotate(${armSwingRight}, 68, -140)`}>
            <path
              d={
                isTyping
                  ? "M 66 -140 Q 92 -82 52 -36"
                  : "M 66 -140 Q 88 -60 72 0"
              }
              stroke={shirtColor}
              strokeWidth="26"
              strokeLinecap="round"
              fill="none"
            />
            <circle
              cx={isTyping ? 52 : 72}
              cy={isTyping ? -36 : 6}
              r="13"
              fill={skinColor}
              stroke={skinStroke}
              strokeWidth="2.5"
            />
          </g>
        )}
      </g>
    </g>
  );
};
