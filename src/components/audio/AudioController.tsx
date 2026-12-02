import React from "react";
import { Audio, Sequence, getStaticFiles, staticFile, useVideoConfig } from "remotion";
import { SFX_FILE_MAP } from "../../theme/tokens";
import type { SceneItem } from "../../types/episode";

interface AudioControllerProps {
  audioTrackUrl: string;
  bgmTrackUrl: string;
  scenes: SceneItem[];
}

export const AudioController: React.FC<AudioControllerProps> = ({
  audioTrackUrl,
  bgmTrackUrl,
  scenes,
}) => {
  const { fps } = useVideoConfig();
  const availableFiles = new Set(getStaticFiles().map((file) => file.name));

  return (
    <>
      {/* Main Voice-Over Track */}
      {audioTrackUrl && availableFiles.has(audioTrackUrl) && (
        <Audio src={staticFile(audioTrackUrl)} volume={1.0} />
      )}

      {/* Looping Background Ambient Drone */}
      {bgmTrackUrl && availableFiles.has(bgmTrackUrl) && (
        <Audio src={staticFile(bgmTrackUrl)} volume={0.12} loop />
      )}

      {/* Per-scene SFX Triggers */}
      {scenes.map((scene) => {
        if (!scene.sfx) {
          return null;
        }
        const sfxPath = SFX_FILE_MAP[scene.sfx];
        if (!sfxPath || !availableFiles.has(sfxPath)) {
          return null;
        }
        const startFrame = Math.max(0, Math.round(scene.startSec * fps));

        return (
          <Sequence
            key={`sfx-${scene.id}`}
            from={startFrame}
            layout="none"
          >
            <Audio src={staticFile(sfxPath)} volume={0.45} />
          </Sequence>
        );
      })}
    </>
  );
};
