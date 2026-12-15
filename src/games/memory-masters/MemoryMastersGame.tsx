import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Flame } from 'lucide-react';
import { Language } from '../../types/arcade';
import { soundManager } from '../../audio/soundManager';

interface MemoryProps {
  lang: Language;
  onFinishScore: (score: number, metricLabel: string, metricValue: string, durationSec: number) => void;
  onBackToArcade: () => void;
}

type ThemeId = 'christmas' | 'robots' | 'space' | 'animals' | 'tech';

interface CardItem {
  uid: number;
  pairId: string;
  bonus?: 'time' | 'points';
  flipped: boolean;
  matched: boolean;
}

const THEME_LABELS: Record<ThemeId, { ar: string; en: string }> = {
  christmas: { ar: 'قرية الكريسماس', en: 'Christmas Village' },
  robots: { ar: 'روبوتات لطيفة', en: 'Cute Robots' },
  space: { ar: 'رحلة الفضاء', en: 'Space Winter' },
  animals: { ar: 'حيوانات الشتا', en: 'Winter Animals' },
  tech: { ar: 'أجهزة وتكنولوجيا', en: 'Tech & Gadgets' },
};

const LEVELS = [
  { level: 1, rows: 3, cols: 4, label: '3 × 4' },
  { level: 2, rows: 4, cols: 4, label: '4 × 4' },
  { level: 3, rows: 4, cols: 5, label: '4 × 5' },
  { level: 4, rows: 5, cols: 6, label: '5 × 6' },
];

