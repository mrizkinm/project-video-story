import type { SfxType, SignalStrength, SpeakerRole } from "../types/episode";

export const VIDEO_CONFIG = {
  width: 1080,
  height: 1920,
  fps: 30,
  tailPaddingSec: 1.0,
} as const;

export const SAFE_ZONE = {
  top: 160,
  bottom: 280,
  horizontal: 64,
  stageTop: 320,
  stageBottom: 1150,
  subtitleTop: 1180,
  dialogBottom: 300,
} as const;

export const COLORS = {
  canvasBg: "#070B14",
  gridLine: "#162033",
  defaultAccent: "#38BDF8",
  amber: "#FACC15",
  crimson: "#EF4444",
  emerald: "#22C55E",
  slateWhite: "#F8FAFC",
  slateMuted: "#94A3B8",
  panelBg: "rgba(10, 17, 32, 0.85)",
  panelBorder: "rgba(56, 189, 248, 0.25)",
} as const;

export const SPEAKER_COLORS: Record<SpeakerRole, string> = {
  OPERATOR: "#38BDF8",
  CALLER: "#FACC15",
  THREAT: "#EF4444",
  DISPATCH: "#22C55E",
  NARRATOR: "#F8FAFC",
};

export const SIGNAL_COLORS: Record<SignalStrength, string> = {
  STRONG: "#22C55E",
  WEAK: "#FACC15",
  CRITICAL: "#EF4444",
};

export const SFX_FILE_MAP: Record<SfxType, string> = {
  PHONE_RING: "sfx/phone-ring.mp3",
  STATIC_HT: "sfx/static-ht.mp3",
  ALERT_BEEP: "sfx/alert-beep.mp3",
  HEARTBEAT: "sfx/heartbeat.mp3",
  HANGUP: "sfx/hangup.mp3",
};
