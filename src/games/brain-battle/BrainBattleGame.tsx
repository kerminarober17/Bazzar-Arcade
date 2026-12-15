import React, { useCallback, useEffect, useState } from 'react';
import { Flame, Gift, Snowflake } from 'lucide-react';
import { Language } from '../../types/arcade';
import { soundManager } from '../../audio/soundManager';
import { SantaCharacter } from '../../components/art/Characters';
import {
  BRAIN_CATEGORY_LABELS,
  BRAIN_QUESTIONS,
  BrainQuestion,
} from '../../data/brainBattleQuestions';

interface BrainProps {
  lang: Language;
  onFinishScore: (score: number, metricLabel: string, metricValue: string, durationSec: number) => void;
  onBackToArcade: () => void;
}

const FORMAT_TAG: Record<BrainQuestion['format'], { ar: string; en: string }> = {
  mcq: { ar: 'اختيار متعدد', en: 'Multiple Choice' },
  tf: { ar: 'صح أم خطأ', en: 'True or False' },
  odd: { ar: 'اكتشف المختلف', en: 'Odd One Out' },
  pattern: { ar: 'أكمل النمط', en: 'Pattern Challenge' },
  math: { ar: 'حساب سريع', en: 'Quick Math' },
};

const GIFT_COLORS = ['#D93848', '#19875E', '#F4B942', '#38BDF8', '#C82838'];

