export type TrainCabinId = 'ticketbooth' | 'boiler' | 'cargo' | 'locomotive';

export interface TrainClueItem {
  id: string;
  name: { ar: string; en: string };
  desc: { ar: string; en: string };
  kind: 'note' | 'seal' | 'tool';
  symbol: 'ticket' | 'gear' | 'parcel' | 'compass' | 'scroll' | 'whistle';
}

export const TRAIN_ITEMS: Record<string, TrainClueItem> = {
  conductor_whistle: {
    id: 'conductor_whistle',
    name: { ar: 'صافرة الكمسري النحاسية', en: 'Conductor’s Brass Whistle' },
    desc: {
      ar: 'لقيتها جوا شنطة السفر الحمرا! بتفتح صندوق إشارات رصيف المحطة.',
      en: 'Found inside the red luggage trunk! Unlocks the Platform Signal Box.',
    },
    kind: 'tool',
    symbol: 'whistle',
  },
  schedule_note: {
    id: 'schedule_note',
    name: { ar: 'جدول رحلات القطار', en: 'Express Departure Board' },
    desc: {
      ar: 'ترتيب إشارات الانطلاق من الشمال لليمين: أحمر ← دهبي ← أخضر ← أزرق ثلجي.',
      en: 'Signal lamp order left to right: Crimson → Gold → Pine Green → Frost Blue.',
    },
    kind: 'note',
    symbol: 'scroll',
  },
  train_seal_1: {
    id: 'train_seal_1',
    name: { ar: 'ختم ١: تذكرة الانطلاق', en: 'Seal 1: Golden Ticket' },
    desc: {
      ar: 'تذكرة قطار دهبية مكتوب عليها رقم ١ (المحطة الأولى)!',
      en: 'Golden Express Ticket engraved #1 (Ticket Booth).',
    },
    kind: 'seal',
    symbol: 'ticket',
  },
  boiler_blueprint: {
    id: 'boiler_blueprint',
    name: { ar: 'خريطة ضغط الغلاية', en: 'Boiler Valve Blueprint' },
    desc: {
      ar: 'كود قفل الفحم = (عدد الجواريف الحمرا على الحائط) - (عدد الصمامات الدهبي) - (عدد عدادات الضغط)!',
      en: 'Coal Lock Code = (Red Shovels on wall) - (Brass Valves) - (Pressure Gauges)!',
    },
    kind: 'note',
    symbol: 'scroll',
  },
  ember_core: {
    id: 'ember_core',
    name: { ar: 'جمرة الطاقة السحرية', en: 'Magic Ember Core' },
    desc: {
      ar: 'شعلة دافية بتشغّل المحرك البخاري لعربة الكريسماس!',
      en: 'Glowing ember core that powers up the North Pole steam engine!',
    },
    kind: 'tool',
    symbol: 'gear',
  },
  train_seal_2: {
    id: 'train_seal_2',
    name: { ar: 'ختم ٢: صمام البخار', en: 'Seal 2: Steam Brass Seal' },
    desc: {
      ar: 'ختم نحاسي عليه رمز البخار رقم ٢!',
      en: 'Brass Steam Crest engraved #2.',
    },
    kind: 'seal',
    symbol: 'gear',
  },
  cargo_manifest: {
    id: 'cargo_manifest',
    name: { ar: 'قائمة شحن الهدايا', en: 'Santa’s Cargo Manifest' },
    desc: {
      ar: 'صندوق الساعة 🕰️ ← القاهرة · صندوق القطار 🚂 ← لندن · صندوق النجمة ⭐ ← القطب الشمالي! واضبط تدفئة العربة على ٧٥°.',
      en: 'Watch Box 🕰️ → Cairo · Train Box 🚂 → London · Star Box ⭐ → North Pole! Set cabin heater to 75°.',
    },
    kind: 'note',
    symbol: 'scroll',
  },
  train_seal_3: {
    id: 'train_seal_3',
    name: { ar: 'ختم ٣: طرد البريد الذهبي', en: 'Seal 3: Golden Parcel' },
    desc: {
      ar: 'ختم البريد السريع رقم ٣!',
      en: 'Golden Express Parcel Seal #3.',
    },
    kind: 'seal',
    symbol: 'parcel',
  },
  train_seal_4: {
    id: 'train_seal_4',
    name: { ar: 'ختم ٤: بوصلة الشفق', en: 'Seal 4: Aurora Compass' },
    desc: {
      ar: 'الختم الرابع والأخير لقمرة القيادة! لقيته على مكتب السائق.',
      en: 'The 4th and final Express Seal from the engineer’s desk!',
    },
    kind: 'seal',
    symbol: 'compass',
  },
};

export const TRAIN_HINTS: Record<
  TrainCabinId,
  { h1: { ar: string; en: string }; h2: { ar: string; en: string }; h3: { ar: string; en: string } }
