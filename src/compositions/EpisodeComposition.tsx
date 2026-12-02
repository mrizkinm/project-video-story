import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../theme/tokens";
import type { EpisodeData, SignalStrength } from "../types/episode";
import { AudioController } from "../components/audio/AudioController";
import { TacticalGridBg } from "../components/background/TacticalGridBg";
import { HudHeader } from "../components/hud/HudHeader";
import { DialogTerminal } from "../components/overlays/DialogTerminal";
import { KineticSubtitle } from "../components/overlays/KineticSubtitle";
import { TacticalStage } from "../components/stage/TacticalStage";

export const EpisodeComposition: React.FC<EpisodeData> = ({
  caseNumber,
  locationName,
  startTimeClock,
  hudMode,
  archiveDateLabel,
  episodeThemeColor,
  audioTrackUrl,
  bgmTrackUrl,
  scenes,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const themeColor = episodeThemeColor || COLORS.defaultAccent;
  const currentSec = frame / fps;

  // Find active scene for HUD signal strength indicator
  const activeScene =
    scenes.find((s) => currentSec >= s.startSec && currentSec < s.endSec) ??
    scenes[scenes.length - 1];

  const signalStrength: SignalStrength =
    activeScene?.visualPayload?.signalStrength ?? "STRONG";

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.canvasBg }}>
      {/* Audio Layer */}
      <AudioController
        audioTrackUrl={audioTrackUrl}
        bgmTrackUrl={bgmTrackUrl}
        scenes={scenes}
      />

      {/* Tactical Background + Grid + Scanner */}
      <TacticalGridBg themeColor={themeColor} />

      {/* Persistent Top HUD Header */}
      <HudHeader
        caseNumber={caseNumber}
        locationName={locationName}
        startTimeClock={startTimeClock}
        signalStrength={signalStrength}
        themeColor={themeColor}
        hudMode={hudMode}
        archiveDateLabel={archiveDateLabel}
      />

      {/* Scene Sequences: Stage + Kinetic Subtitles + Dialog Terminal */}
      {scenes.map((scene) => {
        const from = Math.max(0, Math.round(scene.startSec * fps));
        const durationInFrames = Math.max(
          1,
          Math.round((scene.endSec - scene.startSec) * fps)
        );

        return (
          <Sequence
            key={scene.id}
            from={from}
            durationInFrames={durationInFrames}
            layout="none"
          >
            <TacticalStage
              scene={scene}
              themeColor={themeColor}
              audioTrackUrl={audioTrackUrl}
            />
            <KineticSubtitle
              text={scene.narrationText}
              highlightWords={scene.highlightWords}
              speaker={scene.speaker}
              sceneDurationFrames={durationInFrames}
            />
            <DialogTerminal
              speaker={scene.speaker}
              speakerLabel={scene.speakerLabel}
              dialogBoxText={scene.dialogBoxText}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
