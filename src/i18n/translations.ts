import { GameMeta, Language } from '../types/arcade';

export const GAMES_CATALOG: GameMeta[] = [
  {
    id: 'escape-room',
    featured: true,
    title: {
      ar: 'غرفة الهروب السحرية (قصتين كاملتين!)',
      en: 'Christmas Escape Rooms (2 Complete Stories!)',
    },
    subtitle: {
      ar: 'اختار مغامرتك: ١- إنقاذ ساعة قرية الكريسماس، أو ٢- لغز قطار القطب الشمالي السريع! ٤ مراحل مقفولة في كل قصة.',
      en: 'Pick your adventure: 1. Village Magic Clock, or 2. Mystery of the North Pole Express! 4 sealed chambers each.',
    },
    category: { ar: 'قصتين ومغامرات', en: '2 Escape Stories' },
    difficulty: { ar: 'متدرج ومثير', en: 'Progressive' },
    duration: { ar: '5 - 10 دقائق', en: '5 - 10 min' },
    accentColor: '#C82838',
    instructions: {
      objective: {
        ar: 'اختار بين قصة القرية وساعة الكريسماس أو قصة قطار القطب الشمالي، وافتح ٤ مراحل مقفولة بالترتيب.',
        en: 'Choose between the Village Clock Story or the North Pole Express Story, and unlock 4 sealed stages in order.',
      },
      controls: {
        ar: 'اضغط على الأشياء اللامعة في كل مشهد عشان تجمع الأدلة وتحل الألغاز، واسأل دليلك لو احتجت مساعدة.',
        en: 'Tap glowing clues in each illustrated chamber to solve tactile puzzles, or ask your guide for hints.',
      },
      rules: {
        ar: 'كل مرحلة مقفولة لحد ما تخلص اللي قبلها! مع كل نجاح هتاخد كارد تشجيع وتتنقل للمرحلة الجديدة فوراً.',
        en: 'Each room stays sealed until the previous puzzle is solved! Clear a room to celebrate and advance automatically.',
      },
    },
  },
  {
    id: 'snow-tug',
    twoPlayer: true,
    title: {
      ar: 'شد الحبل الثلجي (لاعبين ٢)',
      en: 'Snowball Tug-of-War (2 Players)',
    },
    subtitle: {
      ar: 'تحدي حماسي بين صاحبين على نفس الكيبورد أو الشاشة! فريق سانتا ضد فريق سنوي في ٣ جولات.',
      en: 'Fast-paced 2-player duel on one keyboard or screen! Team Santa vs Team Snowy in Best-of-3 rounds.',
    },
    category: { ar: 'تحدي الصحاب (٢ لاعبين)', en: '2-Player Duel' },
    difficulty: { ar: 'حماسي للكل', en: 'Party Fun' },
    duration: { ar: '1 - 2 دقيقة', en: '1 - 2 min' },
    accentColor: '#D93848',
    instructions: {
      objective: {
        ar: 'شد حبل الكريسماس ناحيتك لحد ما العلم الذهبي يعدي خط منطقتك وتكسب جولتين من ٣!',
        en: 'Pull the festive candy-cane rope across your side marker and win 2 out of 3 rounds!',
      },
      controls: {
        ar: 'اللاعب ١ (سانتا): يضغط زرار A بسرعة · اللاعب ٢ (سنوي): يضغط زرار L أو السهم اليمين بسرعة (أو بالضغط على الزرار)!',
        en: 'Player 1 (Santa): Mash key A · Player 2 (Snowy): Mash key L or Right Arrow (or tap the big buttons)!',
      },
      rules: {
        ar: 'لما تظهر النجمة الذهبية في النص، الضغطة بتدي شدة مضاعفة ×٢!',
        en: 'Watch for the Golden Star Rush — every mash pulls twice as hard (2x)!',
      },
    },
  },
  {
    id: 'gift-dash',
    twoPlayer: true,
    title: {
      ar: 'سباق الهدايا السريع (لاعبين ٢)',
      en: 'Gift Dash Duel (2 Players)',
    },
    subtitle: {
      ar: 'اتنين أصحاب على نفس الجهاز! حرّك شخصيتك بين المسارات عشان تلقط الهدايا وتبعد عن الفحم في ٤٥ ثانية.',
      en: 'Two friends on one keyboard! Move across 3 snowy lanes to catch falling gifts and dodge coal in 45s.',
    },
    category: { ar: 'تحدي الصحاب (٢ لاعبين)', en: '2-Player Race' },
    difficulty: { ar: 'سريع وممتع', en: 'Fast & Fun' },
    duration: { ar: '1 دقيقة', en: '1 min' },
    accentColor: '#19875E',
    instructions: {
      objective: {
        ar: 'اجمع أكبر عدد من الهدايا وعصي الحلوى في زلاجتك قبل ما الـ ٤٥ ثانية يخلصوا!',
        en: 'Catch more falling gifts and candy canes than your friend before the 45-second sleigh timer ends!',
      },
      controls: {
        ar: 'اللاعب ١: مفاتيح W و S (أو أزرار فوق/تحت الشمال) · اللاعب ٢: أسهم فوق و تحت (أو أزرار فوق/تحت اليمين).',
        en: 'Player 1: W / S keys (or left lane buttons) · Player 2: Up / Down Arrows (or right lane buttons).',
      },
      rules: {
        ar: 'الهدية +١٠ نقط، عصا الحلوى +٢٥ نقطة، والفحم بيخصم ١٠ نقط!',
        en: 'Gift = +10 pts, Candy Cane = +25 pts, and Coal = -10 pts!',
      },
    },
  },
  {
    id: 'brain-battle',
    title: { ar: 'تغليف الهدايا بالذكاء (تحدي الأسئلة)', en: 'Gift Quiz Show (Brain Battle)' },
    subtitle: {
      ar: 'كل إجابة صح بتغلف هدية وتحطها في زلاجة سانتا! ١٠ أسئلة ممتعة في العلوم والتكنولوجيا والمنطق.',
      en: 'Every right answer wraps and loads a gift onto Santa’s sleigh! 10 fun Science, Tech & Riddle rounds.',
    },
    category: { ar: 'ذكاء ومعلومات', en: 'Trivia & Logic' },
    difficulty: { ar: 'متنوع', en: 'Mixed' },
    duration: { ar: '3 - 5 دقائق', en: '3 - 5 min' },
    accentColor: '#48CAE4',
    instructions: {
      objective: {
        ar: 'حمّل ١٠ هدايا على زلاجة سانتا عن طريق الإجابة الصح على الأسئلة بأسرع وقت.',
        en: 'Load 10 presents onto Santa’s sleigh by answering 10 rapid-fire challenges.',
      },
      controls: {
        ar: 'اختار الإجابة بالضغط أو بأزرار ١-٤، وكمان عندك مساعدات كرة الثلج (حذف إجابتين)!',
        en: 'Tap an option or press keys 1–4, plus use your Snowball 50/50 lifeline when needed!',
      },
      rules: {
        ar: 'الإجابات السريعة والمتتالية بتضاعف النقط وتملى الزلاجة دهب!',
        en: 'Fast answers and answer streaks earn bonus gold points!',
      },
    },
  },
  {
    id: 'memory-masters',
    title: { ar: 'أبطال الذاكرة (خزنة الهدايا)', en: 'Memory Masters (Gift Vault)' },
    subtitle: {
      ar: 'رتّب أزواج الهدايا المتطابقة في خزنة سانتا واكتشف الكروت الذهبية عشان تعبي شوال الهدايا!',
      en: 'Match pairs of holiday gifts in Santa’s vault and uncover golden bonus cards!',
    },
    category: { ar: 'ذاكرة وملاحظة', en: 'Memory' },
    difficulty: { ar: '4 مستويات', en: '4 Levels' },
    duration: { ar: '3 - 5 دقائق', en: '3 - 5 min' },
    accentColor: '#19875E',
    instructions: {
      objective: {
        ar: 'طابق كل الكروت بأقل عدد من الحركات عشان تملى شوال هدايا سانتا.',
        en: 'Match every pair on the velvet table in as few moves as possible.',
      },
      controls: {
        ar: 'اضغط على كارتين في كل دور عشان تقلبهم.',
        en: 'Click or tap two cards per turn to flip them.',
      },
      rules: {
        ar: 'الكروت الذهبية بتديك +١٢٠ نقطة أو بتخصم ٥ ثواني من وقتك!',
        en: 'Golden cards grant +120 bonus points or shave 5 seconds off your clock!',
      },
    },
  },
  {
    id: 'spot-the-glitch',
    title: { ar: 'مفتش الكريسماس (اكتشف الاختلافات)', en: 'Christmas Inspector (Spot the Glitch)' },
    subtitle: {
      ar: 'الأقزام المشاغبين غيروا تفاصيل في مشاهد الكريسماس! لاقي كل الاختلافات وصلّح الصورة.',
      en: 'Cheeky workshop elves hid festive glitches in 3 Christmas scenes — spot every difference!',
    },
    category: { ar: 'تركيز وبصر', en: 'Observation' },
    difficulty: { ar: 'سهل / وسط / صعب', en: 'Easy / Medium / Hard' },
    duration: { ar: '3 - 5 دقائق', en: '3 - 5 min' },
    accentColor: '#D93848',
    instructions: {
      objective: {
        ar: 'اكتشف كل الاختلافات بين الصورتين قبل انتهاء الوقت.',
        en: 'Find every difference between the left and right pictures before time runs out.',
      },
      controls: {
        ar: 'اضغط مباشرة على مكان الاختلاف في أي واحدة من الصورتين.',
        en: 'Tap directly on any changed detail in either picture.',
      },
      rules: {
        ar: 'الضغطة الغلط بتنقص ثانيتين من الوقت، بص كويس قبل ما تدوس!',
        en: 'Wrong clicks cost 2 seconds, so inspect carefully before tapping!',
      },
    },
  },
  {
    id: 'reflex-rush',
    title: { ar: 'انطلاقة الغزالة ريندي (تحدي السرعة)', en: 'Rendi’s Sleigh Boost (Speed Challenge)' },
    subtitle: {
      ar: 'ساعد الغزالة ريندي تلقط نجوم الطاقة في السماء وتتفادى سحب الفحم عشان الزلاجة توصل للنجوم!',
      en: 'Help Rendi the Reindeer catch glowing Christmas stars and dodge coal clouds to boost Santa’s sleigh!',
    },
    category: { ar: 'سرعة وتركيز', en: 'Speed & Reflex' },
    difficulty: { ar: 'متدرج', en: 'Scaling' },
    duration: { ar: '2 دقيقة', en: '2 min' },
    accentColor: '#48CAE4',
    instructions: {
      objective: {
        ar: 'اشحن طاقة زلاجة ريندي لـ ١٠٠٪ عن طريق الرد بأقصى سرعة أول ما النجمة تنور!',
        en: 'Charge Rendi’s Sleigh Meter to 100% by reacting the instant the star signal lights up!',
      },
      controls: {
        ar: 'اضغط بالماوس أو التاتش أو زرار المسطرة (Spacebar) في وضع التلج الأزرق.',
        en: 'Click, tap, or hit Spacebar when the icy blue signal appears in Color Mode.',
      },
      rules: {
        ar: 'الضغط قبل الإشارة بيقلل طاقة الزلاجة. ركّز وانطلق بسرعة البرق!',
        en: 'Clicking early drains sleigh momentum. Stay sharp and boost at lightning speed!',
      },
    },
  },
  {
    id: 'type-master',
    title: { ar: 'مكتب رسائل سانتا (تحدي الكتابة)', en: 'Santa’s Telegraph (Type Master)' },
    subtitle: {
      ar: 'اطبع رسائل أمنيات الأطفال بسرعة ودقة عشان تلحق تبعتها لورشة الألعاب قبل سفر الزلاجة!',
      en: 'Type kids’ holiday wish-list dispatches fast and accurately before the sleigh departs!',
    },
    category: { ar: 'كتابة وسرعة', en: 'Typing' },
    difficulty: { ar: '3 مستويات + تحدي', en: '3 Tiers + Sudden Death' },
    duration: { ar: '2 - 4 دقائق', en: '2 - 4 min' },
    accentColor: '#F4B942',
    instructions: {
      objective: {
        ar: 'اكتب الرسائل اللي بتظهر قدامك صح وحرّك زلاجة البريد بأسرع معدل كلمات (WPM).',
        en: 'Type the festive dispatches accurately to race the mail sleigh across the track.',
      },
      controls: {
        ar: 'استخدم الكيبورد أو اضغط على الحروف التفاعلية على الشاشة.',
        en: 'Use your keyboard or tap the highlighted on-screen helper keys.',
      },
      rules: {
        ar: 'تقدر تختار الكتابة بالعربي أو بالإنجليزي، أو تجرب وضع البقاء (-٣ث للغلطة)!',
        en: 'Switch between Arabic or English prompts, or try Sudden Death (-3s per typo)!',
      },
    },
  },
  {
    id: 'draw-guess',
    title: { ar: 'ارسم وخمّن — مرسم الكريسماس', en: 'Draw & Guess Studio' },
    subtitle: {
      ar: 'العب لوحدك أو مع صحابك بالدور! ارسم كلمات الكريسماس والمغامرات وخلي صحابك يخمنوها.',
      en: 'Play solo or Pass & Play with friends! Sketch festive words and race to guess them.',
    },
    category: { ar: 'رسم وتحدي صحاب', en: 'Creative Party' },
    difficulty: { ar: 'ممتع للكل', en: 'All Ages' },
    duration: { ar: '3 - 6 دقائق', en: '3 - 6 min' },
    accentColor: '#19875E',
    instructions: {
      objective: {
        ar: 'ارسم الكلمة السرية بأحلى شكل أو خلي صحابك يخمنوها قبل انتهاء الوقت.',
        en: 'Draw the secret prompt or challenge friends to guess before the timer runs out.',
      },
      controls: {
        ar: 'اختار اللون وحجم الفرشة والأستيكة والتراجع على لوحة الرسم الخشبية.',
        en: 'Pick colors, brush sizes, eraser, and undo on the wooden artist easel.',
      },
      rules: {
        ar: 'في وضع الصحاب (Pass & Play) اضغط "إخفاء الكلمة" قبل ما تسلم الماوس للي بعدك!',
        en: 'In Pass & Play mode, tap Hide Word before handing the screen to guessers!',
      },
    },
  },
];

