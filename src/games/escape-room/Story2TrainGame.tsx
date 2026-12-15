import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Backpack,
  BookOpen,
  CheckCircle2,
  Compass,
  HelpCircle,
  Info,
  Lock,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { Language } from '../../types/arcade';
import { soundManager } from '../../audio/soundManager';
import {
  CharacterExpression,
  ReindeerCharacter,
  SantaCharacter,
  SnowyCharacter,
} from '../../components/art/Characters';
import { TrainCabinCanvas, TrainItemSymbolSvg, TrainRouteMap } from './Story2Scenes';
import {
  TRAIN_CELEBRATIONS,
  TRAIN_HINTS,
  TRAIN_ITEMS,
  TrainCabinId,
} from './story2Data';

interface Story2TrainGameProps {
  lang: Language;
  playerName: string;
  onFinishScore: (score: number, metricLabel: string, metricValue: string, durationSec: number) => void;
  onBackToArcade: () => void;
  onSwitchStory: () => void;
}

type TrainPhase = 'INTRO' | 'MAP' | 'CABIN' | 'VICTORY';
const TRAIN_STORAGE_KEY = 'christmas_escape_train_v1';

const SIGNAL_COLORS = ['gold', 'red', 'green', 'blue'] as const;
type SignalColor = (typeof SIGNAL_COLORS)[number];
const SIGNAL_HEX: Record<SignalColor, string> = {
  gold: '#E4B254',
  red: '#C82838',
  green: '#166B4E',
  blue: '#63CBE3',
};
const SIGNAL_NAMES: Record<SignalColor, { ar: string; en: string }> = {
  gold: { ar: 'دهبي', en: 'Gold' },
  red: { ar: 'أحمر', en: 'Crimson' },
  green: { ar: 'أخضر', en: 'Pine' },
  blue: { ar: 'أزرق', en: 'Frost' },
};

const CABIN_INTROS: Record<TrainCabinId, { ar: string; en: string }> = {
  ticketbooth: {
    ar: 'إحنا في عربة التذاكر! افتح الشنطة الحمرا واقرأ جدول الإشارات الأول.',
    en: 'Ticket Booth! Open the Red Trunk for the whistle and read the Departure Board.',
  },
  boiler: {
    ar: 'عربة المحرك البخاري! عدّ الجواريف والصمامات والعدادات على الحيط وشغّل البخار!',
    en: 'Steam Boiler Car! Count the Shovels, Valves & Gauges on the wall to fire the boiler!',
  },
  cargo: {
    ar: 'عربة شحن الهدايا! اقرأ قائمة الشحن ورتّب كل صندوق لمدينته الصح.',
    en: 'Gift Cargo Car! Read Santa’s Manifest and sort every gift crate to its city!',
  },
  locomotive: {
    ar: 'قمرة القيادة السحرية! خد البوصلة، ركّب الـ ٤ أختام، لف المحولات لفوق، ووصل السرعة ١٠٠٪!',
    en: 'Aurora Cab! Grab the compass, slot 4 seals, point 3 switches UP, and push Throttle to 100%!',
  },
};

