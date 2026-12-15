import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Language } from '../../types/arcade';
import { soundManager } from '../../audio/soundManager';

interface SpotProps {
  lang: Language;
  onFinishScore: (score: number, metricLabel: string, metricValue: string, durationSec: number) => void;
  onBackToArcade: () => void;
}

type Diff = 'easy' | 'medium' | 'hard';
type SceneId = 'livingroom' | 'workshop' | 'village';

interface DiffSpot {
  id: string;
  x: number;
  y: number;
  r: number;
  label: { ar: string; en: string };
}

const SCENE_SPOTS: Record<SceneId, DiffSpot[]> = {
  livingroom: [
    { id: 'star_color', x: 140, y: 52, r: 28, label: { ar: 'لون نجمة الشجرة', en: 'Tree Star Color' } },
    { id: 'clock_hand', x: 350, y: 74, r: 28, label: { ar: 'عقرب الساعة', en: 'Clock Hand' } },
    { id: 'stocking_count', x: 300, y: 210, r: 28, label: { ar: 'شراب الكريسماس الناقص', en: 'Missing Stocking' } },
    { id: 'gift_ribbon', x: 96, y: 294, r: 28, label: { ar: 'لون شريط الهدية', en: 'Gift Ribbon Color' } },
    { id: 'window_moon', x: 425, y: 88, r: 28, label: { ar: 'شكل القمر في الشباك', en: 'Window Moon' } },
    { id: 'rug_stripe', x: 250, y: 332, r: 30, label: { ar: 'لون السجادة', en: 'Rug Stripe' } },
    { id: 'tree_ball', x: 118, y: 185, r: 25, label: { ar: 'كرة زينة مختفية', en: 'Missing Ornament' } },
    { id: 'mug_steam', x: 382, y: 274, r: 26, label: { ar: 'لون كوب الكاكاو', en: 'Cocoa Mug Color' } },
  ],
  workshop: [
    { id: 'robot_eye', x: 405, y: 148, r: 28, label: { ar: 'شاشة وعيون الروبوت', en: 'Robot Visor & Eyes' } },
    { id: 'train_wheel', x: 145, y: 242, r: 28, label: { ar: 'عجلة القطار الناقصة', en: 'Missing Train Wheel' } },
    { id: 'shelf_box', x: 215, y: 92, r: 28, label: { ar: 'صندوق الرف المتغير', en: 'Shelf Box Color' } },
    { id: 'lamp_glow', x: 92, y: 66, r: 28, label: { ar: 'لون لمبة الورشة', en: 'Workshop Lamp' } },
    { id: 'hammer_pos', x: 295, y: 235, r: 28, label: { ar: 'مطرقة الترابيزة', en: 'Workbench Hammer' } },
    { id: 'belt_gear', x: 235, y: 315, r: 28, label: { ar: 'لون ترس السير', en: 'Conveyor Gear' } },
    { id: 'candy_cane', x: 64, y: 240, r: 26, label: { ar: 'عصا الحلوى', en: 'Candy Cane' } },
    { id: 'banner_flag', x: 305, y: 42, r: 26, label: { ar: 'لون العلم', en: 'Banner Pennant' } },
  ],
  village: [
    { id: 'snowman_scarf', x: 110, y: 248, r: 28, label: { ar: 'لون كوفية رجل الثلج', en: 'Snowman Scarf' } },
    { id: 'roof_chimney', x: 365, y: 122, r: 28, label: { ar: 'مدخنة البيت', en: 'House Chimney' } },
    { id: 'window_lit', x: 342, y: 222, r: 28, label: { ar: 'نور الشباك', en: 'Window Light' } },
    { id: 'tree_top', x: 245, y: 88, r: 28, label: { ar: 'نجمة الشجرة', en: 'Tree Topper' } },
    { id: 'cloud_pos', x: 125, y: 58, r: 30, label: { ar: 'السحابة', en: 'Night Cloud' } },
    { id: 'fence_post', x: 438, y: 290, r: 28, label: { ar: 'لون السور', en: 'Fence Post' } },
    { id: 'gift_sled', x: 245, y: 300, r: 28, label: { ar: 'لون هدية الساحة', en: 'Square Gift' } },
    { id: 'lantern_bulb', x: 185, y: 175, r: 26, label: { ar: 'فانوس الشارع', en: 'Street Lantern' } },
  ],
};

