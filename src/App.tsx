import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Globe,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  GameId,
  GameMeta,
  Language,
  ScoreEntry,
  SessionConfig,
  SessionState,
  ThemeMode,
} from './types/arcade';
import { GAMES_CATALOG, t, UI_TEXT } from './i18n/translations';
import { soundManager } from './audio/soundManager';
import {
  clearAllScores,
  createInitialSessionState,
  filterScores,
  formatClock,
  loadSavedPlayerName,
  loadSavedSessionState,
  loadScores,
  loadSessionConfig,
  savePlayerName,
  saveScore,
  saveSessionConfig,
  saveSessionState,
  SUPERVISOR_PASSWORD,
} from './session/sessionStore';
import { ChristmasArcadeDiorama, FestiveGarlandStrip } from './components/art/FestiveDecor';
import { SnowyCharacter } from './components/art/Characters';
import { GameArtwork } from './components/art/GameArtwork';
import { EscapeRoomGame } from './games/escape-room/EscapeRoomGame';
import { SnowTugGame } from './games/snow-tug/SnowTugGame';
import { GiftDashGame } from './games/gift-dash/GiftDashGame';
import { ReflexRushGame } from './games/reflex-rush/ReflexRushGame';
import { MemoryMastersGame } from './games/memory-masters/MemoryMastersGame';
import { TypeMasterGame } from './games/type-master/TypeMasterGame';
import { SpotTheGlitchGame } from './games/spot-the-glitch/SpotTheGlitchGame';
import { BrainBattleGame } from './games/brain-battle/BrainBattleGame';
import { DrawGuessGame } from './games/draw-guess/DrawGuessGame';

type ViewMode = 'LOBBY' | 'INSTRUCTIONS' | 'GAME' | 'LEADERBOARD';

const THEME_STORAGE_KEY = 'christmas_arcade_theme';
const ESCAPE_VILLAGE_KEY = 'christmas_escape_v4';
const ESCAPE_TRAIN_KEY = 'christmas_escape_train_v1';