export const Story2TrainGame: React.FC<Story2TrainGameProps> = ({
  lang,
  playerName,
  onFinishScore,
  onBackToArcade,
  onSwitchStory,
}) => {
  const [phase, setPhase] = useState<TrainPhase>('INTRO');
  const [currentCabin, setCurrentCabin] = useState<TrainCabinId>('ticketbooth');
  const [startTime, setStartTime] = useState<number>(() => Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);

  const [inventory, setInventory] = useState<string[]>([]);
  const [solved, setSolved] = useState<Record<TrainCabinId, boolean>>({
    ticketbooth: false,
    boiler: false,
    cargo: false,
    locomotive: false,
  });

  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintTier, setHintTier] = useState<Record<TrainCabinId, number>>({
    ticketbooth: 0,
    boiler: 0,
    cargo: 0,
    locomotive: 0,
  });

  const [guideMsg, setGuideMsg] = useState<{ ar: string; en: string }>({
    ar: 'أهلاً بيك في قطار القطب الشمالي! اضغط على الحاجات اللي بتلمع عشان نجهّز القطار.',
    en: 'Welcome aboard the North Pole Express! Tap glowing spots to restore the train.',
  });
  const [guideExpr, setGuideExpr] = useState<CharacterExpression>('neutral');

  const [inspectTarget, setInspectTarget] = useState<string | null>(null);
  const [showClueBag, setShowClueBag] = useState(false);
  const [selectedBagItem, setSelectedBagItem] = useState<string | null>(null);
  const [showJournal, setShowJournal] = useState(false);
  const [showHintModal, setShowHintModal] = useState(false);

  const [modalAlert, setModalAlert] = useState<{
    kind: 'error' | 'success' | 'info';
    ar: string;
    en: string;
    tick: number;
  } | null>(null);
  const [sceneToast, setSceneToast] = useState<{
    kind: 'error' | 'success' | 'info';
    ar: string;
    en: string;
    tick: number;
  } | null>(null);

  const [celebrationCabin, setCelebrationCabin] = useState<'ticketbooth' | 'boiler' | 'cargo' | null>(null);
  const [autoAdvancePct, setAutoAdvancePct] = useState(100);

  // Puzzle 1: Ticket Booth Signals (red, gold, green, blue)
  const [signals, setSignals] = useState<SignalColor[]>(['green', 'blue', 'red', 'gold']);
  const [signalBoxOpen, setSignalBoxOpen] = useState(false);

  // Puzzle 2: Boiler Code (4-2-3) + 3 Steam Levers
  const [boilerDigits, setBoilerDigits] = useState<[number, number, number]>([1, 1, 1]);
  const [steamSteps, setSteamSteps] = useState<string[]>([]);

  // Puzzle 3: Cargo Crate Matching + Heater Dial 75°
  const [selectedCrate, setSelectedCrate] = useState<'watch' | 'train' | 'star' | null>(null);
  const [crateDone, setCrateDone] = useState<Record<'watch' | 'train' | 'star', boolean>>({
    watch: false,
    train: false,
    star: false,
  });
  const [heaterTemp, setHeaterTemp] = useState(40);

  // Puzzle 4: Locomotive Console (4 seals + 3 switches UP + 100% Throttle)
  const [sealSlots, setSealSlots] = useState<Record<'1' | '2' | '3' | '4', string | null>>({
    '1': null,
    '2': null,
    '3': null,
    '4': null,
  });
  const [selectedSeal, setSelectedSeal] = useState<string | null>(null);
  const [switchAngles, setSwitchAngles] = useState<[number, number, number]>([90, 180, 270]);
  const [throttlePct, setThrottlePct] = useState(25);
  const [scoreSaved, setScoreSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(TRAIN_STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (data && data.phase && data.phase !== 'INTRO') {
          setPhase(data.phase);
          setCurrentCabin(data.currentCabin || 'ticketbooth');
          setInventory(Array.isArray(data.inventory) ? data.inventory : []);
          if (data.solved) setSolved(data.solved);
          setHintsUsed(data.hintsUsed || 0);
          if (data.hintTier) setHintTier(data.hintTier);
          setSignalBoxOpen(Boolean(data.signalBoxOpen));
          if (data.crateDone) setCrateDone(data.crateDone);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (phase === 'INTRO') return;
    try {
      localStorage.setItem(
        TRAIN_STORAGE_KEY,
        JSON.stringify({
          phase,
          currentCabin,
          inventory,
          solved,
          hintsUsed,
          hintTier,
          signalBoxOpen,
          crateDone,
        })
      );
    } catch {
      // ignore
    }
  }, [phase, currentCabin, inventory, solved, hintsUsed, hintTier, signalBoxOpen, crateDone]);

  useEffect(() => {
    if (phase === 'INTRO' || phase === 'VICTORY') return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [phase, startTime]);

  const unlocked: Record<TrainCabinId, boolean> = useMemo(
    () => ({
      ticketbooth: true,
      boiler: solved.ticketbooth,
      cargo: solved.ticketbooth && solved.boiler,
      locomotive: solved.ticketbooth && solved.boiler && solved.cargo,
    }),
    [solved]
  );

  const sealsCount = useMemo(
    () =>
      ['train_seal_1', 'train_seal_2', 'train_seal_3', 'train_seal_4'].filter((id) =>
        inventory.includes(id)
      ).length,
    [inventory]
  );

  const hasItem = (id: string) => inventory.includes(id);

  const showModalFeedback = (kind: 'error' | 'success' | 'info', ar: string, en: string) => {
    setModalAlert({ kind, ar, en, tick: Date.now() });
  };

  const showFloatingToast = (kind: 'error' | 'success' | 'info', ar: string, en: string) => {
    const tick = Date.now();
    setSceneToast({ kind, ar, en, tick });
    window.setTimeout(() => {
      setSceneToast((prev) => (prev && prev.tick === tick ? null : prev));
    }, 3200);
  };

  const addItem = (id: string, ar: string, en: string) => {
    setInventory((prev) => (prev.includes(id) ? prev : [...prev, id]));
    soundManager.playSfx('discover');
    setGuideExpr('delighted');
    setGuideMsg({ ar, en });
    showFloatingToast('success', `✅ ${ar}`, `✅ ${en}`);
    if (inspectTarget) {
      showModalFeedback('success', `✅ ${ar}`, `✅ ${en}`);
    }
  };

  const enterCabin = useCallback((cabin: TrainCabinId) => {
    soundManager.playSfx('unlock');
    setCurrentCabin(cabin);
    setPhase('CABIN');
    setInspectTarget(null);
    setModalAlert(null);
    setGuideExpr('neutral');
    setGuideMsg(CABIN_INTROS[cabin]);
  }, []);

  useEffect(() => {
    if (!celebrationCabin) return;
    setAutoAdvancePct(100);
    const totalMs = 3600;
    const started = Date.now();
    const timer = window.setInterval(() => {
      const pct = Math.max(0, 100 - ((Date.now() - started) / totalMs) * 100);
      setAutoAdvancePct(pct);
      if (pct <= 0) {
        window.clearInterval(timer);
        const nextCabin = TRAIN_CELEBRATIONS[celebrationCabin].nextCabin;
        setCelebrationCabin(null);
        enterCabin(nextCabin);
      }
    }, 50);
    return () => window.clearInterval(timer);
  }, [celebrationCabin, enterCabin]);

  const resetTrainStory = () => {
    localStorage.removeItem(TRAIN_STORAGE_KEY);
    setPhase('INTRO');
    setCurrentCabin('ticketbooth');
    setCelebrationCabin(null);
    setInventory([]);
    setSolved({ ticketbooth: false, boiler: false, cargo: false, locomotive: false });
    setHintsUsed(0);
    setHintTier({ ticketbooth: 0, boiler: 0, cargo: 0, locomotive: 0 });
    setSignals(['green', 'blue', 'red', 'gold']);
    setSignalBoxOpen(false);
    setBoilerDigits([1, 1, 1]);
    setSteamSteps([]);
    setCrateDone({ watch: false, train: false, star: false });
    setHeaterTemp(40);
    setSealSlots({ '1': null, '2': null, '3': null, '4': null });
    setSwitchAngles([90, 180, 270]);
    setThrottlePct(25);
    setScoreSaved(false);
    setStartTime(Date.now());
    setElapsedSec(0);
  };

  const requestHint = () => {
    soundManager.playSfx('dialogue');
    const cur = hintTier[currentCabin];
    if (cur < 3) {
      setHintTier((p) => ({ ...p, [currentCabin]: cur + 1 }));
      setHintsUsed((h) => h + 1);
    }
    setShowHintModal(true);
  };

  const handleCheckSignals = () => {
    if (
      signals[0] === 'red' &&
      signals[1] === 'gold' &&
      signals[2] === 'green' &&
      signals[3] === 'blue'
    ) {
      soundManager.playSfx('victory');
      setSolved((p) => ({ ...p, ticketbooth: true }));
      addItem(
        'train_seal_1',
        'ممتاز! إشارات الانطلاق اتفتحت وأخدت ختم التذكرة الذهبية الأول!',
        'Awesome! Signals cleared and you claimed Seal #1 (Golden Ticket)!'
      );
      setModalAlert(null);
      setInspectTarget(null);
      setCelebrationCabin('ticketbooth');
    } else {
      soundManager.playSfx('wrong');
      setGuideExpr('worried');
      const errAr = 'الألوان مش مظبوطة! راجع الجدول: أحمر ← دهبي ← أخضر ← أزرق.';
      const errEn = 'Check the Departure Board order: Crimson → Gold → Pine → Frost Blue!';
      setGuideMsg({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
    }
  };

  const handleUnlockCoalLock = () => {
    if (boilerDigits[0] === 4 && boilerDigits[1] === 2 && boilerDigits[2] === 3) {
      soundManager.playSfx('unlock');
      addItem(
        'ember_core',
        'عاش! خزنة الفحم اتفتحت وطلعت جمرة الطاقة! دلوقتي شغّل صمامات البخار بالترتيب.',
        'Great! Coal lock opened! Now activate the 3 steam stages in order.'
      );
    } else {
      soundManager.playSfx('wrong');
      setGuideExpr('worried');
      const errAr = 'الكود غلط! عدّ الجواريف الحمرا (٤)، الصمامات (٢)، والعدادات (٣) على الحيط.';
      const errEn = 'Wrong code! Count the Red Shovels (4), Brass Valves (2), and Gauges (3) on the wall.';
      setGuideMsg({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
    }
  };

  const handlePullSteamStage = (stage: string) => {
    const order = ['low', 'medium', 'full'];
    if (order[steamSteps.length] === stage) {
      soundManager.playSfx('correct');
      const next = [...steamSteps, stage];
      setSteamSteps(next);
      if (next.length === 3 && hasItem('ember_core')) {
        soundManager.playSfx('victory');
        setSolved((p) => ({ ...p, boiler: true }));
        addItem(
          'train_seal_2',
          'تشووو تشووو! المحرك البخاري اشتغل بأقصى قوة وأخدت ختم الصمام الثاني!',
          'Choo choo! Boiler roaring at full power and you earned Seal #2!'
        );
        setModalAlert(null);
        setInspectTarget(null);
        setCelebrationCabin('boiler');
      } else {
        showModalFeedback(
          'success',
          `✅ المرحلة ${next.length}/3 اشتغلت! كمّل للترتيب الجاي.`,
          `✅ Stage ${next.length}/3 engaged! Keep going in order.`
        );
      }
    } else {
      soundManager.playSfx('wrong');
      setSteamSteps([]);
      setGuideExpr('worried');
      const errAr = 'الترتيب غلط واتصفّر! ابدأ بالتسخين بالترتيب: ١- منخفض ← ٢- متوسط ← ٣- أقصى قوة!';
      const errEn = 'Wrong order—reset! Start smoothly: 1. Low → 2. Medium → 3. Full Steam!';
      setGuideMsg({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
    }
  };

  const handleAssignCrate = (city: 'watch' | 'train' | 'star') => {
    if (!selectedCrate) {
      soundManager.playSfx('wrong');
      showModalFeedback(
        'info',
        '⚠️ اختار الطرد من الصف الأول فوق وبعدين اضغط على المدينة بتاعته!',
        '⚠️ Pick a parcel above first, then tap its destination city!'
      );
      return;
    }
    if (selectedCrate === city) {
      soundManager.playSfx('correct');
      setCrateDone((p) => ({ ...p, [city]: true }));
      setSelectedCrate(null);
      showModalFeedback(
        'success',
        '✅ طرد صح في مدينته! كمّل باقي الطرود والتدفئة ٧٥°.',
        '✅ Parcel routed! Finish the rest and set heater to 75°.'
      );
    } else {
      soundManager.playSfx('wrong');
      setGuideExpr('worried');
      const errAr = 'مش دي المدينة الصح! افتح قائمة الشحن (ساعة=القاهرة · قطار=لندن · نجمة=القطب).';
      const errEn = 'Wrong city chute! Manifest: Watch→Cairo · Train→London · Star→North Pole.';
      setGuideMsg({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
    }
  };

  const handleFinishCargo = () => {
    if (!(crateDone.watch && crateDone.train && crateDone.star)) {
      soundManager.playSfx('wrong');
      const errAr = 'رتّب الـ ٣ طرود لمدنهم الصح الأول!';
      const errEn = 'Match all 3 parcel crates to their destinations first!';
      setGuideMsg({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
      return;
    }
    if (heaterTemp !== 75) {
      soundManager.playSfx('wrong');
      const errAr = 'اضبط تدفئة عربة الهدايا على ٧٥° زي ما في قائمة الشحن!';
      const errEn = 'Set the Cargo Heater Dial to 75° as noted in the manifest!';
      setGuideMsg({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
      return;
    }
    soundManager.playSfx('victory');
    setSolved((p) => ({ ...p, cargo: true }));
    addItem(
      'train_seal_3',
      'كل الهدايا اترتبت ودفيت! وخدنا ختم البريد الثالث!',
      'Every gift sorted safely! Claimed Seal #3 (Golden Parcel)!'
    );
    setModalAlert(null);
    setInspectTarget(null);
    setCelebrationCabin('cargo');
  };

  const handlePlaceSeal = (slot: '1' | '2' | '3' | '4') => {
    if (!selectedSeal) {
      soundManager.playSfx('wrong');
      showModalFeedback(
        'info',
        '⚠️ اختار ختم من الأزرار فوق الأول وبعدين اضغط على رقمه!',
        '⚠️ Select a seal badge above first, then tap its numbered slot!'
      );
      return;
    }
    const expected: Record<'1' | '2' | '3' | '4', string> = {
      '1': 'train_seal_1',
      '2': 'train_seal_2',
      '3': 'train_seal_3',
      '4': 'train_seal_4',
    };
    if (expected[slot] === selectedSeal) {
      soundManager.playSfx('correct');
      setSealSlots((p) => ({ ...p, [slot]: selectedSeal }));
      setSelectedSeal(null);
      showModalFeedback(
        'success',
        `✅ ركبت الختم #${slot} في مكانه الصح!`,
        `✅ Seal #${slot} locked in place!`
      );
    } else {
      soundManager.playSfx('wrong');
      const errAr = 'كل ختم بيركب في رقمه الصح (١ تذكرة · ٢ صمام · ٣ طرد · ٤ بوصلة)!';
      const errEn = 'Each seal fits its matching numbered slot (1 Ticket · 2 Steam · 3 Parcel · 4 Compass)!';
      setGuideMsg({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
    }
  };

  const handleLaunchTrain = () => {
    const allSlotted = Boolean(sealSlots['1'] && sealSlots['2'] && sealSlots['3'] && sealSlots['4']);
    const switchesUp = switchAngles.every((deg) => deg % 360 === 0);
    if (!allSlotted || !switchesUp || throttlePct !== 100) {
      soundManager.playSfx('wrong');
      setGuideExpr('worried');
      const errAr = 'تأكد من تركيب الـ ٤ أختام، تدوير المحولات التلاتة لفوق ⬆️، ورفع السرعة لـ ١٠٠٪!';
      const errEn = 'Ensure all 4 seals are slotted, all 3 switches point UP ⬆️, and Throttle is at 100%!';
      setGuideMsg({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
      return;
    }
    soundManager.playSfx('victory');
    setSolved((p) => ({ ...p, locomotive: true }));
    setModalAlert(null);
    setInspectTarget(null);
    setPhase('VICTORY');

    const totalScore = Math.max(850, 2600 - elapsedSec * 2 - hintsUsed * 90);
    if (!scoreSaved) {
      const m = Math.floor(elapsedSec / 60);
      const s = elapsedSec % 60;
      onFinishScore(
        totalScore,
        lang === 'ar' ? 'الوقت' : 'Clear Time',
        `${m}:${String(s).padStart(2, '0')}`,
        elapsedSec
      );
      setScoreSaved(true);
    }
  };

  const handleSceneInteract = (targetId: string) => {
    soundManager.playSfx('click');
    setModalAlert(null);
    if (targetId === 'schedule_board') {
      addItem(
        'schedule_note',
        'جدول الإشارات بيقول: أحمر ← دهبي ← أخضر ← أزرق ثلجي!',
        'Signal order from the board: Crimson → Gold → Pine Green → Frost Blue!'
      );
      setInspectTarget('schedule_board');
      return;
    }
    if (targetId === 'luggage_trunk') {
      addItem(
        'conductor_whistle',
        'لقيت صافرة الكمسري النحاسية جوا الشنطة! افتح بيها لوحة الإشارات.',
        'Found the Brass Whistle inside the trunk! Use it on the Signal Panel.'
      );
      setInspectTarget('luggage_trunk');
      return;
    }
    if (targetId === 'signal_panel') {
      if (!hasItem('conductor_whistle') && !signalBoxOpen) {
        soundManager.playSfx('wrong');
        const errAr = '🔒 اللوحة مقفولة! افتح شنطة السفر الحمرا الأول عشان تلاقي صافرة الكمسري.';
        const errEn = '🔒 Panel locked! Open the red luggage trunk first for the Brass Whistle.';
        setGuideMsg({ ar: errAr, en: errEn });
        showFloatingToast('error', errAr, errEn);
        return;
      }
      setSignalBoxOpen(true);
      setInspectTarget('signal_panel');
      return;
    }
    if (targetId === 'boiler_blueprint') {
      addItem(
        'boiler_blueprint',
        'خريطة الغلاية: عدّ الجواريف الحمرا (٤) - الصمامات (٢) - العدادات (٣)!',
        'Blueprint Clue: Count Red Shovels (4) - Brass Valves (2) - Gauges (3)!'
      );
      setInspectTarget('boiler_blueprint');
      return;
    }
    if (targetId === 'cargo_manifest') {
      addItem(
        'cargo_manifest',
        'الساعة للقاهرة · القطار للندن · النجمة للقطب · والتدفئة ٧٥°!',
        'Watch → Cairo · Train → London · Star → North Pole · Heater 75°!'
      );
      setInspectTarget('cargo_manifest');
      return;
    }
    if (targetId === 'aurora_alcove') {
      addItem(
        'train_seal_4',
        'لقيت الختم الرابع والأخير (بوصلة الشفق)! افتح لوحة القيادة وشغّل القطار!',
        'Claimed Seal #4 (Aurora Compass)! Open Master Console to launch!'
      );
      return;
    }
    setInspectTarget(targetId);
  };

  if (phase === 'INTRO') {
    return (
      <div className="max-w-5xl mx-auto rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl overflow-hidden animate-pop">
        <div className="grid md:grid-cols-12 items-stretch">
          <div className="md:col-span-5 bg-[#0E241C] p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-e border-[var(--border-subtle)]">
            <ReindeerCharacter expression="determined" size={160} className="animate-float" />
            <div className="mt-4 flex items-center gap-3">
              <SnowyCharacter expression="delighted" size={92} />
              <SantaCharacter expression="neutral" size={98} />
            </div>
          </div>

          <div className="md:col-span-7 p-6 md:p-8 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-extrabold text-[var(--text-accent-gold)] mb-1">
                {lang === 'ar'
                  ? 'القصة الثانية · ٤ عربات قطار مقفولة'
                  : 'Story 2 · 4 Sealed Express Train Cars'}
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-[var(--text-primary)] mb-4">
                {lang === 'ar' ? 'لغز قطار القطب الشمالي السريع' : 'Mystery of the North Pole Express'}
              </h2>
              <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-bold leading-relaxed text-base">
                {lang === 'ar'
                  ? '«قطار الهدايا السريع اتجمد قبل السفر! افتح العربات الأربعة بالترتيب، شغّل الغلاية البخارية، فرّز الطرود، وانطلق قبل منتصف الليل!»'
                  : '“The Holiday Express stalled before departure! Unlock all 4 train cars in order, fire the steam boiler, sort cargo, and launch before midnight!”'}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  soundManager.playSfx('unlock');
                  setStartTime(Date.now());
                  enterCabin('ticketbooth');
                }}
                className="w-full py-4 px-5 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-display font-extrabold text-base cursor-pointer shadow-sm"
              >
                {lang === 'ar' ? 'اركب العربة الأولى وابدأ المغامرة 🚂' : 'Board Car 1 & Start Adventure 🚂'}
              </button>
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <button type="button" onClick={onSwitchStory} className="underline font-bold cursor-pointer hover:text-[var(--text-primary)]">
                  {lang === 'ar' ? 'اختار قصة تانية' : 'Choose another story'}
                </button>
                <button type="button" onClick={onBackToArcade} className="font-bold cursor-pointer hover:text-[var(--text-primary)]">
                  {lang === 'ar' ? 'الرجوع للأركيد' : 'Back to Arcade'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'VICTORY') {
    const mins = Math.floor(elapsedSec / 60);
    const secs = elapsedSec % 60;
    return (
      <div className="max-w-4xl mx-auto rounded-3xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 md:p-10 text-center space-y-6 shadow-xl animate-pop">
        <div className="flex justify-center items-end gap-4">
          <ReindeerCharacter expression="delighted" size={115} className="animate-bounce-joy" />
          <SantaCharacter expression="delighted" size={130} />
          <SnowyCharacter expression="delighted" size={115} className="animate-bounce-joy" />
        </div>
        <div>
          <p className="text-sm font-extrabold text-[var(--text-accent-pine)] mb-1">
            {lang === 'ar' ? 'قطار القطب الشمالي انطلق في معاده! 🚂✨' : 'THE NORTH POLE EXPRESS DEPARTED ON TIME! 🚂✨'}
          </p>
          <h2 className="font-display text-3xl md:text-5xl font-extrabold text-[var(--text-primary)]">
            {lang === 'ar' ? 'أنت أنقذت رحلة الهدايا!' : 'EXPRESS MISSION COMPLETE!'}
          </h2>
        </div>

        <div className="mx-auto max-w-xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-beige)] text-[var(--text-on-beige)] p-6 shadow-sm">
          <div className="text-xs font-extrabold tracking-widest text-[#B81D2D] mb-1">
            {lang === 'ar' ? 'شهادة قائد القطار السحري' : 'OFFICIAL EXPRESS CAPTAIN CERTIFICATE'}
          </div>
          <div className="font-display text-3xl font-extrabold my-2">
            {playerName || (lang === 'ar' ? 'بطل البازار' : 'Bazaar Hero')}
          </div>
          <div className="grid grid-cols-3 gap-3 text-xs pt-3 border-t border-black/10">
            <div>
              <div className="text-[#5E4E46]">{lang === 'ar' ? 'الوقت' : 'Time'}</div>
              <div className="font-mono-tabular text-base font-extrabold">{mins}:{String(secs).padStart(2, '0')}</div>
            </div>
            <div>
              <div className="text-[#5E4E46]">{lang === 'ar' ? 'الأختام' : 'Seals'}</div>
              <div className="font-mono-tabular text-base font-extrabold text-[#146347]">4 / 4</div>
            </div>
            <div>
              <div className="text-[#5E4E46]">{lang === 'ar' ? 'التلميحات' : 'Hints'}</div>
              <div className="font-mono-tabular text-base font-extrabold">{hintsUsed}</div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={resetTrainStory}
            className="px-6 py-3 rounded-xl bg-[var(--btn-red)] text-white font-display font-extrabold cursor-pointer"
          >
            {lang === 'ar' ? 'العب القصة من الأول' : 'Replay Train Story'}
          </button>
          <button
            type="button"
            onClick={onSwitchStory}
            className="px-6 py-3 rounded-xl bg-[var(--btn-pine)] text-white font-display font-extrabold cursor-pointer"
          >
            {lang === 'ar' ? 'جرب القصة الأولى' : 'Try Village Story'}
          </button>
          <button
            type="button"
            onClick={onBackToArcade}
            className="px-6 py-3 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-display font-bold cursor-pointer"
          >
            {lang === 'ar' ? 'الرجوع للأركيد' : 'Back to Arcade'}
          </button>
        </div>
      </div>
    );
  }

  const m = Math.floor(elapsedSec / 60);
  const s = elapsedSec % 60;
  const cabinsOrder: Array<{ id: TrainCabinId; label: { ar: string; en: string } }> = [
    { id: 'ticketbooth', label: { ar: '١. التذاكر', en: '1. Tickets' } },
    { id: 'boiler', label: { ar: '٢. البخار', en: '2. Boiler' } },
    { id: 'cargo', label: { ar: '٣. الهدايا', en: '3. Cargo' } },
    { id: 'locomotive', label: { ar: '٤. القيادة', en: '4. Cab' } },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      {/* HUD BAR */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPhase(phase === 'MAP' ? 'CABIN' : 'MAP')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--btn-pine)] hover:bg-[var(--btn-pine-hover)] text-white text-xs font-extrabold cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            {phase === 'MAP' ? (lang === 'ar' ? 'دخول العربة' : 'Enter Car') : (lang === 'ar' ? 'خريطة القطار' : 'Train Map')}
          </button>
          <button
            type="button"
            onClick={() => setShowClueBag(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs font-extrabold cursor-pointer"
          >
            <Backpack className="w-4 h-4 text-[var(--text-accent-gold)]" />
            {lang === 'ar' ? 'شنطة الأدلة' : 'Clue Bag'} ({inventory.length})
          </button>
          <button
            type="button"
            onClick={() => setShowJournal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs font-extrabold cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[var(--text-accent-pine)]" />
            {lang === 'ar' ? 'المهمات' : 'Journal'}
          </button>
          <button
            type="button"
            onClick={onSwitchStory}
            className="px-3 py-2 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs font-extrabold text-[var(--text-accent-red)] cursor-pointer"
          >
            {lang === 'ar' ? 'تغيير القصة' : 'Stories'}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono-tabular text-xs font-extrabold text-[var(--text-accent-gold)]">
            {lang === 'ar' ? 'الأختام:' : 'Seals:'} {sealsCount}/4
          </span>
          <span className="font-mono-tabular text-xs font-extrabold text-[var(--text-primary)]">
            {m}:{String(s).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={requestHint}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--btn-red)] text-white text-xs font-extrabold cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            {lang === 'ar' ? 'مساعدة' : 'Hint'}
          </button>
          <button
            type="button"
            onClick={resetTrainStory}
            className="p-2 rounded-xl bg-[var(--bg-surface-2)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            title={lang === 'ar' ? 'إعادة البدء' : 'Restart'}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Floating Mute-Safe Visual Alert Toast over Train Scene */}
      {sceneToast && !inspectTarget && (
        <div className="fixed top-20 inset-x-4 z-[60] max-w-lg mx-auto pointer-events-none">
          <div
            key={sceneToast.tick}
            className={`p-3.5 rounded-2xl border-2 shadow-xl flex items-center gap-2.5 text-xs sm:text-sm font-extrabold ${
              sceneToast.kind === 'error'
                ? 'bg-[#3D1218] border-[#EE525F] text-[#FFD8DC] animate-shake'
                : sceneToast.kind === 'success'
                ? 'bg-[#0F3325] border-[#32BC89] text-[#D7F9EB] animate-pop'
                : 'bg-[#2C2412] border-[#E4B254] text-[#FFF1C2] animate-pop'
            }`}
          >
            {sceneToast.kind === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0 text-[#EE525F]" />
            ) : sceneToast.kind === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#32BC89]" />
            ) : (
              <Info className="w-4 h-4 shrink-0 text-[#E4B254]" />
            )}
            <span>{sceneToast[lang]}</span>
          </div>
        </div>
      )}

      {/* CABIN PROGRESS STEPPER */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {cabinsOrder.map((c) => {
          const isOpen = unlocked[c.id];
          const isDone = solved[c.id];
          const isCurrent = phase === 'CABIN' && currentCabin === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                if (isOpen) {
                  enterCabin(c.id);
                } else {
                  soundManager.playSfx('wrong');
                  showFloatingToast(
                    'error',
                    '🔒 العربة دي مقفولة! حل لغز العربة اللي قبلها الأول.',
                    '🔒 Car locked! Solve the previous train car first.'
                  );
                }
              }}
              className={`px-3 py-2 rounded-xl border text-xs font-extrabold flex items-center justify-between transition-all ${
                isCurrent
                  ? 'bg-[var(--btn-red)] border-[var(--btn-red)] text-white shadow-sm'
                  : isDone
                  ? 'bg-[var(--btn-pine)]/15 border-[var(--text-accent-pine)] text-[var(--text-accent-pine)] cursor-pointer'
                  : isOpen
                  ? 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] cursor-pointer'
                  : 'bg-[var(--bg-surface)]/50 border-[var(--border-subtle)] text-[var(--text-muted)] opacity-60 cursor-pointer'
              }`}
            >
              <span>{c.label[lang]}</span>
              {isDone ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : !isOpen ? (
                <Lock className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {phase === 'MAP' ? (
        <TrainRouteMap lang={lang} unlocked={unlocked} solved={solved} onSelectCabin={enterCabin} />
      ) : (
        <div className="space-y-4">
          <TrainCabinCanvas
            cabin={currentCabin}
            lang={lang}
            inventory={inventory}
            solved={solved}
            onInteract={handleSceneInteract}
          />
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex items-center gap-4">
            <ReindeerCharacter expression={guideExpr} size={74} className="shrink-0" />
            <div className="flex-1">
              <div className="text-xs font-extrabold text-[var(--text-accent-gold)] mb-1">
                {lang === 'ar' ? 'ريندي قائد القطار' : 'Rendi the Express Guide'}
              </div>
              <p className="text-sm sm:text-base font-bold text-[var(--text-primary)]">{guideMsg[lang]}</p>
            </div>
          </div>
        </div>
      )}

      {/* STAGE CELEBRATION & AUTO-ADVANCE */}
      {celebrationCabin && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[var(--bg-surface)] border-2 border-[var(--border-strong)] p-6 sm:p-8 text-center space-y-5 shadow-2xl animate-pop">
            <div className="flex justify-center">
              <ReindeerCharacter expression="delighted" size={110} className="animate-bounce-joy" />
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
              {TRAIN_CELEBRATIONS[celebrationCabin].title[lang]}
            </h3>
            <p className="text-sm font-bold text-[var(--text-muted)]">
              {TRAIN_CELEBRATIONS[celebrationCabin].praise[lang]}
            </p>
            <div className="p-3.5 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-sm font-extrabold text-[var(--text-accent-pine)]">
              {TRAIN_CELEBRATIONS[celebrationCabin].nextPreview[lang]}
            </div>
            <div className="w-full h-2 rounded-full bg-[var(--bg-surface-3)] overflow-hidden">
              <div className="h-full bg-[var(--btn-red)] transition-all duration-75" style={{ width: `${autoAdvancePct}%` }} />
            </div>
            <button
              type="button"
              onClick={() => {
                const next = TRAIN_CELEBRATIONS[celebrationCabin].nextCabin;
                setCelebrationCabin(null);
                enterCabin(next);
              }}
              className="w-full py-3.5 rounded-xl bg-[var(--btn-red)] text-white font-display font-extrabold cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <span>{lang === 'ar' ? 'يلا للعربة الجاية!' : 'Board Next Car!'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* INTERACTION / PUZZLE MODAL */}
      {inspectTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-strong)] p-6 text-[var(--text-primary)] shadow-2xl max-h-[90vh] overflow-y-auto animate-pop">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-extrabold text-[var(--text-accent-gold)]">
                {lang === 'ar' ? 'فحص وتفاعل' : 'Inspect & Solve'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setModalAlert(null);
                  setInspectTarget(null);
                }}
                className="p-1.5 rounded-lg bg-[var(--bg-surface-2)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalAlert && (
              <div
                key={modalAlert.tick}
                className={`mb-4 p-3.5 rounded-2xl border-2 flex items-start gap-2.5 text-xs sm:text-sm font-extrabold leading-relaxed ${
                  modalAlert.kind === 'error'
                    ? 'bg-[#C82838]/20 border-[#EE525F] text-[#FFD8DC] animate-shake'
                    : modalAlert.kind === 'success'
                    ? 'bg-[#166B4E]/25 border-[#32BC89] text-[#D7F9EB] animate-pop'
                    : 'bg-[#DFAA4B]/20 border-[#E4B254] text-[#FFE8A3] animate-pop'
                }`}
              >
                {modalAlert.kind === 'error' ? (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#EE525F]" />
                ) : modalAlert.kind === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#32BC89]" />
                ) : (
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#E4B254]" />
                )}
                <span>{modalAlert[lang]}</span>
              </div>
            )}

            {inspectTarget === 'schedule_board' && (
              <div className="space-y-4 text-center">
                <p className="text-sm font-bold">{TRAIN_ITEMS.schedule_note.desc[lang]}</p>
                <div className="flex justify-center gap-3">
                  {(['red', 'gold', 'green', 'blue'] as SignalColor[]).map((c) => (
                    <div key={c} className="p-2.5 rounded-xl bg-[var(--bg-surface-2)] text-center">
                      <div className="w-8 h-8 rounded-full mx-auto mb-1" style={{ backgroundColor: SIGNAL_HEX[c] }} />
                      <span className="text-xs font-extrabold">{SIGNAL_NAMES[c][lang]}</span>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={() => setInspectTarget(null)} className="w-full py-2.5 rounded-xl bg-[var(--btn-pine)] text-white font-bold cursor-pointer">
                  {lang === 'ar' ? 'فهمت!' : 'Got it!'}
                </button>
              </div>
            )}

            {inspectTarget === 'luggage_trunk' && (
              <div className="space-y-4 text-center">
                <TrainItemSymbolSvg symbol="whistle" size={64} />
                <p className="text-sm font-bold">{TRAIN_ITEMS.conductor_whistle.desc[lang]}</p>
                <button type="button" onClick={() => setInspectTarget(null)} className="w-full py-2.5 rounded-xl bg-[var(--btn-pine)] text-white font-bold cursor-pointer">
                  {lang === 'ar' ? 'ممتاز!' : 'Awesome!'}
                </button>
              </div>
            )}

            {inspectTarget === 'signal_panel' && (
              <div className="space-y-4">
                <p className="text-sm font-bold text-[var(--text-muted)]">
                  {lang === 'ar'
                    ? 'اضغط على كل لمبة لتغيير لونها حسب جدول الإشارات (أحمر ← دهبي ← أخضر ← أزرق):'
                    : 'Tap each lamp to match the Departure Board (Crimson → Gold → Pine → Frost):'}
                </p>
                <div className="grid grid-cols-4 gap-3">
                  {signals.map((color, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        soundManager.playSfx('click');
                        setSignals((prev) => {
                          const next = [...prev];
                          next[idx] = SIGNAL_COLORS[(SIGNAL_COLORS.indexOf(color) + 1) % SIGNAL_COLORS.length];
                          return next;
                        });
                      }}
                      className="p-3 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] flex flex-col items-center gap-2 cursor-pointer"
                    >
                      <span className="w-11 h-11 rounded-full border-2 border-white/60" style={{ backgroundColor: SIGNAL_HEX[color] }} />
                      <span className="text-xs font-extrabold">{SIGNAL_NAMES[color][lang]}</span>
                    </button>
                  ))}
                </div>
                <button type="button" onClick={handleCheckSignals} className="w-full py-3 rounded-xl bg-[var(--btn-red)] text-white font-display font-extrabold cursor-pointer">
                  {lang === 'ar' ? 'تأكيد إشارات الانطلاق' : 'Confirm Signal Lamps'}
                </button>
              </div>
            )}

            {inspectTarget === 'boiler_blueprint' && (
              <div className="space-y-4 text-center">
                <p className="text-sm font-bold">{TRAIN_ITEMS.boiler_blueprint.desc[lang]}</p>
                <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] text-xs font-extrabold text-[var(--text-accent-gold)]">
                  {lang === 'ar'
                    ? 'بص على الحيط: ٤ جواريف حمرا · ٢ صمام نحاس · ٣ عدادات ضغط!'
                    : 'Wall count: 4 Red Shovels · 2 Brass Valves · 3 Pressure Gauges!'}
                </div>
                <button type="button" onClick={() => setInspectTarget(null)} className="w-full py-2.5 rounded-xl bg-[var(--btn-pine)] text-white font-bold cursor-pointer">
                  {lang === 'ar' ? 'تمام!' : 'Got it!'}
                </button>
              </div>
            )}

            {inspectTarget === 'steam_console' && (
              <div className="space-y-5">
                {!hasItem('ember_core') ? (
                  <div className="space-y-4">
                    <p className="text-sm font-bold text-[var(--text-muted)]">
                      {lang === 'ar'
                        ? 'دخّل كود قفل الفحم (الجواريف - الصمامات - العدادات):'
                        : 'Enter Coal Vault code (Shovels - Valves - Gauges):'}
                    </p>
                    <div className="flex justify-center gap-4">
                      {boilerDigits.map((d, i) => (
                        <div key={i} className="flex flex-col items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setBoilerDigits((prev) => {
                                const next = [...prev] as [number, number, number];
                                next[i] = (next[i] + 1) % 10;
                                return next;
                              })
                            }
                            className="w-14 py-1 rounded-lg bg-[var(--bg-surface-2)] font-extrabold cursor-pointer"
                          >
                            ▲
                          </button>
                          <div className="w-14 h-14 rounded-xl bg-[var(--bg-beige)] text-[var(--text-on-beige)] font-mono-tabular text-2xl font-extrabold flex items-center justify-center">
                            {d}
                          </div>
                        </div>
                      ))}
                    </div>
                    <button type="button" onClick={handleUnlockCoalLock} className="w-full py-3 rounded-xl bg-[var(--btn-red)] text-white font-display font-extrabold cursor-pointer">
                      {lang === 'ar' ? 'افتح خزنة الفحم' : 'Unlock Coal Vault'}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm font-bold text-[var(--text-accent-pine)]">
                      {lang === 'ar'
                        ? 'شغّل مراحل البخار بالترتيب: ١- منخفض ← ٢- متوسط ← ٣- أقصى قوة'
                        : 'Activate steam stages in order: 1. Low → 2. Medium → 3. Full Steam'}
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'low', ar: '١. منخفض', en: '1. Low' },
                        { id: 'medium', ar: '٢. متوسط', en: '2. Medium' },
                        { id: 'full', ar: '٣. أقصى قوة', en: '3. Full' },
                      ].map((st) => {
                        const done = steamSteps.includes(st.id);
                        return (
                          <button
                            key={st.id}
                            type="button"
                            disabled={done}
                            onClick={() => handlePullSteamStage(st.id)}
                            className={`py-3 rounded-xl font-extrabold text-xs cursor-pointer ${
                              done ? 'bg-[var(--btn-pine)] text-white' : 'bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]'
                            }`}
                          >
                            {st[lang]} {done ? '✓' : ''}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {inspectTarget === 'cargo_manifest' && (
              <div className="space-y-4 text-center">
                <p className="text-sm font-bold">{TRAIN_ITEMS.cargo_manifest.desc[lang]}</p>
                <button type="button" onClick={() => setInspectTarget(null)} className="w-full py-2.5 rounded-xl bg-[var(--btn-pine)] text-white font-bold cursor-pointer">
                  {lang === 'ar' ? 'يلا نرتب الصناديق!' : 'Let’s Sort Crates!'}
                </button>
              </div>
            )}

            {inspectTarget === 'cargo_sorter' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'watch' as const, label: lang === 'ar' ? '🕰️ ساعة' : '🕰️ Watch' },
                    { id: 'train' as const, label: lang === 'ar' ? '🚂 قطار' : '🚂 Train' },
                    { id: 'star' as const, label: lang === 'ar' ? '⭐ نجمة' : '⭐ Star' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      disabled={crateDone[c.id]}
                      onClick={() => setSelectedCrate(c.id)}
                      className={`p-3 rounded-xl border text-xs font-extrabold cursor-pointer ${
                        crateDone[c.id]
                          ? 'opacity-40 bg-[var(--bg-surface-2)]'
                          : selectedCrate === c.id
                          ? 'bg-[var(--btn-gold)] text-[var(--btn-gold-text)] border-[var(--btn-gold)]'
                          : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)]'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'watch' as const, city: lang === 'ar' ? 'القاهرة' : 'Cairo' },
                    { id: 'train' as const, city: lang === 'ar' ? 'لندن' : 'London' },
                    { id: 'star' as const, city: lang === 'ar' ? 'القطب' : 'North Pole' },
                  ].map((dest) => (
                    <button
                      key={dest.id}
                      type="button"
                      onClick={() => handleAssignCrate(dest.id)}
                      className={`p-3 rounded-xl border text-xs font-extrabold cursor-pointer ${
                        crateDone[dest.id]
                          ? 'bg-[var(--btn-pine)] text-white border-[var(--btn-pine)]'
                          : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)]'
                      }`}
                    >
                      {dest.city} {crateDone[dest.id] ? '✓' : ''}
                    </button>
                  ))}
                </div>

                <div className="p-3 rounded-xl bg-[var(--bg-surface-2)] flex items-center justify-between">
                  <span className="text-xs font-extrabold">{lang === 'ar' ? 'تدفئة العربة:' : 'Cabin Heater:'}</span>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setHeaterTemp((t) => Math.max(40, t - 5))} className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] font-bold cursor-pointer">-</button>
                    <span className="font-mono-tabular font-extrabold text-[var(--text-accent-gold)]">{heaterTemp}°</span>
                    <button type="button" onClick={() => setHeaterTemp((t) => Math.min(100, t + 5))} className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] font-bold cursor-pointer">+</button>
                  </div>
                </div>

                <button type="button" onClick={handleFinishCargo} className="w-full py-3 rounded-xl bg-[var(--btn-red)] text-white font-display font-extrabold cursor-pointer">
                  {lang === 'ar' ? 'اعتماد الشحنة' : 'Lock Cargo Manifest'}
                </button>
              </div>
            )}

            {inspectTarget === 'master_console' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-extrabold text-[var(--text-muted)] mb-2">
                    {lang === 'ar' ? '١. اختار الختم وركّبه في مكانه:' : '1. Pick each Seal & slot it in order:'}
                  </div>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {(['train_seal_1', 'train_seal_2', 'train_seal_3', 'train_seal_4'] as const).map((sid) => {
                      const available = hasItem(sid) && !Object.values(sealSlots).includes(sid);
                      if (!available) return null;
                      return (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => setSelectedSeal(sid)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                            selectedSeal === sid ? 'bg-[var(--btn-gold)] text-[var(--btn-gold-text)]' : 'bg-[var(--bg-surface-2)]'
                          }`}
                        >
                          {TRAIN_ITEMS[sid].name[lang]}
                        </button>
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {(['1', '2', '3', '4'] as const).map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => handlePlaceSeal(slot)}
                        className={`p-2 rounded-xl border text-xs font-extrabold cursor-pointer ${
                          sealSlots[slot] ? 'bg-[var(--btn-pine)] text-white border-[var(--btn-pine)]' : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)]'
                        }`}
                      >
                        #{slot} {sealSlots[slot] ? '✓' : '+'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-extrabold text-[var(--text-muted)] mb-2">
                    {lang === 'ar' ? '٢. لف المحولات التلاتة لفوق (⬆️):' : '2. Turn all 3 Switches UP (⬆️):'}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {switchAngles.map((deg, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setSwitchAngles((p) => {
                            const n = [...p] as [number, number, number];
                            n[idx] = (n[idx] + 90) % 360;
                            return n;
                          })
                        }
                        className={`p-3 rounded-xl border text-lg font-extrabold cursor-pointer ${
                          deg % 360 === 0 ? 'bg-[var(--btn-pine)] text-white border-[var(--btn-pine)]' : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)]'
                        }`}
                      >
                        <span className="inline-block" style={{ transform: `rotate(${deg}deg)` }}>⬆️</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[var(--bg-surface-2)] flex items-center justify-between">
                  <span className="text-xs font-extrabold">{lang === 'ar' ? '٣. ذراع السرعة (١٠٠٪):' : '3. Express Throttle (100%):'}</span>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setThrottlePct((v) => Math.max(25, v - 25))} className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] font-bold cursor-pointer">-</button>
                    <span className="font-mono-tabular font-extrabold text-[var(--text-accent-gold)]">{throttlePct}%</span>
                    <button type="button" onClick={() => setThrottlePct((v) => Math.min(100, v + 25))} className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] font-bold cursor-pointer">+</button>
                  </div>
                </div>

                <button type="button" onClick={handleLaunchTrain} className="w-full py-3.5 rounded-xl bg-[var(--btn-red)] text-white font-display font-extrabold cursor-pointer">
                  {lang === 'ar' ? 'انطلق بقطار الكريسماس! 🚂' : 'Launch North Pole Express! 🚂'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CLUE BAG MODAL */}
      {showClueBag && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-strong)] p-6 text-[var(--text-primary)] shadow-2xl animate-pop">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-extrabold text-[var(--text-accent-gold)]">
                {lang === 'ar' ? 'شنطة أدلة القطار' : 'Express Clue Bag'}
              </h3>
              <button type="button" onClick={() => setShowClueBag(false)} className="p-1.5 rounded-lg bg-[var(--bg-surface-2)] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            {inventory.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] text-center py-6">
                {lang === 'ar' ? 'الشنطة فاضية! اضغط على الحاجات في العربة عشان تجمع الأدلة.' : 'Your bag is empty! Tap objects in the train car to collect clues.'}
              </p>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {inventory.map((id) => {
                    const item = TRAIN_ITEMS[id];
                    if (!item) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedBagItem(id)}
                        className={`p-3 rounded-xl border text-center cursor-pointer ${
                          selectedBagItem === id ? 'border-[var(--btn-red)] bg-[var(--bg-surface-2)]' : 'border-[var(--border-subtle)]'
                        }`}
                      >
                        <div className="flex justify-center mb-1">
                          <TrainItemSymbolSvg symbol={item.symbol} size={32} />
                        </div>
                        <div className="text-[11px] font-bold">{item.name[lang]}</div>
                      </button>
                    );
                  })}
                </div>
                {selectedBagItem && TRAIN_ITEMS[selectedBagItem] && (
                  <div className="p-3.5 rounded-xl bg-[var(--bg-surface-2)] text-xs font-bold">
                    {TRAIN_ITEMS[selectedBagItem].desc[lang]}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* JOURNAL MODAL */}
      {showJournal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-strong)] p-6 text-[var(--text-primary)] shadow-2xl animate-pop">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-extrabold text-[var(--text-accent-pine)]">
                {lang === 'ar' ? 'دفتر مهمة القطار' : 'Express Journal'}
              </h3>
              <button type="button" onClick={() => setShowJournal(false)} className="p-1.5 rounded-lg bg-[var(--bg-surface-2)] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5 text-sm">
              {[
                { id: 'ticketbooth' as const, ar: '١. عربة التذاكر: لاقي الصافرة وظبط الإشارات', en: '1. Ticket Booth: Find Whistle & set Signal Lamps' },
                { id: 'boiler' as const, ar: '٢. البخار: فك قفل ٤-٢-٣ وشغّل المحرك', en: '2. Boiler: Unlock 4-2-3 & fire steam stages' },
                { id: 'cargo' as const, ar: '٣. الهدايا: وزّع الطرود وظبط الحرارة ٧٥°', en: '3. Cargo: Sort crates & set heater 75°' },
                { id: 'locomotive' as const, ar: '٤. القيادة: ركّب ٤ أختام، محولات ⬆️، سرعة ١٠٠٪', en: '4. Cab: 4 Seals, Switches UP, 100% Throttle' },
              ].map((obj) => (
                <div
                  key={obj.id}
                  className={`p-3 rounded-xl border flex items-center gap-2 ${
                    solved[obj.id] ? 'border-[var(--text-accent-pine)] text-[var(--text-accent-pine)]' : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  {solved[obj.id] ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <Trophy className="w-4 h-4 shrink-0" />}
                  <span className="font-bold">{obj[lang]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* HINT MODAL */}
      {showHintModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-strong)] p-6 text-[var(--text-primary)] shadow-2xl animate-pop">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <ReindeerCharacter expression="delighted" size={50} />
                <h3 className="font-display text-lg font-extrabold text-[var(--text-accent-gold)]">
                  {lang === 'ar' ? 'تلميحات ريندي' : 'Rendi’s Hints'}
                </h3>
              </div>
              <button type="button" onClick={() => setShowHintModal(false)} className="p-1.5 rounded-lg bg-[var(--bg-surface-2)] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5 text-sm">
              {[1, 2, 3].map((lvl) => {
                if (lvl > hintTier[currentCabin]) return null;
                const key = `h${lvl}` as 'h1' | 'h2' | 'h3';
                return (
                  <div key={lvl} className="p-3 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] font-bold">
                    {TRAIN_HINTS[currentCabin][key][lang]}
                  </div>
                );
              })}
            </div>
            {hintTier[currentCabin] < 3 && (
              <button type="button" onClick={requestHint} className="mt-4 w-full py-2.5 rounded-xl bg-[var(--btn-pine)] text-white text-xs font-extrabold cursor-pointer">
                {lang === 'ar' ? 'عايز تلميح أوضح' : 'Show clearer hint'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