const DIFF_COUNT: Record<Diff, number> = { easy: 4, medium: 6, hard: 8 };

const SCENE_NAMES: Record<SceneId, { ar: string; en: string; storyAr: string; storyEn: string }> = {
  livingroom: {
    ar: 'غرفة المدفأة الدافية',
    en: 'Santa’s Cozy Hearth',
    storyAr: 'الأقزام تسللوا لغرفة سانتا ولخبطوا الديكور قبل العشاء!',
    storyEn: 'Mischievous elves rearranged Santa’s cozy parlor before supper!',
  },
  workshop: {
    ar: 'ورشة الألعاب والروبوت',
    en: 'Toy & Robot Workshop',
    storyAr: 'الروبوت الكيوت لاحظ حاجات اتبدلت في خط تصنيع الهدايا!',
    storyEn: 'Our cute white robot spotted tampered parts on the toy bench!',
  },
  village: {
    ar: 'ساحة القرية الثلجية',
    en: 'Snowy Village Night',
    storyAr: 'ساحة القرية مستعدة للاحتفال بس فيها تفاصيل اختفت في التلج!',
    storyEn: 'The festive village square looks ready, yet sneaky changes hide in the snow!',
  },
};

export const SpotTheGlitchGame: React.FC<SpotProps> = ({
  lang,
  onFinishScore,
  onBackToArcade,
}) => {
  const [scene, setScene] = useState<SceneId>('livingroom');
  const [diff, setDiff] = useState<Diff>('medium');
  const [phase, setPhase] = useState<'MENU' | 'PLAYING' | 'RESULTS'>('MENU');
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [lastFoundLabel, setLastFoundLabel] = useState<string | null>(null);
  const [wrongClicks, setWrongClicks] = useState(0);
  const [timeLeft, setTimeLeft] = useState(95);
  const [elapsed, setElapsed] = useState(0);
  const [missFlash, setMissFlash] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [hintSpotId, setHintSpotId] = useState<string | null>(null);

  const activeSpots = SCENE_SPOTS[scene].slice(0, DIFF_COUNT[diff]);

  const startRound = () => {
    soundManager.playSfx('click');
    setFoundIds([]);
    setLastFoundLabel(null);
    setWrongClicks(0);
    setTimeLeft(diff === 'easy' ? 75 : diff === 'medium' ? 95 : 115);
    setElapsed(0);
    setHintUsed(false);
    setHintSpotId(null);
    setPhase('PLAYING');
  };

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const id = window.setInterval(() => {
      setElapsed((e) => e + 1);
      setTimeLeft((t) => {
        if (t <= 1) {
          soundManager.playSfx('wrong');
          setPhase('RESULTS');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  const handleUseHint = () => {
    if (hintUsed || phase !== 'PLAYING') return;
    const remaining = activeSpots.filter((s) => !foundIds.includes(s.id));
    if (remaining.length === 0) return;
    soundManager.playSfx('discover');
    const pick = remaining[0];
    setHintUsed(true);
    setHintSpotId(pick.id);
    window.setTimeout(() => setHintSpotId(null), 3500);
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (phase !== 'PLAYING') return;
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 500;
    const y = ((e.clientY - rect.top) / rect.height) * 360;

    const hit = activeSpots.find(
      (sp) => !foundIds.includes(sp.id) && Math.hypot(sp.x - x, sp.y - y) <= sp.r + 10
    );

    if (hit) {
      soundManager.playSfx('correct');
      const next = [...foundIds, hit.id];
      setFoundIds(next);
      setLastFoundLabel(hit.label[lang]);
      if (hintSpotId === hit.id) setHintSpotId(null);
      if (next.length === activeSpots.length) {
        soundManager.playSfx('victory');
        setPhase('RESULTS');
        const score = Math.max(200, next.length * 160 + timeLeft * 6 - wrongClicks * 25);
        onFinishScore(
          score,
          lang === 'ar' ? 'الاختلافات' : 'Found',
          `${next.length}/${activeSpots.length}`,
          Math.max(5, elapsed)
        );
      }
    } else {
      soundManager.playSfx('wrong');
      setWrongClicks((w) => w + 1);
      setTimeLeft((t) => Math.max(1, t - 2));
      setMissFlash(true);
      window.setTimeout(() => setMissFlash(false), 780);
    }
  };

  const renderSceneSvg = (isGlitched: boolean) => {
    const hasDiff = (id: string) =>
      isGlitched && activeSpots.some((s) => s.id === id);

    if (scene === 'livingroom') {
      return (
        <svg viewBox="0 0 500 360" onClick={handleSvgClick} className="w-full h-auto block cursor-crosshair select-none">
          <defs>
            <linearGradient id="lrWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#122B22" />
              <stop offset="100%" stopColor="#1E4335" />
            </linearGradient>
            <radialGradient id="lrFire" cx="50%" cy="65%" r="55%">
              <stop offset="0%" stopColor="#FFF0A8" />
              <stop offset="60%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#C82838" />
            </radialGradient>
          </defs>

          <rect width="500" height="360" fill="url(#lrWall)" />
          <rect x="0" y="210" width="500" height="80" fill="#18362B" />
          {/* Wood Floor Planks */}
          <rect x="0" y="290" width="500" height="70" fill="#5C3A28" />
          {[312, 336].map((fy) => (
            <line key={fy} x1="0" y1={fy} x2="500" y2={fy} stroke="#3D2417" strokeWidth="2" />
          ))}

          {/* Pine Wall Garland with Lights */}
          <path d="M 0 18 Q 125 46 250 18 Q 375 46 500 18" fill="none" stroke="#19875E" strokeWidth="10" />
          {[55, 130, 210, 290, 370, 445].map((gx, i) => (
            <circle key={gx} cx={gx} cy={31} r="4.5" fill={i % 2 === 0 ? '#F4B942' : '#D93848'} />
          ))}

          {/* Woven Holiday Rug */}
          <ellipse cx="250" cy="332" rx="152" ry="23" fill="#C82838" stroke="#8F1420" strokeWidth="2" />
          <ellipse cx="250" cy="332" rx="104" ry="12.5" fill={hasDiff('rug_stripe') ? '#38BDF8' : '#F4B942'} />

          {/* Layered Christmas Tree */}
          <rect x="132" y="252" width="16" height="40" fill="#4A2E1E" />
          <polygon points="140,62 76,162 204,162" fill="#1F9469" />
          <polygon points="140,104 64,212 216,212" fill="#167A55" />
          <polygon points="140,148 56,258 224,258" fill="#136044" />
          <path d="M 88 158 Q 140 176 192 158" fill="none" stroke="#F4B942" strokeWidth="4" strokeDasharray="6 4" />
          <path d="M 76 218 Q 140 236 204 218" fill="none" stroke="#D93848" strokeWidth="4" strokeDasharray="6 4" />
          <polygon
            points="140,34 146,48 162,48 149,57 154,72 140,63 126,72 131,57 118,48 134,48"
            fill={hasDiff('star_color') ? '#38BDF8' : '#F4B942'}
            stroke="#FFF4CC"
            strokeWidth="1.5"
          />
          {!hasDiff('tree_ball') && <circle cx="118" cy="185" r="9.5" fill="#D93848" stroke="#FFF4CC" strokeWidth="1.5" />}
          <circle cx="164" cy="205" r="9.5" fill="#F4B942" stroke="#FFF4CC" strokeWidth="1.5" />
          <circle cx="144" cy="138" r="8" fill="#38BDF8" stroke="#FFF4CC" strokeWidth="1.5" />

          {/* Brick & Timber Fireplace Hearth */}
          <rect x="235" y="160" width="130" height="130" fill="#7A4E32" stroke="#4D2E1C" strokeWidth="2" />
          <rect x="226" y="150" width="148" height="15" rx="4" fill="#5C3A28" />
          <rect x="255" y="205" width="90" height="85" rx="40" fill="#0B1512" />
          <path d="M 276 290 Q 300 222 324 290 Z" fill="url(#lrFire)" />
          <path d="M 288 290 Q 300 250 312 290 Z" fill="#FFF7DA" />

          {/* Hanging Stockings */}
          <g>
            <rect x="252" y="195" width="16" height="28" rx="4" fill="#D93848" />
            <rect x="250" y="192" width="20" height="7" rx="2" fill="#FAF2E6" />
          </g>
          {!hasDiff('stocking_count') && (
            <g>
              <rect x="292" y="195" width="16" height="28" rx="4" fill="#19875E" />
              <rect x="290" y="192" width="20" height="7" rx="2" fill="#FAF2E6" />
            </g>
          )}
          <g>
            <rect x="332" y="195" width="16" height="28" rx="4" fill="#D93848" />
            <rect x="330" y="192" width="20" height="7" rx="2" fill="#FAF2E6" />
          </g>

          {/* Wall Clock */}
          <circle cx="350" cy="74" r="24" fill="#FAF2E6" stroke="#F4B942" strokeWidth="4" />
          <circle cx="350" cy="74" r="2.5" fill="#0A1124" />
          <line x1="350" y1="74" x2="350" y2="56" stroke="#0A1124" strokeWidth="3" strokeLinecap="round" />
          <line
            x1="350"
            y1="74"
            x2={hasDiff('clock_hand') ? 334 : 366}
            y2="74"
            stroke="#D93848"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Snowy Night Window */}
          <rect x="392" y="54" width="76" height="84" rx="8" fill="#091B29" stroke="#FAF2E6" strokeWidth="4" />
          <circle cx="425" cy="88" r="14" fill={hasDiff('window_moon') ? '#38BDF8' : '#FFE49B'} />
          <line x1="430" y1="54" x2="430" y2="138" stroke="#FAF2E6" strokeWidth="2.5" opacity="0.65" />
          <line x1="392" y1="96" x2="468" y2="96" stroke="#FAF2E6" strokeWidth="2.5" opacity="0.65" />

          {/* Wrapped Gift & Cocoa Mug */}
          <rect x="74" y="274" width="44" height="40" rx="5" fill="#D93848" stroke="#FFF7EA" strokeWidth="1.5" />
          <rect x="92" y="274" width="8" height="40" fill={hasDiff('gift_ribbon') ? '#38BDF8' : '#F4B942'} />
          <rect x="74" y="290" width="44" height="7" fill={hasDiff('gift_ribbon') ? '#38BDF8' : '#F4B942'} />

          <rect x="368" y="264" width="28" height="26" rx="5" fill={hasDiff('mug_steam') ? '#19875E' : '#38BDF8'} stroke="#FFF7EA" strokeWidth="1.5" />
          <path d="M 396 270 Q 406 270 406 277 Q 406 284 396 284" fill="none" stroke="#FFF7EA" strokeWidth="3" />
          <circle cx="382" cy="264" r="5" fill="#FAF2E6" />
        </svg>
      );
    }

    if (scene === 'workshop') {
      return (
        <svg viewBox="0 0 500 360" onClick={handleSvgClick} className="w-full h-auto block cursor-crosshair select-none">
          <defs>
            <linearGradient id="wsBWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#122B22" />
              <stop offset="100%" stopColor="#1B3E31" />
            </linearGradient>
            <linearGradient id="wsBeam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFE17D" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FFE17D" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect width="500" height="360" fill="url(#wsBWall)" />
          <rect x="0" y="0" width="500" height="22" fill="#5C3A28" />
          <rect x="0" y="270" width="500" height="90" fill="#462B1D" />

          {/* Hanging Lamp & Warm Glow Cone */}
          <polygon points="92,66 36,246 148,246" fill="url(#wsBeam)" />
          <line x1="92" y1="22" x2="92" y2="48" stroke="#DFAA4B" strokeWidth="3" />
          <path d="M 74 52 Q 92 40 110 52 Z" fill="#DFAA4B" />
          <circle cx="92" cy="66" r="17" fill={hasDiff('lamp_glow') ? '#38BDF8' : '#FFE084'} />

          {/* Festive Pennant Flag */}
          <polygon
            points="280,22 330,22 305,60"
            fill={hasDiff('banner_flag') ? '#19875E' : '#D93848'}
            stroke="#F4B942"
            strokeWidth="2"
          />

          {/* Shelf + Gift Box */}
          <rect x="150" y="114" width="140" height="11" rx="3" fill="#7A4E32" />
          <rect x="200" y="76" width="32" height="38" rx="4" fill={hasDiff('shelf_box') ? '#D93848' : '#38BDF8'} stroke="#FFF7EA" strokeWidth="1.5" />
          <rect x="213" y="76" width="6" height="38" fill="#F4B942" />

          {/* Timber Workbench & Toy Train */}
          <rect x="70" y="246" width="250" height="24" rx="4" fill="#6E4730" stroke="#4D2E1C" strokeWidth="2" />
          <rect x="108" y="206" width="60" height="32" rx="5" fill="#D93848" stroke="#FFF4CC" strokeWidth="1.5" />
          <rect x="144" y="190" width="16" height="16" rx="2" fill="#F4B942" />
          <circle cx="122" cy="242" r="10" fill="#F4B942" stroke="#2D1D14" strokeWidth="2" />
          {!hasDiff('train_wheel') && <circle cx="152" cy="242" r="10" fill="#F4B942" stroke="#2D1D14" strokeWidth="2" />}

          {/* Hammer on Bench */}
          <g transform={`translate(285, ${hasDiff('hammer_pos') ? 215 : 232})`}>
            <rect x="9" y="10" width="5" height="16" fill="#7A4E32" />
            <rect x="0" y="0" width="24" height="12" rx="3" fill="#9FB0CC" stroke="#E2E8F0" strokeWidth="1.2" />
          </g>

          {/* Striped Candy Cane */}
          <rect x="58" y="204" width="12" height="44" rx="5" fill={hasDiff('candy_cane') ? '#19875E' : '#D93848'} stroke="#FAF2E6" strokeWidth="2" />

          {/* Hovering Pearl-White Capsule Robot (Blue Visor Eyes & Smile, No Santa Suit / No Antenna) */}
          <g>
            {/* Hover Shadow */}
            <ellipse cx="405" cy="242" rx="22" ry="5" fill="#06140F" opacity="0.5" />
            {/* Floating Flipper Arms */}
            <ellipse cx="373" cy="204" rx="6" ry="13" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.5" />
            <ellipse cx="437" cy="204" rx="6" ry="13" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.5" />
            {/* Tapered Pearl-White Capsule Body */}
            <path d="M 381 184 Q 405 178 429 184 Q 427 228 405 234 Q 383 228 381 184 Z" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.8" />
            <circle cx="405" cy="207" r="7.5" fill="#38BDF8" opacity="0.85" />
            <circle cx="405" cy="207" r="3.5" fill="#E0F2FE" />
            {/* Smooth Domed Pearl-White Head */}
            <ellipse cx="405" cy="148" rx="33" ry="27" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <ellipse cx="395" cy="127" rx="14" ry="4" fill="#FFFFFF" opacity="0.7" />
            {/* Curved Dark Visor Screen */}
            <rect x="379" y="132" width="52" height="32" rx="16" fill={hasDiff('robot_eye') ? '#B91C1C' : '#0B1626'} />
            {/* Glowing Sky-Blue Arched LED Eyes & Smile (or Yellow X Glitch) */}
            {hasDiff('robot_eye') ? (
              <>
                <line x1="391" y1="142" x2="399" y2="150" stroke="#FFE48B" strokeWidth="2.8" strokeLinecap="round" />
                <line x1="399" y1="142" x2="391" y2="150" stroke="#FFE48B" strokeWidth="2.8" strokeLinecap="round" />
                <line x1="411" y1="142" x2="419" y2="150" stroke="#FFE48B" strokeWidth="2.8" strokeLinecap="round" />
                <line x1="419" y1="142" x2="411" y2="150" stroke="#FFE48B" strokeWidth="2.8" strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d="M 389 148 Q 394.5 140 400 148" fill="none" stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M 410 148 Q 415.5 140 421 148" fill="none" stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M 399 154 Q 405 159 411 154" fill="none" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" />
              </>
            )}
          </g>

          {/* Conveyor Brass Gear */}
          <circle cx="235" cy="315" r="20" fill={hasDiff('belt_gear') ? '#D93848' : '#F4B942'} stroke="#FFF4CC" strokeWidth="2" />
          <circle cx="235" cy="315" r="7" fill="#172A24" />
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 500 360" onClick={handleSvgClick} className="w-full h-auto block cursor-crosshair select-none">
        <defs>
          <linearGradient id="vilBgSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#061611" />
            <stop offset="100%" stopColor="#123629" />
          </linearGradient>
        </defs>
        <rect width="500" height="360" fill="url(#vilBgSky)" />
        {/* Alpine Ridge */}
        <path d="M 0 185 L 120 116 L 245 178 L 380 108 L 500 175 L 500 280 L 0 280 Z" fill="#12382B" />
        {/* Snow Slope */}
        <path d="M 0 265 Q 250 240 500 265 L 500 360 L 0 360 Z" fill="#E6F0FA" />
        {/* Cloud */}
        <ellipse cx={hasDiff('cloud_pos') ? 165 : 125} cy="58" rx="34" ry="14" fill="#2A5848" />
        {/* Village Pine */}
        <polygon points="245,90 198,178 292,178" fill="#1C8C62" />
        <polygon points="245,134 186,214 304,214" fill="#146B4B" />
        <circle cx="245" cy="86" r="11" fill={hasDiff('tree_top') ? '#D93848' : '#F4B942'} stroke="#FFF4CC" strokeWidth="1.5" />

        {/* Cozy Cottage */}
        <rect x="305" y="175" width="105" height="90" fill="#294F41" />
        {!hasDiff('roof_chimney') && <rect x="362" y="112" width="16" height="32" fill="#7A4E32" stroke="#4D2E1C" strokeWidth="1.5" />}
        <polygon points="295,178 357,128 420,178" fill="#C82838" />
        <polygon points="295,178 357,128 420,178" fill="none" stroke="#FAF2E6" strokeWidth="5" strokeLinejoin="round" />
        <rect x="328" y="205" width="32" height="32" rx="5" fill={hasDiff('window_lit') ? '#1E3156' : '#FFE084'} stroke="#FAF2E6" strokeWidth="2" />

        {/* Snowman */}
        <circle cx="110" cy="275" r="24" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
        <circle cx="110" cy="235" r="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
        <circle cx="104" cy="230" r="2.2" fill="#0F172A" />
        <circle cx="116" cy="230" r="2.2" fill="#0F172A" />
        <polygon points="110,234 122,237 110,240" fill="#F97316" />
        <rect x="92" y="248" width="36" height="9" rx="4" fill={hasDiff('snowman_scarf') ? '#D93848' : '#38BDF8'} />

        {/* Street Lantern, Gift Box, Fence */}
        <rect x="182" y="185" width="6" height="80" fill="#1F2937" />
        <circle cx="185" cy="175" r="12" fill={hasDiff('lantern_bulb') ? '#38BDF8' : '#FFE084'} stroke="#1F2937" strokeWidth="2.5" />
        <rect x="228" y="284" width="34" height="30" rx="4" fill={hasDiff('gift_sled') ? '#19875E' : '#D93848'} stroke="#FFF4CC" strokeWidth="1.5" />
        <rect x="242" y="284" width="6" height="30" fill="#F4B942" />
        <rect x="428" y="268" width="18" height="44" rx="4" fill={hasDiff('fence_post') ? '#F4B942' : '#7A4E32'} stroke="#FAF2E6" strokeWidth="1.5" />
      </svg>
    );
  };

  if (phase === 'MENU') {
    return (
      <div className="max-w-3xl mx-auto rounded-3xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 md:p-8 space-y-6 shadow-md">
        <div className="text-center space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-accent-gold)]">
            {lang === 'ar' ? 'مهمة تفتيش البازار السرية' : 'BAZAAR INSPECTOR MISSION'}
          </div>
          <h2 className="font-display text-3xl font-extrabold text-[var(--text-accent-red)]">
            {lang === 'ar' ? 'مفتش الكريسماس — اكتشف الاختلافات' : 'Christmas Inspector'}
          </h2>
          <p className="text-sm text-[var(--text-muted)] max-w-xl mx-auto">
            {SCENE_NAMES[scene][lang === 'ar' ? 'storyAr' : 'storyEn']}
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          {(['livingroom', 'workshop', 'village'] as SceneId[]).map((sid) => (
            <button
              key={sid}
              type="button"
              onClick={() => setScene(sid)}
              className={`p-4 rounded-2xl border-2 text-center font-extrabold cursor-pointer transition-colors ${
                scene === sid
                  ? 'bg-[var(--btn-red)] border-[#F4B942] text-white'
                  : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[#F4B942]'
              }`}
            >
              {SCENE_NAMES[sid][lang]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3">
          {(['easy', 'medium', 'hard'] as Diff[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDiff(d)}
              className={`p-3 rounded-xl border-2 text-sm font-extrabold cursor-pointer ${
                diff === d
                  ? 'bg-[var(--btn-gold)] border-[#FFF7EA] text-[var(--btn-gold-text)]'
                  : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-primary)]'
              }`}
            >
              {d === 'easy'
                ? lang === 'ar'
                  ? 'سهل (٤ اختلافات)'
                  : 'Easy (4 diffs)'
                : d === 'medium'
                ? lang === 'ar'
                  ? 'متوسط (٦ اختلافات)'
                  : 'Medium (6 diffs)'
                : lang === 'ar'
                ? 'صعب (٨ اختلافات)'
                : 'Hard (8 diffs)'}
            </button>
          ))}
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={startRound}
            className="px-8 py-3.5 rounded-xl bg-[var(--btn-pine)] hover:bg-[var(--btn-pine-hover)] text-white font-display font-extrabold text-lg cursor-pointer shadow-sm"
          >
            {lang === 'ar' ? 'ابدأ التفتيش 🔍🎄' : 'Start Inspecting 🔍🎄'}
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'RESULTS') {
    const won = foundIds.length === activeSpots.length;
    return (
      <div className="max-w-xl mx-auto rounded-3xl border-2 border-[#F4B942] bg-[var(--bg-surface)] p-8 text-center space-y-5 shadow-md animate-pop">
        <h2 className="font-display text-3xl font-extrabold text-[var(--text-accent-gold)]">
          {won
            ? lang === 'ar'
              ? 'عيون صقر! صلّحت كل المشهد! 🦅🎄'
              : 'Eagle Eyes! Found Them All! 🦅🎄'
            : lang === 'ar'
            ? 'انتهى الوقت! قربت أوي!'
            : 'Time’s Up! Great Effort!'}
        </h2>
        <div className="grid grid-cols-3 gap-3 text-sm">
          <div className="p-3 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'لقيت' : 'Found'}</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-[var(--text-accent-pine)]">
              {foundIds.length}/{activeSpots.length}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'الوقت' : 'Time'}</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-[var(--text-accent-gold)]">{elapsed}s</div>
          </div>
          <div className="p-3 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'أخطاء' : 'Misses'}</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-[var(--text-accent-red)]">{wrongClicks}</div>
          </div>
        </div>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={startRound}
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

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-extrabold shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[var(--text-accent-gold)]">
            {SCENE_NAMES[scene][lang]} · {lang === 'ar' ? `الاختلافات: ${foundIds.length}/${activeSpots.length}` : `Found: ${foundIds.length}/${activeSpots.length}`}
          </span>
          {lastFoundLabel && (
            <span className="px-2.5 py-0.5 rounded-md bg-[var(--btn-pine)] text-white animate-pop">
              ✓ {lastFoundLabel}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={hintUsed}
            onClick={handleUseHint}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
              hintUsed
                ? 'bg-[var(--bg-surface-2)] text-[var(--text-muted)] opacity-50 cursor-not-allowed'
                : 'bg-[var(--btn-gold)] text-[var(--btn-gold-text)]'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            {lang === 'ar' ? (hintUsed ? 'استخدمت العدسة' : 'عدسة كشف (١)') : (hintUsed ? 'Hint Used' : 'Magnifier Hint (1)')}
          </button>
          <span className={`font-mono-tabular text-sm ${timeLeft <= 15 ? 'text-[var(--text-accent-red)]' : 'text-[var(--text-accent-pine)]'}`}>
            {timeLeft}s
          </span>
          <button
            type="button"
            onClick={() => setPhase('MENU')}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] cursor-pointer"
          >
            {lang === 'ar' ? 'تغيير المشهد' : 'Change Scene'}
          </button>
        </div>
      </div>

      {(missFlash || lastFoundLabel) && (
        <div
          role="status"
          className={`px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-extrabold ${
            missFlash
              ? 'bg-[#D93848]/20 border-[#EE525F] text-[#FFE2E6] animate-shake'
              : 'bg-[#19875E]/20 border-[#2FB080] text-[#D7F7EA] animate-pop'
          }`}
        >
          {missFlash
            ? lang === 'ar'
              ? '❌ مفيش اختلاف هنا! اتخصم -٢ ثانية — قارن الصورتين واضغط على مكان مختلف'
              : '❌ No difference there! -2s penalty — compare both scenes and try another spot'
            : lang === 'ar'
            ? `✅ ممتاز! اكتشفت: ${lastFoundLabel} (${foundIds.length}/${activeSpots.length})`
            : `✅ Found: ${lastFoundLabel} (${foundIds.length}/${activeSpots.length})`}
        </div>
      )}

      <div
        className={`grid md:grid-cols-2 gap-4 p-3.5 rounded-3xl border-2 transition-colors shadow-md ${
          missFlash
            ? 'border-[#EE525F] bg-[#D93848]/15 animate-shake'
            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
        }`}
      >
        {[false, true].map((glitched, idx) => (
          <div key={idx} className="relative rounded-2xl overflow-hidden border-2 border-[var(--border-strong)]">
            <div className="px-3 py-1 bg-[#0B1F18]/90 text-[11px] font-extrabold text-[#FFE6A3] border-b border-[var(--border-subtle)]">
              {idx === 0
                ? lang === 'ar'
                  ? 'الصورة الأصلية'
                  : 'Original Scene'
                : lang === 'ar'
                ? 'الصورة المتغيرة (اضغط الاختلافات هنا أو هناك)'
                : 'Tampered Scene (Tap differences on either)'}
            </div>
            <div className="relative">
              {renderSceneSvg(glitched)}
              <svg
                viewBox="0 0 500 360"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                {activeSpots.map((sp) => {
                  const isFound = foundIds.includes(sp.id);
                  const isHint = hintSpotId === sp.id;
                  if (!isFound && !isHint) return null;
                  return (
                    <circle
                      key={sp.id}
                      cx={sp.x}
                      cy={sp.y}
                      r={sp.r}
                      fill="none"
                      stroke={isFound ? '#2FB080' : '#38BDF8'}
                      strokeWidth={isFound ? 5 : 4}
                      strokeDasharray={isHint && !isFound ? '6 4' : undefined}
                      className={isFound ? 'animate-pop' : 'animate-pulse-ring'}
                    />
                  );
                })}
              </svg>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
