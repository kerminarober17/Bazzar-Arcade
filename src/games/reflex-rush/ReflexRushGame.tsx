import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Language } from '../../types/arcade';
import { soundManager } from '../../audio/soundManager';
import { ReindeerCharacter } from '../../components/art/Characters';

interface ReflexProps {
  lang: Language;
  onFinishScore: (score: number, metricLabel: string, metricValue: string, durationSec: number) => void;
  onBackToArcade: () => void;
}

type ReflexMode = 'classic' | 'color' | 'sequence';
type Difficulty = 'easy' | 'medium' | 'hard';
type Phase = 'MENU' | 'WAITING' | 'SIGNAL' | 'FEEDBACK' | 'RESULTS';
type SignalKind = 'green' | 'red' | 'blue';

export const ReflexRushGame: React.FC<ReflexProps> = ({
  lang,
  onFinishScore,
  onBackToArcade,
}) => {
  const [mode, setMode] = useState<ReflexMode>('classic');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [phase, setPhase] = useState<Phase>('MENU');

  const [round, setRound] = useState(1);
  const [signalKind, setSignalKind] = useState<SignalKind>('green');
  const [seqTargets, setSeqTargets] = useState<number[]>([]);
  const [seqIndex, setSeqIndex] = useState(0);

  const [sleighCharge, setSleighCharge] = useState(0);
  const [times, setTimes] = useState<number[]>([]);
  const [falseStarts, setFalseStarts] = useState(0);
  const [successCount, setSuccessCount] = useState(0);
  const [feedbackIsError, setFeedbackIsError] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ ar: string; en: string }>({ ar: '', en: '' });

  const signalStartRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const roundStartAllRef = useRef<number>(Date.now());
  const respondedRef = useRef<boolean>(false);

  const totalRounds = mode === 'sequence' ? 4 : 5;
  const chargePerSuccess = Math.ceil(100 / totalRounds);

  const clearTimers = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => clearTimers(), []);

  const finishGame = useCallback(
    (finalTimes: number[], finalSuccess: number, finalFalse: number, finalCharge: number) => {
      clearTimers();
      setPhase('RESULTS');
      soundManager.playSfx('victory');
      const avg =
        finalTimes.length > 0
          ? Math.round(finalTimes.reduce((a, b) => a + b, 0) / finalTimes.length)
          : 999;
      const speedBonus = Math.max(0, 700 - avg);
      const score = Math.max(100, finalSuccess * 200 + speedBonus + finalCharge * 2 - finalFalse * 60);
      const dur = Math.max(5, Math.round((Date.now() - roundStartAllRef.current) / 1000));
      onFinishScore(
        score,
        lang === 'ar' ? 'شحن الزلاجة' : 'Sleigh Power',
        `${finalCharge}% (${avg}ms)`,
        dur
      );
    },
    [lang, onFinishScore]
  );

  const startNextRound = useCallback(
    (
      nextRoundNum: number,
      curTimes: number[],
      curSuccess: number,
      curFalse: number,
      curCharge: number
    ) => {
      clearTimers();
      if (nextRoundNum > totalRounds) {
        finishGame(curTimes, curSuccess, curFalse, curCharge);
        return;
      }
      setRound(nextRoundNum);
      setPhase('WAITING');
      respondedRef.current = false;

      const minDelay = difficulty === 'hard' ? 900 : difficulty === 'medium' ? 1200 : 1600;
      const maxDelay = difficulty === 'hard' ? 2800 : difficulty === 'medium' ? 3400 : 3800;
      const waitMs = minDelay + Math.random() * (maxDelay - minDelay);

      timerRef.current = window.setTimeout(() => {
        signalStartRef.current = performance.now();
        if (mode === 'color') {
          const pool: SignalKind[] = ['green', 'green', 'blue', 'red'];
          const pick = pool[Math.floor(Math.random() * pool.length)];
          setSignalKind(pick);
          setPhase('SIGNAL');
          soundManager.playSfx('tick');

          const redHoldMs = difficulty === 'hard' ? 1400 : 1900;
          if (pick === 'red') {
            timerRef.current = window.setTimeout(() => {
              if (!respondedRef.current) {
                respondedRef.current = true;
                soundManager.playSfx('correct');
                const nextSucc = curSuccess + 1;
                const nextCharge = Math.min(100, curCharge + chargePerSuccess);
                setSuccessCount(nextSucc);
                setSleighCharge(nextCharge);
                setFeedbackIsError(false);
                setFeedbackMsg({
                  ar: 'برافو! تفاديت سحابة الفحم والزلاجة اتشحنت!',
                  en: 'Awesome restraint! You dodged the coal cloud!',
                });
                setPhase('FEEDBACK');
                timerRef.current = window.setTimeout(
                  () => startNextRound(nextRoundNum + 1, curTimes, nextSucc, curFalse, nextCharge),
                  1050
                );
              }
            }, redHoldMs);
          }
        } else if (mode === 'sequence') {
          const seqLen = difficulty === 'hard' ? 5 : difficulty === 'medium' ? 4 : 3;
          const seq = Array.from({ length: seqLen }, () => Math.floor(Math.random() * 4));
          setSeqTargets(seq);
          setSeqIndex(0);
          setPhase('SIGNAL');
          soundManager.playSfx('tick');
        } else {
          setSignalKind('green');
          setPhase('SIGNAL');
          soundManager.playSfx('tick');
        }
      }, waitMs);
    },
    [chargePerSuccess, difficulty, finishGame, mode, totalRounds]
  );

  const handleBegin = () => {
    soundManager.playSfx('click');
    setTimes([]);
    setFalseStarts(0);
    setSuccessCount(0);
    setSleighCharge(0);
    roundStartAllRef.current = Date.now();
    startNextRound(1, [], 0, 0, 0);
  };

  const handlePrimaryTap = useCallback(
    (source: 'click' | 'space') => {
      if (phase === 'WAITING') {
        if (respondedRef.current) return;
        respondedRef.current = true;
        clearTimers();
        soundManager.playSfx('wrong');
        const nf = falseStarts + 1;
        const nextCharge = Math.max(0, sleighCharge - 10);
        setFalseStarts(nf);
        setSleighCharge(nextCharge);
        setFeedbackIsError(true);
        setFeedbackMsg({
          ar: '❌ استعجلت شوية! استنى النجمة تنور الأول.',
          en: '❌ Too early! Wait for the star signal first.',
        });
        setPhase('FEEDBACK');
        timerRef.current = window.setTimeout(
          () => startNextRound(round + 1, times, successCount, nf, nextCharge),
          1150
        );
        return;
      }

      if (phase === 'SIGNAL' && mode !== 'sequence') {
        if (respondedRef.current) return;
        respondedRef.current = true;
        clearTimers();

        const rt = Math.round(performance.now() - signalStartRef.current);

        if (mode === 'color') {
          if (signalKind === 'red') {
            soundManager.playSfx('wrong');
            const nf = falseStarts + 1;
            const nextCharge = Math.max(0, sleighCharge - 10);
            setFalseStarts(nf);
            setSleighCharge(nextCharge);
            setFeedbackIsError(true);
            setFeedbackMsg({
              ar: '❌ أوبس! دي سحابة فحم حمرا — متضغطش عليها!',
              en: '❌ Oops! Red coal cloud means DO NOT press!',
            });
            setPhase('FEEDBACK');
            timerRef.current = window.setTimeout(
              () => startNextRound(round + 1, times, successCount, nf, nextCharge),
              1100
            );
            return;
          }
          if (signalKind === 'blue' && source !== 'space') {
            soundManager.playSfx('wrong');
            const nf = falseStarts + 1;
            const nextCharge = Math.max(0, sleighCharge - 10);
            setFalseStarts(nf);
            setSleighCharge(nextCharge);
            setFeedbackIsError(true);
            setFeedbackMsg({
              ar: '❌ نجمة التلج الزرقا محتاجة زرار المسطرة (Space) أو زرار التلج!',
              en: '❌ Blue ice star requires Spacebar or the Ice Button!',
            });
            setPhase('FEEDBACK');
            timerRef.current = window.setTimeout(
              () => startNextRound(round + 1, times, successCount, nf, nextCharge),
              1100
            );
            return;
          }
        }

        soundManager.playSfx('correct');
        const nextTimes = [...times, rt];
        const nextSucc = successCount + 1;
        const nextCharge = Math.min(100, sleighCharge + chargePerSuccess);
        setTimes(nextTimes);
        setSuccessCount(nextSucc);
        setSleighCharge(nextCharge);
        setFeedbackIsError(false);
        setFeedbackMsg({
          ar: `✅ شحنة هايلة في ${rt} مللي ثانية! ⭐`,
          en: `✅ Super star boost in ${rt} ms! ⭐`,
        });
        setPhase('FEEDBACK');
        timerRef.current = window.setTimeout(
          () => startNextRound(round + 1, nextTimes, nextSucc, falseStarts, nextCharge),
          1050
        );
      }
    },
    [
      chargePerSuccess,
      falseStarts,
      mode,
      phase,
      round,
      signalKind,
      sleighCharge,
      startNextRound,
      successCount,
      times,
    ]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (phase === 'WAITING' || phase === 'SIGNAL')) {
        e.preventDefault();
        handlePrimaryTap('space');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handlePrimaryTap, phase]);

  const handleSequencePad = (padIdx: number) => {
    if (phase !== 'SIGNAL' || mode !== 'sequence' || respondedRef.current) return;
    if (seqTargets[seqIndex] === padIdx) {
      soundManager.playSfx('correct');
      const nextStep = seqIndex + 1;
      if (nextStep >= seqTargets.length) {
        respondedRef.current = true;
        const rt = Math.round(performance.now() - signalStartRef.current);
        const nextTimes = [...times, rt];
        const nextSucc = successCount + 1;
        const nextCharge = Math.min(100, sleighCharge + chargePerSuccess);
        setTimes(nextTimes);
        setSuccessCount(nextSucc);
        setSleighCharge(nextCharge);
        setFeedbackIsError(false);
        setFeedbackMsg({
          ar: `✅ سلسلة نجوم كاملة في ${rt} مللي ثانية!`,
          en: `✅ Full star path lit in ${rt} ms!`,
        });
        setPhase('FEEDBACK');
        timerRef.current = window.setTimeout(
          () => startNextRound(round + 1, nextTimes, nextSucc, falseStarts, nextCharge),
          1050
        );
      } else {
        setSeqIndex(nextStep);
      }
    } else {
      respondedRef.current = true;
      soundManager.playSfx('wrong');
      const nf = falseStarts + 1;
      const nextCharge = Math.max(0, sleighCharge - 10);
      setFalseStarts(nf);
      setSleighCharge(nextCharge);
      setFeedbackIsError(true);
      setFeedbackMsg({
        ar: '❌ ضغطت نجمة غلط! اتبع النجمة الذهبية المضيئة.',
        en: '❌ Wrong star pad! Follow the glowing golden star.',
      });
      setPhase('FEEDBACK');
      timerRef.current = window.setTimeout(
        () => startNextRound(round + 1, times, successCount, nf, nextCharge),
        1050
      );
    }
  };

  if (phase === 'MENU') {
    return (
      <div className="max-w-3xl mx-auto rounded-3xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 md:p-8 space-y-6 shadow-md">
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-start">
          <ReindeerCharacter expression="determined" size={102} className="shrink-0 animate-float" />
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-accent-red)] mb-1">
              {lang === 'ar' ? 'مهمة طيران القطب الشمالي' : 'ARCTIC SKY FLIGHT MISSION'}
            </div>
            <h2 className="font-display text-3xl font-extrabold text-[var(--text-accent-gold)]">
              {lang === 'ar' ? 'انطلاقة الغزالة ريندي — تحدي السرعة' : 'Rendi’s Sleigh Boost — Speed Lab'}
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              {lang === 'ar'
                ? 'ساعد ريندي تلقط بوابات النجوم وتشحن زلاجة سانتا لـ ١٠٠٪ عشان تعبر فوق القمم الثلجية!'
                : 'Help Rendi catch glowing Star Gates and boost Santa’s sleigh to 100% across the icy peaks!'}
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          {(
            [
              {
                id: 'classic',
                ar: 'انطلاقة النجمة',
                en: 'Star Catch',
                descAr: '٥ جولات: أول ما النجمة الخضرا تنور اضغط فوراً!',
                descEn: '5 rounds: Tap the moment the bright green star shines!',
              },
              {
                id: 'color',
                ar: 'إشارات السما',
                en: 'Sky Signals',
                descAr: 'أخضر = اضغط · أحمر (فحم) = اوعى تضغط · أزرق = مسطرة/تلج',
                descEn: 'Green = Tap · Red Coal = Hold · Blue = Space / Ice button',
              },
              {
                id: 'sequence',
                ar: 'مسار النجوم',
                en: 'Star Sequence',
                descAr: 'نوّر مسار النجوم الأربعة بالترتيب بأسرع وقت!',
                descEn: 'Light up the glowing star pads in sequence!',
              },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                soundManager.playSfx('click');
                setMode(m.id);
              }}
              className={`p-4 rounded-2xl border-2 text-start cursor-pointer transition-colors ${
                mode === m.id
                  ? 'bg-[var(--btn-pine)] border-[#F4B942] text-white'
                  : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[#F4B942]'
              }`}
            >
              <div className="font-display font-extrabold text-base mb-1">{m[lang]}</div>
              <div className={`text-xs ${mode === m.id ? 'text-white/90' : 'text-[var(--text-muted)]'}`}>
                {lang === 'ar' ? m.descAr : m.descEn}
              </div>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {(['easy', 'medium', 'hard'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficulty(d)}
              className={`px-5 py-2 rounded-xl text-xs font-extrabold cursor-pointer border ${
                difficulty === d
                  ? 'bg-[var(--btn-gold)] border-[#FFF7EA] text-[var(--btn-gold-text)]'
                  : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {d === 'easy'
                ? lang === 'ar'
                  ? 'سهل'
                  : 'Easy'
                : d === 'medium'
                ? lang === 'ar'
                  ? 'متوسط'
                  : 'Medium'
                : lang === 'ar'
                ? 'صعب'
                : 'Hard'}
            </button>
          ))}
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleBegin}
            className="px-8 py-3.5 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-display font-extrabold text-lg cursor-pointer shadow-sm"
          >
            {lang === 'ar' ? 'شغّل محرك الزلاجة 🦌⚡' : 'Launch Sleigh Boost 🦌⚡'}
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'RESULTS') {
    const avg =
      times.length > 0 ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
    const best = times.length > 0 ? Math.min(...times) : 0;
    const rating =
      sleighCharge >= 80 && avg > 0 && avg < 320
        ? lang === 'ar'
          ? 'انطلاقة صاروخية للزلاجة! 🚀🎄'
          : 'Supersonic Sleigh Takeoff! 🚀🎄'
        : sleighCharge >= 60
        ? lang === 'ar'
          ? 'الزلاجة شحنت وطارت بنجاح! ⭐'
          : 'Sleigh Charged & Airborne! ⭐'
        : lang === 'ar'
        ? 'محاولة حلوة! جرب تاني عشان تشحن ١٠٠٪ 💪'
        : 'Nice run! Try again for 100% sleigh boost 💪';

    return (
      <div className="max-w-xl mx-auto rounded-3xl border-2 border-[#F4B942] bg-[var(--bg-surface)] p-8 text-center space-y-6 shadow-md animate-pop">
        <div className="flex justify-center">
          <ReindeerCharacter expression="delighted" size={115} className="animate-bounce-joy" />
        </div>
        <h2 className="font-display text-3xl font-extrabold text-[var(--text-accent-gold)]">{rating}</h2>

        <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-strong)] space-y-2">
          <div className="flex justify-between text-xs font-extrabold text-[var(--text-primary)]">
            <span>{lang === 'ar' ? 'طاقة زلاجة ريندي' : 'Rendi Sleigh Power'}</span>
            <span className="font-mono-tabular text-[var(--text-accent-red)]">{sleighCharge}%</span>
          </div>
          <div className="h-4 w-full rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden">
            <div
              className="h-full bg-[#19875E] transition-all duration-300"
              style={{ width: `${sleighCharge}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'متوسط السرعة' : 'Average'}</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-[var(--text-accent-pine)]">
              {avg > 0 ? `${avg} ms` : '—'}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'أسرع ضغطة' : 'Best Time'}</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-[var(--text-accent-red)]">
              {best > 0 ? `${best} ms` : '—'}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'نجوم الشحن' : 'Star Hits'}</div>
            <div className="font-mono-tabular text-xl font-extrabold text-[var(--text-primary)]">
              {successCount} / {totalRounds}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'أخطاء بداية' : 'False Starts'}</div>
            <div className="font-mono-tabular text-xl font-extrabold text-[var(--text-accent-red)]">{falseStarts}</div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={handleBegin}
            className="px-6 py-3 rounded-xl bg-[var(--btn-red)] text-white font-display font-extrabold cursor-pointer"
          >
            {lang === 'ar' ? 'العب تاني' : 'PLAY AGAIN'}
          </button>
          <button
            type="button"
            onClick={onBackToArcade}
            className="px-6 py-3 rounded-xl bg-[var(--btn-pine)] text-white font-display font-bold cursor-pointer"
          >
            {lang === 'ar' ? 'الرجوع للأركيد' : 'BACK TO ARCADE'}
          </button>
        </div>
      </div>
    );
  }

  const signalColor =
    phase === 'SIGNAL'
      ? signalKind === 'red'
        ? '#D93848'
        : signalKind === 'blue'
        ? '#48CAE4'
        : '#19875E'
      : 'var(--bg-surface-2)';

  const waitingText = phase === 'WAITING';
  const sleighX = 65 + Math.round((sleighCharge / 100) * 510);

  return (
    <div className="max-w-3xl mx-auto rounded-3xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5 shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-extrabold">
        <span className="text-[var(--text-accent-pine)]">
          {lang === 'ar' ? `بوابة النجمة ${round} من ${totalRounds}` : `Star Gate ${round} of ${totalRounds}`}
        </span>
        <span className="text-[var(--text-accent-gold)] font-mono-tabular">
          {lang === 'ar' ? `طاقة الزلاجة: ${sleighCharge}%` : `Sleigh Boost: ${sleighCharge}%`}
        </span>
      </div>

      {/* Live Animated SVG Arctic Sky Flight Stage */}
      <div className="rounded-2xl overflow-hidden border-2 border-[#F4B942] bg-[#081913]">
        <svg viewBox="0 0 680 112" className="w-full h-auto block" aria-hidden="true">
          <defs>
            <linearGradient id="skyStageGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#05130E" />
              <stop offset="100%" stopColor="#0E2E23" />
            </linearGradient>
          </defs>
          <rect width="680" height="112" fill="url(#skyStageGrad)" />
          <path d="M 0 112 L 90 76 L 195 106 L 310 68 L 430 108 L 560 72 L 680 104 L 680 112 Z" fill="#133D2E" />
          {/* Flight Path Dashed Line */}
          <line x1="65" y1="54" x2="615" y2="54" stroke="#2D5A4B" strokeWidth="3" strokeDasharray="8 6" />
          <line x1="65" y1="54" x2={sleighX} y2="54" stroke="#F4B942" strokeWidth="4" />

          {/* Star Gates */}
          {Array.from({ length: totalRounds }, (_, idx) => {
            const gx = 120 + idx * (470 / Math.max(1, totalRounds - 1));
            const lit = idx < successCount;
            return (
              <g key={idx}>
                <circle cx={gx} cy="54" r="14" fill={lit ? '#F4B942' : '#102820'} stroke={lit ? '#FFF7EA' : '#3C6A58'} strokeWidth="2.5" />
                <text x={gx} y="59" textAnchor="middle" fill={lit ? '#081712' : '#76A392'} fontSize="13" fontWeight="900">
                  ★
                </text>
              </g>
            );
          })}

          {/* Flying Sleigh + Rendi Icon */}
          <g transform={`translate(${sleighX - 24}, 24)`} style={{ transition: 'transform 350ms ease-out' }}>
            <rect x="0" y="20" width="38" height="15" rx="5" fill="#C82838" stroke="#F4B942" strokeWidth="2" />
            <path d="M -4 38 Q 20 42 42 36" fill="none" stroke="#F4B942" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="48" cy="24" r="9" fill="#9D653C" />
            <circle cx="53" cy="24" r="4" fill="#D93848" />
          </g>
        </svg>
      </div>

      {mode === 'sequence' && phase === 'SIGNAL' ? (
        <div className="space-y-4 text-center py-4">
          <p className="text-sm font-extrabold text-[var(--text-accent-gold)]">
            {lang === 'ar'
              ? `اضغط النجمة الذهبية المضيئة (${seqIndex + 1} / ${seqTargets.length})`
              : `Tap the glowing gold star pad (${seqIndex + 1} / ${seqTargets.length})`}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-xl mx-auto">
            {[0, 1, 2, 3].map((idx) => {
              const active = seqTargets[seqIndex] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSequencePad(idx)}
                  className={`h-28 rounded-2xl border-4 font-display text-2xl font-extrabold cursor-pointer transition-transform active:scale-95 ${
                    active
                      ? 'bg-[#F4B942] border-[#FFF7EA] text-[#132A23] shadow-md animate-pop'
                      : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  ★ {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-3 gap-5">
          <button
            type="button"
            onClick={() => handlePrimaryTap('click')}
            style={{
              backgroundColor:
                phase === 'FEEDBACK'
                  ? feedbackIsError
                    ? '#C82838'
                    : '#19875E'
                  : signalColor,
            }}
            className={`w-64 h-64 sm:w-72 sm:h-72 rounded-full border-8 flex flex-col items-center justify-center text-center p-6 cursor-pointer transition-transform active:scale-95 select-none shadow-md ${
              phase === 'FEEDBACK'
                ? feedbackIsError
                  ? 'border-[#FFE48B] animate-shake'
                  : 'border-[#2FB080] animate-pop'
                : waitingText
                ? 'border-[#F4B942]'
                : 'border-[#FFF7EA]/35'
            }`}
          >
            {phase === 'WAITING' && (
              <>
                <span className="font-display text-3xl font-extrabold text-[var(--text-accent-gold)]">
                  {lang === 'ar' ? 'استعد...' : 'READY?'}
                </span>
                <span className="text-xs font-bold text-[var(--text-muted)] mt-2">
                  {lang === 'ar' ? 'استنى النجمة تنور الأول!' : 'Wait for the star to shine...'}
                </span>
              </>
            )}

            {phase === 'SIGNAL' && (
              <span className={`font-display text-3xl font-extrabold ${signalKind === 'blue' ? 'text-[#081712]' : 'text-white'}`}>
                {signalKind === 'red'
                  ? lang === 'ar'
                    ? 'سحابة فحم! لا تضغط!'
                    : 'COAL! DO NOT TAP'
                  : signalKind === 'blue'
                  ? lang === 'ar'
                    ? 'مسطرة (Space)!'
                    : 'PRESS SPACE!'
                  : lang === 'ar'
                  ? 'اضغط حالاً! ⭐'
                  : 'TAP NOW! ⭐'}
              </span>
            )}

            {phase === 'FEEDBACK' && (
              <span className="font-display text-xl font-extrabold text-white">
                {feedbackMsg[lang]}
              </span>
            )}
          </button>

          {mode === 'color' && (
            <button
              type="button"
              onClick={() => handlePrimaryTap('space')}
              className="px-6 py-3 rounded-xl bg-[#48CAE4] text-[#081712] font-display font-extrabold text-sm cursor-pointer shadow-xs"
            >
              {lang === 'ar' ? 'زرار نجمة التلج الأزرق (Spacebar)' : 'Blue Ice Star Button (Spacebar)'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
