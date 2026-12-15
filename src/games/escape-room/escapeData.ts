import { Language } from '../../types/arcade';

export type LocationId = 'village' | 'workshop' | 'kitchen' | 'clocktower';

export interface ClueItem {
  id: string;
  name: { ar: string; en: string };
  desc: { ar: string; en: string };
  kind: 'note' | 'fragment' | 'tool';
  symbol: 'star' | 'gear' | 'heart' | 'crystal' | 'scroll' | 'key';
}

export const ESCAPE_ITEMS: Record<string, ClueItem> = {
  tree_brass_key: {
    id: 'tree_brass_key',
    name: { ar: 'مفتاح صندوق الشجرة', en: 'Brass Tree-Box Key' },
    desc: {
      ar: 'مفتاح نحاسي لقيته جوا صندوق الهدية! بيفتح لوحة تحكم أنوار شجرة الكريسماس.',
      en: 'A shiny brass key from the gift box! Unlocks the Village Tree Light Control Box.',
    },
    kind: 'tool',
    symbol: 'key',
  },
  garland_note: {
    id: 'garland_note',
    name: { ar: 'بوستر ألوان الزينة', en: 'Garland Color Poster' },
    desc: {
      ar: 'ترتيب اللمبات من الشمال لليمين: نجمة دهبي ← جرس أحمر ← تلجة لبني ← شجرة خضرا.',
      en: 'Bulb order left to right: Gold Star → Red Bell → Sky Snowflake → Pine Green.',
    },
    kind: 'note',
    symbol: 'scroll',
  },
  frag_village: {
    id: 'frag_village',
    name: { ar: 'قطعة ١: نجمة القرية', en: 'Fragment 1: Village Star' },
    desc: {
      ar: 'نجمة دهبية منقوش عليها الساعة ١٢ (فوق). أول قطعة من مفتاح الساعة!',
      en: 'A golden star engraved with 12 o’clock (Top). First piece of the Christmas Clock Key!',
    },
    kind: 'fragment',
    symbol: 'star',
  },
  blueprint_note: {
    id: 'blueprint_note',
    name: { ar: 'مخطط عدّ الألعاب', en: 'Workshop Shelf Clue' },
    desc: {
      ar: 'كود خزنة بطارية Jingle = (عدد الهدايا الحمرا على الرف) - (عدد النجوم الدهبي) - (عدد التروس النحاسية)!',
      en: 'Battery Vault Code = (Red Gifts on shelf) - (Golden Stars) - (Brass Gears)!',
    },
    kind: 'note',
    symbol: 'scroll',
  },
  jingle_battery: {
    id: 'jingle_battery',
    name: { ar: 'قلب طاقة Jingle', en: 'Jingle’s Heart Battery' },
    desc: {
      ar: 'البطارية السحرية اللي بتشغّل الروبوت Jingle وخط إنتاج الألعاب!',
      en: 'The glowing power core that wakes Jingle and powers the toy conveyor!',
    },
    kind: 'tool',
    symbol: 'heart',
  },
  frag_workshop: {
    id: 'frag_workshop',
    name: { ar: 'قطعة ٢: ترس الورشة', en: 'Fragment 2: Workshop Gear' },
    desc: {
      ar: 'ترس نحاسي منقوش عليه الساعة ٣ (يمين). Jingle إداهولك لما الورشة اشتغلت!',
      en: 'A brass gear marked 3 o’clock (Right). Jingle handed it over when the belt started!',
    },
    kind: 'fragment',
    symbol: 'gear',
  },
  secret_spice_note: {
    id: 'secret_spice_note',
    name: { ar: 'ملاحظة حرارة الفرن', en: 'Oven Temp Note' },
    desc: {
      ar: 'سانتا كاتب: "المكون الرابع السري هو اليانسون النجمي ⭐، واضبط الفرن على ١٨٠ درجة!"',
      en: 'Santa wrote: "The 4th secret spice is Star Anise ⭐, and set the oven dial to 180°!"',
    },
    kind: 'note',
    symbol: 'scroll',
  },
  frag_kitchen: {
    id: 'frag_kitchen',
    name: { ar: 'قطعة ٣: قلب المطبخ', en: 'Fragment 3: Kitchen Heart' },
    desc: {
      ar: 'قلب بسكوت دهبي منقوش عليه الساعة ٦ (تحت). ريحته قرفة وعسل!',
      en: 'A golden gingerbread heart marked 6 o’clock (Bottom). Smells like warm cinnamon!',
    },
    kind: 'fragment',
    symbol: 'heart',
  },
  frag_tower: {
    id: 'frag_tower',
    name: { ar: 'قطعة ٤: بلورة البرج', en: 'Fragment 4: Tower Crystal' },
    desc: {
      ar: 'بلورة تلج منقوش عليها الساعة ٩ (شمال). لقيتها في خزنة برج الساعة!',
      en: 'An icy blue crystal marked 9 o’clock (Left). Found inside the tower alcove!',
    },
    kind: 'fragment',
    symbol: 'crystal',
  },
};

