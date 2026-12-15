export type BrainCategory =
  | 'general'
  | 'science'
  | 'technology'
  | 'math'
  | 'logic'
  | 'space';

export type QuestionFormat = 'mcq' | 'tf' | 'odd' | 'pattern' | 'math';

export interface BrainQuestion {
  id: string;
  category: BrainCategory;
  format: QuestionFormat;
  question: { ar: string; en: string };
  options: Array<{ ar: string; en: string }>;
  correctIndex: number;
}

export const BRAIN_CATEGORY_LABELS: Record<BrainCategory, { ar: string; en: string }> = {
  general: { ar: 'معلومات عامة', en: 'General Knowledge' },
  science: { ar: 'العلوم', en: 'Science' },
  technology: { ar: 'التكنولوجيا', en: 'Technology' },
  math: { ar: 'الرياضيات', en: 'Mathematics' },
  logic: { ar: 'المنطق والألغاز', en: 'Logic & Riddles' },
  space: { ar: 'الفضاء والطبيعة', en: 'Space & Nature' },
};

export const BRAIN_QUESTIONS: BrainQuestion[] = [
  // TECHNOLOGY
  {
    id: 't1',
    category: 'technology',
    format: 'mcq',
    question: {
      ar: 'أي جزء في الكمبيوتر يُعتبر "عقل الكمبيوتر" المسؤول عن تنفيذ العمليات؟',
      en: 'Which computer part is known as the "brain" that processes instructions?',
    },
    options: [
      { ar: 'المعالج (CPU)', en: 'The Processor (CPU)' },
      { ar: 'الشاشة', en: 'The Monitor' },
      { ar: 'الماوس', en: 'The Mouse' },
      { ar: 'الطابعة', en: 'The Printer' },
    ],
    correctIndex: 0,
  },
  {
    id: 't2',
    category: 'technology',
    format: 'mcq',
    question: {
      ar: 'اللغة الأساسية اللي بيفهمها الكمبيوتر وتتكون من 0 و 1 اسمها إيه؟',
      en: 'What is the 0-and-1 language that computers understand called?',
    },
    options: [
      { ar: 'النظام الثنائي (Binary)', en: 'Binary Code' },
      { ar: 'الهيروغليفية', en: 'Hieroglyphics' },
      { ar: 'مورس', en: 'Morse Sound' },
      { ar: 'HTML فقط', en: 'HTML Only' },
    ],
    correctIndex: 0,
  },
  {
    id: 't3',
    category: 'technology',
    format: 'tf',
    question: {
      ar: 'صح ولا غلط: ذاكرة RAM بتحتفظ بالملفات للأبد حتى بعد ما تقفل الكهربا عن الكمبيوتر.',
      en: 'True or False: RAM keeps your files permanently even after turning off power.',
    },
    options: [
      { ar: 'صح', en: 'True' },
      { ar: 'غلط', en: 'False' },
    ],
    correctIndex: 1,
  },
  {
    id: 't4',
    category: 'technology',
    format: 'odd',
    question: {
      ar: 'طلّع الكلمة المختلفة: أي واحدة مش متصفح إنترنت؟',
      en: 'Find the Odd One Out: Which of these is NOT a web browser?',
    },
    options: [
      { ar: 'Google Chrome', en: 'Google Chrome' },
      { ar: 'Mozilla Firefox', en: 'Mozilla Firefox' },
      { ar: 'Microsoft Excel', en: 'Microsoft Excel' },
      { ar: 'Safari', en: 'Safari' },
    ],
    correctIndex: 2,
  },
  {
    id: 't5',
    category: 'technology',
    format: 'mcq',
    question: {
      ar: 'كم بايت (Byte) في الكيلوبايت الواحد (تقريباً في نظام الحوسبة الثنائي)؟',
      en: 'How many bytes are in 1 Kilobyte (binary standard)?',
    },
    options: [
      { ar: '100', en: '100' },
      { ar: '512', en: '512' },
      { ar: '1024', en: '1024' },
      { ar: '2048', en: '2048' },
    ],
    correctIndex: 2,
  },

  // SCIENCE
  {
    id: 's1',
    category: 'science',
    format: 'mcq',
    question: {
      ar: 'الماء بيتكون من اتحاد ذرتين هيدروجين مع ذرة واحدة من إيه؟',
      en: 'Water (H2O) is made of two Hydrogen atoms and one atom of what?',
    },
    options: [
      { ar: 'الأكسجين', en: 'Oxygen' },
      { ar: 'النيتروجين', en: 'Nitrogen' },
      { ar: 'الحديد', en: 'Iron' },
      { ar: 'الكربون', en: 'Carbon' },
    ],
    correctIndex: 0,
  },
  {
    id: 's2',
    category: 'science',
    format: 'tf',
    question: {
      ar: 'صح ولا غلط: الصوت بيسافر أسرع من الضوء.',
      en: 'True or False: Sound travels faster than light.',
    },
    options: [
      { ar: 'صح', en: 'True' },
      { ar: 'غلط', en: 'False' },
    ],
    correctIndex: 1,
  },
  {
    id: 's3',
    category: 'science',
    format: 'mcq',
    question: {
      ar: 'عند درجة حرارة كام درجة مئوية بيتجمد الميه النقية ويبقى تلج؟',
      en: 'At what Celsius temperature does pure water freeze into ice?',
    },
    options: [
      { ar: '0° C', en: '0° C' },
      { ar: '10° C', en: '10° C' },
      { ar: '50° C', en: '50° C' },
      { ar: '100° C', en: '100° C' },
    ],
    correctIndex: 0,
  },
  {
    id: 's4',
    category: 'science',
    format: 'mcq',
    question: {
      ar: 'العملية اللي النبات بيصنع بيها غذاءه من ضوء الشمس اسمها إيه؟',
      en: 'What process do plants use to make food from sunlight?',
    },
    options: [
      { ar: 'البناء الضوئي', en: 'Photosynthesis' },
      { ar: 'التبخر', en: 'Evaporation' },
      { ar: 'التكثيف', en: 'Condensation' },
      { ar: 'المغناطيسية', en: 'Magnetism' },
    ],
    correctIndex: 0,
  },

  // SPACE & NATURE
  {
    id: 'sp1',
    category: 'space',
    format: 'mcq',
    question: {
      ar: 'إيه هو أكبر كوكب في مجموعتنا الشمسية؟',
      en: 'Which is the largest planet in our Solar System?',
    },
    options: [
      { ar: 'الأرض', en: 'Earth' },
      { ar: 'المشتري', en: 'Jupiter' },
      { ar: 'المريخ', en: 'Mars' },
      { ar: 'عطارد', en: 'Mercury' },
    ],
    correctIndex: 1,
  },
  {
    id: 'sp2',
    category: 'space',
    format: 'mcq',
    question: {
      ar: 'أي كوكب مشهور بالحلقات الكبيرة الجميلة اللي حواليه؟',
      en: 'Which planet is famous for its bright, wide icy rings?',
    },
    options: [
      { ar: 'زحل', en: 'Saturn' },
      { ar: 'الزهرة', en: 'Venus' },
      { ar: 'المريخ', en: 'Mars' },
      { ar: 'عطارد', en: 'Mercury' },
    ],
    correctIndex: 0,
  },
  {
    id: 'sp3',
    category: 'space',
    format: 'odd',
    question: {
      ar: 'طلّع المختلف: أي واحد فيهم نجم مش كوكب؟',
      en: 'Odd One Out: Which of these is a star, not a planet?',
    },
    options: [
      { ar: 'المريخ', en: 'Mars' },
      { ar: 'الشمس', en: 'The Sun' },
      { ar: 'نبتون', en: 'Neptune' },
      { ar: 'الزهرة', en: 'Venus' },
    ],
    correctIndex: 1,
  },
  {
    id: 'sp4',
    category: 'space',
    format: 'mcq',
    question: {
      ar: 'موطن الدب القطبي فين على كوكب الأرض؟',
      en: 'Where do polar bears naturally live?',
    },
    options: [
      { ar: 'القطب الشمالي (Arctic)', en: 'The Arctic (North Pole region)' },
      { ar: 'الصحراء الكبرى', en: 'Sahara Desert' },
      { ar: 'غابات الأمازون', en: 'Amazon Rainforest' },
      { ar: 'القارة القطبية الجنوبية فقط', en: 'Antarctica only' },
    ],
    correctIndex: 0,
  },

  // MATHEMATICS
  {
    id: 'm1',
    category: 'math',
    format: 'math',
    question: {
      ar: 'حساب سريع: لو ورشة سانتا بتجهز 8 هدايا كل ساعة، في 6 ساعات هتجهز كام هدية؟',
      en: 'Quick Math: If Santa’s workshop wraps 8 gifts per hour, how many in 6 hours?',
    },
    options: [
      { ar: '42', en: '42' },
      { ar: '48', en: '48' },
      { ar: '54', en: '54' },
      { ar: '56', en: '56' },
    ],
    correctIndex: 1,
  },
  {
    id: 'm2',
    category: 'math',
    format: 'pattern',
    question: {
      ar: 'كمّل النمط: 2 ، 4 ، 8 ، 16 ، ... الرقم اللي جاي كام؟',
      en: 'Complete the pattern: 2, 4, 8, 16, ... What comes next?',
    },
    options: [
      { ar: '24', en: '24' },
      { ar: '30', en: '30' },
      { ar: '32', en: '32' },
      { ar: '36', en: '36' },
    ],
    correctIndex: 2,
  },
  {
    id: 'm3',
    category: 'math',
    format: 'math',
    question: {
      ar: 'كم ضلع للشكل السداسي (Hexagon) زي نجمة الثلج؟',
      en: 'How many sides does a hexagon (like a snowflake core) have?',
    },
    options: [
      { ar: '5', en: '5' },
      { ar: '6', en: '6' },
      { ar: '7', en: '7' },
      { ar: '8', en: '8' },
    ],
    correctIndex: 1,
  },
  {
    id: 'm4',
    category: 'math',
    format: 'math',
    question: {
      ar: 'حساب سريع: 125 + 75 - 50 = كام؟',
      en: 'Quick Math: 125 + 75 - 50 = ?',
    },
    options: [
      { ar: '140', en: '140' },
      { ar: '150', en: '150' },
      { ar: '160', en: '160' },
      { ar: '175', en: '175' },
    ],
    correctIndex: 1,
  },

  // LOGIC & RIDDLES
  {
    id: 'l1',
    category: 'logic',
    format: 'mcq',
    question: {
      ar: 'فزورة: حاجة عندها عقارب بس مش بتتألم، ووشها عليه أرقام، تبقى إيه؟',
      en: 'Riddle: What has hands and a face, yet cannot hold anything?',
    },
    options: [
      { ar: 'الساعة', en: 'A Clock' },
      { ar: 'الكمبيوتر', en: 'A Computer' },
      { ar: 'الشجرة', en: 'A Tree' },
      { ar: 'الهدية', en: 'A Gift' },
    ],
    correctIndex: 0,
  },
  {
    id: 'l2',
    category: 'logic',
    format: 'pattern',
    question: {
      ar: 'لو النهارده الثلاثاء، بعد 10 أيام هيكون يوم إيه؟',
      en: 'If today is Tuesday, what day will it be 10 days from now?',
    },
    options: [
      { ar: 'الخميس', en: 'Thursday' },
      { ar: 'الجمعة', en: 'Friday' },
      { ar: 'السبت', en: 'Saturday' },
      { ar: 'الأحد', en: 'Sunday' },
    ],
    correctIndex: 1,
  },
  {
    id: 'l3',
    category: 'logic',
    format: 'odd',
    question: {
      ar: 'طلّع المختلف: أي شكل من دول مش شكل ثلاثي الأبعاد (3D)؟',
      en: 'Odd One Out: Which shape is 2D rather than 3D?',
    },
    options: [
      { ar: 'مكعب', en: 'Cube' },
      { ar: 'كرة', en: 'Sphere' },
      { ar: 'مربع', en: 'Square' },
      { ar: 'هرم', en: 'Pyramid' },
    ],
    correctIndex: 2,
  },
  {
    id: 'l4',
    category: 'logic',
    format: 'mcq',
    question: {
      ar: 'في سباق، لو عدّيت الشخص اللي في المركز التاني، يبقى أنت دلوقتي في المركز الكام؟',
      en: 'In a race, if you overtake the person in 2nd place, what place are you in?',
    },
    options: [
      { ar: 'الأول', en: '1st Place' },
      { ar: 'التاني', en: '2nd Place' },
      { ar: 'التالت', en: '3rd Place' },
      { ar: 'الرابع', en: '4th Place' },
    ],
    correctIndex: 1,
  },

  // GENERAL KNOWLEDGE
  {
    id: 'g1',
    category: 'general',
    format: 'mcq',
    question: {
      ar: 'أي قارة فيها أكبر عدد من الدول في العالم؟',
      en: 'Which continent has the largest number of countries?',
    },
    options: [
      { ar: 'أوروبا', en: 'Europe' },
      { ar: 'إفريقيا', en: 'Africa' },
      { ar: 'أمريكا الجنوبية', en: 'South America' },
      { ar: 'أستراليا', en: 'Australia' },
    ],
    correctIndex: 1,
  },
  {
    id: 'g2',
    category: 'general',
    format: 'tf',
    question: {
      ar: 'صح ولا غلط: نهر النيل هو أطول نهر في قارة إفريقيا.',
      en: 'True or False: The Nile River is the longest river in Africa.',
    },
    options: [
      { ar: 'صح', en: 'True' },
      { ar: 'غلط', en: 'False' },
    ],
    correctIndex: 0,
  },
  {
    id: 'g3',
    category: 'general',
    format: 'mcq',
    question: {
      ar: 'الألوان الأساسية في الشاشات (RGB) هي الأحمر والأخضر وإيه؟',
      en: 'In digital screens (RGB), the three primary colors are Red, Green, and what?',
    },
    options: [
      { ar: 'الأزرق', en: 'Blue' },
      { ar: 'الأصفر', en: 'Yellow' },
      { ar: 'البنفسجي', en: 'Purple' },
      { ar: 'البرتقالي', en: 'Orange' },
    ],
    correctIndex: 0,
  },
];
