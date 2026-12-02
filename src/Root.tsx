import "./index.css";
import React from "react";
import { Composition } from "remotion";
import { loadFont as loadChakraPetch } from "@remotion/google-fonts/ChakraPetch";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import defaultEpisodeProps from "../public/episodes/ep-001/config.json";
import { EpisodeComposition } from "./compositions/EpisodeComposition";
import { VIDEO_CONFIG } from "./theme/tokens";
import type { EpisodeData } from "./types/episode";

loadInter();
loadSpaceGrotesk();
loadChakraPetch();
loadJetBrainsMono();

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Arsip112"
      component={EpisodeComposition}
      width={VIDEO_CONFIG.width}
      height={VIDEO_CONFIG.height}
      fps={VIDEO_CONFIG.fps}
      defaultProps={defaultEpisodeProps as EpisodeData}
      calculateMetadata={({ props }) => {
        const lastScene = props.scenes[props.scenes.length - 1];
        const totalSec = lastScene
          ? lastScene.endSec + VIDEO_CONFIG.tailPaddingSec
          : 10;
        return {
          durationInFrames: Math.ceil(totalSec * VIDEO_CONFIG.fps),
        };
      }}
    />
  );
};