export interface PuzzleHints {
  h1: { ar: string; en: string };
  h2: { ar: string; en: string };
  h3: { ar: string; en: string };
}

export const LOCATION_HINTS: Record<LocationId, PuzzleHints> = {
  village: {
    h1: {
      ar: 'افتح صندوق الهدية الأحمر جنب الشجرة عشان تلاقي المفتاح النحاسي، وشوف ورقة عمود النور!',
      en: 'Open the red Gift Box next to the tree to find the Brass Key, and check the Lantern Note!',
    },
    h2: {
      ar: 'بعد ما تاخد المفتاح والورقة، افتح لوحة تحكم الأنوار تحت الشجرة عشان تظبط ألوان اللمبات.',
      en: 'Once you have the Brass Key and Note, open the Tree Light Box to set the bulb colors.',
    },
    h3: {
      ar: 'ظبط اللمبات الأربعة من الشمال لليمين: دهبي، أحمر، لبني، أخضر!',
      en: 'Cycle the 4 bulbs left to right to: Gold, Red, Cyan, Green!',
    },
  },
  workshop: {
    h1: {
      ar: 'بص على الرف اللي فوق خط الإنتاج وعدّ الهدايا الحمرا والنجوم والتروس، أو افحص مخطط الترابيزة!',
      en: 'Count the Red Gifts, Gold Star, and Brass Gears on the wall shelf — or check the Blueprint!',
    },
    h2: {
      ar: 'افتح لوحة تشغيل المكنة ودخّل الكود المكون من ٣ أرقام: (الهدايا الحمرا، النجمة، التروس).',
      en: 'Open the Machine Panel and enter the 3-digit shelf code to unlock Jingle’s Heart Battery!',
    },
    h3: {
      ar: 'الكود على الرف هو ٣ - ١ - ٢ (٣ هدايا حمرا، ١ نجمة دهبي، ٢ ترس نحاس)! وبعدين فرّز الألعاب في صناديقها.',
      en: 'The shelf code is 3 - 1 - 2 (3 Red Gifts, 1 Gold Star, 2 Gears)! Then match each toy to its crate.',
    },
  },
  kitchen: {
    h1: {
      ar: 'اقرأ كتاب الوصفات على الترابيزة وشوف الورقة الصفرا المعلقة على باب الفرن!',
      en: 'Read the Recipe Book on the counter and check the yellow note on the oven door!',
    },
    h2: {
      ar: 'في طبق العجن السحري، حط المكونات بالترتيب وما تنساش تظبط مؤشر حرارة الفرن.',
      en: 'In the Mixing Bowl, add the 4 spices in order AND set the oven temperature dial!',
    },
    h3: {
      ar: 'الترتيب: ١- عسل، ٢- زنجبيل، ٣- قرفة، ٤- يانسون نجمي — وحرارة الفرن ١٨٠°!',
      en: 'Order: 1. Honey, 2. Ginger, 3. Cinnamon, 4. Star Anise — with oven dial at 180°!',
    },
  },
  clocktower: {
    h1: {
      ar: 'خد البلورة الرابعة من خزنة البلورة على اليمين واقرأ اللوحة النحاسية الأول.',
      en: 'Pick up the 4th fragment from the Crystal Alcove on the right and read the Brass Plaque.',
    },
    h2: {
      ar: 'جوا لوحة الساعة السحرية: ركّب الـ ٤ قطع، لف التروس التلاتة لحد ما أسهمها تبص لفوق ⬆️، وظبط الساعة!',
      en: 'In the Clock Panel: slot all 4 fragments, rotate the 3 brass gears until arrows point UP ⬆️, and set 12:00!',
    },
    h3: {
      ar: '١٢=نجمة، ٣=ترس، ٦=قلب، ٩=بلورة · كل التروس تشاور لفوق ⬆️ · الساعة ١٢:٠٠!',
      en: '12=Star, 3=Gear, 6=Heart, 9=Crystal · All 3 gears pointing UP ⬆️ · Time 12:00!',
    },
  },
};

export const STAGE_CELEBRATIONS: Record<
  'village' | 'workshop' | 'kitchen',
  {
    nextLoc: LocationId;
    title: { ar: string; en: string };
    praise: { ar: string; en: string };
    nextPreview: { ar: string; en: string };
    fragmentId: string;
  }