> = {
  ticketbooth: {
    h1: {
      ar: 'افتح شنطة السفر الحمرا عشان تاخد الصافرة، واقرأ لوحة جدول الرحلات على الحيط.',
      en: 'Open the red Luggage Trunk for the Whistle, and read the Departure Board on the wall.',
    },
    h2: {
      ar: 'استخدم الصافرة لفتح لوحة الإشارات اليمين وظبط اللمبات الأربعة بالترتيب.',
      en: 'Use the Whistle on the right Signal Panel and set the 4 signal lamps in order.',
    },
    h3: {
      ar: 'الترتيب من الشمال لليمين: أحمر، دهبي، أخضر، أزرق ثلجي!',
      en: 'Set lamps left to right: Crimson, Gold, Pine Green, Frost Blue!',
    },
  },
  boiler: {
    h1: {
      ar: 'عدّ الجواريف الحمرا والصمامات والعدادات على حيط العربة، وشوف الخريطة على الترابيزة.',
      en: 'Count the Red Shovels, Brass Valves, and Pressure Gauges on the boiler wall!',
    },
    h2: {
      ar: 'افتح خزنة الفحم بالكود المكون من ٣ أرقام: (٤ جواريف، ٢ صمام، ٣ عدادات) ثم شغّل صمامات البخار.',
      en: 'Unlock the Coal Hatch with 4 - 2 - 3, take the Ember Core, then pull the 3 steam levers in order.',
    },
    h3: {
      ar: 'الكود هو ٤ - ٢ - ٣! بعد ما تاخد الجمرة، شغّل البخار بالترتيب: ١- منخفض، ٢- متوسط، ٣- أقصى قوة!',
      en: 'Code is 4 - 2 - 3! Then pull steam levers in order: 1. Low, 2. Medium, 3. Full Steam!',
    },
  },
  cargo: {
    h1: {
      ar: 'اقرأ ورقة قائمة الشحن الحمرا على الترابيزة الأول قبل فرز الصناديق.',
      en: 'Read Santa’s Cargo Manifest note on the wooden desk before sorting crates.',
    },
    h2: {
      ar: 'وصل كل طرد بالمدينة الصح (القاهرة، لندن، القطب) وما تنساش تدفئة العربة.',
      en: 'Match all 3 parcel boxes to their cities AND set the heater dial to 75°.',
    },
    h3: {
      ar: 'الساعة للقاهرة · القطار للندن · النجمة للقطب الشمالي · التدفئة على ٧٥°!',
      en: 'Watch → Cairo · Train → London · Star → North Pole · Heater Dial = 75°!',
    },
  },
  locomotive: {
    h1: {
      ar: 'خد البوصلة الرابعة من درج مكتب السائق الأول عشان يكتمل معاك ٤ أختام.',
      en: 'Pick up the 4th Aurora Compass seal from the Engineer’s Desk first.',
    },
    h2: {
      ar: 'جوا لوحة القيادة: ركّب الـ ٤ أختام، لف المحولات التلاتة لفوق ⬆️، ووصل السرعة لـ ١٠٠٪!',
      en: 'In the Master Console: slot all 4 seals, turn all 3 switches UP ⬆️, and push Throttle to 100%!',
    },
    h3: {
      ar: '١=تذكرة، ٢=صمام، ٣=طرد، ٤=بوصلة · كل المحولات لفوق ⬆️ · السرعة ١٠٠٪!',
      en: '1=Ticket, 2=Steam, 3=Parcel, 4=Compass · All 3 switches UP ⬆️ · Throttle 100%!',
    },
  },
};

export const TRAIN_CELEBRATIONS: Record<
  'ticketbooth' | 'boiler' | 'cargo',
  {
    nextCabin: TrainCabinId;
    title: { ar: string; en: string };
    praise: { ar: string; en: string };
    nextPreview: { ar: string; en: string };
  }
> = {
  ticketbooth: {
    nextCabin: 'boiler',
    title: { ar: 'عاش يا بطل! إشارات المحطة نورت! 🚂', en: 'Bravo Hero! Station Signals Clear! 🚂' },
    praise: {
      ar: 'أخدت ختم التذكرة الذهبية الأول! باب عربة المحرك البخاري اتفتحلك دلوقتي!',
      en: 'You claimed the Golden Ticket Seal! The Steam Boiler Car door just slid open!',
    },
    nextPreview: { ar: 'العربة الجاية: ٢. عربة المحرك البخاري 🔥', en: 'Next Car: 2. Steam Boiler Car 🔥' },
  },
  boiler: {
    nextCabin: 'cargo',
    title: { ar: 'ممتاز! المحرك البخاري بيزأر بالطاقة! ⚙️', en: 'Awesome! Steam Engine Roaring! ⚙️' },
    praise: {
      ar: 'البخار اشتغل وأخدت ختم الصمام الثاني! يلا على عربة شحن الهدايا!',
      en: 'Full steam pressure restored and Seal #2 earned! Entering the Gift Cargo Vault!',
    },
    nextPreview: { ar: 'العربة الجاية: ٣. عربة شحن الهدايا 🎁', en: 'Next Car: 3. Gift Cargo Vault 🎁' },
  },
  cargo: {
    nextCabin: 'locomotive',
    title: { ar: 'رائع! كل طرود الهدايا اترتبت بأمان! 📦', en: 'Superb! Every Parcel Safely Loaded! 📦' },
    praise: {
      ar: 'معاك ٣ أختام دلوقتي! الباب الذهبي لقمرة القيادة السحرية اتفتح أخيراً!',
      en: '3 Express Seals collected! The golden doors to the Aurora Locomotive Cab are open!',
    },
    nextPreview: { ar: 'العربة الأخيرة: ٤. قمرة القيادة السحرية ✨', en: 'Final Car: 4. Aurora Locomotive Cab ✨' },
  },
};
