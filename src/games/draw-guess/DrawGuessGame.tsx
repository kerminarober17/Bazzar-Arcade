import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Eye, EyeOff, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { Language } from '../../types/arcade';
import { soundManager } from '../../audio/soundManager';
import { DRAW_CATEGORIES, DRAW_WORDS, DrawCategory, DrawWord } from '../../data/drawGuessWords';

interface DrawProps {
  lang: Language;
  onFinishScore: (score: number, metricLabel: string, metricValue: string, durationSec: number) => void;
  onBackToArcade: () => void;
}

type DrawMode = 'solo' | 'passplay' | 'speed';

const PALETTE = [
  '#0A1124',
  '#F8FAFC',
  '#D93848',
  '#19875E',
  '#F4B942',
  '#48CAE4',
  '#388BFF',
  '#E69F2E',
  '#9466FF',
  '#7A4E32',
];

export const DrawGuessGame: React.FC<DrawProps> = ({
  lang,
  onFinishScore,
  onBackToArcade,
}) => {
  const [mode, setMode] = useState<DrawMode>('solo');
  const [catFilter, setCatFilter] = useState<DrawCategory | 'all'>('all');
  const [phase, setPhase] = useState<'MENU' | 'DRAWING' | 'RESULTS'>('MENU');

  const [currentWord, setCurrentWord] = useState<DrawWord>(DRAW_WORDS[0]);
  const [wordHidden, setWordHidden] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [wordsDrawn, setWordsDrawn] = useState(0);
  const [printedCards, setPrintedCards] = useState<string[]>([]);
  const [guessInput, setGuessInput] = useState('');
  const [guessFeedback, setGuessFeedback] = useState('');
  const [guessStatus, setGuessStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const [studioToast, setStudioToast] = useState<{ type: 'ok' | 'info'; ar: string; en: string } | null>(null);
  const [score, setScore] = useState(0);

  const [color, setColor] = useState('#D93848');
  const [brushSize, setBrushSize] = useState(6);
  const [isEraser, setIsEraser] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const historyRef = useRef<ImageData[]>([]);
  const startTimeRef = useRef(Date.now());
  const toastTimerRef = useRef<number | null>(null);

  const pushStudioToast = (type: 'ok' | 'info', ar: string, en: string) => {
    setStudioToast({ type, ar, en });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setStudioToast(null), 1800);
  };

  const pickRandomWord = (): DrawWord => {
    const pool =
      catFilter === 'all'
        ? DRAW_WORDS
        : DRAW_WORDS.filter((w) => w.category === catFilter);
    return pool[Math.floor(Math.random() * pool.length)] || DRAW_WORDS[0];
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    historyRef.current = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
  };

  const stampSticker = (kind: 'star' | 'heart' | 'tree') => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    soundManager.playSfx('discover');
    const cx = 100 + Math.random() * (canvas.width - 200);
    const cy = 90 + Math.random() * (canvas.height - 180);
    ctx.save();
    ctx.fillStyle = color === '#F8FAFC' ? '#D93848' : color;
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const glyph = kind === 'star' ? '★' : kind === 'heart' ? '♥' : '🎄';
    ctx.fillText(glyph, cx, cy);
    ctx.restore();
    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    pushStudioToast('info', '✨ تم إضافة ختم للوحة!', '✨ Festive stamp added!');
  };

  const undoCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || historyRef.current.length <= 1) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current.pop();
    const prev = historyRef.current[historyRef.current.length - 1];
    if (prev) ctx.putImageData(prev, 0, 0);
  };

  const startGame = () => {
    soundManager.playSfx('click');
    setCurrentWord(pickRandomWord());
    setWordHidden(false);
    setTimeLeft(mode === 'speed' ? 90 : 60);
    setWordsDrawn(0);
    setPrintedCards([]);
    setScore(0);
    setGuessInput('');
    setGuessFeedback('');
    setGuessStatus('idle');
    setStudioToast(null);
    startTimeRef.current = Date.now();
    setPhase('DRAWING');
    window.setTimeout(clearCanvas, 50);
  };

  useEffect(() => {
    if (phase !== 'DRAWING') return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          soundManager.playSfx('victory');
          setPhase('RESULTS');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  const finishAndSave = (finalScore: number, count: number) => {
    const dur = Math.max(10, Math.round((Date.now() - startTimeRef.current) / 1000));
    onFinishScore(
      finalScore,
      lang === 'ar' ? 'رسومات' : 'Drawings',
      `${count}`,
      dur
    );
  };

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const { x, y } = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isEraser ? '#FFFFFF' : color;
    ctx.lineWidth = isEraser ? brushSize * 2.5 : brushSize;
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (historyRef.current.length > 25) historyRef.current.shift();
  };

  const handleCheckGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = guessInput.trim().toLowerCase();
    if (!clean) return;
    const matchAr = currentWord.ar.toLowerCase();
    const matchEn = currentWord.en.toLowerCase();

    if (clean === matchAr || clean === matchEn || (matchAr.includes(clean) && clean.length >= 3)) {
      soundManager.playSfx('correct');
      const nextCount = wordsDrawn + 1;
      const nextScore = score + 200;
      setPrintedCards((prev) => [...prev, currentWord[lang]]);
      setWordsDrawn(nextCount);
      setScore(nextScore);
      setGuessInput('');
      setGuessStatus('ok');
      setGuessFeedback(lang === 'ar' ? '✅ تخمين صحيح! الكارت اتطبع!' : '✅ Correct Guess! Card printed!');
      pushStudioToast('ok', '🖨️✅ تخمين صح! الكارت اتطبع واتضاف للألبوم!', '🖨️✅ Correct guess! Card added to album!');
      setCurrentWord(pickRandomWord());
      setWordHidden(false);
      clearCanvas();
    } else {
      soundManager.playSfx('wrong');
      setGuessStatus('err');
      setGuessFeedback(lang === 'ar' ? '❌ تخمين غلط! جرب كلمة تانية!' : '❌ Not quite! Try another guess!');
    }
  };

  const handleNextWord = () => {
    soundManager.playSfx('correct');
    const nextCount = wordsDrawn + 1;
    const nextScore = score + 120;
    setPrintedCards((prev) => [...prev, currentWord[lang]]);
    setWordsDrawn(nextCount);
    setScore(nextScore);
    pushStudioToast('ok', `🖨️✅ تم طباعة كارت "${currentWord.ar}" (+120 نقطة)!`, `🖨️✅ Printed "${currentWord.en}" (+120 pts)!`);
    setCurrentWord(pickRandomWord());
    clearCanvas();
  };

  if (phase === 'MENU') {
    return (
      <div className="max-w-3xl mx-auto rounded-3xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 md:p-8 space-y-6 shadow-md">
        <div className="text-center space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-accent-gold)]">
            {lang === 'ar' ? 'مهمة مطبعة كروت الكريسماس' : 'CHRISTMAS CARD PRINT STUDIO'}
          </div>
          <h2 className="font-display text-3xl font-extrabold text-[var(--text-accent-pine)]">
            {lang === 'ar' ? 'ارسم وخمّن — مرسم الكريسماس' : 'Draw & Guess Studio'}
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1 max-w-xl mx-auto">
            {lang === 'ar'
              ? 'ارسم كروت المعايدة واطبعها للبازار! تقدر تلعب لوحدك أو تخبّي الكلمة وتخلي صحابك يخمنوها.'
              : 'Illustrate holiday greeting cards solo, race in Speed Draw, or Pass & Play with friends!'}
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          {(
            [
              {
                id: 'solo',
                ar: 'رسم فردي (٦٠ث)',
                en: 'Solo Challenge (60s)',
                dAr: 'ارسم الكلمة السرية بأحلى شكل في دقيقة.',
                dEn: 'Sketch the secret prompt in 60 seconds.',
              },
              {
                id: 'passplay',
                ar: 'العب مع صحابك',
                en: 'Pass & Play',
                dAr: 'واحد يرسم والتاني يخمن على نفس الشاشة!',
                dEn: 'Hide the secret word and let friends guess!',
              },
              {
                id: 'speed',
                ar: 'رسم سريع (٩٠ث)',
                en: 'Speed Draw (90s)',
                dAr: 'ارسم أكبر عدد من الكلمات قبل ما الوقت يخلص.',
                dEn: 'Draw as many prompts as possible in 90s.',
              },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`p-4 rounded-2xl border-2 text-start cursor-pointer ${
                mode === m.id
                  ? 'bg-[var(--btn-pine)] border-[#F4B942] text-white'
                  : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[#F4B942]'
              }`}
            >
              <div className="font-display font-extrabold text-base mb-1">{m[lang]}</div>
              <div className={`text-xs ${mode === m.id ? 'text-white/90' : 'text-[var(--text-muted)]'}`}>
                {lang === 'ar' ? m.dAr : m.dEn}
              </div>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 justify-center">
          <button
            type="button"
            onClick={() => setCatFilter('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border ${
              catFilter === 'all'
                ? 'bg-[var(--btn-gold)] border-[#FFF7EA] text-[var(--btn-gold-text)]'
                : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-primary)]'
            }`}
          >
            {lang === 'ar' ? 'كل الفئات' : 'All Categories'}
          </button>
          {(Object.keys(DRAW_CATEGORIES) as DrawCategory[]).map((cid) => (
            <button
              key={cid}
              type="button"
              onClick={() => setCatFilter(cid)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border ${
                catFilter === cid
                  ? 'bg-[var(--btn-gold)] border-[#FFF7EA] text-[var(--btn-gold-text)]'
                  : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-primary)]'
              }`}
            >
              {DRAW_CATEGORIES[cid][lang]}
            </button>
          ))}
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={startGame}
            className="px-8 py-3.5 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-display font-extrabold text-lg cursor-pointer shadow-sm"
          >
            {lang === 'ar' ? 'افتح لوحة الرسم 🎨' : 'Open Canvas 🎨'}
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'RESULTS') {
    const finalScore = Math.max(100, score + 150);
    return (
      <div className="max-w-xl mx-auto rounded-3xl border-2 border-[#F4B942] bg-[var(--bg-surface)] p-8 text-center space-y-5 shadow-md animate-pop">
        <h2 className="font-display text-3xl font-extrabold text-[var(--text-accent-gold)]">
          {lang === 'ar' ? 'فنان البازار! 🎨🎄' : 'Great Artwork! 🎨🎄'}
        </h2>
        <p className="text-sm font-bold text-[var(--text-primary)]">
          {lang === 'ar'
            ? `الكلمة كانت: ${currentWord.ar}`
            : `The word was: ${currentWord.en}`}
        </p>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'الكروت المطبوعة' : 'Cards Printed'}</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-[var(--text-accent-pine)]">
              {Math.max(1, wordsDrawn)}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'النقاط' : 'Score'}</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-[var(--text-accent-red)]">{finalScore}</div>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              finishAndSave(finalScore, Math.max(1, wordsDrawn));
              startGame();
            }}
            className="px-6 py-3 rounded-xl bg-[var(--btn-red)] text-white font-display font-extrabold cursor-pointer"
          >
            {lang === 'ar' ? 'العب تاني' : 'Draw Again'}
          </button>
          <button
            type="button"
            onClick={() => {
              finishAndSave(finalScore, Math.max(1, wordsDrawn));
              onBackToArcade();
            }}
            className="px-6 py-3 rounded-xl bg-[var(--btn-pine)] text-white font-display font-bold cursor-pointer"
          >
            {lang === 'ar' ? 'حفظ والرجوع للأركيد' : 'Save & Back to Arcade'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-extrabold text-[var(--text-muted)]">
            {lang === 'ar' ? 'الكلمة السرية:' : 'Secret Word:'}
          </span>
          <span className="font-display text-lg font-extrabold text-[var(--text-accent-gold)]">
            {wordHidden
              ? '••••••'
              : `${currentWord[lang]} (${DRAW_CATEGORIES[currentWord.category][lang]})`}
          </span>
          {mode === 'passplay' && (
            <button
              type="button"
              onClick={() => setWordHidden((h) => !h)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs font-extrabold text-[var(--text-accent-pine)] cursor-pointer"
            >
              {wordHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {wordHidden
                ? lang === 'ar'
                  ? 'إظهار'
                  : 'Reveal'
                : lang === 'ar'
                ? 'إخفاء عن صحابك'
                : 'Hide Word'}
            </button>
          )}
        </div>

        <div className="flex items-center gap-4 text-sm font-extrabold">
          <span className="text-xs text-[var(--text-accent-gold)]">
            {lang === 'ar' ? `كروت مطبوعة: ${wordsDrawn}` : `Cards: ${wordsDrawn}`}
          </span>
          <span className="font-mono-tabular text-[var(--text-accent-pine)]">{timeLeft}s</span>
          {mode !== 'passplay' && (
            <button
              type="button"
              onClick={handleNextWord}
              className="px-3 py-1.5 rounded-lg bg-[var(--btn-pine)] text-white text-xs cursor-pointer"
            >
              {mode === 'speed'
                ? lang === 'ar'
                  ? 'اطبع الكارت والتالي ←'
                  : 'Print & Next →'
                : lang === 'ar'
                ? 'اطبع الكارت ✓'
                : 'Print Card ✓'}
            </button>
          )}
        </div>
      </div>

      {studioToast && (
        <div
          role="status"
          className={`px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-extrabold animate-pop ${
            studioToast.type === 'ok'
              ? 'bg-[#19875E]/20 border-[#2FB080] text-[#D7F7EA]'
              : 'bg-[#F4B942]/20 border-[#F4B942] text-[#FFE9B3]'
          }`}
        >
          {studioToast[lang]}
        </div>
      )}

      {printedCards.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs font-extrabold">
          <Sparkles className="w-3.5 h-3.5 text-[#F4B942]" />
          <span className="text-[var(--text-accent-gold)]">
            {lang === 'ar' ? 'ألبوم الكروت المطبوعة:' : 'Printed Album:'}
          </span>
          {printedCards.map((title, idx) => (
            <span key={idx} className="text-[var(--text-primary)]">
              #{idx + 1} {title}
            </span>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-3 p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-4 shadow-sm">
          <div>
            <div className="text-xs font-extrabold text-[var(--text-accent-gold)] mb-2">
              {lang === 'ar' ? 'الألوان:' : 'Colors:'}
            </div>
            <div className="grid grid-cols-5 gap-2">
              {PALETTE.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setIsEraser(false);
                    setColor(c);
                  }}
                  style={{ backgroundColor: c }}
                  className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                    !isEraser && color === c ? 'border-[#D93848] scale-110 ring-2 ring-[#F4B942]' : 'border-[#FFF7EA]/35'
                  }`}
                  aria-label={c}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-extrabold text-[var(--text-accent-gold)] mb-2">
              {lang === 'ar' ? 'حجم الفرشة:' : 'Brush Size:'}
            </div>
            <div className="flex gap-2">
              {[3, 6, 12, 20].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setBrushSize(sz)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer border ${
                    brushSize === sz
                      ? 'bg-[var(--btn-gold)] border-[#FFF7EA] text-[var(--btn-gold-text)]'
                      : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-extrabold text-[var(--text-accent-gold)] mb-2">
              {lang === 'ar' ? 'أختام كريسماس سريعة:' : 'Festive Stamps:'}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => stampSticker('star')}
                className="py-1.5 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-sm font-extrabold text-[#F4B942] cursor-pointer hover:border-[#F4B942]"
              >
                ★
              </button>
              <button
                type="button"
                onClick={() => stampSticker('heart')}
                className="py-1.5 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-sm font-extrabold text-[#D93848] cursor-pointer hover:border-[#F4B942]"
              >
                ♥
              </button>
              <button
                type="button"
                onClick={() => stampSticker('tree')}
                className="py-1.5 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-sm font-extrabold cursor-pointer hover:border-[#F4B942]"
              >
                🎄
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsEraser((v) => !v)}
              className={`p-2 rounded-xl flex flex-col items-center gap-1 text-[11px] font-extrabold cursor-pointer border ${
                isEraser
                  ? 'bg-[#48CAE4] border-[#FFF7EA] text-[#081712]'
                  : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-primary)]'
              }`}
            >
              <Eraser className="w-4 h-4" />
              {lang === 'ar' ? 'أستيكة' : 'Eraser'}
            </button>
            <button
              type="button"
              onClick={undoCanvas}
              className="p-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] flex flex-col items-center gap-1 text-[11px] font-extrabold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {lang === 'ar' ? 'تراجع' : 'Undo'}
            </button>
            <button
              type="button"
              onClick={clearCanvas}
              className="p-2 rounded-xl bg-[var(--btn-red)] text-white flex flex-col items-center gap-1 text-[11px] font-extrabold cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              {lang === 'ar' ? 'مسح' : 'Clear'}
            </button>
          </div>

          {mode === 'passplay' && (
            <form onSubmit={handleCheckGuess} className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
              <label className="block text-xs font-extrabold text-[var(--text-accent-gold)]">
                {lang === 'ar' ? 'تخمين صحابك:' : 'Friend’s Guess:'}
              </label>
              <input
                type="text"
                value={guessInput}
                onChange={(e) => setGuessInput(e.target.value)}
                placeholder={lang === 'ar' ? 'اكتب التخمين...' : 'Type guess...'}
                className="w-full px-3 py-2 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] outline-none"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-[var(--btn-gold)] text-[var(--btn-gold-text)] text-xs font-extrabold cursor-pointer"
              >
                {lang === 'ar' ? 'تحقق من الإجابة' : 'Submit Guess'}
              </button>
              {guessFeedback && (
                <div
                  role="status"
                  className={`px-3 py-2 rounded-lg border text-xs font-extrabold ${
                    guessStatus === 'ok'
                      ? 'bg-[#19875E]/20 border-[#2FB080] text-[#D7F7EA] animate-pop'
                      : 'bg-[#D93848]/20 border-[#EE525F] text-[#FFE2E6] animate-shake'
                  }`}
                >
                  {guessFeedback}
                </div>
              )}
            </form>
          )}
        </div>

        <div className="lg:col-span-9 rounded-3xl overflow-hidden border-[8px] border-[#8B5A3C] bg-white shadow-md">
          <canvas
            ref={canvasRef}
            width={780}
            height={440}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-auto block touch-none cursor-crosshair"
          />
        </div>
      </div>
    </div>
  );
};
