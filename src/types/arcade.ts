export type Language = 'ar' | 'en';
export type ThemeMode = 'dark' | 'light';

export type GameId =
  | 'escape-room'
  | 'reflex-rush'
  | 'memory-masters'
  | 'type-master'
  | 'spot-the-glitch'
  | 'brain-battle'
  | 'draw-guess'
  | 'snow-tug'
  | 'gift-dash';

export interface GameMeta {
  id: GameId;
  featured?: boolean;
  twoPlayer?: boolean;
  title: { ar: string; en: string };
  subtitle: { ar: string; en: string };
  category: { ar: string; en: string };
  difficulty: { ar: string; en: string };
  duration: { ar: string; en: string };
  accentColor: string;
  instructions: {
    objective: { ar: string; en: string };
    controls: { ar: string; en: string };
    rules: { ar: string; en: string };
  };
}

export interface ScoreEntry {
  id: string;
  gameId: GameId;
  playerName: string;
  score: number;
  metricLabel: string;
  metricValue: string;
  durationSec: number;
  timestamp: number;
}

export interface SessionConfig {
  durationMinutes: number;
  allowFinishCurrentRound: boolean;
}

export interface SessionState {
  active: boolean;
  expired: boolean;
  remainingSeconds: number;
  totalSeconds: number;
  allowFinishCurrentRound: boolean;
  renewalsUsed: number;
  playerName: string;
}