export const UI_TEXT = {
  brandName: { ar: 'أركيد الكريسماس', en: 'Christmas Bazaar Arcade' },
  tagline: {
    ar: 'العب، فكّر، واتحدى صحابك في أجمل بازار كريسماس',
    en: 'Play, Solve & Duel Friends in the Christmas Tech Bazaar',
  },
  heroHeadline: {
    ar: 'مغامرة إنقاذ الكريسماس وأحلى ٨ ألعاب للعب الفردي وللصحاب!',
    en: 'Save Christmas & Play 8 Festive Solo and 2-Player Games!',
  },
  heroSub: {
    ar: 'مرحباً بيكم في أركيد قسم التكنولوجيا! ابدأ مغامرة السكيب روم المقفولة مع سانتا وSnowy وريندي، أو تحدى صاحبك على نفس الكيبورد في ألعاب السرعة والهدايا.',
    en: 'Welcome to the Tech Bazaar! Unlock the sealed Escape Room step-by-step with Santa, Snowy & Rendi, or challenge a friend on the same keyboard!',
  },
  navLobby: { ar: 'الألعاب', en: 'Arcade' },
  navLeaderboard: { ar: 'لوحة الأبطال', en: 'Leaderboard' },
  navSession: { ar: 'إدارة الجلسة', en: 'Session' },
  navAudio: { ar: 'الصوت', en: 'Audio' },
  themeDark: { ar: 'وضع ليلي', en: 'Dark Mode' },
  themeLight: { ar: 'وضع نهاري', en: 'Light Mode' },
  playNow: { ar: 'يلا نلعب!', en: 'Play Now!' },
  featuredLabel: { ar: '١. غرفة الهروب الرئيسية (السكيب روم)', en: '1. Main Escape Room Adventure' },
  backToArcade: { ar: 'الرجوع للأركيد', en: 'Back to Arcade' },
  playAgain: { ar: 'العب تاني', en: 'Play Again' },
  startGame: { ar: 'ابدأ التحدي!', en: 'Start Game!' },
  playerLabel: { ar: 'اسمك إيه يا بطل؟', en: 'Player Name' },
  defaultPlayer: { ar: 'بطل البازار', en: 'Bazaar Hero' },
  sessionEndedTitle: { ar: 'انتهى وقت الجلسة!', en: 'Session Time Complete!' },
  sessionEndedDesc: {
    ar: 'شكراً إنك لعبت معانا في بازار الكريسماس! تقدر تسجل نتيجتك أو تبدأ جلسة جديدة للاعب اللي بعدك.',
    en: 'Thanks for playing at the Christmas Tech Bazaar! Ready to reset for the next visitor.',
  },
  resetSession: { ar: 'جلسة جديدة للاعب التالي', en: 'Reset for Next Player' },
  localScoreNotice: {
    ar: 'ملحوظة: لوحة الأبطال محفوظة محلياً على هذا الجهاز فقط.',
    en: 'Note: Leaderboard scores are saved locally in this browser on this computer.',
  },
  soundMusic: { ar: 'موسيقى الكريسماس', en: 'Christmas Music' },
  soundSfx: { ar: 'المؤثرات الصوتية', en: 'Sound Effects' },
  soundMuteAll: { ar: 'كتم كل الأصوات', en: 'Mute All' },
  howToPlay: { ar: 'طريقة اللعب السريعة', en: 'Quick How to Play' },
  objective: { ar: 'الهدف', en: 'Objective' },
  controls: { ar: 'التحكم', en: 'Controls' },
  rules: { ar: 'القواعد', en: 'Rules' },
  saveScore: { ar: 'حفظ النتيجة', en: 'Save Score' },
  scoreSaved: { ar: 'تم الحفظ في لوحة الأبطال! 🎄', en: 'Saved to Leaderboard! 🎄' },
};

export function t(pair: { ar: string; en: string }, lang: Language): string {
  return pair[lang];
}