const SNOWFLAKES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${(i * 6.4) % 100}%`,
  size: 4 + (i % 3) * 2,
  duration: `${11 + (i % 6) * 2.5}s`,
  delay: `${-(i * 1.4)}s`,
}));

function loadSavedTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

function readTotalEscapeProgress(): { village: number; train: number } {
  let village = 0;
  let train = 0;
  try {
    const rawV = localStorage.getItem(ESCAPE_VILLAGE_KEY);
    if (rawV) {
      const data = JSON.parse(rawV);
      const inv: string[] = Array.isArray(data?.inventory) ? data.inventory : [];
      const frags = ['frag_village', 'frag_workshop', 'frag_kitchen', 'frag_tower'].filter((id) =>
        inv.includes(id)
      ).length;
      const solved = data?.solved
        ? (['village', 'workshop', 'kitchen', 'clocktower'] as const).filter((k) =>
            Boolean(data.solved?.[k])
          ).length
        : 0;
      village = Math.max(frags, solved);
    }
  } catch {
    // ignore
  }
  try {
    const rawT = localStorage.getItem(ESCAPE_TRAIN_KEY);
    if (rawT) {
      const data = JSON.parse(rawT);
      const inv: string[] = Array.isArray(data?.inventory) ? data.inventory : [];
      const seals = ['train_seal_1', 'train_seal_2', 'train_seal_3', 'train_seal_4'].filter((id) =>
        inv.includes(id)
      ).length;
      const solved = data?.solved
        ? (['ticketbooth', 'boiler', 'cargo', 'locomotive'] as const).filter((k) =>
            Boolean(data.solved?.[k])
          ).length
        : 0;
      train = Math.max(seals, solved);
    }
  } catch {
    // ignore
  }
  return { village, train };
}

export default function App() {
  const [lang, setLang] = useState<Language>('ar');
  const [theme, setTheme] = useState<ThemeMode>(() => loadSavedTheme());
  const [view, setView] = useState<ViewMode>('LOBBY');
  const [activeGameId, setActiveGameId] = useState<GameId>('escape-room');
  const [playerName, setPlayerName] = useState<string>(() => loadSavedPlayerName());

  const [audioCfg, setAudioCfg] = useState(() => soundManager.getSettings());
  const [showAudioModal, setShowAudioModal] = useState(false);

  const [sessionCfg, setSessionCfg] = useState<SessionConfig>(() => loadSessionConfig());
  const [sessionState, setSessionState] = useState<SessionState>(() =>
    loadSavedSessionState(loadSessionConfig(), loadSavedPlayerName())
  );
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [customMinutesInput, setCustomMinutesInput] = useState('10');

  // Supervisor PIN gating state (Organizer modal & Time-Up overlay)
  const [organizerUnlocked, setOrganizerUnlocked] = useState(false);
  const [organizerPin, setOrganizerPin] = useState('');
  const [organizerPinError, setOrganizerPinError] = useState(false);

  const [overlayPin, setOverlayPin] = useState('');
  const [overlayPinError, setOverlayPinError] = useState(false);
  const [overlaySupervisorVerified, setOverlaySupervisorVerified] = useState(false);
  const [showOverlayPinForm, setShowOverlayPinForm] = useState(false);

  const [scores, setScores] = useState<ScoreEntry[]>(() => loadScores());
  const [lbGameFilter, setLbGameFilter] = useState<GameId | 'all'>('all');
  const [lbSortBy, setLbSortBy] = useState<'highest' | 'recent'>('highest');

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const prevExpiredRef = useRef(sessionState.expired);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    return soundManager.subscribe(() => setAudioCfg(soundManager.getSettings()));
  }, []);

  useEffect(() => {
    saveSessionState(sessionState);
  }, [sessionState]);

  useEffect(() => {
    if (!prevExpiredRef.current && sessionState.expired) {
      soundManager.playSfx('wrong');
      setOverlayPin('');
      setOverlayPinError(false);
      setOverlaySupervisorVerified(false);
      setShowOverlayPinForm(false);
    }
    prevExpiredRef.current = sessionState.expired;
  }, [sessionState.expired]);

  useEffect(() => {
    if (!sessionState.active || sessionState.expired) return;
    const id = window.setInterval(() => {
      setSessionState((prev) => {
        if (!prev.active || prev.expired) return prev;
        if (prev.remainingSeconds <= 1) {
          return { ...prev, remainingSeconds: 0, expired: true };
        }
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [sessionState.active, sessionState.expired]);

  const activeGameMeta: GameMeta = useMemo(
    () => GAMES_CATALOG.find((g) => g.id === activeGameId) || GAMES_CATALOG[0],
    [activeGameId]
  );

  const visibleScores = useMemo(
    () => filterScores(scores, lbGameFilter, lbSortBy),
    [scores, lbGameFilter, lbSortBy]
  );

  const escapeProgress = useMemo(() => {
    void view;
    void scores;
    return readTotalEscapeProgress();
  }, [view, scores]);

  const bestPersonalScore = useMemo(
    () => scores.reduce((max, s) => Math.max(max, s.score), 0),
    [scores]
  );

  const handleFirstInteraction = () => {
    soundManager.unlockAndStartMusicIfEnabled();
  };

  const handleOpenGame = (gid: GameId) => {
    handleFirstInteraction();
    soundManager.playSfx('click');
    if (sessionState.expired) return;
    setActiveGameId(gid);
    setView('INSTRUCTIONS');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartSelectedGame = () => {
    handleFirstInteraction();
    soundManager.playSfx('unlock');
    if (sessionState.expired) return;
    setView('GAME');
  };

  const handleFinishScore = (
    score: number,
    metricLabel: string,
    metricValue: string,
    durationSec: number
  ) => {
    const cleanName = playerName.trim() || t(UI_TEXT.defaultPlayer, lang);
    saveScore({
      gameId: activeGameId,
      playerName: cleanName,
      score,
      metricLabel,
      metricValue,
      durationSec,
    });
    setScores(loadScores());
    setToastMsg(t(UI_TEXT.scoreSaved, lang));
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const applyOrganizerSession = (mins: number, allowFinish: boolean) => {
    const cfg: SessionConfig = { durationMinutes: mins, allowFinishCurrentRound: allowFinish };
    saveSessionConfig(cfg);
    setSessionCfg(cfg);
    setSessionState(createInitialSessionState(cfg, playerName));
    setShowSessionModal(false);
    setOrganizerUnlocked(false);
    setOrganizerPin('');
    setOrganizerPinError(false);
    setOverlaySupervisorVerified(false);
    setOverlayPin('');
    setOverlayPinError(false);
    if (mins > 0) soundManager.playSfx('unlock');
    else soundManager.playSfx('click');
  };

  const handleRenewTenMinutesOnce = () => {
    if (sessionState.renewalsUsed >= 1) return;
    soundManager.playSfx('unlock');
    setSessionState((prev) => ({
      ...prev,
      active: true,
      expired: false,
      remainingSeconds: 600,
      totalSeconds: 600,
      renewalsUsed: prev.renewalsUsed + 1,
    }));
  };

  const handleVerifyOrganizerPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (organizerPin.trim() === SUPERVISOR_PASSWORD) {
      soundManager.playSfx('unlock');
      setOrganizerUnlocked(true);
      setOrganizerPin('');
      setOrganizerPinError(false);
    } else {
      soundManager.playSfx('wrong');
      setOrganizerPinError(true);
      window.setTimeout(() => setOrganizerPinError(false), 600);
    }
  };

  const handleVerifyOverlayPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (overlayPin.trim() === SUPERVISOR_PASSWORD) {
      soundManager.playSfx('unlock');
      setOverlaySupervisorVerified(true);
      setOverlayPin('');
      setOverlayPinError(false);
    } else {
      soundManager.playSfx('wrong');
      setOverlayPinError(true);
      window.setTimeout(() => setOverlayPinError(false), 600);
    }
  };

  const toggleTheme = () => {
    soundManager.playSfx('click');
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const featuredGame = GAMES_CATALOG.find((g) => g.featured) || GAMES_CATALOG[0];
  const twoPlayerGames = GAMES_CATALOG.filter((g) => g.twoPlayer);
  const soloGridGames = GAMES_CATALOG.filter((g) => !g.featured && !g.twoPlayer);

  const showSessionOverlay =
    sessionState.expired &&
    !(view === 'GAME' && sessionState.allowFinishCurrentRound);

  const isTimerUrgent =
    (sessionState.active || sessionState.expired) && sessionState.remainingSeconds <= 60;

  return (
    <div
      onClick={handleFirstInteraction}
      className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)] relative overflow-x-hidden transition-colors duration-200"
    >
      {/* Subtle Ambient Snow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
        {SNOWFLAKES.map((f) => (
          <span
            key={f.id}
            className="snowflake-particle absolute top-0 rounded-full bg-white/60"
            style={{
              left: f.left,
              width: `${f.size}px`,
              height: `${f.size}px`,
              animationDuration: f.duration,
              animationDelay: f.delay,
            }}
          />
        ))}
      </div>

      {/* CLEAN 3-ZONE CHRISTMAS HEADER */}
      <header className="sticky top-0 z-40 bg-[var(--bg-header)] text-[#FAF2E6] border-b border-white/10 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              soundManager.playSfx('click');
              setView('LOBBY');
            }}
            className="font-display text-lg sm:text-xl font-extrabold text-[#FAF2E6] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#E4B254] transition-colors"
          >
            {t(UI_TEXT.brandName, lang)}
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav className="flex items-center gap-5 sm:gap-7 text-sm font-bold text-[#FAF2E6]/85 overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                soundManager.playSfx('click');
                setView('LOBBY');
              }}
              className={`whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors ${
                view === 'LOBBY'
                  ? 'text-[#FAF2E6] border-b-2 border-[#E4B254]'
                  : 'hover:text-[#FAF2E6]'
              }`}
            >
              {t(UI_TEXT.navLobby, lang)}
            </button>

            <button
              type="button"
              onClick={() => {
                soundManager.playSfx('click');
                setView('LEADERBOARD');
              }}
              className={`whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors ${
                view === 'LEADERBOARD'
                  ? 'text-[#FAF2E6] border-b-2 border-[#E4B254]'
                  : 'hover:text-[#FAF2E6]'
              }`}
            >
              {t(UI_TEXT.navLeaderboard, lang)}
            </button>

            <button
              type="button"
              onClick={() => {
                soundManager.playSfx('click');
                setOrganizerUnlocked(false);
                setOrganizerPin('');
                setOrganizerPinError(false);
                setShowSessionModal(true);
              }}
              className={`whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors ${
                isTimerUrgent
                  ? 'bg-[#B81D2D]/80 text-[#FFE8A3] border border-[#E4B254] animate-pulse'
                  : 'bg-black/20 hover:bg-black/35 text-[#FAF2E6] border border-white/15'
              }`}
              title={lang === 'ar' ? 'تايمر الجلسة' : 'Session Timer'}
            >
              <Clock className={`w-4 h-4 ${isTimerUrgent ? 'text-[#FFE8A3]' : 'text-[#E4B254]'}`} />
              <span className="font-mono-tabular">
                {sessionState.active || sessionState.expired
                  ? formatClock(sessionState.remainingSeconds)
                  : lang === 'ar'
                  ? 'لعب حر'
                  : 'Free Play'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowAudioModal(true)}
              className="whitespace-nowrap shrink-0 hover:text-[#FAF2E6] cursor-pointer inline-flex items-center gap-1.5 py-1 transition-colors"
              aria-label={t(UI_TEXT.navAudio, lang)}
            >
              {audioCfg.muted ? (
                <VolumeX className="w-4 h-4 text-[#EA4C59]" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#2FB080]" />
              )}
              <span className="hidden sm:inline">{t(UI_TEXT.navAudio, lang)}</span>
            </button>
          </nav>

          {/* Zone 3: Single Primary Language Switch Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                soundManager.playSfx('click');
                setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--btn-pine)] hover:bg-[var(--btn-pine-hover)] text-xs font-extrabold text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-xs"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'English' : 'عربي'}</span>
            </button>
          </div>
        </div>
        <FestiveGarlandStrip />
      </header>

      {/* Score Saved Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 end-5 z-50 px-4 py-2.5 rounded-xl bg-[var(--btn-pine)] text-white text-sm font-extrabold shadow-lg animate-pop">
          {toastMsg}
        </div>
      )}

      {/* MAIN CONTENT — Always stays mounted underneath any session lock overlay */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-9">
        {view === 'LOBBY' ? (
          <div className="space-y-12">
            {/* HERO SECTION — Warm Cream-Beige Storytelling Panel + 3D Pixar Arcade Plaza */}
            <section className="rounded-3xl border border-white/15 bg-[var(--bg-beige)] text-[var(--text-on-beige)] overflow-hidden shadow-xl">
              <div className="grid lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <p className="text-xs sm:text-sm font-extrabold text-[#B81D2D]">
                        {t(UI_TEXT.tagline, lang)}
                      </p>
                      <button
                        type="button"
                        onClick={toggleTheme}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/8 hover:bg-black/14 text-xs font-extrabold text-[#221715] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                      >
                        {theme === 'dark' ? (
                          <Sun className="w-3.5 h-3.5 text-[#A76B12]" />
                        ) : (
                          <Moon className="w-3.5 h-3.5 text-[#135F45]" />
                        )}
                        <span>{theme === 'dark' ? t(UI_TEXT.themeLight, lang) : t(UI_TEXT.themeDark, lang)}</span>
                      </button>
                    </div>

                    <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#1D1514] leading-tight">
                      {t(UI_TEXT.heroHeadline, lang)}
                    </h1>
                    <p className="mt-3 text-sm sm:text-base text-[#5C4B44] max-w-2xl leading-relaxed font-medium">
                      {t(UI_TEXT.heroSub, lang)}
                    </p>
                  </div>

                  {/* Clean Hairline KPI Bar on Beige */}
                  <div className="grid grid-cols-3 gap-4 py-4 border-y border-black/10">
                    <div>
                      <div className="text-xs font-bold text-[#5C4B44]">
                        {lang === 'ar' ? 'تقدم السكيب روم' : 'Escape Progress'}
                      </div>
                      <div className="mt-1 font-mono-tabular text-xl font-extrabold text-[#135F45]">
                        {escapeProgress.village + escapeProgress.train} / 8
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-bold text-[#5C4B44]">
                        {lang === 'ar' ? 'جولات البازار' : 'Rounds Played'}
                      </div>
                      <div className="mt-1 font-mono-tabular text-xl font-extrabold text-[#1D1514]">
                        {scores.length}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-bold text-[#5C4B44]">
                        {lang === 'ar' ? 'أعلى سكور' : 'Best Score'}
                      </div>
                      <div className="mt-1 font-mono-tabular text-xl font-extrabold text-[#B81D2D]">
                        {bestPersonalScore}
                      </div>
                    </div>
                  </div>

                  {/* Player Name & Primary CTA */}
                  <div className="flex flex-wrap items-end gap-3">
                    <div className="flex-1 min-w-[200px] max-w-xs">
                      <label className="block text-xs font-extrabold text-[#135F45] mb-1.5">
                        {t(UI_TEXT.playerLabel, lang)}
                      </label>
                      <input
                        type="text"
                        value={playerName}
                        onChange={(e) => {
                          setPlayerName(e.target.value);
                          savePlayerName(e.target.value);
                        }}
                        placeholder={t(UI_TEXT.defaultPlayer, lang)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/90 border border-black/15 focus:border-[#B81D2D] text-sm font-bold text-[#1D1514] outline-none transition-colors"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenGame('escape-room')}
                      className="px-7 py-3 rounded-xl bg-[#B81D2D] hover:bg-[#9C1624] text-white font-display font-extrabold text-base cursor-pointer transition-transform active:scale-95 shadow-md whitespace-nowrap shrink-0"
                    >
                      {lang === 'ar' ? 'اختار قصة السكيب روم' : 'Choose Escape Story'}
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6 border-t lg:border-t-0 lg:border-s border-black/10">
                  <ChristmasArcadeDiorama />
                </div>
              </div>
            </section>

            {/* 1. FLAGSHIP ESCAPE ROOM SHOWCASE — Crown Jewel of the Arcade */}
            <section className="rounded-3xl border-2 border-[#E4B254]/55 bg-[var(--bg-surface)] text-[var(--text-primary)] p-6 sm:p-9 shadow-xl space-y-7">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[var(--border-subtle)]">
                <div className="space-y-2 max-w-3xl">
                  <div className="text-xs sm:text-sm font-extrabold text-[var(--text-accent-gold)]">
                    01 · {featuredGame.category[lang]} · {featuredGame.difficulty[lang]} · {featuredGame.duration[lang]}
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)]">
                    {featuredGame.title[lang]}
                  </h2>
                  <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed font-medium">
                    {featuredGame.subtitle[lang]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenGame('escape-room')}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-display font-extrabold text-base cursor-pointer shadow-lg transition-transform active:scale-95 whitespace-nowrap shrink-0"
                >
                  <span>{lang === 'ar' ? 'ابدأ مغامرة السكيب روم' : 'Enter Flagship Escape Rooms'}</span>
                  {lang === 'ar' ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Flagship Story 1 Cover Card */}
                <button
                  type="button"
                  onClick={() => handleOpenGame('escape-room')}
                  className="group text-start rounded-2xl border border-[var(--border-subtle)] hover:border-[#E4B254] bg-[var(--bg-surface-2)] overflow-hidden transition-all duration-200 hover:-translate-y-1 shadow-md cursor-pointer flex flex-col justify-between"
                >
                  <GameArtwork gameId="escape-room" lang={lang} showCoverTitle />
                  <div className="p-5 w-full space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span className="text-[var(--text-accent-gold)]">
                        {lang === 'ar' ? 'القصة الأولى · ساعة القرية' : 'Story 1 · Village Clock'}
                      </span>
                      <span className="font-mono-tabular text-[var(--text-accent-pine)]">
                        {escapeProgress.village} / 4
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      {lang === 'ar'
                        ? '١. ساحة القرية ← ٢. ورشة الروبوت Jingle ← ٣. مطبخ البسكوت ← ٤. برج الساعة'
                        : '1. Village Square → 2. Toy Workshop → 3. Cookie Kitchen → 4. Clock Tower'}
                    </p>
                    <div className="h-2 w-full rounded-full bg-[var(--bg-surface)] overflow-hidden">
                      <div
                        className="h-full bg-[#32BC89] transition-all duration-300"
                        style={{ width: `${(escapeProgress.village / 4) * 100}%` }}
                      />
                    </div>
                  </div>
                </button>

                {/* Flagship Story 2 Cover Card */}
                <button
                  type="button"
                  onClick={() => handleOpenGame('escape-room')}
                  className="group text-start rounded-2xl border border-[var(--border-subtle)] hover:border-[#63CBE3] bg-[var(--bg-surface-2)] overflow-hidden transition-all duration-200 hover:-translate-y-1 shadow-md cursor-pointer flex flex-col justify-between"
                >
                  <GameArtwork gameId="escape-train" lang={lang} showCoverTitle />
                  <div className="p-5 w-full space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span className="text-[var(--text-accent-sky)]">
                        {lang === 'ar' ? 'القصة الثانية · القطار السريع' : 'Story 2 · North Pole Express'}
                      </span>
                      <span className="font-mono-tabular text-[var(--text-accent-gold)]">
                        {escapeProgress.train} / 4
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      {lang === 'ar'
                        ? '١. عربة التذاكر ← ٢. غلاية البخار ← ٣. شحنة الهدايا ← ٤. قمرة الشفق'
                        : '1. Ticket Booth → 2. Steam Boiler → 3. Cargo Car → 4. Aurora Cab'}
                    </p>
                    <div className="h-2 w-full rounded-full bg-[var(--bg-surface)] overflow-hidden">
                      <div
                        className="h-full bg-[#E4B254] transition-all duration-300"
                        style={{ width: `${(escapeProgress.train / 4) * 100}%` }}
                      />
                    </div>
                  </div>
                </button>
              </div>
            </section>

            {/* 2. TWO-PLAYER FRIEND DUELS */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] flex items-center gap-2.5">
                  <Users className="w-6 h-6 text-[var(--text-accent-red)]" />
                  <span>
                    {lang === 'ar'
                      ? '02. ألعاب الصحاب (٢ لاعبين على نفس الجهاز)'
                      : '02. Friend Duels (2 Players on One Device)'}
                  </span>
                </h2>
                <span className="text-xs font-bold text-[var(--text-muted)]">
                  {lang === 'ar'
                    ? 'العب ضد صاحبك على نفس الكيبورد أو التاتش'
                    : 'Play head-to-head on one keyboard or touch screen'}
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {twoPlayerGames.map((game, index) => (
                  <article
                    key={game.id}
                    className="group rounded-3xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between transition-all duration-150 hover:-translate-y-1 shadow-md"
                  >
                    <div>
                      <div className="border-b border-[var(--border-subtle)]">
                        <GameArtwork gameId={game.id} lang={lang} showCoverTitle />
                      </div>
                      <div className="p-6 space-y-2">
                        <div className="text-xs font-bold text-[var(--text-accent-red)]">
                          0{index + 2} · {game.category[lang]} · {game.difficulty[lang]} · {game.duration[lang]}
                        </div>
                        <h3 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                          {game.title[lang]}
                        </h3>
                        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                          {game.subtitle[lang]}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 pb-6">
                      <button
                        type="button"
                        onClick={() => handleOpenGame(game.id)}
                        className="w-full py-3 px-4 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-display font-extrabold text-sm transition-colors cursor-pointer"
                      >
                        {t(UI_TEXT.playNow, lang)}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* 3. ORDERED SOLO & PARTY ARCADE CHALLENGES */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
                  {lang === 'ar'
                    ? '03. تحديات البازار (أسئلة · ذاكرة · اختلافات · سرعة · كتابة · رسم)'
                    : '03. Bazaar Challenges (Quiz · Memory · Differences · Speed · Typing · Draw)'}
                </h2>
                <span className="text-xs font-bold text-[var(--text-muted)]">
                  {lang === 'ar' ? '٦ تحديات مبهجة بمهام كريسماس حقيقية' : '6 story-driven solo & party challenges'}
                </span>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {soloGridGames.map((game, index) => (
                  <article
                    key={game.id}
                    className="group rounded-3xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between transition-all duration-150 hover:-translate-y-1 shadow-md"
                  >
                    <div>
                      <div className="border-b border-[var(--border-subtle)]">
                        <GameArtwork gameId={game.id} lang={lang} showCoverTitle />
                      </div>
                      <div className="p-5 space-y-2">
                        <div className="text-xs font-bold text-[var(--text-accent-pine)]">
                          0{index + 4} · {game.category[lang]} · {game.difficulty[lang]} · {game.duration[lang]}
                        </div>
                        <h3 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                          {game.title[lang]}
                        </h3>
                        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                          {game.subtitle[lang]}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5">
                      <button
                        type="button"
                        onClick={() => handleOpenGame(game.id)}
                        className={`w-full py-2.5 px-4 rounded-xl text-white font-display font-extrabold text-sm transition-colors cursor-pointer ${
                          index % 2 === 0
                            ? 'bg-[var(--btn-pine)] hover:bg-[var(--btn-pine-hover)]'
                            : 'bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)]'
                        }`}
                      >
                        {t(UI_TEXT.playNow, lang)}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        ) : view === 'INSTRUCTIONS' ? (
          /* PRE-GAME INSTRUCTION SCREEN */
          <div className="max-w-2xl mx-auto rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-lg animate-pop">
            <GameArtwork
              gameId={activeGameMeta.id}
              lang={lang}
              showCoverTitle
              className="border-b border-[var(--border-subtle)]"
            />
            <div className="p-6 sm:p-8 space-y-5">
              <div>
                <div className="text-xs text-[var(--text-accent-red)] font-extrabold mb-1">
                  {t(UI_TEXT.howToPlay, lang)} · {activeGameMeta.duration[lang]}
                </div>
                <h2 className="font-display text-3xl font-extrabold text-[var(--text-primary)]">
                  {activeGameMeta.title[lang]}
                </h2>
              </div>

              <div className="space-y-3 text-sm">
                <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
                  <div className="font-extrabold text-[var(--text-accent-red)] mb-1">
                    {t(UI_TEXT.objective, lang)}
                  </div>
                  <p className="text-[var(--text-primary)] font-bold">
                    {activeGameMeta.instructions.objective[lang]}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
                  <div className="font-extrabold text-[var(--text-accent-pine)] mb-1">
                    {t(UI_TEXT.controls, lang)}
                  </div>
                  <p className="text-[var(--text-primary)] font-bold">
                    {activeGameMeta.instructions.controls[lang]}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
                  <div className="font-extrabold text-[var(--text-accent-gold)] mb-1">
                    {t(UI_TEXT.rules, lang)}
                  </div>
                  <p className="text-[var(--text-primary)] font-bold">
                    {activeGameMeta.instructions.rules[lang]}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleStartSelectedGame}
                  className="flex-1 py-3.5 px-6 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-display font-extrabold text-base cursor-pointer shadow-sm"
                >
                  {t(UI_TEXT.startGame, lang)}
                </button>
                <button
                  type="button"
                  onClick={() => setView('LOBBY')}
                  className="py-3.5 px-5 rounded-xl bg-[var(--btn-pine)] hover:bg-[var(--btn-pine-hover)] text-white font-display font-bold text-sm cursor-pointer"
                >
                  {t(UI_TEXT.backToArcade, lang)}
                </button>
              </div>
            </div>
          </div>
        ) : view === 'GAME' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  soundManager.playSfx('click');
                  setView('LOBBY');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs font-extrabold text-[var(--text-primary)] cursor-pointer shadow-xs"
              >
                {lang === 'ar' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                {t(UI_TEXT.backToArcade, lang)}
              </button>
              <span className="font-display font-extrabold text-sm text-[var(--text-accent-red)]">
                {activeGameMeta.title[lang]}
              </span>
            </div>

            {activeGameId === 'escape-room' && (
              <EscapeRoomGame
                lang={lang}
                playerName={playerName || t(UI_TEXT.defaultPlayer, lang)}
                onFinishScore={handleFinishScore}
                onBackToArcade={() => setView('LOBBY')}
              />
            )}
            {activeGameId === 'snow-tug' && (
              <SnowTugGame
                lang={lang}
                onFinishScore={handleFinishScore}
                onBackToArcade={() => setView('LOBBY')}
              />
            )}
            {activeGameId === 'gift-dash' && (
              <GiftDashGame
                lang={lang}
                onFinishScore={handleFinishScore}
                onBackToArcade={() => setView('LOBBY')}
              />
            )}
            {activeGameId === 'reflex-rush' && (
              <ReflexRushGame
                lang={lang}
                onFinishScore={handleFinishScore}
                onBackToArcade={() => setView('LOBBY')}
              />
            )}
            {activeGameId === 'memory-masters' && (
              <MemoryMastersGame
                lang={lang}
                onFinishScore={handleFinishScore}
                onBackToArcade={() => setView('LOBBY')}
              />
            )}
            {activeGameId === 'type-master' && (
              <TypeMasterGame
                lang={lang}
                onFinishScore={handleFinishScore}
                onBackToArcade={() => setView('LOBBY')}
              />
            )}
            {activeGameId === 'spot-the-glitch' && (
              <SpotTheGlitchGame
                lang={lang}
                onFinishScore={handleFinishScore}
                onBackToArcade={() => setView('LOBBY')}
              />
            )}
            {activeGameId === 'brain-battle' && (
              <BrainBattleGame
                lang={lang}
                onFinishScore={handleFinishScore}
                onBackToArcade={() => setView('LOBBY')}
              />
            )}
            {activeGameId === 'draw-guess' && (
              <DrawGuessGame
                lang={lang}
                onFinishScore={handleFinishScore}
                onBackToArcade={() => setView('LOBBY')}
              />
            )}
          </div>
        ) : (
          /* LEADERBOARD SCREEN */
          <div className="max-w-4xl mx-auto space-y-6 animate-pop">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-extrabold text-[var(--text-primary)] flex items-center gap-2">
                  <Trophy className="w-7 h-7 text-[var(--text-accent-gold)]" />
                  <span>{t(UI_TEXT.navLeaderboard, lang)}</span>
                </h2>
                <p className="text-xs font-bold text-[var(--text-muted)] mt-1">
                  {t(UI_TEXT.localScoreNotice, lang)}
                </p>
              </div>
              {scores.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearAllScores();
                    setScores([]);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--btn-red)] hover:text-white border border-[var(--border-subtle)] text-xs font-extrabold text-[var(--text-accent-red)] cursor-pointer transition-colors"
                >
                  {lang === 'ar' ? 'مسح السجل المحلي' : 'Clear Local Scores'}
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-xs">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setLbGameFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                    lbGameFilter === 'all'
                      ? 'bg-[var(--btn-red)] text-white'
                      : 'bg-[var(--bg-surface-2)] text-[var(--text-primary)]'
                  }`}
                >
                  {lang === 'ar' ? 'الكل' : 'All'}
                </button>
                {GAMES_CATALOG.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setLbGameFilter(g.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                      lbGameFilter === g.id
                        ? 'bg-[var(--btn-red)] text-white'
                        : 'bg-[var(--bg-surface-2)] text-[var(--text-primary)]'
                    }`}
                  >
                    {g.title[lang]}
                  </button>
                ))}
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setLbSortBy('highest')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                    lbSortBy === 'highest'
                      ? 'bg-[var(--btn-pine)] text-white'
                      : 'bg-[var(--bg-surface-2)] text-[var(--text-muted)]'
                  }`}
                >
                  {lang === 'ar' ? 'أعلى نقاط' : 'Top Score'}
                </button>
                <button
                  type="button"
                  onClick={() => setLbSortBy('recent')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                    lbSortBy === 'recent'
                      ? 'bg-[var(--btn-pine)] text-white'
                      : 'bg-[var(--bg-surface-2)] text-[var(--text-muted)]'
                  }`}
                >
                  {lang === 'ar' ? 'الأحدث' : 'Recent'}
                </button>
              </div>
            </div>

            {visibleScores.length === 0 ? (
              <div className="p-10 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center text-sm font-bold text-[var(--text-muted)]">
                {lang === 'ar'
                  ? 'لسه مفيش نتائج متسجلة على الجهاز ده. العب أي لعبة واسمك هيظهر هنا!'
                  : 'No local scores yet on this device. Play any game to claim the top spot!'}
              </div>
            ) : (
              <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden shadow-sm">
                <table className="w-full text-sm text-start">
                  <thead className="bg-[var(--bg-surface-2)] text-xs font-extrabold text-[var(--text-primary)]">
                    <tr>
                      <th className="p-3.5">#</th>
                      <th className="p-3.5">{lang === 'ar' ? 'البطل' : 'Player'}</th>
                      <th className="p-3.5">{lang === 'ar' ? 'اللعبة' : 'Game'}</th>
                      <th className="p-3.5">{lang === 'ar' ? 'الإنجاز' : 'Stat'}</th>
                      <th className="p-3.5">{lang === 'ar' ? 'النقاط' : 'Score'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {visibleScores.slice(0, 25).map((row, idx) => {
                      const gMeta = GAMES_CATALOG.find((g) => g.id === row.gameId);
                      return (
                        <tr key={row.id} className="hover:bg-[var(--bg-surface-2)]/70">
                          <td className="p-3.5 font-mono-tabular font-extrabold text-[var(--text-accent-red)]">
                            {idx + 1}
                          </td>
                          <td className="p-3.5 font-extrabold text-[var(--text-primary)]">{row.playerName}</td>
                          <td className="p-3.5 text-[var(--text-muted)] font-bold">{gMeta?.title[lang]}</td>
                          <td className="p-3.5 font-mono-tabular text-[var(--text-accent-gold)] font-bold">
                            {row.metricValue}
                          </td>
                          <td className="p-3.5 font-mono-tabular font-extrabold text-[var(--text-accent-pine)]">
                            {row.score}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* AUDIO SETTINGS MODAL */}
      {showAudioModal && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-strong)] p-6 space-y-5 text-[var(--text-primary)] shadow-2xl animate-pop">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                {t(UI_TEXT.navAudio, lang)}
              </h3>
              <button
                type="button"
                onClick={() => setShowAudioModal(false)}
                className="p-1.5 rounded-lg bg-[var(--bg-surface-2)] text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="font-extrabold">{t(UI_TEXT.soundMuteAll, lang)}</span>
                <input
                  type="checkbox"
                  checked={audioCfg.muted}
                  onChange={(e) => soundManager.setMuted(e.target.checked)}
                  className="w-5 h-5 accent-[#C82838]"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="font-extrabold">{t(UI_TEXT.soundMusic, lang)}</span>
                <input
                  type="checkbox"
                  checked={audioCfg.musicEnabled}
                  onChange={(e) => soundManager.setMusicEnabled(e.target.checked)}
                  className="w-5 h-5 accent-[#166B4E]"
                />
              </label>

              <div>
                <div className="flex justify-between text-xs font-bold text-[var(--text-muted)] mb-1">
                  <span>{t(UI_TEXT.soundMusic, lang)}</span>
                  <span className="font-mono-tabular">{Math.round(audioCfg.musicVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={audioCfg.musicVolume}
                  onChange={(e) => soundManager.setMusicVolume(Number(e.target.value))}
                  className="w-full accent-[#166B4E]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-[var(--text-muted)] mb-1">
                  <span>{t(UI_TEXT.soundSfx, lang)}</span>
                  <span className="font-mono-tabular">{Math.round(audioCfg.sfxVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={audioCfg.sfxVolume}
                  onChange={(e) => soundManager.setSfxVolume(Number(e.target.value))}
                  className="w-full accent-[#C82838]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ORGANIZER SESSION TIMER MODAL (PIN-gated when timed session is active/expired) */}
      {showSessionModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-strong)] p-6 space-y-5 text-[var(--text-primary)] shadow-2xl animate-pop">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-extrabold text-[var(--text-primary)] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#E4B254]" />
                <span>
                  {lang === 'ar' ? 'إعدادات جلسة البازار (للمنظّم)' : 'Bazaar Session Manager (Organizer)'}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowSessionModal(false);
                  setOrganizerUnlocked(false);
                  setOrganizerPin('');
                  setOrganizerPinError(false);
                }}
                className="p-1.5 rounded-lg bg-[var(--bg-surface-2)] text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(sessionState.active || sessionState.expired) && !organizerUnlocked ? (
              <form onSubmit={handleVerifyOrganizerPin} className="space-y-4">
                <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-muted)] leading-relaxed flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-[#E4B254] shrink-0 mt-0.5" />
                  <span>
                    {lang === 'ar'
                      ? 'الجلسة شغالة حالياً! أدخل الرقم السري للمشرف لتغيير المدة أو فتح اللعب الحر.'
                      : 'A timed session is active! Enter the supervisor PIN to adjust duration or switch to Free Play.'}
                  </span>
                </div>

                {organizerPinError && (
                  <div className="p-3 rounded-xl bg-[#C82838]/20 border border-[#EE525F] text-xs font-extrabold text-[#FF9AA2] animate-shake">
                    {lang === 'ar' ? '❌ الرقم السري غير صحيح، حاول تاني!' : '❌ Incorrect supervisor PIN, try again!'}
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={8}
                    value={organizerPin}
                    onChange={(e) => setOrganizerPin(e.target.value)}
                    placeholder={lang === 'ar' ? 'الرقم السري للمشرف' : 'Supervisor PIN'}
                    className={`flex-1 px-4 py-2.5 rounded-xl bg-[var(--bg-surface-2)] border text-sm font-mono-tabular text-[var(--text-primary)] outline-none ${
                      organizerPinError ? 'border-[#EE525F] animate-shake' : 'border-[var(--border-subtle)] focus:border-[#E4B254]'
                    }`}
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white text-xs font-extrabold cursor-pointer"
                  >
                    {lang === 'ar' ? 'دخول' : 'Unlock'}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <p className="text-xs font-bold text-[var(--text-muted)]">
                  {lang === 'ar'
                    ? 'اضبط مدة الجلسة لكل زائر (١٠ دقائق الافتراضي، ٥ دقائق، لعب حر بدون تايمر، أو مدة مخصصة).'
                    : 'Set visitor session timer (10 min default, 5 min, Free Play, or custom duration).'}
                </p>

                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => applyOrganizerSession(10, sessionCfg.allowFinishCurrentRound)}
                    className="py-2.5 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-extrabold text-xs cursor-pointer"
                  >
                    {lang === 'ar' ? '١٠ دقائق' : '10 Minutes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyOrganizerSession(5, sessionCfg.allowFinishCurrentRound)}
                    className="py-2.5 rounded-xl bg-[var(--btn-pine)] hover:bg-[var(--btn-pine-hover)] text-white font-extrabold text-xs cursor-pointer"
                  >
                    {lang === 'ar' ? '٥ دقائق' : '5 Minutes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyOrganizerSession(0, true)}
                    className="py-2.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-extrabold text-xs cursor-pointer"
                  >
                    {lang === 'ar' ? 'لعب حر' : 'Free Play'}
                  </button>
                </div>

                <div className="flex gap-2 items-center pt-1">
                  <input
                    type="number"
                    min={0.5}
                    max={60}
                    step={0.5}
                    value={customMinutesInput}
                    onChange={(e) => setCustomMinutesInput(e.target.value)}
                    className="w-24 px-3 py-2 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-sm font-mono-tabular text-[var(--text-primary)]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = Math.max(0.5, Number(customMinutesInput) || 10);
                      applyOrganizerSession(val, sessionCfg.allowFinishCurrentRound);
                    }}
                    className="flex-1 py-2 rounded-lg bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-extrabold text-xs cursor-pointer"
                  >
                    {lang === 'ar' ? 'ابدأ مدة مخصصة (دقائق)' : 'Start Custom Timer (min)'}
                  </button>
                </div>

                <label className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sessionCfg.allowFinishCurrentRound}
                    onChange={(e) => {
                      const updated = { ...sessionCfg, allowFinishCurrentRound: e.target.checked };
                      saveSessionConfig(updated);
                      setSessionCfg(updated);
                      setSessionState((s) => ({ ...s, allowFinishCurrentRound: e.target.checked }));
                    }}
                    className="w-4 h-4 accent-[#166B4E]"
                  />
                  <span>
                    {lang === 'ar'
                      ? 'السماح بإكمال الجولة الحالية عند انتهاء الوقت'
                      : 'Allow finishing the current round when time expires'}
                  </span>
                </label>
              </>
            )}
          </div>
        </div>
      )}

      {/* FULLSCREEN TIME-UP OVERLAY ON TOP OF ACTIVE GAME */}
      {showSessionOverlay && (
        <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border-2 border-[#E4B254] bg-[var(--bg-surface)] p-6 sm:p-8 text-center space-y-5 text-[var(--text-primary)] shadow-2xl animate-pop">
            <SnowyCharacter
              expression={sessionState.renewalsUsed === 0 ? 'delighted' : 'worried'}
              size={104}
              className="mx-auto animate-float"
            />

            {sessionState.renewalsUsed === 0 ? (
              <>
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#E4B254]">
                    <Clock className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'انتهت مدة الجلسة' : 'Session Timer Finished'}</span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
                    {lang === 'ar' ? 'انتهى وقتك الحالي! ⏱️' : 'Your Time Is Up! ⏱️'}
                  </h2>
                  <p className="text-sm font-bold text-[var(--text-muted)] leading-relaxed">
                    {lang === 'ar'
                      ? 'لعبتك لسه محفوظة زي ما هي! تقدر تجدد ١٠ دقائق إضافية مرة واحدة وتكمّل من مكان ما وقفت فوراً.'
                      : 'Your game progress is safely paused underneath! You can renew +10 extra minutes once to keep playing.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleRenewTenMinutesOnce}
                  className="w-full py-3.5 px-5 rounded-xl bg-[var(--btn-pine)] hover:bg-[var(--btn-pine-hover)] text-white font-display font-extrabold text-base cursor-pointer shadow-lg transition-transform active:scale-95"
                >
                  {lang === 'ar'
                    ? 'تجديد ١٠ دقائق إضافية (مرة واحدة) ⏱️'
                    : 'Renew +10 Minutes (1-Time Only) ⏱️'}
                </button>

                {!showOverlayPinForm ? (
                  <button
                    type="button"
                    onClick={() => setShowOverlayPinForm(true)}
                    className="text-xs font-extrabold text-[var(--text-muted)] hover:text-[var(--text-accent-gold)] underline cursor-pointer"
                  >
                    {lang === 'ar' ? 'أو فتح الجلسة بكلمة سر المشرف' : 'Or unlock with Supervisor PIN'}
                  </button>
                ) : (
                  <form onSubmit={handleVerifyOverlayPin} className="pt-2 border-t border-[var(--border-subtle)] space-y-3">
                    {overlayPinError && (
                      <div className="p-2.5 rounded-xl bg-[#C82838]/20 border border-[#EE525F] text-xs font-extrabold text-[#FF9AA2] animate-shake">
                        {lang === 'ar' ? '❌ الرقم السري غير صحيح!' : '❌ Incorrect supervisor PIN!'}
                      </div>
                    )}
                    {!overlaySupervisorVerified ? (
                      <div className="flex gap-2">
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={8}
                          value={overlayPin}
                          onChange={(e) => setOverlayPin(e.target.value)}
                          placeholder={lang === 'ar' ? 'الرقم السري للمشرف' : 'Supervisor PIN'}
                          className={`flex-1 px-3.5 py-2 rounded-xl bg-[var(--bg-surface-2)] border text-sm font-mono-tabular outline-none ${
                            overlayPinError ? 'border-[#EE525F] animate-shake' : 'border-[var(--border-subtle)] focus:border-[#E4B254]'
                          }`}
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-[var(--btn-red)] text-white text-xs font-extrabold cursor-pointer"
                        >
                          {lang === 'ar' ? 'فتح' : 'Unlock'}
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => applyOrganizerSession(10, sessionCfg.allowFinishCurrentRound)}
                          className="py-2 rounded-xl bg-[var(--btn-red)] text-white text-xs font-extrabold cursor-pointer"
                        >
                          {lang === 'ar' ? '+١٠ دق' : '+10 min'}
                        </button>
                        <button
                          type="button"
                          onClick={() => applyOrganizerSession(5, sessionCfg.allowFinishCurrentRound)}
                          className="py-2 rounded-xl bg-[var(--btn-pine)] text-white text-xs font-extrabold cursor-pointer"
                        >
                          {lang === 'ar' ? '+٥ دق' : '+5 min'}
                        </button>
                        <button
                          type="button"
                          onClick={() => applyOrganizerSession(0, true)}
                          className="py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs font-extrabold cursor-pointer"
                        >
                          {lang === 'ar' ? 'لعب حر' : 'Free Play'}
                        </button>
                      </div>
                    )}
                  </form>
                )}
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#EE525F]">
                    <Lock className="w-4 h-4" />
                    <span>
                      {lang === 'ar'
                        ? 'تم استخدام التجديد المجاني بالفعل'
                        : 'Free Renewal Already Used'}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
                    {lang === 'ar' ? 'انتهى وقت الجلسة بالكامل 🔒' : 'Session Time Locked 🔒'}
                  </h2>
                  <p className="text-sm font-bold text-[var(--text-muted)] leading-relaxed">
                    {lang === 'ar'
                      ? 'انتهت الـ ١٠ دقائق الإضافية! لبدء وقت جديد أو استكمال اللعب، اطلب من مشرف البازار إدخال الرقم السري.'
                      : 'Your extra 10 minutes are up! Ask the bazaar supervisor to enter the PIN to unlock more time.'}
                  </p>
                </div>

                {!overlaySupervisorVerified ? (
                  <form onSubmit={handleVerifyOverlayPin} className="space-y-3 pt-1">
                    {overlayPinError && (
                      <div className="p-3 rounded-xl bg-[#C82838]/20 border border-[#EE525F] text-xs font-extrabold text-[#FF9AA2] animate-shake">
                        {lang === 'ar'
                          ? '❌ الرقم السري غير صحيح! جرب تاني.'
                          : '❌ Incorrect supervisor PIN! Try again.'}
                      </div>
                    )}
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={8}
                      value={overlayPin}
                      onChange={(e) => setOverlayPin(e.target.value)}
                      placeholder={lang === 'ar' ? 'أدخل الرقم السري للمشرف...' : 'Enter supervisor PIN...'}
                      className={`w-full px-4 py-3 rounded-xl bg-[var(--bg-surface-2)] border text-center text-base font-mono-tabular tracking-widest outline-none ${
                        overlayPinError ? 'border-[#EE525F] animate-shake' : 'border-[var(--border-subtle)] focus:border-[#E4B254]'
                      }`}
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-display font-extrabold text-base cursor-pointer shadow-md"
                    >
                      {lang === 'ar' ? 'تحقق من مشرف البازار 🔓' : 'Verify Supervisor PIN 🔓'}
                    </button>
                  </form>
                ) : (
                  <div className="space-y-3 pt-1 animate-pop">
                    <div className="p-3 rounded-xl bg-[#166B4E]/25 border border-[#32BC89] text-xs font-extrabold text-[#32BC89]">
                      {lang === 'ar'
                        ? '✓ تم التحقق! اختار المدة الجديدة:'
                        : '✓ Verified! Choose new session duration:'}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => applyOrganizerSession(10, sessionCfg.allowFinishCurrentRound)}
                        className="py-3 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white text-xs font-extrabold cursor-pointer"
                      >
                        {lang === 'ar' ? '+١٠ دقائق' : '+10 min'}
                      </button>
                      <button
                        type="button"
                        onClick={() => applyOrganizerSession(5, sessionCfg.allowFinishCurrentRound)}
                        className="py-3 rounded-xl bg-[var(--btn-pine)] hover:bg-[var(--btn-pine-hover)] text-white text-xs font-extrabold cursor-pointer"
                      >
                        {lang === 'ar' ? '+٥ دقائق' : '+5 min'}
                      </button>
                      <button
                        type="button"
                        onClick={() => applyOrganizerSession(0, true)}
                        className="py-3 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs font-extrabold cursor-pointer"
                      >
                        {lang === 'ar' ? 'لعب حر' : 'Free Play'}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* CLEAN FOOTER */}
      <footer className="relative z-10 border-t border-[var(--border-subtle)] bg-[var(--bg-footer)] py-5 px-6 text-center text-xs font-bold text-[var(--text-muted)]">
        {lang === 'ar'
          ? 'أركيد الكريسماس — بازار قسم التكنولوجيا · تجربة محلية سريعة بدون إنترنت'
          : 'Christmas Tech Arcade — School Technology Department Bazaar · Works 100% Locally'}
      </footer>
    </div>
  );
}
