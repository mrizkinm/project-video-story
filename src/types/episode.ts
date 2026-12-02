export type SpeakerRole = 'OPERATOR' | 'CALLER' | 'DISPATCH' | 'THREAT' | 'NARRATOR';

export type SignalStrength = 'STRONG' | 'WEAK' | 'CRITICAL';

export type VisualType =
  | 'HOOK_CARD'
  | 'WAVEFORM'
  | 'CITY_MAP'
  | 'FLOORPLAN'
  | 'LESSON_CARD'
  | 'CUSTOM_SVG'
  | 'CLIFFHANGER_CODE'
  | 'CHARACTER_ACTION';

export type CharacterId = 'OPERATOR' | 'CALLER' | 'DISPATCH' | 'THREAT';

export type CharacterActionState =
  | 'IDLE'
  | 'PANIC'
  | 'SPEAKING'
  | 'TYPING'
  | 'APPROACHING'
  | 'PATROL';

export type MiniHudType = 'NONE' | 'WAVEFORM' | 'RADAR' | 'FLOORPLAN';

export type SfxType =
  | 'PHONE_RING'
  | 'STATIC_HT'
  | 'ALERT_BEEP'
  | 'HEARTBEAT'
  | 'HANGUP';

export interface VisualPayload {
  title?: string;
  subtitle?: string;
  coordinates?: string;
  signalStrength?: SignalStrength;
  lessonNumber?: string;
  lessonTitle?: string;
  lessonBody?: string;
  codeReveal?: string;
  mapRouteActive?: boolean;
  customSvgPath?: string; // Path relatif dari public/, misal: "episodes/ep-002/assets/cctv.svg"
  svgAnimationMode?: 'PULSE' | 'SCAN' | 'ZOOM_IN';
  character?: CharacterId;
  actionState?: CharacterActionState;
  miniHud?: MiniHudType;
}

export interface SceneItem {
  id: string;
  startSec: number;
  endSec: number;
  speaker: SpeakerRole;
  speakerLabel: string;
  narrationText: string;
  highlightWords?: string[];
  dialogBoxText?: string;
  visualType: VisualType;
  visualPayload?: VisualPayload;
  sfx?: SfxType;
}

export type EpisodeData = {
  episodeId: string;
  caseNumber: string;
  locationName: string;
  startTimeClock: string; // Format "HH:MM"
  hudMode?: 'LIVE' | 'PLAYBACK'; // Opsional: mode PLAYBACK untuk adegan kilas balik/rekaman arsip
  archiveDateLabel?: string; // Opsional, misal: "14 NOV 2021"
  episodeThemeColor?: string; // Opsional, default "#38BDF8"
  audioTrackUrl: string; // Path relatif dari public/, misal: "episodes/ep-001/vo.mp3"
  bgmTrackUrl: string; // Default: "sfx/dark-ambient-drone.mp3"
  scenes: SceneItem[];
};
