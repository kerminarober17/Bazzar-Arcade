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
  JingleCharacter,
  ReindeerCharacter,
  SantaCharacter,
  SnowyCharacter,
} from '../../components/art/Characters';
import { GameArtwork } from '../../components/art/GameArtwork';
import { ItemSymbolSvg, LocationSceneCanvas, VillageAdventureMap } from './EscapeScenes';
import { Story2TrainGame } from './Story2TrainGame';
import {
  ESCAPE_ITEMS,
  ESCAPE_TEXT,
  et,
  LOCATION_HINTS,
  LocationId,
  STAGE_CELEBRATIONS,
} from './escapeData';

interface EscapeRoomProps {
  lang: Language;
  playerName: string;
  onFinishScore: (score: number, metricLabel: string, metricValue: string, durationSec: number) => void;
  onBackToArcade: () => void;
}

type ScreenPhase = 'INTRO' | 'TUTORIAL' | 'MAP' | 'LOCATION' | 'VICTORY';

const BULB_COLORS = ['gold', 'red', 'cyan', 'green'] as const;
type BulbColor = (typeof BULB_COLORS)[number];

const BULB_HEX: Record<BulbColor, string> = {
  gold: '#F4B942',
  red: '#D93848',
  cyan: '#48CAE4',
  green: '#19875E',
};

const BULB_NAMES: Record<BulbColor, { ar: string; en: string }> = {
  gold: { ar: 'دهبي', en: 'Gold' },
  red: { ar: 'أحمر', en: 'Red' },
  cyan: { ar: 'لبني', en: 'Cyan' },
  green: { ar: 'أخضر', en: 'Green' },
};

const STORAGE_ESCAPE_KEY = 'christmas_escape_v4';

const LOCATION_INTRO_MSGS: Record<LocationId, { ar: string; en: string }> = {
  village: {
    ar: 'إحنا في ساحة القرية! افتح صندوق الهدية وشوف ورقة عمود النور الأول.',
    en: 'Welcome to Village Square! Open the Gift Box for a key and check the Lantern Note.',
  },
  workshop: {
    ar: 'ورشة سانتا! عدّ الهدايا والنجوم والتروس على الرف أو افحص المخطط عشان نصحّي Jingle.',
    en: 'Santa’s Workshop! Count the shelf toys or check the Blueprint to wake Jingle!',
  },
  kitchen: {
    ar: 'مطبخ البسكوت! اقرأ كتاب الوصفات وملاحظة الفرن عشان نخبز البسكوتة السحرية.',
    en: 'Gingerbread Kitchen! Read the Recipe Book & oven note to bake the magic cookie!',
  },
  clocktower: {
    ar: 'برج الساعة! خد البلورة، ركّب القطع الأربعة، لف التروس لفوق، واضبط الساعة ١٢:٠٠!',
    en: 'Clock Tower! Grab the crystal, slot all 4 fragments, align the gears UP, and set 12:00!',
  },
};

type StoryChoice = 'picker' | 'village' | 'train';

function readTrainSealsProgress(): number {
  try {
    const raw = localStorage.getItem('christmas_escape_train_v1');
    if (!raw) return 0;
    const data = JSON.parse(raw);
    const inv: string[] = Array.isArray(data?.inventory) ? data.inventory : [];
    const seals = ['train_seal_1', 'train_seal_2', 'train_seal_3', 'train_seal_4'].filter((id) =>
      inv.includes(id)
    ).length;
    const solved = data?.solved
      ? (['ticketbooth', 'boiler', 'cargo', 'locomotive'] as const).filter((k) =>
          Boolean(data.solved?.[k])
        ).length
      : 0;
    return Math.max(seals, solved);
  } catch {
    return 0;
  }
}

