import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Language } from '../../types/arcade';
import { soundManager } from '../../audio/soundManager';
import { SantaCharacter, SnowyCharacter } from '../../components/art/Characters';

interface SnowTugProps {
  lang: Language;
  onFinishScore: (score: number, metricLabel: string, metricValue: string, durationSec: number) => void;
  onBackToArcade: () => void;
}

export const SnowTugGame: React.FC<SnowTugProps> = ({
  lang,
  onFinishScore,
  onBackToArcade,
}) => {
  const [phase, setPhase] = useState<'MENU' | 'PLAYING' | 'ROUND_END' | 'RESULTS'>('MENU');
  const [roundNum, setRoundNum] = useState(1);
  const [p1Rounds, setP1Rounds] = useState(0);
  const [p2Rounds, setP2Rounds] = useState(0);
  const [ropePos, setRopePos] = useState(0);
  const [goldRush, setGoldRush] = useState(false);
  const [roundWinner, setRoundWinner] = useState<1 | 2 | null>(null);
  const [p1Taps, setP1Taps] = useState(0);
  const [p2Taps, setP2Taps] = useState(0);
  const [lastPuller, setLastPuller] = useState<1 | 2 | null>(null);

  const startMsRef = useRef<number>(Date.now());
  const roundLockRef = useRef<boolean>(false);

  const startMatch = () => {
    soundManager.playSfx('unlock');
    setRoundNum(1);
    setP1Rounds(0);
    setP2Rounds(0);
    setP1Taps(0);
    setP2Taps(0);
    setRopePos(0);
    setGoldRush(false);
    setRoundWinner(null);
    setLastPuller(null);
    roundLockRef.current = false;
    startMsRef.current = Date.now();
    setPhase('PLAYING');
  };

  useEffect(() => {
    if (phase !== 'PLAYING') {
      setGoldRush(false);
      return;
    }
    const id = window.setInterval(() => {
      setGoldRush((prev) => {
        const next = !prev;
        if (next) soundManager.playSfx('discover');
        return next;
      });
    }, 3200);
    return () => clearInterval(id);
  }, [phase]);

  const handlePull = useCallback(
    (player: 1 | 2) => {
      if (phase !== 'PLAYING' || roundLockRef.current) return;
      soundManager.playSfx('tick');
      const power = goldRush ? 11 : 6;
      setLastPuller(player);

      if (player === 1) setP1Taps((t) => t + 1);
      else setP2Taps((t) => t + 1);

      setRopePos((prev) => {
        const next = player === 1 ? prev - power : prev + power;
        if (next <= -100 || next >= 100) {
          roundLockRef.current = true;
          const winner: 1 | 2 = next <= -100 ? 1 : 2;
          setRoundWinner(winner);

          const nextP1 = winner === 1 ? p1Rounds + 1 : p1Rounds;
          const nextP2 = winner === 2 ? p2Rounds + 1 : p2Rounds;
          setP1Rounds(nextP1);
          setP2Rounds(nextP2);

          if (nextP1 >= 2 || nextP2 >= 2) {
            soundManager.playSfx('victory');
            setPhase('RESULTS');
            const dur = Math.max(5, Math.round((Date.now() - startMsRef.current) / 1000));
            const winTaps = winner === 1 ? p1Taps + 1 : p2Taps + 1;
            const totalScore = Math.max(300, 900 + winTaps * 8 - dur * 3);
            onFinishScore(
              totalScore,
              lang === 'ar' ? 'الفائز' : 'Winner',
              winner === 1
                ? lang === 'ar'
                  ? 'لاعب ١ (سانتا)'
                  : 'P1 (Santa)'
                : lang === 'ar'
                ? 'لاعب ٢ (سنوي)'
                : 'P2 (Snowy)',
              dur
            );
          } else {
            soundManager.playSfx('correct');
            setPhase('ROUND_END');
          }
          return winner === 1 ? -100 : 100;
        }
        return next;
      });
    },
    [goldRush, lang, onFinishScore, p1Rounds, p1Taps, p2Rounds, p2Taps, phase]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'PLAYING' || e.repeat) return;
      const key = e.key.toLowerCase();
      if (key === 'a' || key === 'ش') {
        e.preventDefault();
        handlePull(1);
      } else if (key === 'l' || key === 'م' || e.key === 'ArrowRight') {
        e.preventDefault();
        handlePull(2);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePull, phase]);

  const startNextRound = () => {
    soundManager.playSfx('click');
    setRoundNum((r) => r + 1);
    setRopePos(0);
    setRoundWinner(null);
    setLastPuller(null);
    roundLockRef.current = false;
    setPhase('PLAYING');
  };

  if (phase === 'MENU') {
    return (
      <div className="max-w-3xl mx-auto rounded-3xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 md:p-8 space-y-6 shadow-md text-center">
        <h2 className="font-display text-3xl font-extrabold text-[var(--text-accent-red)]">
          {lang === 'ar' ? 'شد الحبل الثلجي — تحدي ٢ لاعبين' : 'Snowball Tug-of-War — 2-Player Duel'}
        </h2>
        <p className="text-sm text-[var(--text-muted)] max-w-xl mx-auto">
          {lang === 'ar'
            ? 'صاحبين على كيبورد واحد! فريق سانتا ضد فريق Snowy في ٣ جولات حماسية. لما تظهر النجمة الذهبية الشدة بتتضاعف ×٢!'
            : 'Two friends on one keyboard! Team Santa vs Team Snowy in Best-of-3 rounds. Tap fast when the Golden Star shines for 2x power!'}
        </p>

        <div className="grid sm:grid-cols-2 gap-4 text-start">
          <div className="p-5 rounded-2xl bg-[var(--bg-surface-2)] border-2 border-[#D93848]/45 flex items-center gap-4">
            <SantaCharacter expression="determined" size={76} className="shrink-0" />
            <div>
              <div className="font-display font-extrabold text-lg text-[var(--text-accent-red)]">
                {lang === 'ar' ? 'اللاعب ١ — فريق سانتا' : 'Player 1 — Team Santa'}
              </div>
              <p className="text-xs font-bold text-[var(--text-primary)] mt-1">
                {lang === 'ar' ? 'اضغط زرار (A) بسرعة أو الزرار الأحمر!' : 'Mash key (A) or tap the Red button!'}
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[var(--bg-surface-2)] border-2 border-[#19875E]/55 flex items-center gap-4">
            <SnowyCharacter expression="determined" size={76} className="shrink-0" />
            <div>
              <div className="font-display font-extrabold text-lg text-[var(--text-accent-pine)]">
                {lang === 'ar' ? 'اللاعب ٢ — فريق Snowy' : 'Player 2 — Team Snowy'}
              </div>
              <p className="text-xs font-bold text-[var(--text-primary)] mt-1">
                {lang === 'ar'
                  ? 'اضغط زرار (L) أو السهم اليمين ← أو الزرار الأخضر!'
                  : 'Mash key (L) or Right Arrow or the Green button!'}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={startMatch}
          className="px-9 py-3.5 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-display font-extrabold text-lg cursor-pointer shadow-sm"
        >
          {lang === 'ar' ? 'ابدأ شد الحبل! 💪🎄' : 'Start Tug Duel! 💪🎄'}
        </button>
      </div>
    );
  }

  if (phase === 'RESULTS') {
    const winner = p1Rounds > p2Rounds ? 1 : 2;
    return (
      <div className="max-w-xl mx-auto rounded-3xl border-2 border-[#F4B942] bg-[var(--bg-surface)] p-8 text-center space-y-6 shadow-md animate-pop">
        <div className="flex justify-center">
          {winner === 1 ? (
            <SantaCharacter expression="delighted" size={126} className="animate-bounce-joy" />
          ) : (
            <SnowyCharacter expression="delighted" size={126} className="animate-bounce-joy" />
          )}
        </div>
        <h2 className="font-display text-3xl font-extrabold text-[var(--text-accent-gold)]">
          {winner === 1
            ? lang === 'ar'
              ? 'فريق سانتا كسب التحدي! 🏆🎅'
              : 'Team Santa Wins the Match! 🏆🎅'
            : lang === 'ar'
            ? 'فريق Snowy كسب التحدي! 🏆☃️'
            : 'Team Snowy Wins the Match! 🏆☃️'}
        </h2>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'لاعب ١ (سانتا)' : 'Player 1 (Santa)'}</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-[var(--text-accent-red)]">
              {p1Rounds} {lang === 'ar' ? 'جولات' : 'Rounds'} · {p1Taps} {lang === 'ar' ? 'ضغطة' : 'taps'}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'لاعب ٢ (سنوي)' : 'Player 2 (Snowy)'}</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-[var(--text-accent-pine)]">
              {p2Rounds} {lang === 'ar' ? 'جولات' : 'Rounds'} · {p2Taps} {lang === 'ar' ? 'ضغطة' : 'taps'}
            </div>
          </div>
        </div>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={startMatch}
            className="px-6 py-3 rounded-xl bg-[var(--btn-red)] text-white font-display font-extrabold cursor-pointer"
          >
            {lang === 'ar' ? 'مباراة تانية' : 'Rematch'}
          </button>
          <button
            type="button"
            onClick={onBackToArcade}
            className="px-6 py-3 rounded-xl bg-[var(--btn-pine)] text-white font-display font-bold cursor-pointer"
          >
            {lang === 'ar' ? 'الرجوع للأركيد' : 'Back to Arcade'}
          </button>
        </div>
      </div>
    );
  }

  const flagX = 450 + ropePos * 2.4;

  return (
    <div className="max-w-4xl mx-auto rounded-3xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-strong)] font-extrabold text-sm">
        <span className="text-[var(--text-accent-red)]">
          {lang === 'ar' ? `سانتا: ${p1Rounds}` : `Santa: ${p1Rounds}`}
        </span>
        <span className="font-display text-[var(--text-primary)]">
          {lang === 'ar' ? `جولة ${roundNum} (الأفضل من ٣)` : `Round ${roundNum} (Best of 3)`}
        </span>
        <span className="text-[var(--text-accent-pine)]">
          {lang === 'ar' ? `سنوي: ${p2Rounds}` : `Snowy: ${p2Rounds}`}
        </span>
      </div>

      <div
        className={`text-center py-2.5 rounded-xl text-xs font-extrabold transition-colors border ${
          goldRush
            ? 'bg-[#F4B942] border-[#FFF7EA] text-[#132A23] animate-pop shadow-sm'
            : 'bg-[var(--bg-surface-2)] border-transparent text-[var(--text-muted)]'
        }`}
      >
        {goldRush
          ? lang === 'ar'
            ? '⭐ نجمة ذهبية! اضغط دلوقتي لشدة مضاعفة ×٢! ⭐'
            : '⭐ GOLDEN STAR RUSH! 2X PULL POWER RIGHT NOW! ⭐'
          : lang === 'ar'
          ? 'شد الحبل ناحيتك! استخدم A لليسار و L / السهم لليمين'
          : 'Pull the candy-cane rope to your line! Mash A vs L / Right Arrow'}
      </div>

      <div className="relative rounded-2xl overflow-hidden border-2 border-[var(--border-strong)] bg-[#091D16]" dir="ltr">
        <svg viewBox="0 0 900 280" className="w-full h-auto block">
          <defs>
            <linearGradient id="tugSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#05130E" />
              <stop offset="65%" stopColor="#0D2B20" />
              <stop offset="100%" stopColor="#163F30" />
            </linearGradient>
            <linearGradient id="tugAurora" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#19875E" stopOpacity="0.15" />
              <stop offset="48%" stopColor="#38BDF8" stopOpacity="0.45" />
              <stop offset="85%" stopColor="#2FB080" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#19875E" stopOpacity="0.1" />
            </linearGradient>
            <radialGradient id="tugLanternHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFE17D" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#F4B942" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="900" height="280" fill="url(#tugSky)" />
          <path d="M 0 64 Q 230 22 470 58 T 900 38 L 900 88 Q 660 112 410 78 T 0 96 Z" fill="url(#tugAurora)" />
          {[
            [90, 40], [260, 26], [450, 38], [640, 28], [810, 44], [350, 62], [560, 56],
          ].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r="2.3" fill="#F4B942" className={i % 2 === 0 ? 'twinkle-odd' : 'twinkle-even'} />
          ))}

          {/* Distant Alpine Mountains & Pine Trees */}
          <path d="M 0 176 L 120 98 L 250 170 L 420 92 L 580 170 L 740 100 L 900 165 L 900 220 L 0 220 Z" fill="#0F2D23" />
          {[68, 152, 748, 835].map((tx, i) => (
            <g key={i} transform={`translate(${tx}, 168)`}>
              <polygon points="0,-46 -20,-4 20,-4" fill="#136B4B" />
              <polygon points="0,-60 -14,-22 14,-22" fill="#1C8C62" />
            </g>
          ))}

          <path d="M 0 185 Q 230 145 450 175 T 900 165 L 900 280 L 0 280 Z" fill="#DCE9F6" />
          <path d="M 0 218 Q 280 200 600 220 T 900 210 L 900 280 L 0 280 Z" fill="#F5F9FD" />

          {/* Glowing Finish Line Lantern Posts (Left P1 & Right P2) */}
          <g>
            <circle cx="210" cy="130" r="30" fill="url(#tugLanternHalo)" />
            <rect x="207" y="136" width="6" height="48" fill="#1F2937" />
            <circle cx="210" cy="130" r="9" fill="#D93848" stroke="#FFE184" strokeWidth="2.5" />
          </g>
          <g>
            <circle cx="690" cy="130" r="30" fill="url(#tugLanternHalo)" />
            <rect x="687" y="136" width="6" height="48" fill="#1F2937" />
            <circle cx="690" cy="130" r="9" fill="#19875E" stroke="#FFE184" strokeWidth="2.5" />
          </g>

          <line x1="210" y1="176" x2="210" y2="265" stroke="#D93848" strokeWidth="6" strokeDasharray="10 6" />
          <line x1="450" y1="168" x2="450" y2="265" stroke="#F4B942" strokeWidth="4" strokeDasharray="6 6" />
          <line x1="690" y1="176" x2="690" y2="265" stroke="#19875E" strokeWidth="6" strokeDasharray="10 6" />

          <line
            x1={flagX - 280}
            y1="196"
            x2={flagX + 280}
            y2="196"
            stroke="#D93848"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <line
            x1={flagX - 280}
            y1="196"
            x2={flagX + 280}
            y2="196"
            stroke="#FFF7EA"
            strokeWidth="10"
            strokeDasharray="12 12"
          />

          <rect x={flagX - 3} y="152" width="6" height="54" fill="#132A23" />
          <polygon points={`${flagX + 3},154 ${flagX + 36},165 ${flagX + 3},176`} fill="#F4B942" stroke="#132A23" strokeWidth="2" />

          {/* Pull Force Sparks */}
          {lastPuller === 1 && (
            <circle cx={flagX - 270} cy="160" r={goldRush ? 16 : 11} fill="#F4B942" opacity="0.65" />
          )}
          {lastPuller === 2 && (
            <circle cx={flagX + 270} cy="160" r={goldRush ? 16 : 11} fill="#F4B942" opacity="0.65" />
          )}

          <g transform={`translate(${flagX - 340}, ${lastPuller === 1 ? 100 : 105})`}>
            <SantaCharacter expression={goldRush ? 'delighted' : 'determined'} size={115} />
          </g>

          <g transform={`translate(${flagX + 225}, ${lastPuller === 2 ? 110 : 115})`}>
            <SnowyCharacter expression={goldRush ? 'delighted' : 'determined'} size={105} />
          </g>
        </svg>

        {phase === 'ROUND_END' && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center p-4">
            <div className="rounded-2xl bg-[var(--bg-surface)] border-2 border-[#F4B942] p-6 text-center space-y-4 max-w-sm w-full animate-pop">
              <h3 className="font-display text-2xl font-extrabold text-[var(--text-accent-gold)]">
                {roundWinner === 1
                  ? lang === 'ar'
                    ? 'سانتا كسب الجولة! 🎅'
                    : 'Santa Won the Round! 🎅'
                  : lang === 'ar'
                  ? 'Snowy كسب الجولة! ☃️'
                  : 'Snowy Won the Round! ☃️'}
              </h3>
              <button
                type="button"
                onClick={startNextRound}
                className="w-full py-3 rounded-xl bg-[var(--btn-red)] text-white font-display font-extrabold cursor-pointer"
              >
                {lang === 'ar' ? 'الجولة التالية! ←' : 'Next Round! →'}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4" dir="ltr">
        <button
          type="button"
          onClick={() => handlePull(1)}
          className={`py-5 px-4 rounded-2xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] active:scale-95 text-white font-display font-extrabold text-lg cursor-pointer shadow-sm transition-transform select-none border-2 ${
            lastPuller === 1 ? 'border-[#F4B942]' : 'border-transparent'
          }`}
        >
          {lang === 'ar' ? '🎅 شد يا سانتا! (زرار A)' : '🎅 PULL SANTA! (Key A)'}
        </button>
        <button
          type="button"
          onClick={() => handlePull(2)}
          className={`py-5 px-4 rounded-2xl bg-[var(--btn-pine)] hover:bg-[var(--btn-pine-hover)] active:scale-95 text-white font-display font-extrabold text-lg cursor-pointer shadow-sm transition-transform select-none border-2 ${
            lastPuller === 2 ? 'border-[#F4B942]' : 'border-transparent'
          }`}
        >
          {lang === 'ar' ? '☃️ شد يا Snowy! (L أو →)' : '☃️ PULL SNOWY! (L / →)'}
        </button>
      </div>
    </div>
  );
};
