const SCORES_KEY = 'christmas_arcade_scores_v1';
const SESSION_CFG_KEY = 'christmas_arcade_session_cfg_v2';
const SESSION_STATE_KEY = 'christmas_arcade_session_state_v2';
const PLAYER_KEY = 'christmas_arcade_player_v1';

export const SUPERVISOR_PASSWORD = '1234';

export const DEFAULT_SESSION_CONFIG = {
  durationMinutes: 10,
  allowFinishCurrentRound: false,
};

export function loadScores() {
  try {
    const raw = localStorage.getItem(SCORES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveScore(entry) {
  const newEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
  };
  const current = loadScores();
  const updated = [newEntry, ...current].slice(0, 120);
  try {
    localStorage.setItem(SCORES_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
  return newEntry;
}

export function clearAllScores() {
  try {
    localStorage.removeItem(SCORES_KEY);
  } catch {
    // ignore
  }
}

export function filterScores(scores, gameFilter, sortBy) {
  const filtered = gameFilter === 'all' ? scores : scores.filter((s) => s.gameId === gameFilter);
  if (sortBy === 'highest') {
    return [...filtered].sort((a, b) => b.score - a.score);
  }
  return [...filtered].sort((a, b) => b.timestamp - a.timestamp);
}

export function loadSavedPlayerName() {
  try {
    return localStorage.getItem(PLAYER_KEY) || '';
  } catch {
    return '';
  }
}

export function savePlayerName(name) {
  try {
    localStorage.setItem(PLAYER_KEY, name);
  } catch {
    // ignore
  }
}

export function loadSessionConfig() {
  try {
    const raw = localStorage.getItem(SESSION_CFG_KEY);
    if (raw) {
      return { ...DEFAULT_SESSION_CONFIG, ...JSON.parse(raw) };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_SESSION_CONFIG };
}

export function saveSessionConfig(cfg) {
  try {
    localStorage.setItem(SESSION_CFG_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function createInitialSessionState(cfg, playerName) {
  const secs = cfg.durationMinutes > 0 ? Math.round(cfg.durationMinutes * 60) : 0;
  return {
    active: cfg.durationMinutes > 0,
    expired: false,
    remainingSeconds: secs,
    totalSeconds: secs,
    allowFinishCurrentRound: cfg.allowFinishCurrentRound,
    renewalsUsed: 0,
    playerName,
  };
}

export function loadSavedSessionState(cfg, playerName) {
  try {
    const raw = localStorage.getItem(SESSION_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.remainingSeconds === 'number') {
        return {
          ...createInitialSessionState(cfg, playerName),
          ...parsed,
          playerName,
        };
      }
    }
  } catch {
    // ignore
  }
  return createInitialSessionState(cfg, playerName);
}

export function saveSessionState(state) {
  try {
    localStorage.setItem(SESSION_STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}
