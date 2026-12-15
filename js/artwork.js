import { svgIcon } from './icons.js';
import { escapeHtml } from './utils.js';

export const GENERATED_POSTERS = {
  'escape-room': {
    src: './src/assets/images/pixar_escape_village_1797360693114.jpg',
    alt: '3D Pixar Christmas Village Clock Tower Escape Room Puzzle Game',
    accent: '#E4B254',
    icon: 'keyRound',
    coverTitle: { ar: 'لغز ساعة القرية السحرية', en: 'Village Clock Mystery' },
    coverHook: { ar: '٤ غرف مقفولة بالترتيب', en: '4 Sealed Chambers' },
  },
  'escape-train': {
    src: './src/assets/images/pixar_escape_train_1797360693094.jpg',
    alt: '3D Pixar North Pole Express Train Escape Room Game',
    accent: '#63CBE3',
    icon: 'train',
    coverTitle: { ar: 'قطار القطب الشمالي السريع', en: 'North Pole Express' },
    coverHook: { ar: '٤ عربات وألغاز مشوقة', en: '4 Express Cars' },
  },
  'snow-tug': {
    src: './src/assets/images/pixar_snow_tug_1797360694282.jpg',
    alt: '3D Pixar 2-Player Snowball Tug-of-War Game between Santa and Snowman',
    accent: '#EE525F',
    icon: 'users',
    coverTitle: { ar: 'شد الحبل الثلجي VS', en: 'Snowball Tug VS' },
    coverHook: { ar: 'صاحبين على نفس الجهاز', en: '2-Player Clash' },
  },
  'gift-dash': {
    src: './src/assets/images/pixar_gift_dash_1797360695910.jpg',
    alt: '3D Pixar 3-Lane Gift Dash Arcade Racing Game',
    accent: '#32BC89',
    icon: 'users',
    coverTitle: { ar: 'سباق الهدايا السريع', en: 'Gift Dash Sprint' },
    coverHook: { ar: 'التقط الهدايا وابعد عن الفحم', en: '3-Lane Gift Race' },
  },
  'brain-battle': {
    src: './src/assets/images/pixar_brain_battle_1797360695538.jpg',
    alt: '3D Pixar Christmas Quiz Show Buzzers and Sleigh Gift Game',
    accent: '#E4B254',
    icon: 'brain',
    coverTitle: { ar: 'تغليف الهدايا بالذكاء', en: 'Gift Quiz Show' },
    coverHook: { ar: '١٠ أسئلة تشحن زلاجة سانتا', en: '10 Trivia Rounds' },
  },
  'memory-masters': {
    src: './src/assets/images/pixar_memory_masters_v2_1797362795398.jpg',
    alt: '3D Pixar Christmas Memory Vault Game with Cute Floating White Robot and Santa',
    accent: '#32BC89',
    icon: 'gift',
    coverTitle: { ar: 'خزنة الهدايا السحرية', en: 'Memory Gift Vault' },
    coverHook: { ar: 'طابق الكروت وافتح الخزنة', en: '4 Vault Levels' },
  },
  'spot-the-glitch': {
    src: './src/assets/images/pixar_spot_glitch_1797361358885.jpg',
    alt: '3D Pixar Christmas Inspector Hidden Differences Detective Game',
    accent: '#EE525F',
    icon: 'search',
    coverTitle: { ar: 'مفتش الكريسماس', en: 'Holiday Inspector' },
    coverHook: { ar: 'اكشف خدع الأقزام المشاغبين', en: 'Spot All Glitches' },
  },
  'reflex-rush': {
    src: './src/assets/images/pixar_reflex_rush_1797361360145.jpg',
    alt: '3D Pixar Rendi Reindeer Sleigh Speed Boost Game',
    accent: '#63CBE3',
    icon: 'zap',
    coverTitle: { ar: 'انطلاقة الغزالة ريندي', en: "Rendi's Sleigh Boost" },
    coverHook: { ar: 'اشحن بوابات النجوم ١٠٠٪', en: 'Turbo Star Gates' },
  },
  'type-master': {
    src: './src/assets/images/pixar_type_master_v2_1797362798198.jpg',
    alt: '3D Pixar Cute Floating White Robot Typing Santa Wish Letters Telegraph Game',
    accent: '#E4B254',
    icon: 'keyboard',
    coverTitle: { ar: 'تلغراف رسائل سانتا', en: "Santa's Telegraph" },
    coverHook: { ar: 'أرسل أمنيات الأطفال بسرعة', en: 'Speed Typing Run' },
  },
  'draw-guess': {
    src: './src/assets/images/pixar_draw_guess_v2_1797362814358.jpg',
    alt: '3D Pixar Snowman Artist and Cute Floating White Robot Christmas Draw and Guess Studio',
    accent: '#32BC89',
    icon: 'brush',
    coverTitle: { ar: 'مرسم الكريسماس', en: 'Holiday Draw & Guess' },
    coverHook: { ar: 'ارسم وخمّن مع صحابك', en: 'Sketch & Guess' },
  },
};

export function renderGameArtwork(gameId, lang = 'ar', showCoverTitle = true, extraClass = '') {
  const poster = GENERATED_POSTERS[gameId] || GENERATED_POSTERS['escape-room'];
  return `
    <div class="artwork-box ${extraClass}">
      <img src="${poster.src}" alt="${escapeHtml(poster.alt)}" loading="lazy" />
      ${
        showCoverTitle
          ? `
        <div class="artwork-gradient" aria-hidden="true"></div>
        <div class="artwork-overlay">
          <div class="artwork-icon-badge" style="background-color:${poster.accent}">
            ${svgIcon(poster.icon, 16)}
          </div>
          <div class="artwork-text">
            <div class="artwork-title">${escapeHtml(poster.coverTitle[lang])}</div>
            <div class="artwork-hook" style="color:${poster.accent}">${escapeHtml(poster.coverHook[lang])}</div>
          </div>
        </div>
      `
          : ''
      }
    </div>
  `;
}

export function renderHeroDiorama() {
  return `
    <div class="hero-diorama">
      <img
        src="./src/assets/images/pixar_hero_bazaar_cute_1797361357747.jpg"
        alt="3D Pixar style Christmas Toy Arcade Plaza with Cute White Robot, Santa, Snowman, and Reindeer"
      />
      <div class="hero-diorama-shade" aria-hidden="true"></div>
    </div>
  `;
}