const CardIllustration: React.FC<{ pairId: string; theme: ThemeId }> = ({ pairId, theme }) => {
  const palette: Record<ThemeId, [string, string, string]> = {
    christmas: ['#D93848', '#19875E', '#F4B942'],
    robots: ['#38BDF8', '#19875E', '#F4B942'],
    space: ['#38BDF8', '#F4B942', '#7C3AED'],
    animals: ['#E69F2E', '#38BDF8', '#D93848'],
    tech: ['#2563EB', '#38BDF8', '#F4B942'],
  };
  const [c1, c2, c3] = palette[theme];
  const idx = Number(pairId.replace('p', '')) || 0;

  if (theme === 'robots' && idx % 5 === 3) {
    return (
      <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-12 sm:h-12" aria-hidden="true">
        <ellipse cx="32" cy="57" rx="13" ry="3.2" fill="#0B1626" opacity="0.18" />
        {/* Hovering Pearl-White Egg/Capsule Robot (No Antenna) */}
        <path d="M 19 37 Q 32 34 45 37 Q 44 51 32 53 Q 20 51 19 37 Z" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.6" />
        <ellipse cx="14.5" cy="43" rx="3.2" ry="6.5" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.2" />
        <ellipse cx="49.5" cy="43" rx="3.2" ry="6.5" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.2" />
        <circle cx="32" cy="44" r="4" fill="#38BDF8" />
        {/* Smooth Domed Head + Curved Dark Visor + Sky-Blue Arched Eyes */}
        <ellipse cx="32" cy="23" rx="19" ry="16" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.8" />
        <rect x="17.5" y="13" width="29" height="19" rx="9.5" fill="#0B1626" />
        <path d="M 22.5 22 Q 25.5 18 28.5 22" fill="none" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M 35.5 22 Q 38.5 18 41.5 22" fill="none" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M 28.5 26 Q 32 29 35.5 26" fill="none" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-12 sm:h-12" aria-hidden="true">
      {idx % 5 === 0 && (
        <g>
          <polygon points="32,8 14,48 50,48" fill={c2} stroke="#0B1F18" strokeWidth="1.5" />
          <polygon points="32,16 19,40 45,40" fill="#22A06B" opacity="0.5" />
          <rect x="28" y="48" width="8" height="8" rx="1.5" fill="#7A4E32" />
          <circle cx="32" cy="10" r="5.5" fill={c3} stroke="#FFF7EA" strokeWidth="1.2" />
        </g>
      )}
      {idx % 5 === 1 && (
        <g>
          <rect x="13" y="22" width="38" height="30" rx="5" fill={c1} stroke="#0B1F18" strokeWidth="1.5" />
          <rect x="11" y="19" width="42" height="8" rx="3" fill={c1} />
          <rect x="29" y="19" width="6" height="33" fill={c3} />
          <rect x="13" y="34" width="38" height="6" fill={c3} />
          <circle cx="26" cy="15" r="4.5" fill={c3} />
          <circle cx="38" cy="15" r="4.5" fill={c3} />
        </g>
      )}
      {idx % 5 === 2 && (
        <g>
          <polygon
            points="32,8 38,24 55,25 42,36 46,53 32,44 18,53 22,36 9,25 26,24"
            fill={c3}
            stroke="#9C6A12"
            strokeWidth="1.5"
          />
          <circle cx="32" cy="32" r="6.5" fill="#0B1626" />
          <circle cx="32" cy="32" r="2.5" fill="#38BDF8" />
        </g>
      )}
      {idx % 5 === 3 && (
        <g>
          <circle cx="32" cy="34" r="18" fill={c1} stroke="#0B1F18" strokeWidth="1.5" />
          <rect x="26" y="10" width="12" height="8" rx="2" fill={c3} />
          <circle cx="26" cy="30" r="4.2" fill="#FFFFFF" />
          <circle cx="38" cy="30" r="4.2" fill="#FFFFFF" />
          <circle cx="26" cy="30" r="1.8" fill="#0B1626" />
          <circle cx="38" cy="30" r="1.8" fill="#0B1626" />
        </g>
      )}
      {idx % 5 === 4 && (
        <g>
          <polygon points="32,8 48,28 32,56 16,28" fill={c2} stroke="#0B1F18" strokeWidth="1.5" />
          <polygon points="32,16 41,28 32,46 23,28" fill="#FFFFFF" opacity="0.55" />
        </g>
      )}
      {idx >= 5 && idx < 10 && <circle cx="52" cy="12" r="6" fill={c1} stroke="#0B1F18" strokeWidth="2" />}
      {idx >= 10 && <rect x="46" y="6" width="12" height="12" rx="3" fill={c3} stroke="#0D162C" strokeWidth="2" />}
    </svg>
  );
};

export const MemoryMastersGame: React.FC<MemoryProps> = ({
  lang,
  onFinishScore,
  onBackToArcade,
}) => {
  const [levelIdx, setLevelIdx] = useState(0);
  const [theme, setTheme] = useState<ThemeId>('christmas');
  const [playing, setPlaying] = useState(false);
  const [won, setWon] = useState(false);

  const [cards, setCards] = useState<CardItem[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [streak, setStreak] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [bonusPoints, setBonusPoints] = useState(0);
  const [lockedBoard, setLockedBoard] = useState(false);
  const [peekUsed, setPeekUsed] = useState(false);
  const [peeking, setPeeking] = useState(false);
  const [mismatchIds, setMismatchIds] = useState<[number, number] | null>(null);
  const [boardStatus, setBoardStatus] = useState<{
    type: 'match' | 'mismatch' | 'bonus';
    ar: string;
    en: string;
  } | null>(null);

  const levelCfg = LEVELS[levelIdx];
  const totalPairs = (levelCfg.rows * levelCfg.cols) / 2;

  const startBoard = (lvl = levelIdx) => {
    soundManager.playSfx('click');
    const cfg = LEVELS[lvl];
    const pairCount = (cfg.rows * cfg.cols) / 2;
    const deck: CardItem[] = [];
    let uid = 1;
    for (let i = 0; i < pairCount; i++) {
      const pid = `p${i}`;
      const bonus = i === 0 ? 'points' : i === 1 ? 'time' : undefined;
      deck.push({ uid: uid++, pairId: pid, bonus, flipped: false, matched: false });
      deck.push({ uid: uid++, pairId: pid, bonus, flipped: false, matched: false });
    }
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    setCards(deck);
    setFlippedIds([]);
    setMoves(0);
    setMatches(0);
    setStreak(0);
    setElapsed(0);
    setBonusPoints(0);
    setLockedBoard(false);
    setPeekUsed(false);
    setPeeking(false);
    setMismatchIds(null);
    setBoardStatus(null);
    setWon(false);
    setPlaying(true);
  };

  useEffect(() => {
    if (!playing || won) return;
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [playing, won]);

  const accuracy = useMemo(() => {
    if (moves === 0) return 100;
    return Math.min(100, Math.round((matches / moves) * 100));
  }, [matches, moves]);

  const handleMagicPeek = () => {
    if (peekUsed || lockedBoard || won) return;
    soundManager.playSfx('discover');
    setPeekUsed(true);
    setPeeking(true);
    setLockedBoard(true);
    window.setTimeout(() => {
      setPeeking(false);
      setLockedBoard(false);
    }, 2000);
  };

  const handleCardClick = (uid: number) => {
    if (lockedBoard || won || peeking) return;
    const target = cards.find((c) => c.uid === uid);
    if (!target || target.flipped || target.matched) return;

    soundManager.playSfx('flip');
    const updated = cards.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    setCards(updated);

    const nextFlipped = [...flippedIds, uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setLockedBoard(true);
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [idA, idB] = nextFlipped;
      const cardA = updated.find((c) => c.uid === idA)!;
      const cardB = updated.find((c) => c.uid === idB)!;

      if (cardA.pairId === cardB.pairId) {
        soundManager.playSfx('correct');
        const nextMatches = matches + 1;
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        const extra = (cardA.bonus === 'points' ? 120 : 0) + (nextStreak >= 2 ? nextStreak * 25 : 0);
        const nextBonus = bonusPoints + extra;
        if (cardA.bonus === 'time') {
          setElapsed((e) => Math.max(0, e - 5));
        }
        setBonusPoints(nextBonus);
        setMatches(nextMatches);
        setCards((prev) =>
          prev.map((c) => (c.uid === idA || c.uid === idB ? { ...c, matched: true } : c))
        );
        setMismatchIds(null);
        setBoardStatus(
          cardA.bonus === 'points'
            ? {
                type: 'bonus',
                ar: '🌟 كارت ذهبي! +١٢٠ نقطة إضافية!',
                en: '🌟 Bonus Pair! +120 extra points!',
              }
            : cardA.bonus === 'time'
            ? {
                type: 'bonus',
                ar: '⏱️ كارت الوقت! -٥ ثواني من العداد!',
                en: '⏱️ Time Pair! -5 seconds!',
              }
            : {
                type: 'match',
                ar:
                  nextStreak >= 2
                    ? `🔥 تطابق متتالي ×${nextStreak}! ممتاز!`
                    : '✅ تطابق صح! كمّل فتح الخزنة!',
                en:
                  nextStreak >= 2
                    ? `🔥 Streak ×${nextStreak}! Great match!`
                    : '✅ Matched pair! Keep going!',
              }
        );
        setFlippedIds([]);
        setLockedBoard(false);

        if (nextMatches === totalPairs) {
          soundManager.playSfx('victory');
          setWon(true);
          const score = Math.max(
            200,
            totalPairs * 120 + nextBonus - nextMoves * 10 - elapsed * 2
          );
          onFinishScore(
            score,
            lang === 'ar' ? 'الحركات' : 'Moves',
            `${nextMoves}`,
            Math.max(5, elapsed)
          );
        }
      } else {
        soundManager.playSfx('wrong');
        setStreak(0);
        setMismatchIds([idA, idB]);
        setBoardStatus({
          type: 'mismatch',
          ar: '❌ الكارتين مش زي بعض — افتكر أماكنهم وجرب تاني!',
          en: '❌ Not a match — remember their spots and try again!',
        });
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) => (c.uid === idA || c.uid === idB ? { ...c, flipped: false } : c))
          );
          setMismatchIds(null);
          setFlippedIds([]);
          setLockedBoard(false);
        }, 780);
      }
    }
  };

  if (!playing) {
    return (
      <div className="max-w-3xl mx-auto rounded-3xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 md:p-8 space-y-6 shadow-md">
        <div className="text-center space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-accent-gold)]">
            {lang === 'ar' ? 'مهمة فتح خزنة الهدايا السحرية' : 'SANTA’S GIFT VAULT MISSION'}
          </div>
          <h2 className="font-display text-3xl font-extrabold text-[var(--text-accent-pine)]">
            {lang === 'ar' ? 'أبطال الذاكرة — خزنة الهدايا' : 'Memory Masters — Gift Vault'}
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1 max-w-xl mx-auto">
            {lang === 'ar'
              ? 'طابق أزواج الهدايا لفتح الخزنة وتعبية شوال سانتا! كل سلسلة نجاح بتديك نقاط مضاعفة، ومعاك نظرة سحرية ثانية واحدة.'
              : 'Match gift pairs to unlock Santa’s vault! Streaks award combo points, plus a 1-time Magic Peek.'}
          </p>
        </div>

        <div>
          <div className="text-xs font-extrabold text-[var(--text-accent-gold)] mb-2">
            {lang === 'ar' ? 'اختار شكل الكروت:' : 'Select Theme:'}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {(Object.keys(THEME_LABELS) as ThemeId[]).map((tid) => (
              <button
                key={tid}
                type="button"
                onClick={() => {
                  soundManager.playSfx('click');
                  setTheme(tid);
                }}
                className={`p-3 rounded-xl border-2 text-sm font-extrabold cursor-pointer ${
                  theme === tid
                    ? 'bg-[var(--btn-pine)] border-[#F4B942] text-white'
                    : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[#F4B942]'
                }`}
              >
                {THEME_LABELS[tid][lang]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs font-extrabold text-[var(--text-accent-gold)] mb-2">
            {lang === 'ar' ? 'اختار المستوى:' : 'Select Level:'}
          </div>
          <div className="grid grid-cols-4 gap-2.5">
            {LEVELS.map((l, idx) => (
              <button
                key={l.level}
                type="button"
                onClick={() => setLevelIdx(idx)}
                className={`p-3 rounded-xl border-2 text-center cursor-pointer ${
                  levelIdx === idx
                    ? 'bg-[var(--btn-gold)] border-[#FFF7EA] text-[var(--btn-gold-text)]'
                    : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-primary)]'
                }`}
              >
                <div className="font-display font-extrabold text-sm">
                  {lang === 'ar' ? `مستوى ${l.level}` : `Lvl ${l.level}`}
                </div>
                <div className="font-mono-tabular text-xs opacity-80">{l.label}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => startBoard(levelIdx)}
            className="px-8 py-3.5 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-display font-extrabold text-lg cursor-pointer shadow-sm"
          >
            {lang === 'ar' ? 'افتح خزنة الكروت 🃏🎁' : 'Open Gift Vault 🃏🎁'}
          </button>
        </div>
      </div>
    );
  }

  const stars = moves <= totalPairs * 1.45 ? 3 : moves <= totalPairs * 2 ? 2 : 1;
  const vaultPct = Math.round((matches / totalPairs) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-extrabold shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-[var(--text-accent-red)]">
            {THEME_LABELS[theme][lang]} · {levelCfg.label}
          </span>
          <span className="text-[var(--text-accent-pine)] font-mono-tabular">
            {lang === 'ar' ? `الحركات: ${moves}` : `Moves: ${moves}`}
          </span>
          <span className="text-[var(--text-accent-gold)] font-mono-tabular">
            {lang === 'ar' ? `الدقة: ${accuracy}%` : `Accuracy: ${accuracy}%`}
          </span>
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 text-[#F4B942] font-mono-tabular animate-pop">
              <Flame className="w-3.5 h-3.5" />
              {lang === 'ar' ? `كومبو ×${streak}` : `Combo ×${streak}`}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={peekUsed || won}
            onClick={handleMagicPeek}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
              peekUsed
                ? 'bg-[var(--bg-surface-2)] text-[var(--text-muted)] opacity-50 cursor-not-allowed'
                : 'bg-[var(--btn-gold)] text-[var(--btn-gold-text)]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            {lang === 'ar' ? (peekUsed ? 'تمت النظرة' : 'نظرة سحرية (١)') : (peekUsed ? 'Peek Used' : 'Magic Peek (1)')}
          </button>
          <span className="font-mono-tabular text-[var(--text-primary)]">
            {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={() => setPlaying(false)}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[#F4B942]/30 cursor-pointer"
          >
            {lang === 'ar' ? 'تغيير المستوى' : 'Change Level'}
          </button>
        </div>
      </div>

      {/* Gift Vault Sack Progress */}
      <div className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center gap-3">
        <span className="text-xs font-extrabold text-[var(--text-accent-gold)] shrink-0">
          {lang === 'ar' ? `خزنة الهدايا (${matches}/${totalPairs})` : `Gift Vault (${matches}/${totalPairs})`}
        </span>
        <div className="flex-1 h-3 rounded-full bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] overflow-hidden">
          <div
            className="h-full bg-[#19875E] transition-all duration-300"
            style={{ width: `${vaultPct}%` }}
          />
        </div>
        <span className="text-xs font-mono-tabular font-extrabold text-[var(--text-accent-pine)]">
          {vaultPct}%
        </span>
      </div>

      {!won && boardStatus && (
        <div
          role="status"
          className={`px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-extrabold ${
            boardStatus.type === 'mismatch'
              ? 'bg-[#D93848]/20 border-[#EE525F] text-[#FFE2E6] animate-shake'
              : boardStatus.type === 'bonus'
              ? 'bg-[#F4B942]/20 border-[#F4B942] text-[#FFE9B3] animate-pop'
              : 'bg-[#19875E]/20 border-[#2FB080] text-[#D7F7EA] animate-pop'
          }`}
        >
          {boardStatus[lang]}
        </div>
      )}

      {won ? (
        <div className="rounded-3xl border-2 border-[#F4B942] bg-[var(--bg-surface)] p-8 text-center space-y-5 shadow-md animate-pop">
          <div className="text-4xl text-[#F4B942] animate-bounce-joy">
            {'★'.repeat(stars)}
            {'☆'.repeat(3 - stars)}
          </div>
          <h3 className="font-display text-3xl font-extrabold text-[var(--text-accent-gold)]">
            {lang === 'ar' ? 'ممتاز! الخزنة اتفتحت بالكامل! 🎁' : 'Gift Vault Unlocked! 🎁'}
          </h3>
          <p className="text-sm text-[var(--text-muted)] font-bold">
            {lang === 'ar'
              ? `خلّصتها في ${moves} حركة و ${elapsed} ثانية بدقة ${accuracy}%`
              : `Completed in ${moves} moves and ${elapsed}s (${accuracy}% accuracy)`}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {levelIdx < LEVELS.length - 1 && (
              <button
                type="button"
                onClick={() => {
                  const next = levelIdx + 1;
                  setLevelIdx(next);
                  startBoard(next);
                }}
                className="px-6 py-3 rounded-xl bg-[var(--btn-gold)] text-[var(--btn-gold-text)] font-display font-extrabold cursor-pointer"
              >
                {lang === 'ar' ? 'المستوى اللي بعده ←' : 'Next Level →'}
              </button>
            )}
            <button
              type="button"
              onClick={() => startBoard(levelIdx)}
              className="px-6 py-3 rounded-xl bg-[var(--btn-red)] text-white font-display font-bold cursor-pointer"
            >
              {lang === 'ar' ? 'العب تاني' : 'Replay'}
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
      ) : (
        <div className="p-4 sm:p-6 rounded-3xl bg-[#0C271E] border-4 border-[#F4B942] shadow-md">
          <div
            className="grid gap-2.5 sm:gap-3"
            style={{
              gridTemplateColumns: `repeat(${levelCfg.cols}, minmax(0, 1fr))`,
            }}
          >
            {cards.map((card) => {
              const revealed = peeking || card.flipped || card.matched;
              const isMismatched = mismatchIds?.includes(card.uid) ?? false;
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleCardClick(card.uid)}
                  className={`perspective-1000 h-24 sm:h-28 cursor-pointer focus:outline-none ${
                    isMismatched ? 'animate-shake' : ''
                  }`}
                >
                  <div
                    className={`relative w-full h-full transition-transform duration-300 transform-style-3d ${
                      revealed ? 'rotate-y-180' : ''
                    }`}
                  >
                    <div className="absolute inset-0 backface-hidden rounded-xl bg-[#D93848] border-2 border-[#F4B942] hover:border-white flex items-center justify-center shadow-xs">
                      <div className="w-7 h-7 rotate-45 rounded-sm bg-[#B52736] border border-[#F4B942]" />
                    </div>
                    <div
                      className={`absolute inset-0 backface-hidden rotate-y-180 rounded-xl flex flex-col items-center justify-center border-2 ${
                        isMismatched
                          ? 'bg-[#FFE4E8] border-[#D93848] ring-2 ring-[#D93848]'
                          : card.matched
                          ? 'bg-[#DDF5EA] border-[#19875E]'
                          : 'bg-[#FFFDF8] border-[#F4B942]'
                      }`}
                    >
                      {card.bonus && (
                        <span className="absolute top-1 end-1.5 text-[10px] font-extrabold text-[#D93848]">
                          {card.bonus === 'points' ? '+120' : '-5s'}
                        </span>
                      )}
                      <CardIllustration pairId={card.pairId} theme={theme} />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
