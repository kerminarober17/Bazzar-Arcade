import React, { useState } from 'react';
import {
  Brain,
  Brush,
  Compass,
  Gift,
  KeyRound,
  Keyboard,
  Search,
  Sparkles,
  TrainFront,
  Users,
  Zap,
} from 'lucide-react';
import { GameId, Language } from '../../types/arcade';

export type ArtworkId = GameId | 'escape-train';

interface PosterConfig {
  src: string;
  alt: string;
  accent: string;
  coverTitle: { ar: string; en: string };
  coverHook: { ar: string; en: string };
}

const GENERATED_POSTERS: Record<ArtworkId, PosterConfig> = {
  'escape-room': {
    src: '/src/assets/images/pixar_escape_village_1797360693114.jpg',
    alt: '3D Pixar Christmas Village Clock Tower Escape Room Puzzle Game',
    accent: '#E4B254',
    coverTitle: { ar: 'لغز ساعة القرية السحرية', en: 'Village Clock Mystery' },
    coverHook: { ar: '٤ غرف مقفولة بالترتيب', en: '4 Sealed Chambers' },
  },
  'escape-train': {
    src: '/src/assets/images/pixar_escape_train_1797360693094.jpg',
    alt: '3D Pixar North Pole Express Train Escape Room Game',
    accent: '#63CBE3',
    coverTitle: { ar: 'قطار القطب الشمالي السريع', en: 'North Pole Express' },
    coverHook: { ar: '٤ عربات وألغاز مشوقة', en: '4 Express Cars' },
  },
  'snow-tug': {
    src: '/src/assets/images/pixar_snow_tug_1797360694282.jpg',
    alt: '3D Pixar 2-Player Snowball Tug-of-War Game between Santa and Snowman',
    accent: '#EE525F',
    coverTitle: { ar: 'شد الحبل الثلجي VS', en: 'Snowball Tug VS' },
    coverHook: { ar: 'صاحبين على نفس الجهاز', en: '2-Player Clash' },
  },
  'gift-dash': {
    src: '/src/assets/images/pixar_gift_dash_1797360695910.jpg',
    alt: '3D Pixar 3-Lane Gift Dash Arcade Racing Game',
    accent: '#32BC89',
    coverTitle: { ar: 'سباق الهدايا السريع', en: 'Gift Dash Sprint' },
    coverHook: { ar: 'التقط الهدايا وابعد عن الفحم', en: '3-Lane Gift Race' },
  },
  'brain-battle': {
    src: '/src/assets/images/pixar_brain_battle_1797360695538.jpg',
    alt: '3D Pixar Christmas Quiz Show Buzzers and Sleigh Gift Game',
    accent: '#E4B254',
    coverTitle: { ar: 'تغليف الهدايا بالذكاء', en: 'Gift Quiz Show' },
    coverHook: { ar: '١٠ أسئلة تشحن زلاجة سانتا', en: '10 Trivia Rounds' },
  },
  'memory-masters': {
    src: '/src/assets/images/pixar_memory_masters_v2_1797362795398.jpg',
    alt: '3D Pixar Christmas Memory Vault Game with Cute Floating White Robot and Santa',
    accent: '#32BC89',
    coverTitle: { ar: 'خزنة الهدايا السحرية', en: 'Memory Gift Vault' },
    coverHook: { ar: 'طابق الكروت وافتح الخزنة', en: '4 Vault Levels' },
  },
  'spot-the-glitch': {
    src: '/src/assets/images/pixar_spot_glitch_1797361358885.jpg',
    alt: '3D Pixar Christmas Inspector Hidden Differences Detective Game',
    accent: '#EE525F',
    coverTitle: { ar: 'مفتش الكريسماس', en: 'Holiday Inspector' },
    coverHook: { ar: 'اكشف خدع الأقزام المشاغبين', en: 'Spot All Glitches' },
  },
  'reflex-rush': {
    src: '/src/assets/images/pixar_reflex_rush_1797361360145.jpg',
    alt: '3D Pixar Rendi Reindeer Sleigh Speed Boost Game',
    accent: '#63CBE3',
    coverTitle: { ar: 'انطلاقة الغزالة ريندي', en: "Rendi's Sleigh Boost" },
    coverHook: { ar: 'اشحن بوابات النجوم ١٠٠٪', en: 'Turbo Star Gates' },
  },
  'type-master': {
    src: '/src/assets/images/pixar_type_master_v2_1797362798198.jpg',
    alt: '3D Pixar Cute Floating White Robot Typing Santa Wish Letters Telegraph Game',
    accent: '#E4B254',
    coverTitle: { ar: 'تلغراف رسائل سانتا', en: "Santa's Telegraph" },
    coverHook: { ar: 'أرسل أمنيات الأطفال بسرعة', en: 'Speed Typing Run' },
  },
  'draw-guess': {
    src: '/src/assets/images/pixar_draw_guess_v2_1797362814358.jpg',
    alt: '3D Pixar Snowman Artist and Cute Floating White Robot Christmas Draw and Guess Studio',
    accent: '#32BC89',
    coverTitle: { ar: 'مرسم الكريسماس', en: 'Holiday Draw & Guess' },
    coverHook: { ar: 'ارسم وخمّن مع صحابك', en: 'Sketch & Guess' },
  },
};