> = {
  village: {
    nextLoc: 'workshop',
    title: { ar: 'عاش يا بطل! نورت ساحة القرية كلها! ✨', en: 'Bravo Hero! Village Square Shines Bright! ✨' },
    praise: {
      ar: 'الأنوار السحرية اشتغلت وخدنا القطعة الأولى (نجمة القرية)! باب ورشة سانتا اتفتحلك دلوقتي!',
      en: 'The festive lights roared to life and you claimed Fragment 1! Santa’s Toy Workshop just unlocked!',
    },
    nextPreview: { ar: 'المرحلة الجاية: ٢. ورشة سانتا السرية 🎁', en: 'Next Room: 2. Santa’s Toy Workshop 🎁' },
    fragmentId: 'frag_village',
  },
  workshop: {
    nextLoc: 'kitchen',
    title: { ar: 'أسطوري! الورشة والروبوت Jingle اشتغلوا! ⚙️', en: 'Legendary! Jingle & The Toy Belt Are Back! ⚙️' },
    praise: {
      ar: 'فرزت الهدايا بذكاء وخدنا القطعة التانية (ترس الورشة)! ريحة البسكوت الدافي فتحت باب المطبخ!',
      en: 'Genius toy sorting earned Fragment 2! Warm cinnamon scents just unlocked the Gingerbread Kitchen!',
    },
    nextPreview: { ar: 'المرحلة الجاية: ٣. مطبخ البسكوت السحري 🍪', en: 'Next Room: 3. Gingerbread Kitchen 🍪' },
    fragmentId: 'frag_workshop',
  },
  kitchen: {
    nextLoc: 'clocktower',
    title: { ar: 'شيف عبقري! البسكوت السحري جاهز! 🍪', en: 'Master Baker! Magic Gingerbread Complete! 🍪' },
    praise: {
      ar: 'القطعة التالتة (قلب المطبخ) معاك دلوقتي! الباب الذهبي لبرج الساعة السحرية اتفتح أخيراً!',
      en: 'Fragment 3 is yours! The golden doors of the final Magical Clock Tower just swung open!',
    },
    nextPreview: { ar: 'المرحلة الأخيرة: ٤. برج الساعة السحرية 🕰️', en: 'Final Chamber: 4. Magical Clock Tower 🕰️' },
    fragmentId: 'frag_kitchen',
  },
};

export const ESCAPE_TEXT = {
  title: { ar: 'مهمة إنقاذ الكريسماس', en: 'Christmas Mission' },
  subtitle: { ar: 'غرفة الهروب السحرية (٤ مراحل مقفولة)', en: 'The Lost Christmas Magic (4 Sealed Chambers)' },
  introQuote: {
    ar: '«يا صديقي البطل، ساعة الكريسماس السحرية وقفت والأبواب الأربعة اتقفلت! لازم تفتح كل غرفة بالذكاء عشان تجمع القطع الأربعة قبل منتصف الليل!»',
    en: '“Hero! The Magical Christmas Clock stopped and all 4 chambers are sealed! Unlock each room step by step to gather all 4 fragments before midnight!”',
  },
  joinTeam: { ar: 'ابدأ المغامرة من الغرفة الأولى 🚀', en: 'Start Escape Room (Chamber 1) 🚀' },
  clueBag: { ar: 'شنطة الأدلة', en: 'Clue Bag' },
  journal: { ar: 'دفتر المهمات', en: 'Mission Journal' },
  needHint: { ar: 'محتاج مساعدة؟', en: 'Need a Hint?' },
  villageMap: { ar: 'خريطة الغرف', en: 'Rooms Map' },
  savedTitle: { ar: 'أنت أنقذت الكريسماس!', en: 'YOU SAVED CHRISTMAS!' },
  savedSub: {
    ar: 'بذكائك وروحك الجميلة مع سانتا وSnowy وJingle، الساعة السحرية رجعت تدق والأنوار نورت القرية كلها!',
    en: 'Thanks to your clever thinking with Santa, Snowy, and Jingle, the Magic Clock ticks again and the whole village shines!',
  },
  certificateTitle: { ar: 'شهادة بطل الكريسماس الرسمية', en: 'OFFICIAL CHRISTMAS HERO CERTIFICATE' },
  awardedTo: { ar: 'تُمنح بكل فخر إلى البطل', en: 'Proudly awarded to Hero' },
};

export function et(pair: { ar: string; en: string }, lang: Language): string {
  return pair[lang];
}
