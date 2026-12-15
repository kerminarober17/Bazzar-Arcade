import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MailCheck } from 'lucide-react';
import { Language } from '../../types/arcade';
import { soundManager } from '../../audio/soundManager';

interface TypeMasterProps {
  lang: Language;
  onFinishScore: (score: number, metricLabel: string, metricValue: string, durationSec: number) => void;
  onBackToArcade: () => void;
}

type Diff = 'easy' | 'medium' | 'hard';

const WORD_PROMPTS: Record<'ar' | 'en', Record<Diff, string[]>> = {
  ar: {
    easy: [
      'سانتا بيحب الهدايا الجميلة',
      'شجرة الكريسماس منورة في القرية',
      'الثلج الأبيض بيغطي البيوت',
      'الروبوت الذكي بيساعد الأطفال',
      'نجمة ذهبية فوق الشجرة الكبيرة',
    ],
    medium: [
      'فريق إنقاذ الكريسماس وصل برج الساعة في الميعاد المظبوط.',
      'صوت الأجراس الدافية بيملى ساحة القرية بالفرحة والبهجة.',
      'الألعاب بتتحرك بسرعة على خط الإنتاج في ورشة سانتا.',
      'مطبخ البسكوت ريحته قرفة وعسل وزنجبيل لذيذ جداً.',
    ],
    hard: [
      'أركيد قسم التكنولوجيا بيجمع بين السرعة والذكاء وروح التعاون الجميلة في بازار الكريسماس!',
      'برمجة الألعاب الممتعة بتبدأ بفكرة واضحة وتصميم جميل وتجربة سهلة لكل الزوار.',
      'لما نشتغل مع بعض بتركيز وإبداع، نقدر نحل أصعب الألغاز قبل دقات منتصف الليل.',
    ],
  },
  en: {
    easy: [
      'santa loves shiny red gifts',
      'snowy wears a bright blue scarf',
      'golden star on the green tree',
      'jingle builds fast wooden toys',
      'warm lights glow in the night',
    ],
    medium: [
      'The Christmas Rescue Team fixed the giant golden clock before midnight.',
      'Warm cinnamon cookies bake inside the cheerful gingerbread kitchen.',
      'Every bright bulb in the village square shines with festive holiday spirit.',
    ],
    hard: [
      'Technology Department visitors race across seven festive arcade challenges tonight!',
      'Quick fingers, careful eyes, and clever logic unlock every glowing winter puzzle.',
      'Precision typing powers Santa’s navigation console through starry Arctic clouds.',
    ],
  },
};

