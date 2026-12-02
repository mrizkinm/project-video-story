import React from "react";
import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SAFE_ZONE } from "../../theme/tokens";
import type { SceneItem } from "../../types/episode";
import { AudioWaveform } from "./AudioWaveform";
import { CharacterActionStage } from "./CharacterActionStage";
import { CityMapRadar } from "./CityMapRadar";
import { CliffhangerCode } from "./CliffhangerCode";
import { CustomSvgStage } from "./CustomSvgStage";
import { FloorplanView } from "./FloorplanView";
import { HookCard } from "./HookCard";
import { LessonCard } from "./LessonCard";

interface TacticalStageProps {
  scene: SceneItem;
  themeColor: string;
  audioTrackUrl: string;
}

export const TacticalStage: React.FC<TacticalStageProps> = ({
  scene,
  themeColor,
  audioTrackUrl,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterProgress = spring({
    fps,
    frame: localFrame,
    config: { damping: 14 },
  });

  const translateY = interpolate(enterProgress, [0, 1], [28, 0]);
  const scale = interpolate(enterProgress, [0, 1], [0.96, 1]);
  const opacity = interpolate(enterProgress, [0, 1], [0, 1]);

  // Brief 4-frame Feed Switch static flash at scene start
  const isSwitchingFeed = localFrame < 4;
  const staticFlicker = isSwitchingFeed
    ? interpolate(localFrame, [0, 3], [0.45, 0.1])
    : 0;
  const glitchBarY = isSwitchingFeed ? random(`fbar-${localFrame}`) * 650 : 0;

  const renderVisual = () => {
    switch (scene.visualType) {
      case "HOOK_CARD":
        return <HookCard payload={scene.visualPayload} themeColor={themeColor} />;
      case "WAVEFORM":
        return (
          <AudioWaveform
            speaker={scene.speaker}
            speakerLabel={scene.speakerLabel}
            audioTrackUrl={audioTrackUrl}
            payload={scene.visualPayload}
            sceneStartSec={scene.startSec}
          />
        );
      case "CITY_MAP":
        return (
          <CityMapRadar payload={scene.visualPayload} themeColor={themeColor} />
        );
      case "FLOORPLAN":
        return (
          <FloorplanView payload={scene.visualPayload} themeColor={themeColor} />
        );
      case "LESSON_CARD":
        return <LessonCard payload={scene.visualPayload} />;
      case "CUSTOM_SVG":
        return (
          <CustomSvgStage payload={scene.visualPayload} themeColor={themeColor} />
        );
      case "CLIFFHANGER_CODE":
        return <CliffhangerCode payload={scene.visualPayload} />;
      case "CHARACTER_ACTION":
        return <CharacterActionStage scene={scene} themeColor={themeColor} />;
      default:
        return null;
    }
  };

  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_ZONE.stageTop,
        height: SAFE_ZONE.stageBottom - SAFE_ZONE.stageTop,
        left: SAFE_ZONE.horizontal,
        right: SAFE_ZONE.horizontal,
        transform: `translateY(${translateY}px) scale(${scale})`,
        opacity,
        zIndex: 10,
      }}
    >
      {renderVisual()}

      {/* Feed Switch Transition Overlay */}
      {isSwitchingFeed && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: `rgba(56, 189, 248, ${staticFlicker * 0.25})`,
            border: `2px solid ${themeColor}`,
            borderRadius: 16,
            pointerEvents: "none",
            overflow: "hidden",
            zIndex: 30,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: glitchBarY,
              left: 0,
              right: 0,
              height: 18,
              backgroundColor: `${themeColor}55`,
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 18,
              right: 18,
              backgroundColor: COLORS.canvasBg,
              border: `1px solid ${themeColor}`,
              padding: "4px 12px",
              borderRadius: 4,
              fontFamily: '"JetBrains Mono", "Roboto Mono", monospace',
              fontSize: 16,
              fontWeight: 700,
              color: themeColor,
              letterSpacing: "0.14em",
            }}
          >
            FEED_SWITCH // {scene.id.toUpperCase()}
          </div>
        </div>
      )}
    </div>
  );
};
