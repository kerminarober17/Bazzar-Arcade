import { soundManager } from '../audio.js';
import { svgIcon } from '../icons.js';
import { escapeHtml, triggerShake } from '../utils.js';

const SCENE_SPOTS = {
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

const DIFF_COUNT = { easy: 4, medium: 6, hard: 8 };

const SCENE_NAMES = {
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

export function mountSpotTheGlitchGame(host, { lang, onFinishScore, onBackToArcade }) {
  let scene = 'livingroom';
  let diff = 'medium';
  let phase = 'MENU'; // MENU | PLAYING | RESULTS
  let foundIds = [];
  let lastFoundLabel = null;
  let wrongClicks = 0;
  let timeLeft = 95;
  let elapsed = 0;
  let missFlash = false;
  let hintUsed = false;
  let hintSpotId = null;

  let clockId = null;
  let missTimer = null;
  let hintTimer = null;

  function clearTimers() {
    if (clockId) {
      clearInterval(clockId);
      clockId = null;
    }
    if (missTimer) {
      clearTimeout(missTimer);
      missTimer = null;
    }
    if (hintTimer) {
      clearTimeout(hintTimer);
      hintTimer = null;
    }
  }

  function getActiveSpots() {
    return SCENE_SPOTS[scene].slice(0, DIFF_COUNT[diff]);
  }

  function renderSceneSvg(isGlitched) {
    const spots = getActiveSpots();
    const hasDiff = (id) => isGlitched && spots.some((s) => s.id === id);

    if (scene === 'livingroom') {
      const planks = [312, 336].map((fy) => `<line x1="0" y1="${fy}" x2="500" y2="${fy}" stroke="#3D2417" stroke-width="2" />`).join('');
      const bulbs = [55, 130, 210, 290, 370, 445]
        .map((gx, i) => `<circle cx="${gx}" cy="31" r="4.5" fill="${i % 2 === 0 ? '#F4B942' : '#D93848'}" />`)
        .join('');

      return `<svg viewBox="0 0 500 360" class="spot-scene-svg" style="width:100%;height:auto;display:block;cursor:crosshair;user-select:none;">
        <defs>
          <linearGradient id="lrWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#122B22" />
            <stop offset="100%" stop-color="#1E4335" />
          </linearGradient>
          <radialGradient id="lrFire" cx="50%" cy="65%" r="55%">
            <stop offset="0%" stop-color="#FFF0A8" />
            <stop offset="60%" stop-color="#F59E0B" />
            <stop offset="100%" stop-color="#C82838" />
          </radialGradient>
        </defs>
        <rect width="500" height="360" fill="url(#lrWall)" />
        <rect x="0" y="210" width="500" height="80" fill="#18362B" />
        <rect x="0" y="290" width="500" height="70" fill="#5C3A28" />
        ${planks}
        <path d="M 0 18 Q 125 46 250 18 Q 375 46 500 18" fill="none" stroke="#19875E" stroke-width="10" />
        ${bulbs}
        <ellipse cx="250" cy="332" rx="152" ry="23" fill="#C82838" stroke="#8F1420" stroke-width="2" />
        <ellipse cx="250" cy="332" rx="104" ry="12.5" fill="${hasDiff('rug_stripe') ? '#38BDF8' : '#F4B942'}" />
        <rect x="132" y="252" width="16" height="40" fill="#4A2E1E" />
        <polygon points="140,62 76,162 204,162" fill="#1F9469" />
        <polygon points="140,104 64,212 216,212" fill="#167A55" />
        <polygon points="140,148 56,258 224,258" fill="#136044" />
        <path d="M 88 158 Q 140 176 192 158" fill="none" stroke="#F4B942" stroke-width="4" stroke-dasharray="6 4" />
        <path d="M 76 218 Q 140 236 204 218" fill="none" stroke="#D93848" stroke-width="4" stroke-dasharray="6 4" />
        <polygon points="140,34 146,48 162,48 149,57 154,72 140,63 126,72 131,57 118,48 134,48" fill="${
          hasDiff('star_color') ? '#38BDF8' : '#F4B942'
        }" stroke="#FFF4CC" stroke-width="1.5" />
        ${!hasDiff('tree_ball') ? '<circle cx="118" cy="185" r="9.5" fill="#D93848" stroke="#FFF4CC" stroke-width="1.5" />' : ''}
        <circle cx="164" cy="205" r="9.5" fill="#F4B942" stroke="#FFF4CC" stroke-width="1.5" />
        <circle cx="144" cy="138" r="8" fill="#38BDF8" stroke="#FFF4CC" stroke-width="1.5" />
        <rect x="235" y="160" width="130" height="130" fill="#7A4E32" stroke="#4D2E1C" stroke-width="2" />
        <rect x="226" y="150" width="148" height="15" rx="4" fill="#5C3A28" />
        <rect x="255" y="205" width="90" height="85" rx="40" fill="#0B1512" />
        <path d="M 276 290 Q 300 222 324 290 Z" fill="url(#lrFire)" />
        <path d="M 288 290 Q 300 250 312 290 Z" fill="#FFF7DA" />
        <g><rect x="252" y="195" width="16" height="28" rx="4" fill="#D93848" /><rect x="250" y="192" width="20" height="7" rx="2" fill="#FAF2E6" /></g>
        ${
          !hasDiff('stocking_count')
            ? '<g><rect x="292" y="195" width="16" height="28" rx="4" fill="#19875E" /><rect x="290" y="192" width="20" height="7" rx="2" fill="#FAF2E6" /></g>'
            : ''
        }
        <g><rect x="332" y="195" width="16" height="28" rx="4" fill="#D93848" /><rect x="330" y="192" width="20" height="7" rx="2" fill="#FAF2E6" /></g>
        <circle cx="350" cy="74" r="24" fill="#FAF2E6" stroke="#F4B942" stroke-width="4" />
        <circle cx="350" cy="74" r="2.5" fill="#0A1124" />
        <line x1="350" y1="74" x2="350" y2="56" stroke="#0A1124" stroke-width="3" stroke-linecap="round" />
        <line x1="350" y1="74" x2="${hasDiff('clock_hand') ? 334 : 366}" y2="74" stroke="#D93848" stroke-width="3" stroke-linecap="round" />
        <rect x="392" y="54" width="76" height="84" rx="8" fill="#091B29" stroke="#FAF2E6" stroke-width="4" />
        <circle cx="425" cy="88" r="14" fill="${hasDiff('window_moon') ? '#38BDF8' : '#FFE49B'}" />
        <line x1="430" y1="54" x2="430" y2="138" stroke="#FAF2E6" stroke-width="2.5" opacity="0.65" />
        <line x1="392" y1="96" x2="468" y2="96" stroke="#FAF2E6" stroke-width="2.5" opacity="0.65" />
        <rect x="74" y="274" width="44" height="40" rx="5" fill="#D93848" stroke="#FFF7EA" stroke-width="1.5" />
        <rect x="92" y="274" width="8" height="40" fill="${hasDiff('gift_ribbon') ? '#38BDF8' : '#F4B942'}" />
        <rect x="74" y="290" width="44" height="7" fill="${hasDiff('gift_ribbon') ? '#38BDF8' : '#F4B942'}" />
        <rect x="368" y="264" width="28" height="26" rx="5" fill="${hasDiff('mug_steam') ? '#19875E' : '#38BDF8'}" stroke="#FFF7EA" stroke-width="1.5" />
        <path d="M 396 270 Q 406 270 406 277 Q 406 284 396 284" fill="none" stroke="#FFF7EA" stroke-width="3" />
        <circle cx="382" cy="264" r="5" fill="#FAF2E6" />
      </svg>`;
    }

    if (scene === 'workshop') {
      const visorEyes = hasDiff('robot_eye')
        ? `<line x1="391" y1="142" x2="399" y2="150" stroke="#FFE48B" stroke-width="2.8" stroke-linecap="round" />
           <line x1="399" y1="142" x2="391" y2="150" stroke="#FFE48B" stroke-width="2.8" stroke-linecap="round" />
           <line x1="411" y1="142" x2="419" y2="150" stroke="#FFE48B" stroke-width="2.8" stroke-linecap="round" />
           <line x1="419" y1="142" x2="411" y2="150" stroke="#FFE48B" stroke-width="2.8" stroke-linecap="round" />`
        : `<path d="M 389 148 Q 394.5 140 400 148" fill="none" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round" />
           <path d="M 410 148 Q 415.5 140 421 148" fill="none" stroke="#38BDF8" stroke-width="3.2" stroke-linecap="round" />
           <path d="M 399 154 Q 405 159 411 154" fill="none" stroke="#38BDF8" stroke-width="2.6" stroke-linecap="round" />`;

      return `<svg viewBox="0 0 500 360" class="spot-scene-svg" style="width:100%;height:auto;display:block;cursor:crosshair;user-select:none;">
        <defs>
          <linearGradient id="wsBWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#122B22" />
            <stop offset="100%" stop-color="#1B3E31" />
          </linearGradient>
          <linearGradient id="wsBeam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFE17D" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#FFE17D" stop-opacity="0" />
          </linearGradient>
        </defs>
        <rect width="500" height="360" fill="url(#wsBWall)" />
        <rect x="0" y="0" width="500" height="22" fill="#5C3A28" />
        <rect x="0" y="270" width="500" height="90" fill="#462B1D" />
        <polygon points="92,66 36,246 148,246" fill="url(#wsBeam)" />
        <line x1="92" y1="22" x2="92" y2="48" stroke="#DFAA4B" stroke-width="3" />
        <path d="M 74 52 Q 92 40 110 52 Z" fill="#DFAA4B" />
        <circle cx="92" cy="66" r="17" fill="${hasDiff('lamp_glow') ? '#38BDF8' : '#FFE084'}" />
        <polygon points="280,22 330,22 305,60" fill="${hasDiff('banner_flag') ? '#19875E' : '#D93848'}" stroke="#F4B942" stroke-width="2" />
        <rect x="150" y="114" width="140" height="11" rx="3" fill="#7A4E32" />
        <rect x="200" y="76" width="32" height="38" rx="4" fill="${hasDiff('shelf_box') ? '#D93848' : '#38BDF8'}" stroke="#FFF7EA" stroke-width="1.5" />
        <rect x="213" y="76" width="6" height="38" fill="#F4B942" />
        <rect x="70" y="246" width="250" height="24" rx="4" fill="#6E4730" stroke="#4D2E1C" stroke-width="2" />
        <rect x="108" y="206" width="60" height="32" rx="5" fill="#D93848" stroke="#FFF4CC" stroke-width="1.5" />
        <rect x="144" y="190" width="16" height="16" rx="2" fill="#F4B942" />
        <circle cx="122" cy="242" r="10" fill="#F4B942" stroke="#2D1D14" stroke-width="2" />
        ${!hasDiff('train_wheel') ? '<circle cx="152" cy="242" r="10" fill="#F4B942" stroke="#2D1D14" stroke-width="2" />' : ''}
        <g transform="translate(285, ${hasDiff('hammer_pos') ? 215 : 232})">
          <rect x="9" y="10" width="5" height="16" fill="#7A4E32" />
          <rect x="0" y="0" width="24" height="12" rx="3" fill="#9FB0CC" stroke="#E2E8F0" stroke-width="1.2" />
        </g>
        <rect x="58" y="204" width="12" height="44" rx="5" fill="${hasDiff('candy_cane') ? '#19875E' : '#D93848'}" stroke="#FAF2E6" stroke-width="2" />
        <g>
          <ellipse cx="405" cy="242" rx="22" ry="5" fill="#06140F" opacity="0.5" />
          <ellipse cx="373" cy="204" rx="6" ry="13" fill="#E2E8F0" stroke="#CBD5E1" stroke-width="1.5" />
          <ellipse cx="437" cy="204" rx="6" ry="13" fill="#E2E8F0" stroke="#CBD5E1" stroke-width="1.5" />
          <path d="M 381 184 Q 405 178 429 184 Q 427 228 405 234 Q 383 228 381 184 Z" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.8" />
          <circle cx="405" cy="207" r="7.5" fill="#38BDF8" opacity="0.85" />
          <circle cx="405" cy="207" r="3.5" fill="#E0F2FE" />
          <ellipse cx="405" cy="148" rx="33" ry="27" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2" />
          <ellipse cx="395" cy="127" rx="14" ry="4" fill="#FFFFFF" opacity="0.7" />
          <rect x="379" y="132" width="52" height="32" rx="16" fill="${hasDiff('robot_eye') ? '#B91C1C' : '#0B1626'}" />
          ${visorEyes}
        </g>
        <circle cx="235" cy="315" r="20" fill="${hasDiff('belt_gear') ? '#D93848' : '#F4B942'}" stroke="#FFF4CC" stroke-width="2" />
        <circle cx="235" cy="315" r="7" fill="#172A24" />
      </svg>`;
    }

    return `<svg viewBox="0 0 500 360" class="spot-scene-svg" style="width:100%;height:auto;display:block;cursor:crosshair;user-select:none;">
      <defs>
        <linearGradient id="vilBgSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#061611" />
          <stop offset="100%" stop-color="#123629" />
        </linearGradient>
      </defs>
      <rect width="500" height="360" fill="url(#vilBgSky)" />
      <path d="M 0 185 L 120 116 L 245 178 L 380 108 L 500 175 L 500 280 L 0 280 Z" fill="#12382B" />
      <path d="M 0 265 Q 250 240 500 265 L 500 360 L 0 360 Z" fill="#E6F0FA" />
      <ellipse cx="${hasDiff('cloud_pos') ? 165 : 125}" cy="58" rx="34" ry="14" fill="#2A5848" />
      <polygon points="245,90 198,178 292,178" fill="#1C8C62" />
      <polygon points="245,134 186,214 304,214" fill="#146B4B" />
      <circle cx="245" cy="86" r="11" fill="${hasDiff('tree_top') ? '#D93848' : '#F4B942'}" stroke="#FFF4CC" stroke-width="1.5" />
      <rect x="305" y="175" width="105" height="90" fill="#294F41" />
      ${!hasDiff('roof_chimney') ? '<rect x="362" y="112" width="16" height="32" fill="#7A4E32" stroke="#4D2E1C" stroke-width="1.5" />' : ''}
      <polygon points="295,178 357,128 420,178" fill="#C82838" />
      <polygon points="295,178 357,128 420,178" fill="none" stroke="#FAF2E6" stroke-width="5" stroke-linejoin="round" />
      <rect x="328" y="205" width="32" height="32" rx="5" fill="${hasDiff('window_lit') ? '#1E3156' : '#FFE084'}" stroke="#FAF2E6" stroke-width="2" />
      <circle cx="110" cy="275" r="24" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5" />
      <circle cx="110" cy="235" r="18" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5" />
      <circle cx="104" cy="230" r="2.2" fill="#0F172A" />
      <circle cx="116" cy="230" r="2.2" fill="#0F172A" />
      <polygon points="110,234 122,237 110,240" fill="#F97316" />
      <rect x="92" y="248" width="36" height="9" rx="4" fill="${hasDiff('snowman_scarf') ? '#D93848' : '#38BDF8'}" />
      <rect x="182" y="185" width="6" height="80" fill="#1F2937" />
      <circle cx="185" cy="175" r="12" fill="${hasDiff('lantern_bulb') ? '#38BDF8' : '#FFE084'}" stroke="#1F2937" stroke-width="2.5" />
      <rect x="228" y="284" width="34" height="30" rx="4" fill="${hasDiff('gift_sled') ? '#19875E' : '#D93848'}" stroke="#FFF4CC" stroke-width="1.5" />
      <rect x="242" y="284" width="6" height="30" fill="#F4B942" />
      <rect x="428" y="268" width="18" height="44" rx="4" fill="${hasDiff('fence_post') ? '#F4B942' : '#7A4E32'}" stroke="#FAF2E6" stroke-width="1.5" />
    </svg>`;
  }

  function startRound() {
    clearTimers();
    soundManager.playSfx('click');
    foundIds = [];
    lastFoundLabel = null;
    wrongClicks = 0;
    timeLeft = diff === 'easy' ? 75 : diff === 'medium' ? 95 : 115;
    elapsed = 0;
    missFlash = false;
    hintUsed = false;
    hintSpotId = null;
    phase = 'PLAYING';
    render();
    clockId = window.setInterval(() => {
      if (phase !== 'PLAYING') return;
      elapsed += 1;
      timeLeft -= 1;
      if (timeLeft <= 0) {
        timeLeft = 0;
        clearTimers();
        soundManager.playSfx('wrong');
        phase = 'RESULTS';
        render();
      } else {
        const tm = host.querySelector('#spot-timer');
        if (tm) {
          tm.textContent = `${timeLeft}s`;
          tm.style.color = timeLeft <= 15 ? 'var(--text-accent-red)' : 'var(--text-accent-pine)';
        }
      }
    }, 1000);
  }

  function handleUseHint() {
    if (hintUsed || phase !== 'PLAYING') return;
    const active = getActiveSpots();
    const remaining = active.filter((s) => !foundIds.includes(s.id));
    if (remaining.length === 0) return;
    soundManager.playSfx('discover');
    hintUsed = true;
    hintSpotId = remaining[0].id;
    render();
    hintTimer = window.setTimeout(() => {
      hintSpotId = null;
      if (phase === 'PLAYING') render();
    }, 3500);
  }

  function handleSvgClick(e, svgEl) {
    if (phase !== 'PLAYING') return;
    const rect = svgEl.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 500;
    const y = ((e.clientY - rect.top) / rect.height) * 360;

    const active = getActiveSpots();
    const hit = active.find((sp) => !foundIds.includes(sp.id) && Math.hypot(sp.x - x, sp.y - y) <= sp.r + 10);

    if (hit) {
      soundManager.playSfx('correct');
      foundIds.push(hit.id);
      lastFoundLabel = hit.label[lang];
      missFlash = false;
      if (hintSpotId === hit.id) hintSpotId = null;

      if (foundIds.length === active.length) {
        clearTimers();
        soundManager.playSfx('victory');
        phase = 'RESULTS';
        const score = Math.max(200, foundIds.length * 160 + timeLeft * 6 - wrongClicks * 25);
        onFinishScore(
          score,
          lang === 'ar' ? 'الاختلافات' : 'Found',
          `${foundIds.length}/${active.length}`,
          Math.max(5, elapsed)
        );
      }
      render();
    } else {
      soundManager.playSfx('wrong');
      wrongClicks += 1;
      timeLeft = Math.max(1, timeLeft - 2);
      missFlash = true;
      render();
      const grid = host.querySelector('#spot-pair-grid');
      triggerShake(grid);
      if (missTimer) clearTimeout(missTimer);
      missTimer = window.setTimeout(() => {
        missFlash = false;
        if (phase === 'PLAYING') render();
      }, 780);
    }
  }

  function render() {
    const activeSpots = getActiveSpots();

    if (phase === 'MENU') {
      clearTimers();
      const sceneBtns = ['livingroom', 'workshop', 'village']
        .map(
          (sid) => `<button type="button" data-scene="${sid}" class="btn ${scene === sid ? 'btn-red' : 'btn-surface'}" style="border:2px solid ${
            scene === sid ? '#F4B942' : 'var(--border-subtle)'
          };padding:1rem;">${escapeHtml(SCENE_NAMES[sid][lang])}</button>`
        )
        .join('');

      const diffBtns = ['easy', 'medium', 'hard']
        .map((d) => {
          const label =
            d === 'easy'
              ? lang === 'ar'
                ? 'سهل (٤ اختلافات)'
                : 'Easy (4 diffs)'
              : d === 'medium'
              ? lang === 'ar'
                ? 'متوسط (٦ اختلافات)'
                : 'Medium (6 diffs)'
              : lang === 'ar'
              ? 'صعب (٨ اختلافات)'
              : 'Hard (8 diffs)';
          return `<button type="button" data-diff="${d}" class="btn ${diff === d ? 'btn-gold' : 'btn-surface'}" style="border:2px solid ${
            diff === d ? '#FFF7EA' : 'var(--border-subtle)'
          };font-size:0.84rem;">${label}</button>`;
        })
        .join('');

      host.innerHTML = `<div class="surface-card" style="max-width:48rem;margin:0 auto;display:flex;flex-direction:column;gap:1.35rem;">
        <div style="text-align:center;">
          <div style="font-size:0.75rem;font-weight:800;letter-spacing:0.06em;color:var(--text-accent-gold);margin-bottom:0.25rem;">
            ${lang === 'ar' ? 'مهمة تفتيش البازار السرية' : 'BAZAAR INSPECTOR MISSION'}
          </div>
          <h2 style="font-size:1.85rem;font-weight:800;color:var(--text-accent-red);margin-bottom:0.35rem;">
            ${lang === 'ar' ? 'مفتش الكريسماس — اكتشف الاختلافات' : 'Christmas Inspector'}
          </h2>
          <p style="font-size:0.9rem;color:var(--text-muted);max-width:36rem;margin:0 auto;">
            ${escapeHtml(SCENE_NAMES[scene][lang === 'ar' ? 'storyAr' : 'storyEn'])}
          </p>
        </div>

        <div class="challenges-grid" style="gap:0.75rem;">${sceneBtns}</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.75rem;">${diffBtns}</div>

        <div style="text-align:center;">
          <button type="button" id="spot-start-btn" class="btn btn-pine" style="padding:0.9rem 2.1rem;font-size:1.05rem;">
            ${lang === 'ar' ? 'ابدأ التفتيش 🔍🎄' : 'Start Inspecting 🔍🎄'}
          </button>
        </div>
      </div>`;

      host.querySelectorAll('[data-scene]').forEach((btn) => {
        btn.addEventListener('click', () => {
          scene = btn.getAttribute('data-scene');
          render();
        });
      });
      host.querySelectorAll('[data-diff]').forEach((btn) => {
        btn.addEventListener('click', () => {
          diff = btn.getAttribute('data-diff');
          render();
        });
      });
      host.querySelector('#spot-start-btn')?.addEventListener('click', startRound);
      return;
    }

    if (phase === 'RESULTS') {
      clearTimers();
      const won = foundIds.length === activeSpots.length;
      host.innerHTML = `<div class="surface-card animate-pop" style="max-width:36rem;margin:0 auto;text-align:center;border:2px solid #E4B254;display:flex;flex-direction:column;gap:1.25rem;">
        <h2 style="font-size:1.85rem;font-weight:800;color:var(--text-accent-gold);margin:0;">
          ${won
            ? lang === 'ar'
              ? 'عيون صقر! صلّحت كل المشهد! 🦅🎄'
              : 'Eagle Eyes! Found Them All! 🦅🎄'
            : lang === 'ar'
            ? 'انتهى الوقت! قربت أوي!'
            : 'Time’s Up! Great Effort!'}
        </h2>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.75rem;">
          <div class="info-box">
            <div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'لقيت' : 'Found'}</div>
            <div class="font-mono-tabular" style="font-size:1.5rem;font-weight:800;color:var(--text-accent-pine);">${foundIds.length}/${activeSpots.length}</div>
          </div>
          <div class="info-box">
            <div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'الوقت' : 'Time'}</div>
            <div class="font-mono-tabular" style="font-size:1.5rem;font-weight:800;color:var(--text-accent-gold);">${elapsed}s</div>
          </div>
          <div class="info-box">
            <div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'أخطاء' : 'Misses'}</div>
            <div class="font-mono-tabular" style="font-size:1.5rem;font-weight:800;color:var(--text-accent-red);">${wrongClicks}</div>
          </div>
        </div>
        <div style="display:flex;justify-content:center;gap:0.75rem;flex-wrap:wrap;">
          <button type="button" id="spot-again" class="btn btn-red">${lang === 'ar' ? 'العب تاني' : 'Play Again'}</button>
          <button type="button" id="spot-back" class="btn btn-pine">${lang === 'ar' ? 'الرجوع للأركيد' : 'Back to Arcade'}</button>
        </div>
      </div>`;
      host.querySelector('#spot-again')?.addEventListener('click', startRound);
      host.querySelector('#spot-back')?.addEventListener('click', onBackToArcade);
      return;
    }

    const overlayCircles = activeSpots
      .map((sp) => {
        const isFound = foundIds.includes(sp.id);
        const isHint = hintSpotId === sp.id;
        if (!isFound && !isHint) return '';
        return `<circle cx="${sp.x}" cy="${sp.y}" r="${sp.r}" fill="none" stroke="${
          isFound ? '#2FB080' : '#38BDF8'
        }" stroke-width="${isFound ? 5 : 4}" ${isHint && !isFound ? 'stroke-dasharray="6 4"' : ''} class="${
          isFound ? 'animate-pop' : 'animate-pulse-ring'
        }" />`;
      })
      .join('');

    const statusHtml =
      missFlash || lastFoundLabel
        ? `<div role="status" class="status-banner ${missFlash ? 'status-err animate-shake' : 'status-ok animate-pop'}">${
            missFlash
              ? lang === 'ar'
                ? '❌ مفيش اختلاف هنا! اتخصم -٢ ثانية — قارن الصورتين واضغط على مكان مختلف'
                : '❌ No difference there! -2s penalty — compare both scenes and try another spot'
              : lang === 'ar'
              ? `✅ ممتاز! اكتشفت: ${escapeHtml(lastFoundLabel)} (${foundIds.length}/${activeSpots.length})`
              : `✅ Found: ${escapeHtml(lastFoundLabel)} (${foundIds.length}/${activeSpots.length})`
          }</div>`
        : '';

    const pairHtml = [false, true]
      .map(
        (glitched, idx) => `
      <div class="spot-svg-wrap" style="position:relative;">
        <div style="padding:0.35rem 0.75rem;background:rgba(11,31,24,0.92);font-size:0.72rem;font-weight:800;color:#FFE6A3;border-bottom:1px solid var(--border-subtle);">
          ${idx === 0
            ? lang === 'ar'
              ? 'الصورة الأصلية'
              : 'Original Scene'
            : lang === 'ar'
            ? 'الصورة المتغيرة (اضغط الاختلافات هنا أو هناك)'
            : 'Tampered Scene (Tap differences on either)'}
        </div>
        <div style="position:relative;">
          ${renderSceneSvg(glitched)}
          <svg viewBox="0 0 500 360" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">${overlayCircles}</svg>
        </div>
      </div>`
      )
      .join('');

    host.innerHTML = `<div style="max-width:62rem;margin:0 auto;display:flex;flex-direction:column;gap:0.9rem;">
      <div class="surface-card" style="padding:0.85rem 1rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;font-size:0.78rem;font-weight:800;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.65rem;">
          <span style="color:var(--text-accent-gold);">
            ${escapeHtml(SCENE_NAMES[scene][lang])} · ${
              lang === 'ar' ? `الاختلافات: ${foundIds.length}/${activeSpots.length}` : `Found: ${foundIds.length}/${activeSpots.length}`
            }
          </span>
          ${lastFoundLabel ? `<span style="padding:0.2rem 0.55rem;border-radius:0.4rem;background:var(--btn-pine);color:#fff;">✓ ${escapeHtml(lastFoundLabel)}</span>` : ''}
        </div>
        <div style="display:flex;align-items:center;gap:0.65rem;">
          <button type="button" id="spot-hint-btn" class="btn btn-gold" ${hintUsed ? 'disabled' : ''} style="padding:0.4rem 0.75rem;font-size:0.75rem;">
            ${svgIcon('search', 14)}
            <span>${lang === 'ar' ? (hintUsed ? 'استخدمت العدسة' : 'عدسة كشف (١)') : hintUsed ? 'Hint Used' : 'Magnifier Hint (1)'}</span>
          </button>
          <span id="spot-timer" class="font-mono-tabular" style="font-size:0.9rem;color:${
            timeLeft <= 15 ? 'var(--text-accent-red)' : 'var(--text-accent-pine)'
          };">${timeLeft}s</span>
          <button type="button" id="spot-menu-btn" class="btn btn-surface" style="padding:0.4rem 0.75rem;font-size:0.75rem;">
            ${lang === 'ar' ? 'تغيير المشهد' : 'Change Scene'}
          </button>
        </div>
      </div>

      ${statusHtml}

      <div id="spot-pair-grid" class="surface-card spot-pair-grid" style="padding:0.9rem;border:${
        missFlash ? '2px solid #EE525F' : '1px solid var(--border-subtle)'
      };">
        ${pairHtml}
      </div>
    </div>`;

    host.querySelector('#spot-hint-btn')?.addEventListener('click', handleUseHint);
    host.querySelector('#spot-menu-btn')?.addEventListener('click', () => {
      clearTimers();
      phase = 'MENU';
      render();
    });
    host.querySelectorAll('.spot-scene-svg').forEach((svgEl) => {
      svgEl.addEventListener('click', (e) => handleSvgClick(e, svgEl));
    });
  }

  render();

  return {
    destroy() {
      clearTimers();
    },
  };
}