export const TypeMasterGame: React.FC<TypeMasterProps> = ({
  lang,
  onFinishScore,
  onBackToArcade,
}) => {
  const [diff, setDiff] = useState<Diff>('medium');
  const [suddenDeath, setSuddenDeath] = useState(false);
  const [typingLang, setTypingLang] = useState<'ar' | 'en'>(lang);
  const [phase, setPhase] = useState<'MENU' | 'PLAYING' | 'RESULTS'>('MENU');

  const [prompts, setPrompts] = useState<string[]>([]);
  const [promptIdx, setPromptIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [timeLeft, setTimeLeft] = useState(45);
  const [correctChars, setCorrectChars] = useState(0);
  const [wrongChars, setWrongChars] = useState(0);
  const [completedLines, setCompletedLines] = useState(0);
  const [personalBest, setPersonalBest] = useState<number>(() => {
    const v = Number(localStorage.getItem('christmas_type_best_wpm') || '0');
    return Number.isFinite(v) ? v : 0;
  });
  const [mistypeFlash, setMistypeFlash] = useState(false);
  const [dispatchToast, setDispatchToast] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const startMsRef = useRef<number>(Date.now());
  const mistypeTimerRef = useRef<number | null>(null);
  const dispatchTimerRef = useRef<number | null>(null);

  const startSession = () => {
    soundManager.playSfx('click');
    const pool = [...WORD_PROMPTS[typingLang][diff]].sort(() => Math.random() - 0.5);
    setPrompts(pool);
    setPromptIdx(0);
    setTyped('');
    setTimeLeft(suddenDeath ? 35 : 45);
    setCorrectChars(0);
    setWrongChars(0);
    setCompletedLines(0);
    setMistypeFlash(false);
    setDispatchToast(null);
    startMsRef.current = Date.now();
    setPhase('PLAYING');
    window.setTimeout(() => inputRef.current?.focus(), 60);
  };

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  const elapsedSec = Math.max(1, Math.round((Date.now() - startMsRef.current) / 1000));
  const wpm = useMemo(() => {
    const minutes = Math.max(0.1, elapsedSec / 60);
    return Math.round(correctChars / 5 / minutes);
  }, [correctChars, elapsedSec]);

  const accuracy = useMemo(() => {
    const total = correctChars + wrongChars;
    return total === 0 ? 100 : Math.round((correctChars / total) * 100);
  }, [correctChars, wrongChars]);

  useEffect(() => {
    if (phase === 'PLAYING' && timeLeft === 0) {
      soundManager.playSfx('victory');
      setPhase('RESULTS');
      if (wpm > personalBest) {
        setPersonalBest(wpm);
        localStorage.setItem('christmas_type_best_wpm', String(wpm));
      }
      const finalScore = Math.max(50, wpm * 12 + accuracy * 4 + completedLines * 60);
      onFinishScore(finalScore, 'WPM', `${wpm} WPM`, elapsedSec);
    }
  }, [accuracy, completedLines, elapsedSec, onFinishScore, personalBest, phase, timeLeft, wpm]);

  const targetText = prompts[promptIdx] || '';

  const handleInputChange = (val: string) => {
    if (phase !== 'PLAYING') return;
    if (val.length > typed.length) {
      const idx = val.length - 1;
      if (val[idx] === targetText[idx]) {
        soundManager.playSfx('tick');
        setCorrectChars((c) => c + 1);
      } else {
        soundManager.playSfx('wrong');
        setWrongChars((w) => w + 1);
        setMistypeFlash(true);
        if (mistypeTimerRef.current) clearTimeout(mistypeTimerRef.current);
        mistypeTimerRef.current = window.setTimeout(() => setMistypeFlash(false), 520);
        if (suddenDeath) {
          setTimeLeft((t) => Math.max(0, t - 3));
        }
      }
    }
    setTyped(val);

    if (val === targetText) {
      soundManager.playSfx('correct');
      const nextCompleted = completedLines + 1;
      setCompletedLines(nextCompleted);
      setDispatchToast(nextCompleted);
      if (dispatchTimerRef.current) clearTimeout(dispatchTimerRef.current);
      dispatchTimerRef.current = window.setTimeout(() => setDispatchToast(null), 1600);
      setTyped('');
      setPromptIdx((idx) => (idx + 1) % prompts.length);
    }
  };

  if (phase === 'MENU') {
    return (
      <div className="max-w-3xl mx-auto rounded-3xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 md:p-8 space-y-6 shadow-md">
        <div className="text-center space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-accent-red)]">
            {lang === 'ar' ? 'مهمة التلغراف السريع قبل الرحيل' : 'EXPRESS DISPATCH OFFICE MISSION'}
          </div>
          <h2 className="font-display text-3xl font-extrabold text-[var(--text-accent-gold)]">
            {lang === 'ar' ? 'مكتب رسائل سانتا — بطل الكتابة' : 'Santa’s Express Telegraph'}
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1 max-w-xl mx-auto">
            {lang === 'ar'
              ? 'كل جملة بتخلصها بتتختم وتتبعت في مظروف بريدي لزلاجة سانتا! اكتب بسرعة ودقة.'
              : 'Every completed line stamps a festive wish-list dispatch into Santa’s mail sleigh!'}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] space-y-2">
            <div className="text-xs font-extrabold text-[var(--text-accent-gold)]">
              {lang === 'ar' ? 'لغة الرسائل:' : 'Prompt Language:'}
            </div>
            <div className="flex gap-2">
              {(['ar', 'en'] as const).map((tl) => (
                <button
                  key={tl}
                  type="button"
                  onClick={() => setTypingLang(tl)}
                  className={`flex-1 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                    typingLang === tl
                      ? 'bg-[var(--btn-pine)] text-white'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {tl === 'ar' ? 'العربية' : 'English'}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] space-y-2">
            <div className="text-xs font-extrabold text-[var(--text-accent-gold)]">
              {lang === 'ar' ? 'وضع التحدي:' : 'Game Mode:'}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSuddenDeath(false)}
                className={`flex-1 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                  !suddenDeath
                    ? 'bg-[var(--btn-pine)] text-white'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]'
                }`}
              >
                {lang === 'ar' ? 'عادي (٤٥ ث)' : 'Standard (45s)'}
              </button>
              <button
                type="button"
                onClick={() => setSuddenDeath(true)}
                className={`flex-1 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                  suddenDeath
                    ? 'bg-[var(--btn-red)] text-white'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]'
                }`}
              >
                {lang === 'ar' ? 'البقاء (-٣ث للغلطة)' : 'Sudden Death (-3s)'}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {(['easy', 'medium', 'hard'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDiff(d)}
              className={`py-3 rounded-xl border-2 text-sm font-extrabold cursor-pointer ${
                diff === d
                  ? 'bg-[var(--btn-gold)] border-[#FFF7EA] text-[var(--btn-gold-text)]'
                  : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-primary)]'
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
            onClick={startSession}
            className="px-8 py-3.5 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-display font-extrabold text-lg cursor-pointer shadow-sm"
          >
            {lang === 'ar' ? 'ابدأ إرسال الرسائل ⌨️🎄' : 'Start Dispatching ⌨️🎄'}
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'RESULTS') {
    return (
      <div className="max-w-xl mx-auto rounded-3xl border-2 border-[#F4B942] bg-[var(--bg-surface)] p-8 text-center space-y-6 shadow-md animate-pop">
        <h2 className="font-display text-3xl font-extrabold text-[var(--text-accent-gold)]">
          {wpm >= 45
            ? lang === 'ar'
              ? 'برق رسائل الكريسماس! 🚀🎄'
              : 'Blazing Telegraph Fingers! 🚀🎄'
            : lang === 'ar'
            ? 'أداء ممتاز! رسائل سانتا وصلت ⌨️'
            : 'Great Typing Run! Dispatches Sent ⌨️'}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">WPM</div>
            <div className="font-mono-tabular text-3xl font-extrabold text-[var(--text-accent-pine)]">{wpm}</div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'الدقة' : 'Accuracy'}</div>
            <div className="font-mono-tabular text-3xl font-extrabold text-[var(--text-accent-red)]">{accuracy}%</div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'الرسائل المكتملة' : 'Dispatches'}</div>
            <div className="font-mono-tabular text-xl font-extrabold text-[var(--text-primary)]">{completedLines}</div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'أفضل رقم شخصي' : 'Personal Best'}</div>
            <div className="font-mono-tabular text-xl font-extrabold text-[var(--text-accent-gold)]">{personalBest} WPM</div>
          </div>
        </div>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={startSession}
            className="px-6 py-3 rounded-xl bg-[var(--btn-red)] text-white font-display font-extrabold cursor-pointer"
          >
            {lang === 'ar' ? 'العب تاني' : 'Play Again'}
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

  const progressPct = targetText.length > 0 ? Math.min(100, Math.round((typed.length / targetText.length) * 100)) : 0;

  return (
    <div className="max-w-4xl mx-auto rounded-3xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5 shadow-md">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        <div className="p-3 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
          <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'الوقت' : 'Time'}</div>
          <div className={`font-mono-tabular text-2xl font-extrabold ${timeLeft <= 8 ? 'text-[var(--text-accent-red)]' : 'text-[var(--text-accent-pine)]'}`}>
            {timeLeft}s
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
          <div className="text-xs text-[var(--text-muted)]">WPM</div>
          <div className="font-mono-tabular text-2xl font-extrabold text-[var(--text-accent-gold)]">{wpm}</div>
        </div>
        <div className="p-3 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
          <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'الدقة' : 'Accuracy'}</div>
          <div className="font-mono-tabular text-2xl font-extrabold text-[var(--text-accent-red)]">{accuracy}%</div>
        </div>
        <div className="p-3 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
          <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'الرسائل المرسلة' : 'Dispatched'}</div>
          <div className="font-mono-tabular text-2xl font-extrabold text-[var(--text-accent-pine)] inline-flex items-center gap-1 justify-center">
            <MailCheck className="w-5 h-5" />
            {completedLines}
          </div>
        </div>
      </div>

      {/* Live Mail Dispatch Progress Track */}
      <div className="relative h-8 w-full rounded-full bg-[var(--bg-surface-2)] border-2 border-[#F4B942] overflow-hidden flex items-center px-2">
        <div
          className="h-4 rounded-full bg-[#19875E] transition-all duration-150"
          style={{ width: `${progressPct}%` }}
        />
        <span className="ms-1 text-base select-none transition-all duration-150" aria-hidden="true">
          ✉️🛷
        </span>
      </div>

      <div
        dir={typingLang === 'ar' ? 'rtl' : 'ltr'}
        className="p-6 rounded-2xl bg-[var(--bg-surface-2)] border-2 border-[var(--border-strong)] text-xl sm:text-2xl font-extrabold leading-relaxed tracking-wide"
      >
        {targetText.split('').map((ch, i) => {
          const entered = typed[i];
          const color =
            entered === undefined
              ? i === typed.length
                ? 'text-[var(--text-accent-gold)] underline decoration-2'
                : 'text-[var(--text-muted)]'
              : entered === ch
              ? 'text-[var(--text-accent-pine)]'
              : 'text-[var(--text-accent-red)] bg-[#D93848]/20 rounded';
          return (
            <span key={i} className={color}>
              {ch}
            </span>
          );
        })}
      </div>

      {(mistypeFlash || dispatchToast !== null) && (
        <div
          role="status"
          className={`px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-extrabold ${
            mistypeFlash
              ? 'bg-[#D93848]/20 border-[#EE525F] text-[#FFE2E6] animate-shake'
              : 'bg-[#19875E]/20 border-[#2FB080] text-[#D7F7EA] animate-pop'
          }`}
        >
          {mistypeFlash
            ? lang === 'ar'
              ? `❌ حرف غلط! راجع الحرف الذهبي${suddenDeath ? ' (-٣ ثواني)' : ''}`
              : `❌ Wrong character! Check the highlighted letter${suddenDeath ? ' (-3s)' : ''}`
            : lang === 'ar'
            ? `✉️✅ تم ختم وإرسال الرسالة رقم #${dispatchToast} لزلاجة سانتا!`
            : `✉️✅ Dispatch #${dispatchToast} stamped and loaded into Santa’s sleigh!`}
        </div>
      )}

      <input
        ref={inputRef}
        type="text"
        dir={typingLang === 'ar' ? 'rtl' : 'ltr'}
        value={typed}
        onChange={(e) => handleInputChange(e.target.value)}
        placeholder={typingLang === 'ar' ? 'ابدأ الكتابة هنا...' : 'Start typing here...'}
        className={`w-full p-4 rounded-xl border-2 text-[var(--text-primary)] text-lg font-bold outline-none transition-colors ${
          mistypeFlash
            ? 'bg-[#D93848]/15 border-[#EE525F] animate-shake'
            : 'bg-[var(--bg-surface-2)] border-[var(--border-strong)] focus:border-[#F4B942]'
        }`}
        autoComplete="off"
        spellCheck={false}
      />

      <div className="hidden sm:flex flex-wrap justify-center gap-1.5 pt-1" dir="ltr">
        {(typingLang === 'en'
          ? ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'SPACE']
          : ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'مسافة']
        ).map((keyCap) => {
          const nextChar = targetText[typed.length]?.toUpperCase();
          const isNext =
            (keyCap === 'SPACE' || keyCap === 'مسافة') ? nextChar === ' ' : nextChar === keyCap;
          return (
            <button
              key={keyCap}
              type="button"
              onClick={() => {
                const add = keyCap === 'SPACE' || keyCap === 'مسافة' ? ' ' : typingLang === 'en' ? keyCap.toLowerCase() : keyCap;
                handleInputChange(typed + add);
                inputRef.current?.focus();
              }}
              className={`px-3 py-2 rounded-lg text-xs font-extrabold cursor-pointer border ${
                isNext
                  ? 'bg-[#F4B942] border-[#FFF7EA] text-[#132A23] scale-105'
                  : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[#F4B942]'
              }`}
            >
              {keyCap}
            </button>
          );
        })}
      </div>
    </div>
  );
};