export const EscapeRoomGame: React.FC<EscapeRoomProps> = ({
  lang,
  playerName,
  onFinishScore,
  onBackToArcade,
}) => {
  const [storyChoice, setStoryChoice] = useState<StoryChoice>('picker');
  const [phase, setPhase] = useState<ScreenPhase>('INTRO');
  const [currentLoc, setCurrentLoc] = useState<LocationId>('village');
  const [startTime, setStartTime] = useState<number>(() => Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);

  const [tutStep, setTutStep] = useState<number>(0);

  const [inventory, setInventory] = useState<string[]>([]);
  const [solved, setSolved] = useState<Record<LocationId, boolean>>({
    village: false,
    workshop: false,
    kitchen: false,
    clocktower: false,
  });

  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintTierByLoc, setHintTierByLoc] = useState<Record<LocationId, number>>({
    village: 0,
    workshop: 0,
    kitchen: 0,
    clocktower: 0,
  });
  const [snowyMessage, setSnowyMessage] = useState<{ ar: string; en: string }>({
    ar: 'يلا بينا! اضغط على أي حاجة بتلمع في المكان عشان تكتشف الأسرار.',
    en: 'Let’s explore! Tap glowing objects in the scene to uncover clues.',
  });
  const [snowyExpr, setSnowyExpr] = useState<CharacterExpression>('neutral');

  const [inspectTarget, setInspectTarget] = useState<string | null>(null);
  const [showClueBag, setShowClueBag] = useState(false);
  const [selectedBagItem, setSelectedBagItem] = useState<string | null>(null);
  const [showJournal, setShowJournal] = useState(false);
  const [showHintModal, setShowHintModal] = useState(false);

  // Mute-safe visual feedback alerts (inside puzzle modal & floating over scene)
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

  // Stage Celebration & Auto-Advance overlay
  const [celebrationLoc, setCelebrationLoc] = useState<'village' | 'workshop' | 'kitchen' | null>(null);
  const [autoAdvancePct, setAutoAdvancePct] = useState<number>(100);

  // Puzzle 1: Village Lights + Brass Key unlock
  const [bulbs, setBulbs] = useState<BulbColor[]>(['red', 'cyan', 'green', 'gold']);
  const [lightBoxUnlocked, setLightBoxUnlocked] = useState(false);

  // Puzzle 2: Workshop Shelf Code (3 Red Gifts, 1 Gold Star, 2 Brass Gears -> 3-1-2)
  const [vaultDigits, setVaultDigits] = useState<[number, number, number]>([1, 1, 1]);
  const [selectedToy, setSelectedToy] = useState<'star' | 'heart' | 'gear' | null>(null);
  const [toyAssignments, setToyAssignments] = useState<Record<'star' | 'heart' | 'gear', boolean>>({
    star: false,
    heart: false,
    gear: false,
  });

  // Puzzle 3: Gingerbread Mixing Bowl + Oven Temp Dial
  const [bowlSteps, setBowlSteps] = useState<string[]>([]);
  const [ovenTemp, setOvenTemp] = useState<number>(120);

  // Puzzle 4: Final Clock Tower (4 Fragments + 3 Rotating Gears + 12:00 Hands)
  const [clockSlots, setClockSlots] = useState<Record<'12' | '3' | '6' | '9', string | null>>({
    '12': null,
    '3': null,
    '6': null,
    '9': null,
  });
  const [selectedFragForClock, setSelectedFragForClock] = useState<string | null>(null);
  const [gearAngles, setGearAngles] = useState<[number, number, number]>([90, 180, 270]);
  const [clockHour, setClockHour] = useState(4);
  const [clockMinute, setClockMinute] = useState(30);
  const [scoreSaved, setScoreSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_ESCAPE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (data && data.phase && data.phase !== 'INTRO') {
          setPhase(data.phase);
          setCurrentLoc(data.currentLoc || 'village');
          setInventory(Array.isArray(data.inventory) ? data.inventory : []);
          if (data.solved) setSolved(data.solved);
          setHintsUsed(data.hintsUsed || 0);
          if (data.hintTierByLoc) setHintTierByLoc(data.hintTierByLoc);
          if (data.toyAssignments) setToyAssignments(data.toyAssignments);
          setLightBoxUnlocked(Boolean(data.lightBoxUnlocked));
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
        STORAGE_ESCAPE_KEY,
        JSON.stringify({
          phase,
          currentLoc,
          inventory,
          solved,
          hintsUsed,
          hintTierByLoc,
          toyAssignments,
          lightBoxUnlocked,
        })
      );
    } catch {
      // ignore
    }
  }, [phase, currentLoc, inventory, solved, hintsUsed, hintTierByLoc, toyAssignments, lightBoxUnlocked]);

  useEffect(() => {
    if (phase === 'INTRO' || phase === 'VICTORY') return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [phase, startTime]);

  // Strict sequential locking: Stage 1 open -> Stage 2 -> Stage 3 -> Stage 4
  const unlocked: Record<LocationId, boolean> = useMemo(() => {
    return {
      village: true,
      workshop: solved.village,
      kitchen: solved.village && solved.workshop,
      clocktower: solved.village && solved.workshop && solved.kitchen,
    };
  }, [solved]);

  const fragmentsCount = useMemo(
    () =>
      ['frag_village', 'frag_workshop', 'frag_kitchen', 'frag_tower'].filter((id) =>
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

  const addItem = (id: string, msgAr: string, msgEn: string) => {
    setInventory((prev) => (prev.includes(id) ? prev : [...prev, id]));
    soundManager.playSfx('discover');
    setSnowyExpr('delighted');
    setSnowyMessage({ ar: msgAr, en: msgEn });
    showFloatingToast('success', `✅ ${msgAr}`, `✅ ${msgEn}`);
    if (inspectTarget) {
      showModalFeedback('success', `✅ ${msgAr}`, `✅ ${msgEn}`);
    }
  };

  const enterLocation = useCallback((loc: LocationId) => {
    soundManager.playSfx('unlock');
    setCurrentLoc(loc);
    setPhase('LOCATION');
    setInspectTarget(null);
    setModalAlert(null);
    setSnowyExpr('neutral');
    setSnowyMessage(LOCATION_INTRO_MSGS[loc]);
  }, []);

  // Auto-advance timer when Stage Celebration Card is active
  useEffect(() => {
    if (!celebrationLoc) return;
    setAutoAdvancePct(100);
    const totalMs = 3600;
    const started = Date.now();
    const timer = window.setInterval(() => {
      const pct = Math.max(0, 100 - ((Date.now() - started) / totalMs) * 100);
      setAutoAdvancePct(pct);
      if (pct <= 0) {
        window.clearInterval(timer);
        const nextLoc = STAGE_CELEBRATIONS[celebrationLoc].nextLoc;
        setCelebrationLoc(null);
        enterLocation(nextLoc);
      }
    }, 50);
    return () => window.clearInterval(timer);
  }, [celebrationLoc, enterLocation]);

  const resetAdventure = () => {
    localStorage.removeItem(STORAGE_ESCAPE_KEY);
    setPhase('INTRO');
    setCurrentLoc('village');
    setCelebrationLoc(null);
    setInventory([]);
    setSolved({ village: false, workshop: false, kitchen: false, clocktower: false });
    setHintsUsed(0);
    setHintTierByLoc({ village: 0, workshop: 0, kitchen: 0, clocktower: 0 });
    setBulbs(['red', 'cyan', 'green', 'gold']);
    setLightBoxUnlocked(false);
    setVaultDigits([1, 1, 1]);
    setToyAssignments({ star: false, heart: false, gear: false });
    setBowlSteps([]);
    setOvenTemp(120);
    setClockSlots({ '12': null, '3': null, '6': null, '9': null });
    setGearAngles([90, 180, 270]);
    setClockHour(4);
    setClockMinute(30);
    setInspectTarget(null);
    setScoreSaved(false);
    setStartTime(Date.now());
    setElapsedSec(0);
  };

  const handleStartAdventure = (withTutorial: boolean) => {
    soundManager.playSfx('unlock');
    setStartTime(Date.now());
    setElapsedSec(0);
    if (withTutorial) {
      setTutStep(0);
      setPhase('TUTORIAL');
    } else {
      enterLocation('village');
    }
  };

  const requestProgressiveHint = () => {
    soundManager.playSfx('dialogue');
    const curTier = hintTierByLoc[currentLoc];
    if (curTier < 3) {
      setHintTierByLoc((prev) => ({ ...prev, [currentLoc]: curTier + 1 }));
      setHintsUsed((h) => h + 1);
    }
    setShowHintModal(true);
  };

  // Puzzle 1
  const handleCheckLights = () => {
    if (
      bulbs[0] === 'gold' &&
      bulbs[1] === 'red' &&
      bulbs[2] === 'cyan' &&
      bulbs[3] === 'green'
    ) {
      soundManager.playSfx('victory');
      setSolved((prev) => ({ ...prev, village: true }));
      addItem(
        'frag_village',
        'عاش يا بطل! شجرة الكريسماس نورت القرية كلها وخدنا القطعة الأولى!',
        'Bravo! The village tree shines bright and you claimed Fragment 1!'
      );
      setModalAlert(null);
      setInspectTarget(null);
      setCelebrationLoc('village');
    } else {
      soundManager.playSfx('wrong');
      setSnowyExpr('worried');
      const errAr = 'لسه لمبة أو أكتر مش في مكانها! راجع الترتيب: دهبي ← أحمر ← لبني ← أخضر.';
      const errEn = 'One or more bulbs need swapping! Order: Gold → Red → Cyan → Green.';
      setSnowyMessage({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
    }
  };

  // Puzzle 2: Unlock battery vault (code 3-1-2 matching shelf: 3 Red Gifts, 1 Star, 2 Gears) + Sort toys
  const handleUnlockVault = () => {
    if (vaultDigits[0] === 3 && vaultDigits[1] === 1 && vaultDigits[2] === 2) {
      soundManager.playSfx('unlock');
      addItem(
        'jingle_battery',
        'عاش! خزنة البطارية اتفتحت ولقينا قلب طاقة Jingle! دلوقتي فرّز الألعاب في صناديقها.',
        'Awesome! You unlocked Jingle’s Heart Battery! Now match the toys to their crates.'
      );
    } else {
      soundManager.playSfx('wrong');
      setSnowyExpr('worried');
      const errAr = 'الكود غلط! عدّ الهدايا الحمرا والنجمة والتروس فوق الرف (٣ - ١ - ٢) أو افتح المخطط.';
      const errEn = 'Wrong code! Count the Red Gifts, Gold Star, and Brass Gears on the shelf or Blueprint.';
      setSnowyMessage({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
    }
  };

  const handleAssignToy = (crateSymbol: 'star' | 'heart' | 'gear') => {
    if (!selectedToy) {
      soundManager.playSfx('wrong');
      showModalFeedback(
        'info',
        '⚠️ اختار لعبة من فوق الأول، وبعدين اضغط على الصندوق بتاعها!',
        '⚠️ Select a toy above first, then tap its matching crate!'
      );
      return;
    }
    if (selectedToy === crateSymbol) {
      soundManager.playSfx('correct');
      const next = { ...toyAssignments, [crateSymbol]: true };
      setToyAssignments(next);
      setSelectedToy(null);
      if (next.star && next.heart && next.gear && hasItem('jingle_battery')) {
        soundManager.playSfx('victory');
        setSolved((prev) => ({ ...prev, workshop: true }));
        addItem(
          'frag_workshop',
          'بيب بوب! Jingle رجع يشتغل وخط الهدايا اتحرك! وخدنا تاني قطعة من الساعة!',
          'Beep boop! Jingle roared back to life and gave you the 2nd Clock Fragment!'
        );
        setModalAlert(null);
        setInspectTarget(null);
        setCelebrationLoc('workshop');
      } else {
        showModalFeedback(
          'success',
          '✅ تمام! حطيت اللعبة في صندوقها الصح، كمّل الباقي!',
          '✅ Great match! Keep sorting the remaining toys!'
        );
      }
    } else {
      soundManager.playSfx('wrong');
      setSnowyExpr('worried');
      const errAr = 'مش ده الصندوق الصح! حط كل لعبة في الصندوق اللي عليه نفس شكلها بالظبط.';
      const errEn = 'Wrong crate! Place each toy inside the crate with the matching symbol.';
      setSnowyMessage({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
    }
  };

  // Puzzle 3: Gingerbread Recipe + Oven 180°
  const handleAddIngredient = (ingId: string) => {
    const expected = ['honey', 'ginger', 'cinnamon', 'anise'];
    const idx = bowlSteps.length;
    if (expected[idx] === ingId) {
      soundManager.playSfx('correct');
      const nextCount = idx + 1;
      setBowlSteps((prev) => [...prev, ingId]);
      showModalFeedback(
        'success',
        nextCount === 4
          ? '✅ كملت الـ ٤ مكونات! دلوقتي اظبط الفرن ١٨٠° واضغط اخبز البسكوت.'
          : `✅ مكون صح (${nextCount}/4)! كمّل حسب الوصفة.`,
        nextCount === 4
          ? '✅ All 4 spices added! Set oven to 180° and tap Bake!'
          : `✅ Right spice (${nextCount}/4)! Follow the recipe order.`
      );
    } else {
      soundManager.playSfx('wrong');
      setBowlSteps([]);
      setSnowyExpr('worried');
      const errAr = 'الترتيب اتلخبط واتصفّر! ابدأ من جديد: عسل ← زنجبيل ← قرفة ← يانسون نجمي.';
      const errEn = 'Wrong spice order—bowl reset! Order: Honey → Ginger → Cinnamon → Star Anise.';
      setSnowyMessage({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
    }
  };

  const handleBakeMagic = () => {
    if (bowlSteps.length < 4) {
      soundManager.playSfx('wrong');
      const errAr = 'لسه المكونات الأربعة ما اكتملتش في الطبق!';
      const errEn = 'Add all 4 magic ingredients into the mixing bowl first!';
      setSnowyMessage({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
      return;
    }
    if (ovenTemp !== 180) {
      soundManager.playSfx('wrong');
      setSnowyExpr('worried');
      const errAr = 'حرارة الفرن مش مظبوطة! ملاحظة سانتا على الفرن بتقول نظبطه على ١٨٠°.';
      const errEn = 'Check the oven temperature! Santa’s note says bake at 180°.';
      setSnowyMessage({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
      return;
    }
    soundManager.playSfx('victory');
    setSolved((prev) => ({ ...prev, kitchen: true }));
    addItem(
      'frag_kitchen',
      'الله على ريحة البسكوت السحري! خدنا القطعة التالتة، فاضل برج الساعة بس!',
      'Mmm, magical gingerbread! You got Fragment 3 — Clock Tower is next!'
    );
    setModalAlert(null);
    setInspectTarget(null);
    setCelebrationLoc('kitchen');
  };

  // Puzzle 4: Final Clock Tower
  const handlePlaceClockFragment = (slot: '12' | '3' | '6' | '9') => {
    if (!selectedFragForClock) {
      soundManager.playSfx('wrong');
      showModalFeedback(
        'info',
        '⚠️ اختار قطعة من الصف الأول فوق وبعدين اضغط على مكانها في الساعة!',
        '⚠️ Pick a fragment above first, then tap its clock slot!'
      );
      return;
    }
    const expectedMap: Record<'12' | '3' | '6' | '9', string> = {
      '12': 'frag_village',
      '3': 'frag_workshop',
      '6': 'frag_kitchen',
      '9': 'frag_tower',
    };
    if (expectedMap[slot] === selectedFragForClock) {
      soundManager.playSfx('correct');
      setClockSlots((prev) => ({ ...prev, [slot]: selectedFragForClock }));
      setSelectedFragForClock(null);
      showModalFeedback(
        'success',
        `✅ ركبت القطعة في مكانها الصح عند الساعة ${slot}:00!`,
        `✅ Fragment fitted cleanly into the ${slot}:00 slot!`
      );
    } else {
      soundManager.playSfx('wrong');
      setSnowyExpr('worried');
      const errAr = 'المكان ده مش بتاع القطعة دي! بص على اللوحة النحاسية في البرج (١٢ نجمة · ٣ ترس · ٦ قلب · ٩ بلورة).';
      const errEn = 'Wrong clock position! Brass Plaque: 12 Star · 3 Gear · 6 Heart · 9 Crystal.';
      setSnowyMessage({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
    }
  };

  const handleRestoreClock = () => {
    const allPlaced =
      clockSlots['12'] === 'frag_village' &&
      clockSlots['3'] === 'frag_workshop' &&
      clockSlots['6'] === 'frag_kitchen' &&
      clockSlots['9'] === 'frag_tower';

    if (!allPlaced) {
      soundManager.playSfx('wrong');
      setSnowyExpr('worried');
      const errAr = 'لسه فيه قطع ناقصة! خد البلورة من الخزنة وركّب الـ ٤ قطع في الساعة.';
      const errEn = 'Grab the crystal from the alcove and place all 4 fragments on the dial!';
      setSnowyMessage({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
      return;
    }

    if (gearAngles[0] !== 0 || gearAngles[1] !== 0 || gearAngles[2] !== 0) {
      soundManager.playSfx('wrong');
      setSnowyExpr('worried');
      const errAr = 'لف التروس التلاتة لحد ما كل السهم الذهبية تشاور لفوق ⬆️ عشان الطاقة تتوصل!';
      const errEn = 'Rotate all 3 brass gears until every golden arrow points straight UP ⬆️!';
      setSnowyMessage({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
      return;
    }

    if (clockHour !== 12 || clockMinute !== 0) {
      soundManager.playSfx('wrong');
      setSnowyExpr('worried');
      const errAr = 'اضبط عقارب الساعة على ١٢:٠٠ بالظبط ليلة الكريسماس!';
      const errEn = 'Set the clock hands to 12:00 Midnight!';
      setSnowyMessage({ ar: errAr, en: errEn });
      showModalFeedback('error', `❌ ${errAr}`, `❌ ${errEn}`);
      return;
    }

    soundManager.playSfx('victory');
    setSolved((prev) => ({ ...prev, clocktower: true }));
    setModalAlert(null);
    setInspectTarget(null);
    const totalSec = Math.max(10, Math.floor((Date.now() - startTime) / 1000));
    setElapsedSec(totalSec);
    setPhase('VICTORY');

    const finalScore = Math.max(500, 2200 - hintsUsed * 60 - Math.floor(totalSec / 2));
    if (!scoreSaved) {
      onFinishScore(
        finalScore,
        lang === 'ar' ? 'الوقت' : 'Time',
        `${Math.floor(totalSec / 60)}m ${totalSec % 60}s`,
        totalSec
      );
      setScoreSaved(true);
    }
  };

  if (storyChoice === 'train') {
    return (
      <Story2TrainGame
        lang={lang}
        playerName={playerName}
        onFinishScore={onFinishScore}
        onBackToArcade={onBackToArcade}
        onSwitchStory={() => setStoryChoice('picker')}
      />
    );
  }

  if (storyChoice === 'picker') {
    const trainSealsCount = readTrainSealsProgress();
    return (
      <div className="max-w-5xl mx-auto space-y-6 animate-pop">
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <p className="text-xs font-extrabold text-[var(--text-accent-gold)] mb-1">
                {lang === 'ar'
                  ? 'غرفة الهروب السحرية · اختار قصتك المفضلة'
                  : 'Christmas Escape Rooms · Choose Your Adventure'}
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[var(--text-primary)]">
                {lang === 'ar' ? 'قصتين مختلفين.. اختار عايز تلعب أني مغامرة!' : 'Two Complete Escape Room Stories!'}
              </h2>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Story 1: Village Magic Clock */}
            <article className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] overflow-hidden flex flex-col justify-between shadow-sm hover:border-[var(--border-strong)] transition-colors">
              <div>
                <GameArtwork gameId="escape-room" lang={lang} showCoverTitle className="w-full" />
                <div className="p-5 space-y-2.5">
                  <div className="text-xs font-extrabold text-[var(--text-accent-pine)]">
                    {lang === 'ar'
                      ? `القصة الأولى · ٤ غرف مقفولة · التقدم: ${fragmentsCount}/4`
                      : `Story 1 · 4 Sealed Rooms · Progress: ${fragmentsCount}/4`}
                  </div>
                  <h3 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                    {lang === 'ar' ? 'مهمة إنقاذ القرية وساعة الكريسماس' : 'Village Clock: Lost Christmas Magic'}
                  </h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    {lang === 'ar'
                      ? 'افتح ساحة القرية، ورشة سانتا والروبوت Jingle، مطبخ البسكوت السحري، وبرج الساعة قبل منتصف الليل!'
                      : 'Unlock Village Square, Santa’s Toy Workshop, Gingerbread Kitchen, and the Clock Tower before midnight!'}
                  </p>
                </div>
              </div>
              <div className="px-5 pb-5">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playSfx('click');
                    setStoryChoice('village');
                  }}
                  className="w-full py-3.5 px-5 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-display font-extrabold text-sm cursor-pointer"
                >
                  {fragmentsCount > 0 && phase !== 'INTRO'
                    ? lang === 'ar'
                      ? 'كمّل مغامرة القرية 🎄'
                      : 'Continue Village Story 🎄'
                    : lang === 'ar'
                    ? 'اختار مغامرة القرية 🎄'
                    : 'Play Village Story 🎄'}
                </button>
              </div>
            </article>

            {/* Story 2: North Pole Express */}
            <article className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] overflow-hidden flex flex-col justify-between shadow-sm hover:border-[var(--border-strong)] transition-colors">
              <div>
                <GameArtwork gameId="escape-train" lang={lang} showCoverTitle className="w-full" />
                <div className="p-5 space-y-2.5">
                  <div className="text-xs font-extrabold text-[var(--text-accent-gold)]">
                    {lang === 'ar'
                      ? `القصة الثانية · ٤ عربات قطار · التقدم: ${trainSealsCount}/4`
                      : `Story 2 · 4 Train Cars · Progress: ${trainSealsCount}/4`}
                  </div>
                  <h3 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                    {lang === 'ar' ? 'لغز قطار القطب الشمالي السريع' : 'Mystery of the North Pole Express'}
                  </h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    {lang === 'ar'
                      ? 'افتح عربة التذاكر المجمدة، شغّل الغلاية البخارية، رتّب شحنة الهدايا، وانطلق من قمرة القيادة السحرية!'
                      : 'Clear Frozen Ticket Booth, fire up the Steam Boiler Car, sort Cargo Crates, and launch the Aurora Cab!'}
                  </p>
                </div>
              </div>
              <div className="px-5 pb-5">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playSfx('click');
                    setStoryChoice('train');
                  }}
                  className="w-full py-3.5 px-5 rounded-xl bg-[var(--btn-pine)] hover:bg-[var(--btn-pine-hover)] text-white font-display font-extrabold text-sm cursor-pointer"
                >
                  {trainSealsCount > 0
                    ? lang === 'ar'
                      ? 'كمّل مغامرة القطار 🚂'
                      : 'Continue Express Story 🚂'
                    : lang === 'ar'
                    ? 'اختار مغامرة القطار 🚂'
                    : 'Play Express Story 🚂'}
                </button>
              </div>
            </article>
          </div>
        </div>
      </div>
    );
  }

  // INTRO
  if (phase === 'INTRO') {
    return (
      <div className="max-w-5xl mx-auto rounded-3xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-md overflow-hidden">
        <div className="grid md:grid-cols-12 items-stretch">
          <div className="md:col-span-5 bg-[#0E241C] p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-e border-[var(--border-subtle)]">
            <SantaCharacter expression="worried" size={168} className="animate-float" />
            <div className="mt-4 flex items-center gap-2">
              <SnowyCharacter expression="determined" size={88} />
              <ReindeerCharacter expression="delighted" size={88} />
              <JingleCharacter expression="neutral" size={86} />
            </div>
          </div>

          <div className="md:col-span-7 p-6 md:p-8 flex flex-col justify-between gap-6">
            <div>
              <p className="text-sm font-extrabold text-[var(--text-accent-gold)] mb-1">
                {et(ESCAPE_TEXT.subtitle, lang)}
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-[var(--text-primary)] mb-4">
                {et(ESCAPE_TEXT.title, lang)}
              </h2>
              <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-strong)] text-[var(--text-primary)] font-bold leading-relaxed text-base">
                {et(ESCAPE_TEXT.introQuote, lang)}
              </div>

              <div className="mt-5 grid sm:grid-cols-2 gap-3 text-sm text-[var(--text-muted)]">
                <div className="p-3.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
                  <div className="font-extrabold text-[var(--text-accent-pine)] mb-1">
                    {lang === 'ar' ? '🔒 ٤ غرف مقفولة بالترتيب' : '🔒 4 Sealed Chambers'}
                  </div>
                  {lang === 'ar'
                    ? 'كل غرفة مقفولة لحد ما تخلص اللي قبلها وتفتحلك الغرفة الجاية!'
                    : 'Every chamber stays locked until you clear the previous puzzle!'}
                </div>
                <div className="p-3.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
                  <div className="font-extrabold text-[var(--text-accent-gold)] mb-1">
                    {lang === 'ar' ? '✨ انتقال حماسي وتشجيع' : '✨ Celebrations & Auto-Advance'}
                  </div>
                  {lang === 'ar'
                    ? 'مع كل قطعة ساعة بتاخدها هيطلعلك كارد تشجيع وينقلك فوراً!'
                    : 'Claim each fragment to earn cheerful rewards and advance automatically!'}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => handleStartAdventure(true)}
                className="w-full py-4 px-5 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-display font-extrabold text-base cursor-pointer shadow-sm transition-transform hover:-translate-y-0.5"
              >
                {et(ESCAPE_TEXT.joinTeam, lang)}
              </button>
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <button
                  type="button"
                  onClick={() => handleStartAdventure(false)}
                  className="underline hover:text-[var(--text-primary)] font-bold cursor-pointer"
                >
                  {lang === 'ar' ? 'تخطي التدريب وابدأ الغرفة الأولى فوراً' : 'Skip training & enter Chamber 1 directly'}
                </button>
                <button
                  type="button"
                  onClick={() => setStoryChoice('picker')}
                  className="underline hover:text-[var(--text-primary)] font-bold cursor-pointer"
                >
                  {lang === 'ar' ? 'اختار قصة تانية' : 'Choose another story'}
                </button>
                <button
                  type="button"
                  onClick={onBackToArcade}
                  className="hover:text-[var(--text-primary)] font-bold cursor-pointer"
                >
                  {lang === 'ar' ? 'الرجوع للأركيد' : 'Back to Arcade'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // TUTORIAL
  if (phase === 'TUTORIAL') {
    const steps = [
      {
        title: { ar: '١. الاستكشاف والضغط', en: '1. Tap to Explore' },
        msg: {
          ar: '«شايف الأشياء اللي بتلمع بالدهبي في كل غرفة؟ دوس عليها عشان تكتشف الأسرار!»',
          en: '“See the golden pulsing spots in each chamber? Tap them to uncover clues!”',
        },
        actionLabel: { ar: 'افحص الصندوق 🎁', en: 'Inspect Box 🎁' },
      },
      {
        title: { ar: '٢. غرف مقفولة وتشجيع', en: '2. Sealed Rooms & Progress' },
        msg: {
          ar: '«كل غرفة مقفولة بمغامرتها! أول ما تخلصها هتاخد قطعة الساعة وننقلك للمكان اللي بعده فوراً!»',
          en: '“Each chamber is locked until cleared! Solve it to claim a fragment and advance!”',
        },
        actionLabel: { ar: 'فهمت! كمّل 👍', en: 'Got it! Next 👍' },
      },
      {
        title: { ar: '٣. محتاج مساعدة؟', en: '3. Smart Hints' },
        msg: {
          ar: '«لو احتجت فكرة في أي لغز دوس على "محتاج مساعدة؟" وأنا هديك تلميحات خطوة بخطوة!»',
          en: '“Need a nudge? Tap Need a Hint and I’ll share progressive clues!”',
        },
        actionLabel: { ar: 'ادخل الغرفة الأولى (ساحة القرية)! 🎄', en: 'Enter Chamber 1 (Village Square)! 🎄' },
      },
    ];
    const current = steps[tutStep];

    return (
      <div className="max-w-3xl mx-auto rounded-3xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 md:p-8 shadow-md">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-2xl font-extrabold text-[var(--text-accent-gold)]">
            {lang === 'ar' ? 'تدريب سريع مع Snowy' : "Snowy's Quick Training"}
          </h2>
          <button
            type="button"
            onClick={() => enterLocation('village')}
            className="text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {lang === 'ar' ? 'تخطي التدريب' : 'Skip Training'}
          </button>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-6 bg-[var(--bg-surface-2)] p-6 rounded-2xl border border-[var(--border-subtle)]">
          <SnowyCharacter expression={tutStep === 2 ? 'delighted' : 'neutral'} size={135} className="animate-bounce-joy" />
          <div className="flex-1">
            <div className="text-xs font-extrabold text-[var(--text-accent-red)] mb-1">{current.title[lang]}</div>
            <p className="text-lg font-bold text-[var(--text-primary)] mb-5">{current.msg[lang]}</p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  soundManager.playSfx('discover');
                  if (tutStep < 2) {
                    setTutStep((s) => s + 1);
                  } else {
                    enterLocation('village');
                  }
                }}
                className="px-6 py-3 rounded-xl bg-[var(--btn-gold)] text-[var(--btn-gold-text)] font-display font-extrabold cursor-pointer"
              >
                {current.actionLabel[lang]}
              </button>
              <span className="text-xs font-mono-tabular font-bold text-[var(--text-muted)]">
                {tutStep + 1} / 3
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // VICTORY
  if (phase === 'VICTORY') {
    const score = Math.max(500, 2200 - hintsUsed * 60 - Math.floor(elapsedSec / 2));
    const badges = [
      { ar: 'محقق الثلج', en: 'Snow Detective', ok: inventory.length >= 4 },
      { ar: 'خبير ورشة الألعاب', en: 'Toy Master', ok: solved.workshop },
      { ar: 'شيف البسكوت السحري', en: 'Festive Chef', ok: solved.kitchen },
      { ar: 'بطل الكريسماس', en: 'Christmas Hero', ok: true },
    ];

    return (
      <div className="max-w-4xl mx-auto rounded-3xl border-2 border-[#F4B942] bg-[var(--bg-surface)] overflow-hidden shadow-lg animate-pop">
        <div className="bg-[#091D16] p-6 sm:p-8 text-center text-white border-b border-[var(--border-subtle)]">
          <h2 className="font-display text-3xl md:text-5xl font-extrabold text-[#F4B942]">
            {et(ESCAPE_TEXT.savedTitle, lang)}
          </h2>
          <p className="mt-2 text-white/90 max-w-2xl mx-auto text-sm sm:text-base">
            {et(ESCAPE_TEXT.savedSub, lang)}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <SnowyCharacter expression="delighted" size={92} className="animate-bounce-joy" />
            <SantaCharacter expression="delighted" size={115} />
            <ReindeerCharacter expression="delighted" size={94} className="animate-bounce-joy" />
            <JingleCharacter expression="delighted" size={90} />
          </div>
        </div>

        <div className="p-6 md:p-8">
          <div className="rounded-2xl border-2 border-[#F4B942] bg-[var(--bg-surface-2)] p-6 text-center">
            <div className="text-xs font-extrabold tracking-wider text-[var(--text-accent-red)] mb-1">
              {et(ESCAPE_TEXT.certificateTitle, lang)}
            </div>
            <div className="text-sm text-[var(--text-muted)] mb-1">{et(ESCAPE_TEXT.awardedTo, lang)}</div>
            <div className="font-display text-3xl font-extrabold text-[var(--text-primary)] mb-4">
              {playerName || (lang === 'ar' ? 'بطل الكريسماس' : 'Christmas Hero')}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto text-sm mb-5">
              <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'الوقت' : 'Time'}</div>
                <div className="font-mono-tabular font-extrabold text-lg text-[var(--text-accent-pine)]">
                  {Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, '0')}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'الغرف' : 'Chambers'}</div>
                <div className="font-mono-tabular font-extrabold text-lg text-[var(--text-accent-pine)]">4 / 4</div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'التلميحات' : 'Hints'}</div>
                <div className="font-mono-tabular font-extrabold text-lg text-[var(--text-accent-red)]">{hintsUsed}</div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'النقاط' : 'Score'}</div>
                <div className="font-mono-tabular font-extrabold text-lg text-[var(--text-accent-gold)]">{score}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {badges.map((b, i) => (
                <span
                  key={i}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold ${
                    b.ok
                      ? 'bg-[var(--btn-pine)] text-white'
                      : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
                  }`}
                >
                  <Trophy className="w-3.5 h-3.5 text-[#F4B942]" />
                  {b[lang]}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={resetAdventure}
              className="px-6 py-3 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-display font-extrabold cursor-pointer"
            >
              {lang === 'ar' ? 'العب المغامرة تاني' : 'Play Adventure Again'}
            </button>
            <button
              type="button"
              onClick={() => setStoryChoice('picker')}
              className="px-6 py-3 rounded-xl bg-[var(--btn-gold)] text-[var(--btn-gold-text)] font-display font-extrabold cursor-pointer"
            >
              {lang === 'ar' ? 'جرب القصة الثانية (القطار)' : 'Try Story 2 (Express Train)'}
            </button>
            <button
              type="button"
              onClick={onBackToArcade}
              className="px-6 py-3 rounded-xl bg-[var(--btn-pine)] hover:bg-[var(--btn-pine-hover)] text-white font-display font-bold cursor-pointer"
            >
              {lang === 'ar' ? 'الرجوع للأركيد' : 'Back to Arcade'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // MAP / LOCATION HUD
  const celebData = celebrationLoc ? STAGE_CELEBRATIONS[celebrationLoc] : null;
  const celebFragment = celebData ? ESCAPE_ITEMS[celebData.fragmentId] : null;

  const roomOrder: Array<{ id: LocationId; ar: string; en: string }> = [
    { id: 'village', ar: '١. ساحة القرية', en: '1. Village' },
    { id: 'workshop', ar: '٢. الورشة', en: '2. Workshop' },
    { id: 'kitchen', ar: '٣. المطبخ', en: '3. Kitchen' },
    { id: 'clocktower', ar: '٤. برج الساعة', en: '4. Tower' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      {/* Floating Mute-Safe Visual Alert Toast over Scene */}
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

      {/* Live Escape Progress Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {roomOrder.map((rm) => {
          const isOpen = unlocked[rm.id];
          const isCleared = solved[rm.id];
          const isCurrent = phase === 'LOCATION' && currentLoc === rm.id;
          return (
            <button
              key={rm.id}
              type="button"
              onClick={() => {
                if (isOpen) {
                  enterLocation(rm.id);
                } else {
                  soundManager.playSfx('wrong');
                  showFloatingToast(
                    'error',
                    '🔒 الغرفة دي مقفولة! حل الغرفة اللي قبلها الأول عشان تتفتح.',
                    '🔒 Chamber locked! Clear the previous room first to unlock this one.'
                  );
                }
              }}
              className={`px-3 py-2.5 rounded-xl border-2 text-xs font-extrabold flex items-center justify-between gap-2 transition-all ${
                isCurrent
                  ? 'bg-[var(--btn-red)] text-white border-[#F4B942] shadow-sm'
                  : isCleared
                  ? 'bg-[var(--bg-surface)] text-[var(--text-accent-pine)] border-[var(--border-strong)] cursor-pointer'
                  : isOpen
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[#F4B942] cursor-pointer'
                  : 'bg-[var(--bg-surface-2)] text-[var(--text-muted)] border-[var(--border-subtle)] opacity-65 cursor-pointer'
              }`}
            >
              <span className="truncate">{rm[lang]}</span>
              <span>{isCleared ? '✓' : isOpen ? '🔓' : '🔒'}</span>
            </button>
          );
        })}
      </div>

      {/* Main HUD Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundManager.playSfx('click');
              setPhase('MAP');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              phase === 'MAP'
                ? 'bg-[var(--btn-red)] text-white'
                : 'bg-[var(--bg-surface-2)] hover:bg-[#F4B942]/20 text-[var(--text-primary)] border border-[var(--border-subtle)]'
            }`}
          >
            <Compass className="w-4 h-4" />
            {et(ESCAPE_TEXT.villageMap, lang)}
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playSfx('click');
              setShowClueBag(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[var(--bg-surface-2)] hover:bg-[#F4B942]/20 text-[var(--text-primary)] border border-[var(--border-subtle)] cursor-pointer"
          >
            <Backpack className="w-4 h-4 text-[var(--text-accent-red)]" />
            {et(ESCAPE_TEXT.clueBag, lang)} ({inventory.length})
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playSfx('click');
              setShowJournal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[var(--bg-surface-2)] hover:bg-[#F4B942]/20 text-[var(--text-primary)] border border-[var(--border-subtle)] cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[var(--text-accent-pine)]" />
            {et(ESCAPE_TEXT.journal, lang)}
          </button>

          {phase === 'LOCATION' && (
            <button
              type="button"
              onClick={requestProgressiveHint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[var(--btn-pine)] hover:bg-[var(--btn-pine-hover)] text-white cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-[#F4B942]" />
              {et(ESCAPE_TEXT.needHint, lang)}
            </button>
          )}

          <button
            type="button"
            onClick={() => setStoryChoice('picker')}
            className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-[var(--bg-surface-2)] text-[var(--text-accent-red)] border border-[var(--border-subtle)] cursor-pointer"
          >
            {lang === 'ar' ? 'تغيير القصة' : 'Stories'}
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs font-extrabold">
          <span className="text-[var(--text-accent-gold)] font-mono-tabular">
            {lang === 'ar' ? `القطع: ${fragmentsCount}/4` : `Fragments: ${fragmentsCount}/4`}
          </span>
          <span className="text-[var(--text-muted)] font-mono-tabular">
            {Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={resetAdventure}
            className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-accent-red)] cursor-pointer"
            title={lang === 'ar' ? 'إعادة المغامرة' : 'Restart'}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {phase === 'MAP' ? (
        <VillageAdventureMap
          lang={lang}
          unlocked={unlocked}
          solved={solved}
          onSelectLocation={(loc) => enterLocation(loc)}
        />
      ) : (
        <LocationSceneCanvas
          location={currentLoc}
          lang={lang}
          solved={solved[currentLoc]}
          hasItem={hasItem}
          onInspect={(target) => {
            soundManager.playSfx('click');
            setModalAlert(null);
            setInspectTarget(target);
          }}
        />
      )}

      {/* Snowy Companion Strip */}
      <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm">
        <SnowyCharacter expression={snowyExpr} size={64} className="shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="text-xs font-extrabold text-[var(--text-accent-gold)] mb-0.5">
            {lang === 'ar' ? 'Snowy — مرشد فريق الإنقاذ' : 'Snowy — Rescue Guide'}
          </div>
          <p className="text-sm font-bold text-[var(--text-primary)] leading-relaxed">{snowyMessage[lang]}</p>
        </div>
      </div>

      {/* STAGE COMPLETE CELEBRATION & AUTO-ADVANCE CARD */}
      {celebData && celebFragment && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[var(--bg-surface)] border-2 border-[#F4B942] p-6 sm:p-7 text-center shadow-2xl animate-pop">
            <div className="flex items-center justify-center gap-3 mb-3">
              {celebrationLoc === 'village' ? (
                <SnowyCharacter expression="delighted" size={98} className="animate-bounce-joy" />
              ) : celebrationLoc === 'workshop' ? (
                <JingleCharacter expression="delighted" size={98} className="animate-bounce-joy" />
              ) : (
                <ReindeerCharacter expression="delighted" size={98} className="animate-bounce-joy" />
              )}
              <div className="p-3.5 rounded-2xl bg-[var(--bg-surface-2)] border-2 border-[#F4B942] animate-pop">
                <ItemSymbolSvg symbol={celebFragment.symbol} size={52} />
                <div className="text-[11px] font-extrabold text-[var(--text-accent-gold)] mt-1">
                  {celebFragment.name[lang]}
                </div>
              </div>
            </div>

            <h3 className="font-display text-2xl font-extrabold text-[var(--text-accent-gold)] mb-2">
              {celebData.title[lang]}
            </h3>
            <p className="text-sm font-bold text-[var(--text-primary)] leading-relaxed mb-4">
              {celebData.praise[lang]}
            </p>

            <div className="p-3 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-strong)] text-xs font-extrabold text-[var(--text-accent-pine)] mb-4">
              {celebData.nextPreview[lang]}
            </div>

            {/* Smooth Auto-Advance Countdown Bar */}
            <div className="mb-4 space-y-1.5">
              <div className="text-[11px] font-bold text-[var(--text-muted)]">
                {lang === 'ar'
                  ? 'جاري نقلك تلقائياً للمرحلة الجديدة...'
                  : 'Advancing automatically to next chamber...'}
              </div>
              <div className="w-full h-2.5 rounded-full bg-[var(--bg-surface-2)] overflow-hidden">
                <div
                  className="h-full bg-[#F4B942] transition-all duration-75"
                  style={{ width: `${autoAdvancePct}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const nextLoc = celebData.nextLoc;
                setCelebrationLoc(null);
                enterLocation(nextLoc);
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-display font-extrabold text-base cursor-pointer"
            >
              <span>{lang === 'ar' ? 'انطلق للغرفة التالية الآن! 🚀' : 'Enter Next Chamber Now! 🚀'}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}

      {/* OBJECT INSPECTION MODAL */}
      {inspectTarget && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-3xl bg-[var(--bg-surface)] border-2 border-[#F4B942] p-6 max-h-[90vh] overflow-y-auto text-[var(--text-primary)] shadow-2xl animate-pop">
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
                className="p-1.5 rounded-lg bg-[var(--bg-surface-2)] hover:bg-[#F4B942]/30 text-[var(--text-primary)] cursor-pointer"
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

            {/* LOC 1 */}
            {inspectTarget === 'lantern_note' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[#F4B942] font-bold">
                  {ESCAPE_ITEMS.garland_note.desc[lang]}
                </div>
                {!hasItem('garland_note') && (
                  <button
                    type="button"
                    onClick={() =>
                      addItem(
                        'garland_note',
                        'حفظنا بوستر الألوان في شنطة الأدلة!',
                        'Saved the Garland Color Poster to your Clue Bag!'
                      )
                    }
                    className="w-full py-3 rounded-xl bg-[var(--btn-gold)] text-[var(--btn-gold-text)] font-display font-extrabold cursor-pointer"
                  >
                    {lang === 'ar' ? 'احفظ البوستر في الشنطة' : 'Save Poster to Clue Bag'}
                  </button>
                )}
              </div>
            )}

            {inspectTarget === 'garland_sign' && (
              <div className="space-y-4 text-center">
                <p className="text-sm font-bold text-[var(--text-muted)]">
                  {lang === 'ar'
                    ? 'الترتيب المرسوم على لوحة الزينة من الشمال لليمين:'
                    : 'Festive bulb order left to right:'}
                </p>
                <div className="grid grid-cols-4 gap-3">
                  {BULB_COLORS.map((col, idx) => (
                    <div key={col} className="p-3 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
                      <div
                        className="w-10 h-10 rounded-full mx-auto mb-2 border-2 border-[#FFF7EA]"
                        style={{ backgroundColor: BULB_HEX[col] }}
                      />
                      <div className="text-xs font-extrabold">
                        {idx + 1}. {BULB_NAMES[col][lang]}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {inspectTarget === 'village_gift' && (
              <div className="space-y-4 text-center">
                <div className="flex justify-center">
                  <ItemSymbolSvg symbol="key" size={62} />
                </div>
                <p className="text-sm font-bold">{ESCAPE_ITEMS.tree_brass_key.desc[lang]}</p>
                {!hasItem('tree_brass_key') ? (
                  <button
                    type="button"
                    onClick={() => {
                      addItem(
                        'tree_brass_key',
                        'رائع! لقيت المفتاح النحاسي! روح افتح بيه لوحة تحكم الشجرة.',
                        'Nice! You found the Brass Key! Use it to unlock the Tree Light Box.'
                      );
                      setLightBoxUnlocked(true);
                    }}
                    className="px-6 py-3 rounded-xl bg-[var(--btn-red)] text-white font-display font-extrabold cursor-pointer"
                  >
                    {lang === 'ar' ? 'خد المفتاح النحاسي 🔑' : 'Take Brass Key 🔑'}
                  </button>
                ) : (
                  <p className="text-xs font-extrabold text-[var(--text-accent-pine)]">
                    {lang === 'ar' ? '✓ المفتاح معاك بالفعل' : '✓ Key in your Clue Bag'}
                  </p>
                )}
              </div>
            )}

            {inspectTarget === 'light_panel' && (
              !lightBoxUnlocked && !hasItem('tree_brass_key') ? (
                <div className="p-6 rounded-2xl bg-[var(--bg-surface-2)] text-center space-y-3">
                  <Lock className="w-10 h-10 text-[var(--text-accent-red)] mx-auto" />
                  <p className="font-bold text-sm">
                    {lang === 'ar'
                      ? 'لوحة الأنوار مقفولة بقفل نحاس! دور جوا صندوق الهدية الأحمر جنب الشجرة عشان تلاقي المفتاح.'
                      : 'The light box is locked! Open the red Gift Box next to the tree to grab the Brass Key.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <p className="text-sm font-bold text-[var(--text-muted)]">
                    {lang === 'ar'
                      ? 'اضغط على كل لمبة عشان تظبطها بالترتيب الصح (دهبي ← أحمر ← لبني ← أخضر):'
                      : 'Click each bulb to match the Garland order (Gold → Red → Cyan → Green):'}
                  </p>
                  <div className="grid grid-cols-4 gap-3">
                    {bulbs.map((b, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          soundManager.playSfx('click');
                          const nextColor =
                            BULB_COLORS[(BULB_COLORS.indexOf(b) + 1) % BULB_COLORS.length];
                          setBulbs((prev) => prev.map((item, i) => (i === idx ? nextColor : item)));
                        }}
                        className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border-2 border-[var(--border-subtle)] hover:border-[#F4B942] flex flex-col items-center gap-2 cursor-pointer"
                      >
                        <span
                          className="w-12 h-12 rounded-full border-2 border-[#FFF7EA]"
                          style={{ backgroundColor: BULB_HEX[b] }}
                        />
                        <span className="text-xs font-extrabold">{BULB_NAMES[b][lang]}</span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleCheckLights}
                    className="w-full py-3 rounded-xl bg-[var(--btn-pine)] hover:bg-[var(--btn-pine-hover)] text-white font-display font-extrabold cursor-pointer"
                  >
                    {lang === 'ar' ? 'تشغيل أنوار الشجرة ✨' : 'Activate Tree Lights ✨'}
                  </button>
                </div>
              )
            )}

            {/* LOC 2 */}
            {inspectTarget === 'blueprint' && (
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-[#091D16] text-white space-y-3 border border-[#F4B942]/40">
                  <div className="font-display font-extrabold text-lg text-[#F4B942]">
                    {lang === 'ar' ? 'مخطط الرف وفتح خزنة البطارية:' : 'Wall Shelf & Battery Vault Clue:'}
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center bg-black/25 p-3 rounded-xl">
                    <div>
                      <div className="text-2xl">🎁🎁🎁</div>
                      <div className="text-xs font-bold mt-1">{lang === 'ar' ? '٣ هدايا حمرا' : '3 Red Gifts'}</div>
                    </div>
                    <div>
                      <div className="text-2xl">⭐</div>
                      <div className="text-xs font-bold mt-1">{lang === 'ar' ? '١ نجمة' : '1 Star'}</div>
                    </div>
                    <div>
                      <div className="text-2xl">⚙️⚙️</div>
                      <div className="text-xs font-bold mt-1">{lang === 'ar' ? '٢ ترس' : '2 Gears'}</div>
                    </div>
                  </div>
                  <div className="text-xs text-white/90">
                    {lang === 'ar'
                      ? 'الكود السري للخزنة مطابق للرف اللي فوق المكنة: ٣ - ١ - ٢! ادخل على لوحة المكنة لفتحه.'
                      : 'Vault code matches the wall shelf above the belt: 3 - 1 - 2! Open the Machine Panel.'}
                  </div>
                </div>
              </div>
            )}

            {inspectTarget === 'machine_panel' && (
              <div className="space-y-4">
                {!hasItem('jingle_battery') ? (
                  <>
                    <p className="text-sm font-bold text-[var(--text-muted)]">
                      {lang === 'ar'
                        ? 'اضبط أرقام خزنة بطارية Jingle (راجع الرف أو مخطط الترابيزة):'
                        : 'Set the 3-digit code to unlock Jingle’s Heart Battery (check Shelf/Blueprint):'}
                    </p>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      {vaultDigits.map((d, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            soundManager.playSfx('tick');
                            setVaultDigits((prev) => {
                              const copy: [number, number, number] = [...prev] as [number, number, number];
                              copy[i] = (copy[i] % 5) + 1;
                              return copy;
                            });
                          }}
                          className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border-2 border-[#F4B942]/50 font-mono-tabular text-3xl font-extrabold text-[var(--text-accent-gold)] cursor-pointer"
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={handleUnlockVault}
                      className="w-full py-3 rounded-xl bg-[var(--btn-red)] text-white font-display font-extrabold cursor-pointer"
                    >
                      {lang === 'ar' ? 'افتح خزنة البطارية 🔓' : 'Unlock Battery Vault 🔓'}
                    </button>
                  </>
                ) : (
                  <div className="p-5 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-strong)] text-center space-y-2">
                    <div className="text-lg font-extrabold text-[var(--text-accent-pine)]">
                      {lang === 'ar' ? '✓ البطارية شغّالة!' : '✓ Heart Battery Installed!'}
                    </div>
                    <p className="text-xs text-[var(--text-muted)]">
                      {lang === 'ar'
                        ? 'دلوقتي افتح "صناديق فرز الألعاب" عشان ترتب الألعاب والورشة تشتغل!'
                        : 'Now open Toy Sorting Crates to match the toys and start the belt!'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {inspectTarget === 'toy_sorter' && (
              <div className="space-y-5">
                {!hasItem('jingle_battery') ? (
                  <div className="p-5 rounded-2xl bg-[var(--bg-surface-2)] border border-[#F4B942] text-center text-sm font-bold">
                    {lang === 'ar'
                      ? 'الورشة محتاجة بطارية Jingle الأول! افتح مخطط الترابيزة ثم لوحة المكنة.'
                      : 'The belt needs Jingle’s Heart Battery first! Check the Blueprint and Machine Panel.'}
                  </div>
                ) : (
                  <>
                    <p className="text-sm font-bold text-[var(--text-muted)]">
                      {lang === 'ar'
                        ? 'اختار لعبة واضغط على الصندوق اللي عليه نفس شكلها:'
                        : 'Select a toy, then click its matching symbol crate:'}
                    </p>
                    <div className="grid grid-cols-3 gap-3">
                      {(
                        [
                          { id: 'star', label: { ar: 'قطار النجمة', en: 'Star Train' } },
                          { id: 'heart', label: { ar: 'دبدوب القلب', en: 'Heart Bear' } },
                          { id: 'gear', label: { ar: 'روبوت الترس', en: 'Gear Bot' } },
                        ] as const
                      ).map((toy) => {
                        const done = toyAssignments[toy.id];
                        return (
                          <button
                            key={toy.id}
                            type="button"
                            disabled={done}
                            onClick={() => {
                              soundManager.playSfx('click');
                              setSelectedToy(toy.id);
                            }}
                            className={`p-3 rounded-xl border-2 flex flex-col items-center gap-2 cursor-pointer ${
                              done
                                ? 'bg-[var(--btn-pine)]/20 border-[var(--text-accent-pine)] opacity-55'
                                : selectedToy === toy.id
                                ? 'bg-[var(--bg-surface-2)] border-[#F4B942]'
                                : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)]'
                            }`}
                          >
                            <ItemSymbolSvg symbol={toy.id} size={34} />
                            <span className="text-xs font-extrabold">{toy.label[lang]}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      {(
                        [
                          { id: 'gear', label: { ar: 'صندوق الترس', en: 'Gear Crate' } },
                          { id: 'star', label: { ar: 'صندوق النجمة', en: 'Star Crate' } },
                          { id: 'heart', label: { ar: 'صندوق القلب', en: 'Heart Crate' } },
                        ] as const
                      ).map((crate) => (
                        <button
                          key={crate.id}
                          type="button"
                          onClick={() => handleAssignToy(crate.id)}
                          className="p-4 rounded-xl bg-[#8C5427] hover:bg-[#a66733] text-white border-2 border-[#F4B942] flex flex-col items-center gap-2 cursor-pointer"
                        >
                          <ItemSymbolSvg symbol={crate.id} size={28} />
                          <span className="text-xs font-bold">{crate.label[lang]}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {inspectTarget === 'jingle_talk' && (
              <div className="flex items-center gap-4">
                <JingleCharacter expression={solved.workshop ? 'delighted' : 'worried'} size={105} />
                <p className="text-sm font-bold leading-relaxed">
                  {solved.workshop
                    ? lang === 'ar'
                      ? '«بيب بوب! شكراً يا بطل! المكنة شغالة والهدايا بتتغلف!»'
                      : '“Beep boop! Thanks hero! The gift belt is zooming!”'
                    : lang === 'ar'
                    ? '«بيب... طاقتي خلصت! هاتلي قلبي من خزنة البطارية في لوحة المكنة الأول!»'
                    : '“Beep... out of power! Unlock my Heart Battery in the Machine Panel first!”'}
                </p>
              </div>
            )}

            {/* LOC 3 */}
            {inspectTarget === 'recipe_book' && (
              <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[#F4B942] space-y-2 font-bold">
                <div className="text-base text-[var(--text-accent-red)] font-extrabold">
                  {lang === 'ar' ? 'وصفة بسكوت الكريسماس:' : 'Magic Gingerbread Recipe:'}
                </div>
                <div>{lang === 'ar' ? '١. عسل دهبي 🍯' : '1. Golden Honey 🍯'}</div>
                <div>{lang === 'ar' ? '٢. زنجبيل دافي 🫚' : '2. Warm Ginger 🫚'}</div>
                <div>{lang === 'ar' ? '٣. قرفة حلوة 🪵' : '3. Sweet Cinnamon 🪵'}</div>
                <div className="text-[var(--text-accent-pine)]">
                  {lang === 'ar'
                    ? '٤. المكون السري وحرارة الفرن مكتوبين على الورقة الصفرا على الفرن!'
                    : '4. Secret Spice & oven heat are on the yellow Oven Note!'}
                </div>
              </div>
            )}

            {inspectTarget === 'oven_note' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#F4B942] text-[#132A23] font-extrabold leading-relaxed">
                  {ESCAPE_ITEMS.secret_spice_note.desc[lang]}
                </div>
                {!hasItem('secret_spice_note') && (
                  <button
                    type="button"
                    onClick={() =>
                      addItem(
                        'secret_spice_note',
                        'ممتاز! كده عرفنا المكون السري (يانسون نجمي) وحرارة الفرن ١٨٠°!',
                        'Great! Star Anise and 180° oven heat noted!'
                      )
                    }
                    className="w-full py-3 rounded-xl bg-[var(--btn-pine)] text-white font-bold cursor-pointer"
                  >
                    {lang === 'ar' ? 'احفظ الملاحظة' : 'Save Note'}
                  </button>
                )}
              </div>
            )}

            {inspectTarget === 'jars_shelf' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
                {[
                  { ar: 'عسل', en: 'Honey', c: '#F4B942' },
                  { ar: 'زنجبيل', en: 'Ginger', c: '#D97A3E' },
                  { ar: 'قرفة', en: 'Cinnamon', c: '#8B4513' },
                  { ar: 'يانسون نجمي', en: 'Star Anise', c: '#19875E' },
                  { ar: 'نعناع', en: 'Peppermint', c: '#48CAE4' },
                ].map((jar) => (
                  <div key={jar.en} className="p-3 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
                    <div className="w-8 h-10 rounded-md mx-auto mb-2" style={{ backgroundColor: jar.c }} />
                    <div className="text-xs font-extrabold">{jar[lang]}</div>
                  </div>
                ))}
              </div>
            )}

            {inspectTarget === 'mixing_bowl' && (
              <div className="space-y-4">
                <p className="text-sm font-bold text-[var(--text-muted)]">
                  {lang === 'ar'
                    ? '١) ضيف المكونات بالترتيب الصح · ٢) اظبط حرارة الفرن على ١٨٠° واخبز!'
                    : '1) Add the 4 spices in order · 2) Set Oven Temp to 180° and Bake!'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'cinnamon', ar: 'قرفة', en: 'Cinnamon' },
                    { id: 'honey', ar: 'عسل', en: 'Honey' },
                    { id: 'peppermint', ar: 'نعناع', en: 'Peppermint' },
                    { id: 'anise', ar: 'يانسون نجمي', en: 'Star Anise' },
                    { id: 'ginger', ar: 'زنجبيل', en: 'Ginger' },
                  ].map((ing) => (
                    <button
                      key={ing.id}
                      type="button"
                      disabled={bowlSteps.includes(ing.id)}
                      onClick={() => handleAddIngredient(ing.id)}
                      className={`p-3 rounded-xl border-2 text-sm font-extrabold cursor-pointer ${
                        bowlSteps.includes(ing.id)
                          ? 'bg-[var(--btn-pine)] border-[var(--btn-pine)] text-white'
                          : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] hover:border-[#F4B942]'
                      }`}
                    >
                      {ing[lang]}
                    </button>
                  ))}
                </div>

                {/* Oven Temperature Dial */}
                <div className="p-3.5 rounded-xl bg-[var(--bg-surface-2)] border border-[#F4B942]/50 flex items-center justify-between gap-3">
                  <span className="text-xs font-extrabold">
                    {lang === 'ar' ? 'درجة حرارة الفرن:' : 'Oven Temperature:'}
                  </span>
                  <div className="flex items-center gap-2">
                    {[140, 160, 180, 200].map((temp) => (
                      <button
                        key={temp}
                        type="button"
                        onClick={() => {
                          soundManager.playSfx('tick');
                          setOvenTemp(temp);
                        }}
                        className={`px-3 py-1.5 rounded-lg font-mono-tabular text-xs font-extrabold cursor-pointer ${
                          ovenTemp === temp
                            ? 'bg-[var(--btn-red)] text-white'
                            : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]'
                        }`}
                      >
                        {temp}°
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setBowlSteps([])}
                    className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-xs font-bold cursor-pointer"
                  >
                    {lang === 'ar' ? 'فضّي الطبق' : 'Reset Bowl'}
                  </button>
                  <button
                    type="button"
                    onClick={handleBakeMagic}
                    className="flex-1 py-3 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-display font-extrabold cursor-pointer"
                  >
                    {lang === 'ar' ? `اخبز البسكوت (${bowlSteps.length}/4) 🍪` : `Bake Magic Cookie (${bowlSteps.length}/4) 🍪`}
                  </button>
                </div>
              </div>
            )}

            {/* LOC 4 */}
            {inspectTarget === 'tower_alcove' && (
              <div className="space-y-4 text-center">
                <div className="flex justify-center">
                  <ItemSymbolSvg symbol="crystal" size={64} />
                </div>
                <p className="text-sm font-bold">{ESCAPE_ITEMS.frag_tower.desc[lang]}</p>
                {!hasItem('frag_tower') ? (
                  <button
                    type="button"
                    onClick={() =>
                      addItem(
                        'frag_tower',
                        'هايل! معانا الـ ٤ قطع كلهم! افتح لوحة الساعة السحرية الكبيرة دلوقتي.',
                        'Awesome! All 4 fragments collected! Open the Magical Clock Panel now!'
                      )
                    }
                    className="px-6 py-3 rounded-xl bg-[#48CAE4] text-[#081712] font-display font-extrabold cursor-pointer"
                  >
                    {lang === 'ar' ? 'خد بلورة البرج 💎' : 'Take Tower Crystal 💎'}
                  </button>
                ) : (
                  <p className="text-xs font-extrabold text-[var(--text-accent-pine)]">
                    {lang === 'ar' ? '✓ البلورة في شنطة الأدلة' : '✓ Already in Clue Bag'}
                  </p>
                )}
              </div>
            )}

            {inspectTarget === 'clock_plaque' && (
              <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border-2 border-[#F4B942] space-y-2 text-sm font-bold">
                <div className="text-base text-[var(--text-accent-gold)] font-extrabold">
                  {lang === 'ar' ? 'نقش برج الساعة السحرية:' : 'Clock Tower Brass Plaque:'}
                </div>
                <div>{lang === 'ar' ? '• ١٢ (فوق): نجمة القرية' : '• 12 (Top): Village Star'}</div>
                <div>{lang === 'ar' ? '• ٣ (يمين): ترس الورشة' : '• 3 (Right): Workshop Gear'}</div>
                <div>{lang === 'ar' ? '• ٦ (تحت): قلب المطبخ' : '• 6 (Bottom): Kitchen Heart'}</div>
                <div>{lang === 'ar' ? '• ٩ (شمال): بلورة البرج' : '• 9 (Left): Tower Crystal'}</div>
                <div className="pt-1 text-[var(--text-accent-pine)]">
                  {lang === 'ar'
                    ? 'لف التروس التلاتة لفوق ⬆️ واضبط الساعة على ١٢:٠٠!'
                    : 'Point all 3 gears UP ⬆️ and set the clock to 12:00!'}
                </div>
              </div>
            )}

            {inspectTarget === 'final_clock' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-extrabold text-[var(--text-muted)] mb-2">
                    {lang === 'ar'
                      ? '١) اختار قطعة وركّبها في مكانها على الساعة:'
                      : '1) Pick a fragment and slot it on the dial:'}
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {(['frag_village', 'frag_workshop', 'frag_kitchen', 'frag_tower'] as const).map(
                      (fid) => {
                        const owned = hasItem(fid);
                        const placed = Object.values(clockSlots).includes(fid);
                        const item = ESCAPE_ITEMS[fid];
                        return (
                          <button
                            key={fid}
                            type="button"
                            disabled={!owned || placed}
                            onClick={() => {
                              soundManager.playSfx('click');
                              setSelectedFragForClock(fid);
                            }}
                            className={`p-2 rounded-xl border-2 flex flex-col items-center gap-1 cursor-pointer ${
                              placed
                                ? 'bg-[var(--btn-pine)]/20 border-[var(--text-accent-pine)] opacity-55'
                                : selectedFragForClock === fid
                                ? 'bg-[var(--bg-surface-2)] border-[#F4B942]'
                                : owned
                                ? 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)]'
                                : 'bg-[var(--bg-surface-3)] border-transparent opacity-40'
                            }`}
                          >
                            <ItemSymbolSvg symbol={item.symbol} size={26} />
                            <span className="text-[11px] font-extrabold text-center">
                              {owned ? (placed ? '✓' : item.name[lang].split(':')[1] || item.name[lang]) : '؟'}
                            </span>
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {(['12', '3', '6', '9'] as const).map((slot) => {
                    const placedId = clockSlots[slot];
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => handlePlaceClockFragment(slot)}
                        className="p-2.5 rounded-xl bg-[var(--bg-surface-2)] border-2 border-[#F4B942] flex flex-col items-center gap-1 cursor-pointer"
                      >
                        <span className="font-mono-tabular font-extrabold text-xs text-[var(--text-accent-red)]">
                          {slot}:00
                        </span>
                        {placedId ? (
                          <ItemSymbolSvg symbol={ESCAPE_ITEMS[placedId].symbol} size={24} />
                        ) : (
                          <span className="text-[11px] text-[var(--text-muted)]">
                            {lang === 'ar' ? 'فاضي' : 'Empty'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Interlocking Gears Alignment */}
                <div className="p-3.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
                  <div className="text-xs font-extrabold text-[var(--text-accent-gold)] mb-2">
                    {lang === 'ar'
                      ? '٢) اضغط على التروس عشان تلفها لحد ما كلها تبص لفوق ⬆️:'
                      : '2) Tap each brass gear until every arrow points UP ⬆️:'}
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {gearAngles.map((ang, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          soundManager.playSfx('tick');
                          setGearAngles((prev) => {
                            const next: [number, number, number] = [...prev] as [number, number, number];
                            next[i] = (next[i] + 90) % 360;
                            return next;
                          });
                        }}
                        className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1 cursor-pointer ${
                          ang === 0
                            ? 'bg-[var(--btn-pine)] border-[var(--btn-pine)] text-white'
                            : 'bg-[var(--bg-surface)] border-[#F4B942] text-[var(--text-primary)]'
                        }`}
                      >
                        <span
                          className="text-2xl transition-transform duration-150 inline-block"
                          style={{ transform: `rotate(${ang}deg)` }}
                        >
                          ⬆️
                        </span>
                        <span className="text-[11px] font-bold">
                          {lang === 'ar' ? `ترس ${i + 1}` : `Gear ${i + 1}`}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Hands to 12:00 */}
                <div className="p-3.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                  <div className="font-mono-tabular text-2xl font-extrabold text-[var(--text-accent-gold)]">
                    {String(clockHour).padStart(2, '0')}:{String(clockMinute).padStart(2, '0')}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playSfx('tick');
                        setClockHour((h) => (h % 12) + 1);
                      }}
                      className="px-3 py-2 rounded-lg bg-[var(--btn-pine)] text-white text-xs font-bold cursor-pointer"
                    >
                      {lang === 'ar' ? 'عقرب الساعات' : 'Hour'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playSfx('tick');
                        setClockMinute((m) => (m + 15) % 60);
                      }}
                      className="px-3 py-2 rounded-lg bg-[var(--btn-pine)] text-white text-xs font-bold cursor-pointer"
                    >
                      {lang === 'ar' ? 'عقرب الدقائق' : 'Minute'}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRestoreClock}
                  className="w-full py-3.5 rounded-xl bg-[var(--btn-red)] hover:bg-[var(--btn-red-hover)] text-white font-display font-extrabold text-base cursor-pointer"
                >
                  {lang === 'ar' ? 'شغّل الساعة السحرية! ✨' : 'Restore Christmas Magic! ✨'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CLUE BAG MODAL */}
      {showClueBag && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[var(--bg-surface)] border-2 border-[var(--border-strong)] p-6 text-[var(--text-primary)] shadow-2xl animate-pop">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-extrabold text-[var(--text-accent-gold)]">
                {et(ESCAPE_TEXT.clueBag, lang)}
              </h3>
              <button
                type="button"
                onClick={() => setShowClueBag(false)}
                className="p-1.5 rounded-lg bg-[var(--bg-surface-2)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {inventory.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] py-6 text-center font-bold">
                {lang === 'ar'
                  ? 'الشنطة لسه فاضية! استكشف الأشياء في المكان عشان تجمع الأدلة والمفاتيح.'
                  : 'Your Clue Bag is empty! Tap objects in the scene to collect items.'}
              </p>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2.5">
                  {inventory.map((id) => {
                    const item = ESCAPE_ITEMS[id];
                    if (!item) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          soundManager.playSfx('click');
                          setSelectedBagItem(id);
                        }}
                        className={`p-3 rounded-xl border-2 flex flex-col items-center gap-2 cursor-pointer ${
                          selectedBagItem === id
                            ? 'bg-[var(--bg-surface-2)] border-[#F4B942]'
                            : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)]'
                        }`}
                      >
                        <ItemSymbolSvg symbol={item.symbol} size={32} />
                        <span className="text-xs font-extrabold text-center">{item.name[lang]}</span>
                      </button>
                    );
                  })}
                </div>
                {selectedBagItem && ESCAPE_ITEMS[selectedBagItem] && (
                  <div className="p-3.5 rounded-xl bg-[var(--bg-surface-2)] border border-[#F4B942] text-sm font-bold">
                    {ESCAPE_ITEMS[selectedBagItem].desc[lang]}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MISSION JOURNAL MODAL */}
      {showJournal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[var(--bg-surface)] border-2 border-[#F4B942] p-6 text-[var(--text-primary)] shadow-2xl animate-pop">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-extrabold text-[var(--text-accent-gold)]">
                {et(ESCAPE_TEXT.journal, lang)}
              </h3>
              <button
                type="button"
                onClick={() => setShowJournal(false)}
                className="p-1.5 rounded-lg bg-[var(--bg-surface-2)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              {(
                [
                  {
                    id: 'village',
                    ar: '١. ساحة القرية: لاقي المفتاح النحاسي ونوّر الشجرة',
                    en: '1. Village Square: Find Brass Key & light the tree',
                  },
                  {
                    id: 'workshop',
                    ar: '٢. ورشة سانتا: افتح خزنة البطارية وفرّز الألعاب مع Jingle',
                    en: '2. Workshop: Unlock battery vault & sort toys with Jingle',
                  },
                  {
                    id: 'kitchen',
                    ar: '٣. مطبخ البسكوت: اخلط المكونات الأربعة واخبز على ١٨٠°',
                    en: '3. Kitchen: Mix all 4 spices & bake at 180°',
                  },
                  {
                    id: 'clocktower',
                    ar: '٤. برج الساعة: ركّب الـ ٤ قطع، لف التروس لفوق، واضبط ١٢:٠٠',
                    en: '4. Clock Tower: Fit 4 fragments, align gears UP, set 12:00',
                  },
                ] as const
              ).map((obj) => (
                <div
                  key={obj.id}
                  className={`p-3.5 rounded-xl border flex items-center gap-3 ${
                    solved[obj.id]
                      ? 'bg-[var(--btn-pine)]/15 border-[var(--text-accent-pine)] text-[var(--text-accent-pine)]'
                      : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  {solved[obj.id] ? (
                    <CheckCircle2 className="w-5 h-5 text-[var(--text-accent-pine)] shrink-0" />
                  ) : (
                    <Sparkles className="w-5 h-5 text-[#F4B942] shrink-0" />
                  )}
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
          <div className="w-full max-w-md rounded-3xl bg-[var(--bg-surface)] border-2 border-[#48CAE4] p-6 text-[var(--text-primary)] shadow-2xl animate-pop">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <SnowyCharacter expression="delighted" size={56} />
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[var(--text-accent-sky)]">
                    {lang === 'ar' ? 'تلميحات Snowy' : "Snowy's Hints"}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] font-bold">
                    {lang === 'ar' ? 'أفكار تساعدك من غير ما تحرق الحل!' : 'Gentle nudges without spoilers!'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowHintModal(false)}
                className="p-1.5 rounded-lg bg-[var(--bg-surface-2)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              {[1, 2, 3].map((lvl) => {
                const unlockedTier = hintTierByLoc[currentLoc];
                const key = `h${lvl}` as 'h1' | 'h2' | 'h3';
                if (lvl > unlockedTier) return null;
                return (
                  <div key={lvl} className="p-3.5 rounded-xl bg-[var(--bg-surface-2)] border border-[#F4B942] font-bold">
                    <div className="text-xs font-extrabold text-[var(--text-accent-gold)] mb-1">
                      {lang === 'ar' ? `تلميح ${lvl}` : `Hint ${lvl}`}
                    </div>
                    {LOCATION_HINTS[currentLoc][key][lang]}
                  </div>
                );
              })}
            </div>
            {hintTierByLoc[currentLoc] < 3 && (
              <button
                type="button"
                onClick={requestProgressiveHint}
                className="mt-4 w-full py-2.5 rounded-xl bg-[var(--btn-pine)] text-white text-xs font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'عايز تلميح أوضح شوية' : 'Show a clearer hint'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