export const BrainBattleGame: React.FC<BrainProps> = ({
  lang,
  onFinishScore,
  onBackToArcade,
}) => {
  const [phase, setPhase] = useState<'MENU' | 'PLAYING' | 'RESULTS'>('MENU');
  const [questions, setQuestions] = useState<BrainQuestion[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [hiddenOptions, setHiddenOptions] = useState<number[]>([]);
  const [snowballLeft, setSnowballLeft] = useState(true);
  const [responseTimes, setResponseTimes] = useState<number[]>([]);
  const [qStartMs, setQStartMs] = useState(Date.now());
  const [roundStartMs, setRoundStartMs] = useState(Date.now());

  const startBattle = () => {
    soundManager.playSfx('click');
    const shuffled = [...BRAIN_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 10);
    setQuestions(shuffled);
    setQIdx(0);
    setTimeLeft(15);
    setScore(0);
    setStreak(0);
    setCorrectCount(0);
    setPickedIndex(null);
    setHiddenOptions([]);
    setSnowballLeft(true);
    setResponseTimes([]);
    const now = Date.now();
    setQStartMs(now);
    setRoundStartMs(now);
    setPhase('PLAYING');
  };

  const advanceNext = useCallback(
    (finalScore: number, finalCorrect: number) => {
      if (qIdx + 1 >= questions.length) {
        soundManager.playSfx('victory');
        setPhase('RESULTS');
        const dur = Math.max(10, Math.round((Date.now() - roundStartMs) / 1000));
        onFinishScore(
          finalScore,
          lang === 'ar' ? 'هدايا مغلّفة' : 'Gifts Packed',
          `${finalCorrect}/${questions.length}`,
          dur
        );
      } else {
        setQIdx((i) => i + 1);
        setPickedIndex(null);
        setHiddenOptions([]);
        setTimeLeft(15);
        setQStartMs(Date.now());
      }
    },
    [lang, onFinishScore, qIdx, questions.length, roundStartMs]
  );

  const handleAnswer = useCallback(
    (optIdx: number) => {
      if (pickedIndex !== null || phase !== 'PLAYING' || hiddenOptions.includes(optIdx)) return;
      const q = questions[qIdx];
      if (!q) return;

      const rtSec = Math.max(0.4, (Date.now() - qStartMs) / 1000);
      setResponseTimes((prev) => [...prev, rtSec]);
      setPickedIndex(optIdx);

      const isRight = optIdx === q.correctIndex;
      let nextScore = score;
      let nextCorrect = correctCount;

      if (isRight) {
        soundManager.playSfx('correct');
        const speedBonus = timeLeft * 8;
        const streakBonus = streak * 25;
        nextScore = score + 100 + speedBonus + streakBonus;
        nextCorrect = correctCount + 1;
        setScore(nextScore);
        setStreak((s) => s + 1);
        setCorrectCount(nextCorrect);
      } else {
        soundManager.playSfx('wrong');
        setStreak(0);
      }

      window.setTimeout(() => {
        advanceNext(nextScore, nextCorrect);
      }, 950);
    },
    [
      advanceNext,
      correctCount,
      hiddenOptions,
      phase,
      pickedIndex,
      qIdx,
      qStartMs,
      questions,
      score,
      streak,
      timeLeft,
    ]
  );

  const useSnowball5050 = () => {
    const q = questions[qIdx];
    if (!snowballLeft || !q || pickedIndex !== null || q.options.length <= 2) return;
    soundManager.playSfx('discover');
    const wrongIndices = q.options
      .map((_, i) => i)
      .filter((i) => i !== q.correctIndex)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    setHiddenOptions(wrongIndices);
    setSnowballLeft(false);
  };

  useEffect(() => {
    if (phase !== 'PLAYING' || pickedIndex !== null) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          handleAnswer(-1);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [handleAnswer, phase, pickedIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'PLAYING' || pickedIndex !== null) return;
      const num = Number(e.key);
      const q = questions[qIdx];
      if (q && num >= 1 && num <= q.options.length) {
        handleAnswer(num - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleAnswer, phase, pickedIndex, qIdx, questions]);

  if (phase === 'MENU') {
    return (
      <div className="max-w-3xl mx-auto rounded-3xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 text-center space-y-6 shadow-md">
        <div className="flex justify-center">
          <SantaCharacter expression="delighted" size={96} className="animate-float" />
        </div>
        <div className="space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-accent-gold)]">
            {lang === 'ar' ? 'مهمة تغليف الهدايا العاجلة' : 'SANTA’S EXPRESS PACKING LINE'}
          </div>
          <h2 className="font-display text-3xl font-extrabold text-[var(--text-accent-red)]">
            {lang === 'ar' ? 'تغليف الهدايا بالذكاء — مسابقة سانتا' : 'Gift Quiz Show — Brain Battle'}
          </h2>
          <p className="text-sm text-[var(--text-muted)] max-w-xl mx-auto">
            {lang === 'ar'
              ? 'كل إجابة صح بتغلف هدية على خط السير وتحطها في زلاجة سانتا! ١٠ أسئلة ذكاء ومعاك كرة تلج ٥٠/٥٠.'
              : 'Every right answer wraps a gift down the conveyor into Santa’s sleigh! 10 smart questions + Snowball 50/50.'}
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-w-xl mx-auto text-xs font-extrabold">
          {Object.values(BRAIN_CATEGORY_LABELS).map((c) => (
            <div key={c.en} className="p-3 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
              {c[lang]}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={startBattle}
          className="px-8 py-3.5 rounded-xl bg-[var(--btn-pine)] hover:bg-[var(--btn-pine-hover)] text-white font-display font-extrabold text-lg cursor-pointer shadow-sm"
        >
          {lang === 'ar' ? 'ابدأ تغليف الهدايا 🎁🧠' : 'Start Gift Quiz 🎁🧠'}
        </button>
      </div>
    );
  }

  if (phase === 'RESULTS') {
    const avgRt =
      responseTimes.length > 0
        ? (responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length).toFixed(1)
        : '0';
    return (
      <div className="max-w-xl mx-auto rounded-3xl border-2 border-[#F4B942] bg-[var(--bg-surface)] p-8 text-center space-y-6 shadow-md animate-pop">
        <div className="flex justify-center">
          <SantaCharacter expression="delighted" size={108} className="animate-bounce-joy" />
        </div>
        <h2 className="font-display text-3xl font-extrabold text-[var(--text-accent-gold)]">
          {correctCount >= 8
            ? lang === 'ar'
              ? 'عبقري ورشة الهدايا! 🏆🎁'
              : 'Gift Packing Genius! 🏆🎁'
            : lang === 'ar'
            ? 'نتيجة جميلة! جهزنا هدايا كتير 💡'
            : 'Great Job! Sleigh Loaded! 💡'}
        </h2>
        <div className="p-3 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] flex justify-center gap-1.5 flex-wrap">
          {Array.from({ length: questions.length }, (_, i) => (
            <Gift
              key={i}
              className={`w-6 h-6 ${i < correctCount ? 'text-[var(--text-accent-red)] animate-pop' : 'text-[var(--text-muted)] opacity-35'}`}
            />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'مجموع النقاط' : 'Total Score'}</div>
            <div className="font-mono-tabular text-3xl font-extrabold text-[var(--text-accent-red)]">{score}</div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'هدايا مغلفة' : 'Gifts Packed'}</div>
            <div className="font-mono-tabular text-3xl font-extrabold text-[var(--text-accent-pine)]">
              {correctCount} / {questions.length}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'إجابات غلط' : 'Missed'}</div>
            <div className="font-mono-tabular text-xl font-extrabold text-[var(--text-accent-red)]">
              {questions.length - correctCount}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'متوسط الرد' : 'Avg Speed'}</div>
            <div className="font-mono-tabular text-xl font-extrabold text-[var(--text-accent-gold)]">{avgRt}s</div>
          </div>
        </div>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={startBattle}
            className="px-6 py-3 rounded-xl bg-[var(--btn-red)] text-white font-display font-extrabold cursor-pointer"
          >
            {lang === 'ar' ? 'مباراة جديدة' : 'Rematch'}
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

  const currentQ = questions[qIdx];
  if (!currentQ) return null;

  const santaExpr =
    pickedIndex === null
      ? 'neutral'
      : pickedIndex === currentQ.correctIndex
      ? 'delighted'
      : 'worried';

  return (
    <div className="max-w-3xl mx-auto rounded-3xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5 shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <span className="text-[var(--text-accent-pine)]">
          {BRAIN_CATEGORY_LABELS[currentQ.category][lang]} · {FORMAT_TAG[currentQ.format][lang]}
        </span>
        <div className="flex items-center gap-4">
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 text-[#F4B942] font-mono-tabular animate-pop">
              <Flame className="w-3.5 h-3.5" />
              {lang === 'ar' ? `سلسلة ×${streak}` : `Streak ×${streak}`}
            </span>
          )}
          <span className="text-[var(--text-accent-gold)] font-mono-tabular">
            {lang === 'ar' ? `نقاط: ${score}` : `Score: ${score}`}
          </span>
          <span className="text-[var(--text-muted)] font-mono-tabular">
            {qIdx + 1} / {questions.length}
          </span>
        </div>
      </div>

      {/* Live Gift Conveyor & Sleigh Loader SVG */}
      <div className="rounded-2xl overflow-hidden border border-[var(--border-strong)] bg-[#091D16] p-3 flex flex-col sm:flex-row items-center gap-3">
        <SantaCharacter expression={santaExpr} size={64} className="shrink-0" />
        <div className="flex-1 w-full">
          <svg viewBox="0 0 460 66" className="w-full h-auto block" aria-hidden="true">
            <rect x="6" y="46" width="320" height="12" rx="6" fill="#1F3E31" stroke="#DFAA4B" strokeWidth="2" />
            {[36, 96, 156, 216, 276].map((cx) => (
              <circle key={cx} cx={cx} cy="52" r="4" fill="#F4B942" />
            ))}
            {/* Sleigh Body on Right */}
            <rect x="336" y="24" width="110" height="30" rx="10" fill="#C82838" stroke="#F4B942" strokeWidth="2.5" />
            <path d="M 328 58 Q 395 66 452 54" fill="none" stroke="#F4B942" strokeWidth="3.5" strokeLinecap="round" />
            {/* Stacked Packed Gifts */}
            {Array.from({ length: questions.length }, (_, i) => {
              const packed = i < correctCount;
              const gx = 16 + i * 30;
              return (
                <g key={i} opacity={packed ? 1 : 0.25}>
                  <rect
                    x={gx}
                    y={packed ? 18 : 24}
                    width="22"
                    height="22"
                    rx="4"
                    fill={GIFT_COLORS[i % GIFT_COLORS.length]}
                    stroke="#FFF7EA"
                    strokeWidth="1.5"
                  />
                  <rect x={gx + 9} y={packed ? 18 : 24} width="4" height="22" fill="#F4B942" />
                </g>
              );
            })}
          </svg>
        </div>
        <button
          type="button"
          disabled={!snowballLeft || currentQ.options.length <= 2 || pickedIndex !== null}
          onClick={useSnowball5050}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold cursor-pointer shrink-0 ${
            snowballLeft && currentQ.options.length > 2
              ? 'bg-[#48CAE4] hover:bg-[#34b6d1] text-[#081712]'
              : 'bg-[var(--bg-surface-3)] text-[var(--text-muted)] opacity-50 cursor-not-allowed'
          }`}
        >
          <Snowflake className="w-3.5 h-3.5" />
          {lang === 'ar' ? 'كرة تلج ٥٠/٥٠' : 'Snowball 50/50'}
        </button>
      </div>

      <div className="h-2.5 w-full rounded-full bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] overflow-hidden">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${(timeLeft / 15) * 100}%`,
            backgroundColor: timeLeft <= 5 ? '#D93848' : '#19875E',
          }}
        />
      </div>

      <div className="p-6 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-strong)]">
        <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] leading-snug">
          {currentQ.question[lang]}
        </h3>
      </div>

      {pickedIndex !== null && (
        <div
          role="status"
          className={`px-4 py-3 rounded-xl border-2 text-sm font-extrabold flex items-center justify-between gap-2 ${
            pickedIndex === currentQ.correctIndex
              ? 'bg-[#19875E]/20 border-[#2FB080] text-[#D7F7EA] animate-pop'
              : 'bg-[#D93848]/20 border-[#EE525F] text-[#FFE2E6] animate-shake'
          }`}
        >
          <span>
            {pickedIndex === currentQ.correctIndex
              ? lang === 'ar'
                ? '✅ إجابة صح! الهدية اتغلفت واتحطت في الزلاجة!'
                : '✅ Correct! Gift wrapped and loaded onto the sleigh!'
              : pickedIndex === -1
              ? lang === 'ar'
                ? `⏰ الوقت خلص! الصح: ${currentQ.options[currentQ.correctIndex][lang]}`
                : `⏰ Time’s up! Answer: ${currentQ.options[currentQ.correctIndex][lang]}`
              : lang === 'ar'
              ? `❌ إجابة غلط! الصح: ${currentQ.options[currentQ.correctIndex][lang]}`
              : `❌ Wrong! Correct answer: ${currentQ.options[currentQ.correctIndex][lang]}`}
          </span>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-3">
        {currentQ.options.map((opt, idx) => {
          const isHidden = hiddenOptions.includes(idx);
          const isPicked = pickedIndex === idx;
          const isCorrect = idx === currentQ.correctIndex;
          let btnClass =
            'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] hover:border-[#F4B942] text-[var(--text-primary)]';
          if (isHidden) {
            btnClass = 'bg-[var(--bg-surface-3)] border-transparent text-[var(--text-muted)] opacity-30 cursor-not-allowed';
          } else if (pickedIndex !== null) {
            if (isCorrect) {
              btnClass = 'bg-[var(--btn-pine)] border-[#F4B942] text-white animate-pop';
            } else if (isPicked) {
              btnClass = 'bg-[var(--btn-red)] border-[#FFE2E6] text-white animate-shake';
            } else {
              btnClass = 'bg-[var(--bg-surface-3)] border-transparent text-[var(--text-muted)] opacity-55';
            }
          }
          return (
            <button
              key={idx}
              type="button"
              disabled={pickedIndex !== null || isHidden}
              onClick={() => handleAnswer(idx)}
              className={`p-4 rounded-xl border-2 text-start font-extrabold text-base flex items-center gap-3 cursor-pointer transition-transform active:scale-98 ${btnClass}`}
            >
              <span className="w-7 h-7 rounded-lg bg-[#F4B942]/25 text-[var(--text-accent-gold)] flex items-center justify-center font-mono-tabular text-xs shrink-0">
                {idx + 1}
              </span>
              <span>{opt[lang]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