function renderCoverIcon(gameId: ArtworkId) {
  switch (gameId) {
    case 'escape-room':
      return <KeyRound className="w-4 h-4" />;
    case 'escape-train':
      return <TrainFront className="w-4 h-4" />;
    case 'snow-tug':
    case 'gift-dash':
      return <Users className="w-4 h-4" />;
    case 'brain-battle':
      return <Brain className="w-4 h-4" />;
    case 'memory-masters':
      return <Gift className="w-4 h-4" />;
    case 'spot-the-glitch':
      return <Search className="w-4 h-4" />;
    case 'reflex-rush':
      return <Zap className="w-4 h-4" />;
    case 'type-master':
      return <Keyboard className="w-4 h-4" />;
    case 'draw-guess':
      return <Brush className="w-4 h-4" />;
    default:
      return <Compass className="w-4 h-4" />;
  }
}

export const GameArtwork: React.FC<{
  gameId: ArtworkId;
  lang?: Language;
  showCoverTitle?: boolean;
  className?: string;
}> = ({ gameId, lang = 'ar', showCoverTitle = false, className = '' }) => {
  const [imgError, setImgError] = useState(false);
  const poster = GENERATED_POSTERS[gameId];

  return (
    <div className={`relative w-full aspect-[4/3] overflow-hidden bg-[#0E241C] ${className}`}>
      {!imgError ? (
        <img
          src={poster.src}
          alt={poster.alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-center block transition-transform duration-300 group-hover:scale-[1.04]"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#12382B] to-[#081A13] p-4 text-[#FAF2E6]">
          <Sparkles className="w-9 h-9 text-[#E4B254]" />
          <span className="font-display font-extrabold text-base text-center">
            {poster.coverTitle[lang]}
          </span>
        </div>
      )}

      {showCoverTitle && (
        <>
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, rgba(6, 18, 13, 0.94) 0%, rgba(6, 18, 13, 0.56) 36%, rgba(6, 18, 13, 0) 68%)',
            }}
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3.5 sm:p-4 flex items-end justify-between gap-3">
            <div className="min-w-0 flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-[#0B1F18] shadow-md"
                style={{ backgroundColor: poster.accent }}
              >
                {renderCoverIcon(gameId)}
              </div>
              <div className="min-w-0">
                <div className="font-display text-base sm:text-lg font-extrabold text-[#FAF2E6] leading-tight truncate drop-shadow">
                  {poster.coverTitle[lang]}
                </div>
                <div
                  className="text-xs font-extrabold leading-tight mt-0.5 truncate"
                  style={{ color: poster.accent }}
                >
                  {poster.coverHook[lang]}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
