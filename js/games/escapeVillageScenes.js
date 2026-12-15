import { renderJingleCharacter } from '../characters.js';
import { escapeHtml } from '../utils.js';

export function renderItemSymbolSvg(symbol, size = 36) {
  switch (symbol) {
    case 'star':
      return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
        <defs><linearGradient id="symStar" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFF0A8"/><stop offset="55%" stop-color="#F4B942"/><stop offset="100%" stop-color="#C87E18"/></linearGradient></defs>
        <polygon points="24,4 29.5,17.5 44,18.5 32.8,28 36.2,42 24,34.5 11.8,42 15.2,28 4,18.5 18.5,17.5" fill="url(#symStar)" stroke="#FFF7DA" stroke-width="2"/>
        <circle cx="24" cy="24" r="5.5" fill="#132240" stroke="#FFF4CC" stroke-width="1.5"/>
      </svg>`;
    case 'gear':
      return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
        <defs><linearGradient id="symGear" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFE194"/><stop offset="100%" stop-color="#B8761A"/></linearGradient></defs>
        ${[0, 45, 90, 135, 180, 225, 270, 315].map((d) => `<rect x="20.5" y="3" width="7" height="10" rx="2" fill="url(#symGear)" transform="rotate(${d} 24 24)"/>`).join('')}
        <circle cx="24" cy="24" r="14.5" fill="url(#symGear)" stroke="#FFF4CC" stroke-width="1.5"/>
        <circle cx="24" cy="24" r="6" fill="#0E241C" stroke="#8C5912" stroke-width="2"/>
      </svg>`;
    case 'heart':
      return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
        <defs><radialGradient id="symHeart" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FF9D5C"/><stop offset="100%" stop-color="#A63F18"/></radialGradient></defs>
        <path d="M 24 41 C 10 31 5 22 5 15 C 5 9 10 5 15.5 5 C 19.5 5 22.5 7.2 24 10 C 25.5 7.2 28.5 5 32.5 5 C 38 5 43 9 43 15 C 43 22 38 31 24 41 Z" fill="url(#symHeart)" stroke="#FFE39E" stroke-width="2.5"/>
        <circle cx="16.5" cy="14.5" r="3.2" fill="#FFF7E2" opacity="0.85"/>
      </svg>`;
    case 'crystal':
      return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
        <polygon points="24,3 39,18 24,45 9,18" fill="#38BDF8" stroke="#E0F7FF" stroke-width="1.5"/>
        <polygon points="24,3 39,18 24,45" fill="#0284C7" opacity="0.7"/>
        <polygon points="24,9 32,18 24,36 16,18" fill="#BAE6FD" opacity="0.85"/>
        <line x1="9" y1="18" x2="39" y2="18" stroke="#FFFFFF" stroke-width="1.5" opacity="0.7"/>
      </svg>`;
    case 'scroll':
      return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="10" y="9" width="28" height="30" rx="4" fill="#FAF0DC" stroke="#C59853" stroke-width="1.5"/>
        <rect x="7" y="7" width="34" height="7" rx="3.5" fill="#DFAA4B"/>
        <rect x="7" y="34" width="34" height="7" rx="3.5" fill="#DFAA4B"/>
        <rect x="15" y="19" width="18" height="3" rx="1.5" fill="#6E4427"/>
        <rect x="15" y="25" width="13" height="3" rx="1.5" fill="#C82838"/>
      </svg>`;
    default:
      return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
        <defs><linearGradient id="symKey" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFE69D"/><stop offset="100%" stop-color="#C18322"/></linearGradient></defs>
        <circle cx="15" cy="24" r="9.5" fill="url(#symKey)" stroke="#FFF7DA" stroke-width="1.5"/>
        <circle cx="15" cy="24" r="4" fill="#0E241C"/>
        <rect x="23" y="21" width="19" height="6" rx="2.5" fill="url(#symKey)"/>
        <rect x="32" y="27" width="4" height="6" rx="1" fill="url(#symKey)"/>
        <rect x="38" y="27" width="3.5" height="8" rx="1" fill="url(#symKey)"/>
      </svg>`;
  }
}

export function renderVillageAdventureMap(lang, unlocked, solved) {
  const nodes = [
    { id: 'village', x: 155, y: 278, label: { ar: '١. ساحة القرية', en: '1. Village Square' }, color: '#19875E' },
    { id: 'workshop', x: 375, y: 158, label: { ar: '٢. ورشة سانتا', en: '2. Santa’s Workshop' }, color: '#C82838' },
    { id: 'kitchen', x: 595, y: 280, label: { ar: '٣. مطبخ البسكوت', en: '3. Gingerbread Kitchen' }, color: '#DF9B36' },
    { id: 'clocktower', x: 785, y: 138, label: { ar: '٤. برج الساعة', en: '4. Clock Tower' }, color: '#38BDF8' },
  ];

  const stars = [
    [60, 42], [180, 28], [295, 64], [460, 34], [580, 56], [710, 25], [800, 48], [645, 92],
  ]
    .map(
      ([sx, sy], idx) =>
        `<circle cx="${sx}" cy="${sy}" r="${idx % 2 === 0 ? 2.8 : 2}" fill="#FFE28C" class="${
          idx % 2 === 0 ? 'twinkle-odd' : 'twinkle-even'
        }" />`
    )
    .join('');

  const trees = [
    [66, 294], [262, 316], [472, 296], [692, 326], [872, 276],
  ]
    .map(
      ([tx, ty]) => `<g transform="translate(${tx}, ${ty})">
        <ellipse cx="0" cy="14" rx="16" ry="4" fill="#9BB5CF" opacity="0.7" />
        <rect x="-4" y="0" width="8" height="14" fill="#5C3A28" />
        <polygon points="0,-38 -24,2 24,2" fill="#136B4B" />
        <polygon points="0,-54 -18,-18 18,-18" fill="#1C8C62" />
        <polygon points="0,-64 -11,-36 11,-36" fill="#27A876" />
      </g>`
    )
    .join('');

  const nodeSvg = nodes
    .map((node) => {
      const isUnlocked = unlocked[node.id];
      const isSolved = solved[node.id];
      let badge = '';
      if (node.id === 'village') {
        badge = `<g transform="translate(${node.x - 16}, ${node.y - 20})"><polygon points="16,2 2,28 30,28" fill="#FFF7EA"/><circle cx="16" cy="4" r="4.5" fill="#F4B942"/></g>`;
      } else if (node.id === 'workshop') {
        badge = `<g transform="translate(${node.x - 16}, ${node.y - 16})"><rect x="4" y="10" width="24" height="18" rx="3" fill="#FFF7EA"/><rect x="13" y="10" width="6" height="18" fill="#F4B942"/><rect x="4" y="16" width="24" height="6" fill="#F4B942"/></g>`;
      } else if (node.id === 'kitchen') {
        badge = `<g transform="translate(${node.x - 16}, ${node.y - 16})"><polygon points="16,3 2,16 30,16" fill="#FFF7EA"/><rect x="6" y="16" width="20" height="14" fill="#FBEAC8"/><rect x="13" y="21" width="6" height="9" fill="#7A4E32"/></g>`;
      } else {
        badge = `<g transform="translate(${node.x - 16}, ${node.y - 16})"><circle cx="16" cy="16" r="14" fill="#FFF7EA"/><line x1="16" y1="16" x2="16" y2="7" stroke="#081712" stroke-width="3" stroke-linecap="round"/><line x1="16" y1="16" x2="23" y2="16" stroke="#D93848" stroke-width="3" stroke-linecap="round"/></g>`;
      }

      return `<g data-map-loc="${node.id}" style="cursor:${isUnlocked ? 'pointer' : 'not-allowed'};opacity:${
        isUnlocked ? 1 : 0.72
      }" filter="url(#nodeShadow)">
        ${
          isUnlocked && !isSolved
            ? `<circle cx="${node.x}" cy="${node.y}" r="54" fill="none" stroke="#F4B942" stroke-width="3.5" class="animate-pulse-ring" style="transform-origin:${node.x}px ${node.y}px"/>`
            : ''
        }
        <circle cx="${node.x}" cy="${node.y}" r="45" fill="${
          isSolved ? '#166B4E' : isUnlocked ? node.color : '#22302B'
        }" stroke="${isUnlocked ? '#FFE9A8' : '#536B63'}" stroke-width="4.5"/>
        <circle cx="${node.x}" cy="${node.y}" r="38" fill="none" stroke="#FFFFFF" stroke-width="1.5" opacity="0.3"/>
        ${badge}
        ${
          isSolved
            ? `<g transform="translate(${node.x + 26}, ${node.y - 34})"><circle cx="0" cy="0" r="13.5" fill="#F4B942" stroke="#081712" stroke-width="2.5"/><path d="M -5 0 L -1 4 L 6 -4" fill="none" stroke="#081712" stroke-width="3" stroke-linecap="round"/></g>`
            : ''
        }
        ${
          !isUnlocked
            ? `<g transform="translate(${node.x + 26}, ${node.y - 34})"><circle cx="0" cy="0" r="14" fill="#0E261E" stroke="#F4B942" stroke-width="2"/><rect x="-5.5" y="-2" width="11" height="8.5" rx="2" fill="#F4B942"/><path d="M -3.5 -2 L -3.5 -5.5 A 3.5 3.5 0 0 1 3.5 -5.5 L 3.5 -2" fill="none" stroke="#F4B942" stroke-width="2"/></g>`
            : ''
        }
      </g>`;
    })
    .join('');

  const cards = nodes
    .map((node) => {
      const isUnlocked = unlocked[node.id];
      const isSolved = solved[node.id];
      const statusColor = isSolved
        ? 'var(--text-accent-pine)'
        : isUnlocked
        ? 'var(--text-accent-gold)'
        : 'var(--text-muted)';
      const statusLabel = isSolved
        ? lang === 'ar'
          ? 'مفتوح ✓'
          : 'Cleared ✓'
        : isUnlocked
        ? lang === 'ar'
          ? 'العب الآن!'
          : 'Enter Now!'
        : lang === 'ar'
        ? '🔒 مقفول'
        : '🔒 Locked';
      const subText = isSolved
        ? lang === 'ar'
          ? 'اكتمل اللغز! تقدر تزوره تاني'
          : 'Solved! Revisit anytime'
        : isUnlocked
        ? lang === 'ar'
          ? 'اضغط للدخول وحل اللغز'
          : 'Click to enter & solve'
        : lang === 'ar'
        ? 'حل الغرفة اللي قبلها عشان يتفتح'
        : 'Clear previous chamber to unlock';

      return `<button type="button" data-map-loc="${node.id}" ${isUnlocked ? '' : 'disabled'}
        class="btn btn-surface" style="flex-direction:column;align-items:stretch;text-align:start;padding:0.85rem;${
          isUnlocked ? 'border-color:var(--border-strong);' : 'opacity:0.6;'
        }">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
          <span style="font-weight:800;font-size:0.88rem;color:var(--text-primary);">${escapeHtml(node.label[lang])}</span>
          <span style="font-size:0.75rem;font-weight:800;color:${statusColor};">${statusLabel}</span>
        </div>
        <div style="font-size:0.74rem;font-weight:600;color:var(--text-muted);margin-top:0.25rem;">${subText}</div>
      </button>`;
    })
    .join('');

  return `<div class="scene-stage">
    <svg viewBox="0 0 940 390">
      <defs>
        <linearGradient id="mapSkyGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#061611"/><stop offset="60%" stop-color="#0D2C22"/><stop offset="100%" stop-color="#163F31"/></linearGradient>
        <linearGradient id="auroraRibbon" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#19875E" stop-opacity="0.15"/><stop offset="45%" stop-color="#38BDF8" stop-opacity="0.45"/><stop offset="80%" stop-color="#2FB080" stop-opacity="0.4"/><stop offset="100%" stop-color="#19875E" stop-opacity="0.1"/></linearGradient>
        <linearGradient id="snowSlope" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F5EFE6"/><stop offset="100%" stop-color="#C8DCEF"/></linearGradient>
        <filter id="nodeShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#04100B" flood-opacity="0.65"/></filter>
      </defs>
      <rect width="940" height="390" fill="url(#mapSkyGrad)"/>
      <circle cx="848" cy="64" r="46" fill="#FFE79E" opacity="0.14"/>
      <circle cx="848" cy="64" r="24" fill="#FFF4D1"/>
      <circle cx="859" cy="58" r="21" fill="#071913"/>
      <path d="M 0 85 Q 240 30 480 78 T 940 44 L 940 105 Q 680 132 420 96 T 0 116 Z" fill="url(#auroraRibbon)"/>
      ${stars}
      <path d="M 0 218 L 130 112 L 265 215 L 410 98 L 560 215 L 710 106 L 940 215 L 940 390 L 0 390 Z" fill="#0F2D23"/>
      <polygon points="130,112 104,136 156,136" fill="#DCE9F6" opacity="0.55"/>
      <polygon points="410,98 378,128 442,128" fill="#DCE9F6" opacity="0.55"/>
      <polygon points="710,106 680,134 740,134" fill="#DCE9F6" opacity="0.55"/>
      <path d="M 0 248 Q 220 202 470 244 T 940 228 L 940 390 L 0 390 Z" fill="url(#snowSlope)"/>
      <path d="M 0 322 Q 280 286 540 322 T 940 304 L 940 390 L 0 390 Z" fill="#BBD1E8"/>
      <g opacity="0.9">
        <rect x="64" y="206" width="38" height="28" fill="#4D2E20"/><polygon points="58,208 83,188 108,208" fill="#C82838" stroke="#FAF2E6" stroke-width="2.5"/><rect x="76" y="214" width="12" height="10" rx="2" fill="#F4B942"/>
        <rect x="466" y="198" width="44" height="32" fill="#4D2E20"/><polygon points="460,200 488,176 516,200" fill="#166B4E" stroke="#FAF2E6" stroke-width="2.5"/><rect x="480" y="208" width="14" height="12" rx="2" fill="#F4B942"/>
      </g>
      <path d="M 155 278 Q 265 190 375 158 Q 485 218 595 280 Q 695 205 785 138" fill="none" stroke="#597496" stroke-width="18" stroke-linecap="round"/>
      <path d="M 155 278 Q 265 190 375 158 Q 485 218 595 280 Q 695 205 785 138" fill="none" stroke="#F4B942" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="12 12"/>
      ${trees}
      ${nodeSvg}
    </svg>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:0.75rem;padding:1rem;background:var(--bg-surface-2);border-top:1px solid var(--border-subtle);">
      ${cards}
    </div>
  </div>`;
}

export function renderLocationScene(location, lang, solved, hasItem) {
  let svg = '';
  let objects = [];

  if (location === 'village') {
    const winCol = solved ? '#FFE48B' : '#1E345A';
    objects = [
      { id: 'lantern_note', ar: 'ورقة عمود النور', en: 'Lantern Note' },
      { id: 'garland_sign', ar: 'لوحة ألوان الزينة', en: 'Garland Sign' },
      { id: 'village_gift', ar: 'صندوق الهدية', en: 'Gift Box' },
      { id: 'light_panel', ar: 'لوحة تحكم الأنوار', en: 'Light Control Box' },
    ];
    svg = `<svg viewBox="0 0 920 480">
      <defs>
        <linearGradient id="vilSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#05130E"/><stop offset="65%" stop-color="#0B271D"/><stop offset="100%" stop-color="#144031"/></linearGradient>
        <radialGradient id="lanternPool" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FFE17D" stop-opacity="0.65"/><stop offset="100%" stop-color="#F4B942" stop-opacity="0"/></radialGradient>
        <linearGradient id="cottageTimber" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#4F3021"/><stop offset="100%" stop-color="#321D14"/></linearGradient>
        <linearGradient id="roofRedGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#E63948"/><stop offset="100%" stop-color="#941825"/></linearGradient>
        <linearGradient id="snowPlazaGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F5EFE6"/><stop offset="100%" stop-color="#C4D8EE"/></linearGradient>
        <filter id="vilDrop" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="4" flood-color="#04110B" flood-opacity="0.6"/></filter>
      </defs>
      <rect width="920" height="480" fill="url(#vilSky)"/>
      <path d="M 0 110 Q 250 48 490 95 T 920 62 L 920 135 Q 640 165 390 120 T 0 144 Z" fill="#1C7A5D" opacity="0.4"/>
      ${[[70, 48], [160, 28], [275, 62], [385, 34], [555, 42], [685, 28], [845, 56], [320, 92], [610, 78]]
        .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${solved ? 3.4 : 2.3}" fill="${solved ? '#FFE48B' : '#A9CFC1'}" class="${i % 2 === 0 ? 'twinkle-odd' : 'twinkle-even'}"/>`).join('')}
      <circle cx="790" cy="76" r="52" fill="#FFF3D6" opacity="0.14"/>
      <circle cx="790" cy="76" r="30" fill="#FFF3D6"/>
      <circle cx="804" cy="68" r="26" fill="#071B14"/>
      <path d="M 0 280 L 120 185 L 260 275 L 430 175 L 610 275 L 770 188 L 920 268 L 920 380 L 0 380 Z" fill="#0F2D23"/>
      ${[40, 290, 650, 880].map((fx) => `<polygon points="${fx},220 ${fx - 26},290 ${fx + 26},290" fill="#133D2E"/>`).join('')}
      <path d="M 0 342 Q 250 315 460 338 T 920 330 L 920 480 L 0 480 Z" fill="url(#snowPlazaGrad)"/>
      <ellipse cx="460" cy="392" rx="220" ry="38" fill="#89A2BF" opacity="0.32"/>
      ${solved ? `<g opacity="0.4"><ellipse cx="122" cy="364" rx="92" ry="18" fill="#F4B942"/><ellipse cx="792" cy="366" rx="92" ry="18" fill="#F4B942"/><ellipse cx="460" cy="365" rx="165" ry="26" fill="#F4B942"/></g>` : ''}
      <g filter="url(#vilDrop)">
        <rect x="64" y="152" width="24" height="48" fill="#6E3D2D" stroke="#3D2016" stroke-width="2"/>
        <circle cx="76" cy="134" r="9" fill="#E8F1FA" opacity="0.5" class="twinkle-odd"/>
        <circle cx="90" cy="112" r="12" fill="#E8F1FA" opacity="0.35" class="twinkle-even"/>
        <rect x="38" y="218" width="174" height="126" fill="url(#cottageTimber)"/>
        <rect x="38" y="218" width="174" height="10" fill="#2A1710"/>
        <rect x="122" y="218" width="8" height="126" fill="#2A1710"/>
        <polygon points="24,224 125,146 226,224" fill="url(#roofRedGrad)"/>
        <polygon points="24,224 125,146 226,224" fill="none" stroke="#FAF2E6" stroke-width="8" stroke-linejoin="round"/>
        ${[46, 68, 90, 160, 182, 204].map((ix) => `<polygon points="${ix},226 ${ix + 6},226 ${ix + 3},238" fill="#DFF2FF"/>`).join('')}
        <rect x="56" y="252" width="46" height="40" rx="5" fill="${winCol}" stroke="#FAF2E6" stroke-width="3.5"/>
        <line x1="79" y1="252" x2="79" y2="292" stroke="#321D14" stroke-width="3"/><line x1="56" y1="272" x2="102" y2="272" stroke="#321D14" stroke-width="3"/>
        <rect x="144" y="252" width="46" height="40" rx="5" fill="${winCol}" stroke="#FAF2E6" stroke-width="3.5"/>
        <line x1="167" y1="252" x2="167" y2="292" stroke="#321D14" stroke-width="3"/><line x1="144" y1="272" x2="190" y2="272" stroke="#321D14" stroke-width="3"/>
        <rect x="106" y="294" width="38" height="50" rx="6" fill="#8C5434" stroke="#FAF2E6" stroke-width="2.5"/>
        <circle cx="125" cy="312" r="9" fill="none" stroke="#166B4E" stroke-width="4.5"/><circle cx="125" cy="304" r="2.8" fill="#C82838"/>
      </g>
      <g filter="url(#vilDrop)">
        <rect x="816" y="156" width="24" height="46" fill="#6E3D2D"/>
        <rect x="702" y="222" width="180" height="122" fill="#1C3D31"/><rect x="790" y="222" width="92" height="122" fill="#152E25"/>
        <polygon points="690,226 792,150 894,226" fill="#166B4E"/>
        <polygon points="690,226 792,150 894,226" fill="none" stroke="#FAF2E6" stroke-width="8" stroke-linejoin="round"/>
        <rect x="720" y="252" width="44" height="38" rx="5" fill="${winCol}" stroke="#FAF2E6" stroke-width="3.5"/><line x1="742" y1="252" x2="742" y2="290" stroke="#152E25" stroke-width="3"/>
        <rect x="818" y="252" width="44" height="38" rx="5" fill="${winCol}" stroke="#FAF2E6" stroke-width="3.5"/><line x1="840" y1="252" x2="840" y2="290" stroke="#152E25" stroke-width="3"/>
        <rect x="772" y="296" width="38" height="48" rx="6" fill="#8C5434" stroke="#FAF2E6" stroke-width="2.5"/>
      </g>
      <g class="scene-hotspot" data-hotspot="lantern_note" data-label-ar="ورقة عمود النور (اضغط للفحص)" data-label-en="Lantern Post Note (Click to inspect)" filter="url(#vilDrop)">
        <circle cx="255" cy="176" r="56" fill="url(#lanternPool)" class="twinkle-odd"/>
        <rect x="249" y="182" width="12" height="168" fill="#1B2A38" stroke="#0C141D" stroke-width="2"/>
        <rect x="236" y="340" width="38" height="14" rx="5" fill="#1B2A38"/>
        <rect x="232" y="156" width="46" height="38" rx="7" fill="#FFE18B" stroke="#1B2A38" stroke-width="3.5"/>
        <polygon points="222,158 255,134 288,158" fill="#1B2A38"/>
        <rect x="238" y="232" width="38" height="44" rx="5" fill="#FBEAC8" stroke="#DFAA4B" stroke-width="3"/>
        <circle cx="257" cy="236" r="5" fill="#C82838"/>
        <line x1="245" y1="250" x2="269" y2="250" stroke="#7A5230" stroke-width="2.5"/><line x1="245" y1="261" x2="265" y2="261" stroke="#7A5230" stroke-width="2.5"/>
        ${!hasItem('garland_note') ? `<circle cx="278" cy="232" r="9" fill="#F4B942" stroke="#081712" stroke-width="2.5" class="animate-pulse-ring" style="transform-origin:278px 232px"/>` : ''}
      </g>
      <g filter="url(#vilDrop)">
        <rect x="438" y="318" width="44" height="42" fill="#5C3A28"/>
        <polygon points="460,76 358,192 562,192" fill="#19875E"/>
        <polygon points="460,136 332,262 588,262" fill="#146848"/>
        <polygon points="460,196 304,328 616,328" fill="#167A55"/>
        <path d="M 358 192 Q 460 206 562 192" fill="none" stroke="#F4B942" stroke-width="5" stroke-dasharray="9 6"/>
        <path d="M 332 258 Q 460 278 588 258" fill="none" stroke="#D93848" stroke-width="5" stroke-dasharray="9 6"/>
        <path d="M 308 320 Q 460 338 612 320" fill="none" stroke="#63CBE3" stroke-width="4" stroke-dasharray="9 6"/>
        ${solved ? '<circle cx="460" cy="68" r="36" fill="url(#lanternPool)"/>' : ''}
        <polygon points="460,40 468,61 490,61 473,74 479,95 460,83 441,95 447,74 430,61 452,61" fill="${solved ? '#FFE184' : '#435578'}" stroke="#FFF4CC" stroke-width="2" class="${solved ? 'twinkle-odd' : ''}"/>
        ${[[432, 166, '#F4B942'], [488, 198, '#D93848'], [416, 242, '#63CBE3'], [508, 276, '#32BC89'], [382, 296, '#F4B942'], [458, 300, '#D93848']]
          .map(([bx, by, bc]) => `<g><circle cx="${bx}" cy="${by}" r="11" fill="${solved ? bc : '#324466'}" stroke="#FFF4CC" stroke-width="1.5"/><circle cx="${bx - 3}" cy="${by - 3}" r="3" fill="#FFFFFF" opacity="0.55"/></g>`).join('')}
      </g>
      <g class="scene-hotspot" data-hotspot="garland_sign" data-label-ar="لوحة ألوان الزينة" data-label-en="Garland Color Sign" filter="url(#vilDrop)">
        <rect x="368" y="422" width="12" height="28" fill="#5C3A28"/>
        <rect x="314" y="362" width="120" height="66" rx="12" fill="#17382C" stroke="#DFAA4B" stroke-width="4"/>
        <circle cx="340" cy="395" r="10.5" fill="#F4B942" stroke="#FFF4CC" stroke-width="1.5"/>
        <circle cx="364" cy="395" r="10.5" fill="#D93848" stroke="#FFF4CC" stroke-width="1.5"/>
        <circle cx="388" cy="395" r="10.5" fill="#48CAE4" stroke="#FFF4CC" stroke-width="1.5"/>
        <circle cx="412" cy="395" r="10.5" fill="#19875E" stroke="#FFF4CC" stroke-width="1.5"/>
      </g>
      <g class="scene-hotspot" data-hotspot="light_panel" data-label-ar="لوحة تحكم أنوار الشجرة" data-label-en="Tree Light Control Panel" filter="url(#vilDrop)">
        ${!solved ? `<rect x="472" y="340" width="104" height="90" rx="16" fill="none" stroke="#F4B942" stroke-width="3" class="animate-pulse-ring" style="transform-origin:524px 385px"/>` : ''}
        <rect x="478" y="346" width="92" height="78" rx="12" fill="#13382C" stroke="#48CAE4" stroke-width="4"/>
        <rect x="491" y="358" width="66" height="28" rx="6" fill="#081712" stroke="#2D5A4B" stroke-width="1.5"/>
        <circle cx="502" cy="372" r="4.5" fill="${solved ? '#19875E' : '#D93848'}"/>
        <circle cx="517" cy="372" r="4.5" fill="#F4B942"/>
        <circle cx="532" cy="372" r="4.5" fill="#48CAE4"/>
        <circle cx="547" cy="372" r="4.5" fill="#19875E"/>
        <rect x="498" y="396" width="52" height="16" rx="6" fill="#DFAA4B"/>
      </g>
      <g class="scene-hotspot" data-hotspot="village_gift" data-label-ar="صندوق الهدية" data-label-en="Festive Gift Box" filter="url(#vilDrop)">
        ${!hasItem('tree_brass_key') ? `<circle cx="640" cy="357" r="42" fill="none" stroke="#F4B942" stroke-width="3" class="animate-pulse-ring" style="transform-origin:640px 357px"/>` : ''}
        <rect x="606" y="328" width="68" height="58" rx="9" fill="#C82838" stroke="#FFF7EA" stroke-width="3"/>
        <rect x="602" y="322" width="76" height="14" rx="4" fill="#DF3848" stroke="#FFF7EA" stroke-width="2"/>
        <rect x="635" y="322" width="10" height="64" fill="#F4B942"/>
        <rect x="606" y="352" width="68" height="10" fill="#F4B942"/>
        <circle cx="631" cy="316" r="8" fill="#F4B942" stroke="#FFF4CC" stroke-width="1.5"/>
        <circle cx="649" cy="316" r="8" fill="#F4B942" stroke="#FFF4CC" stroke-width="1.5"/>
      </g>
    </svg>`;
  } else if (location === 'workshop') {
    objects = [
      { id: 'blueprint', ar: 'مخطط الترابيزة', en: 'Workbench Blueprint' },
      { id: 'machine_panel', ar: 'لوحة تشغيل المكنة', en: 'Machine Control Panel' },
      { id: 'toy_sorter', ar: 'صناديق فرز الألعاب', en: 'Toy Sorting Crates' },
      { id: 'jingle_talk', ar: 'الروبوت Jingle', en: 'Talk to Jingle' },
    ];
    svg = `<svg viewBox="0 0 920 480">
      <defs>
        <linearGradient id="wsWallGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#122B22"/><stop offset="100%" stop-color="#1D4033"/></linearGradient>
        <linearGradient id="wsLampCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFE082" stop-opacity="0.32"/><stop offset="100%" stop-color="#FFE082" stop-opacity="0"/></linearGradient>
        <filter id="wsShadow" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#04110B" flood-opacity="0.55"/></filter>
      </defs>
      <rect width="920" height="480" fill="url(#wsWallGrad)"/>
      <rect x="0" y="0" width="920" height="34" fill="#5C3A28"/>
      <rect x="0" y="345" width="920" height="135" fill="#462B1D"/>
      ${[120, 260, 400, 540, 680, 820].map((px) => `<line x1="${px}" y1="34" x2="${px}" y2="345" stroke="#0F221B" stroke-width="2" opacity="0.55"/>`).join('')}
      <rect x="24" y="34" width="24" height="311" fill="#5C3A28"/><rect x="872" y="34" width="24" height="311" fill="#5C3A28"/>
      <path d="M 100 34 Q 460 72 820 34" fill="none" stroke="#DFAA4B" stroke-width="2.5"/>
      ${[180, 240, 390, 460, 530, 680, 740].map((px, i) => `<polygon points="${px - 12},44 ${px + 12},44 ${px},68" fill="${i % 2 === 0 ? '#D93848' : '#19875E'}" stroke="#F4B942" stroke-width="1.2"/>`).join('')}
      ${[320, 620].map((lx) => `<g><polygon points="${lx},54 ${lx - 90},250 ${lx + 90},250" fill="url(#wsLampCone)"/><line x1="${lx}" y1="34" x2="${lx}" y2="52" stroke="#DFAA4B" stroke-width="3"/><path d="M ${lx - 22} 58 Q ${lx} 42 ${lx + 22} 58 Z" fill="#DFAA4B"/><circle cx="${lx}" cy="60" r="7" fill="#FFF3C4"/></g>`).join('')}
      <g filter="url(#wsShadow)">
        <rect x="74" y="68" width="144" height="122" rx="12" fill="#081C15" stroke="#7A4E32" stroke-width="9"/>
        <circle cx="118" cy="102" r="3" fill="#F4B942" class="twinkle-odd"/><circle cx="172" cy="94" r="2.5" fill="#FFF7EA" class="twinkle-even"/>
        <path d="M 74 168 Q 146 154 218 168 L 218 190 L 74 190 Z" fill="#DCE9F6" opacity="0.8"/>
        <line x1="146" y1="68" x2="146" y2="190" stroke="#7A4E32" stroke-width="6"/><line x1="74" y1="129" x2="218" y2="129" stroke="#7A4E32" stroke-width="6"/>
      </g>
      <g filter="url(#wsShadow)">
        <rect x="242" y="136" width="222" height="14" rx="4" fill="#7A4E32" stroke="#4D2F1C" stroke-width="2"/>
        ${[252, 286, 320].map((gx) => `<rect x="${gx}" y="102" width="26" height="34" rx="4" fill="#D93848" stroke="#FFF7EA" stroke-width="1.5"/><rect x="${gx + 10.5}" y="102" width="5" height="34" fill="#F4B942"/>`).join('')}
        <polygon points="370,94 375,107 389,108 378,117 381,130 370,122 359,130 362,117 351,108 365,107" fill="#F4B942" stroke="#FFF4CC" stroke-width="1.5"/>
        ${[410, 444].map((cx) => `<g class="${solved ? 'animate-spin-slow' : ''}" style="transform-origin:${cx}px 116px"><circle cx="${cx}" cy="116" r="13" fill="#E69F2E" stroke="#FFF4CC" stroke-width="1.5"/><circle cx="${cx}" cy="116" r="4.5" fill="#172A24"/></g>`).join('')}
      </g>
      <g filter="url(#wsShadow)">
        <rect x="255" y="255" width="450" height="50" rx="24" fill="#1D382F" stroke="#DFAA4B" stroke-width="3.5"/>
        ${[305, 395, 485, 575, 665].map((cx) => `<circle cx="${cx}" cy="280" r="15" fill="${solved ? '#F4B942' : '#436459'}" stroke="#0F201A" stroke-width="2"/><circle cx="${cx}" cy="280" r="5" fill="#0F201A"/>`).join('')}
      </g>
      <g class="scene-hotspot" data-hotspot="blueprint" data-label-ar="مخطط تشغيل الورشة" data-label-en="Workbench Blueprint" filter="url(#wsShadow)">
        ${!hasItem('jingle_battery') ? `<rect x="76" y="226" width="138" height="56" rx="8" fill="none" stroke="#F4B942" stroke-width="3" class="animate-pulse-ring" style="transform-origin:145px 254px"/>` : ''}
        <rect x="62" y="256" width="166" height="90" rx="6" fill="#7A4E32" stroke="#4D2F1C" stroke-width="2"/>
        <rect x="82" y="232" width="126" height="44" rx="5" fill="#1D4ED8" stroke="#FFF7EA" stroke-width="3"/>
        <line x1="98" y1="247" x2="188" y2="247" stroke="#FFF7EA" stroke-width="3.5"/><line x1="98" y1="260" x2="164" y2="260" stroke="#93C5FD" stroke-width="3"/>
      </g>
      <g class="scene-hotspot" data-hotspot="toy_sorter" data-label-ar="صناديق فرز الألعاب" data-label-en="Toy Sorting Crates" filter="url(#wsShadow)">
        <rect x="278" y="352" width="92" height="74" rx="8" fill="#C48F4C" stroke="#F4B942" stroke-width="3.5"/>
        <rect x="386" y="352" width="92" height="74" rx="8" fill="#C48F4C" stroke="#D93848" stroke-width="3.5"/>
        <rect x="494" y="352" width="92" height="74" rx="8" fill="#C48F4C" stroke="#48CAE4" stroke-width="3.5"/>
        <polygon points="324,218 330,232 345,233 333,242 337,255 324,248 311,255 315,242 303,233 318,232" fill="#F4B942"/>
        <circle cx="432" cy="236" r="15" fill="#D93848" stroke="#FFF7EA" stroke-width="2"/>
        <circle cx="540" cy="236" r="15" fill="#48CAE4" stroke="#FFF7EA" stroke-width="2"/>
      </g>
      <g class="scene-hotspot" data-hotspot="machine_panel" data-label-ar="لوحة تشغيل المكنة" data-label-en="Machine Power Switchboard" filter="url(#wsShadow)">
        ${!hasItem('jingle_battery') ? `<rect x="484" y="70" width="192" height="140" rx="18" fill="none" stroke="#F4B942" stroke-width="3" class="animate-pulse-ring" style="transform-origin:580px 140px"/>` : ''}
        <rect x="490" y="76" width="180" height="128" rx="14" fill="#13382C" stroke="#F4B942" stroke-width="4"/>
        <rect x="512" y="106" width="36" height="62" rx="6" fill="#D93848" stroke="#FFF7EA" stroke-width="2"/>
        <circle cx="580" cy="137" r="22" fill="#F4B942" stroke="#FFF7EA" stroke-width="2"/>
        <rect x="618" y="106" width="30" height="62" rx="6" fill="#19875E" stroke="#FFF7EA" stroke-width="2"/>
      </g>
      <g class="scene-hotspot" data-hotspot="jingle_talk" data-label-ar="الروبوت Jingle" data-label-en="Talk to Jingle" transform="translate(730, 212)">
        ${renderJingleCharacter(solved ? 'delighted' : 'worried', 156)}
      </g>
    </svg>`;
  } else if (location === 'kitchen') {
    objects = [
      { id: 'recipe_book', ar: 'كتاب الوصفات', en: 'Recipe Book' },
      { id: 'oven_note', ar: 'ملاحظة الفرن', en: 'Oven Note' },
      { id: 'jars_shelf', ar: 'برطمانات المكونات', en: 'Ingredient Jars' },
      { id: 'mixing_bowl', ar: 'طبق العجن السحري', en: 'Magic Mixing Bowl' },
    ];
    svg = `<svg viewBox="0 0 920 480">
      <defs>
        <linearGradient id="bakeryWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1B3A2E"/><stop offset="100%" stop-color="#2B4F3F"/></linearGradient>
        <linearGradient id="hearthGlow" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFE184"/><stop offset="100%" stop-color="#D96B27"/></linearGradient>
        <filter id="kitDrop" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#04110B" flood-opacity="0.55"/></filter>
      </defs>
      <rect width="920" height="480" fill="url(#bakeryWall)"/>
      <rect x="0" y="0" width="920" height="24" fill="#C82838"/>
      ${Array.from({ length: 16 }, (_, i) => `<rect x="${i * 60}" y="0" width="30" height="24" fill="#FAF2E6"/>`).join('')}
      <path d="M 0 30 Q 230 62 460 30 Q 690 62 920 30" fill="none" stroke="#166B4E" stroke-width="10"/>
      ${[140, 320, 580, 760].map((gx) => `<circle cx="${gx}" cy="45" r="5.5" fill="#F4B942" class="twinkle-odd"/>`).join('')}
      ${[636, 672].map((kx, i) => `<g opacity="0.88"><line x1="${kx}" y1="34" x2="${kx}" y2="62" stroke="#DFAA4B" stroke-width="3"/><circle cx="${kx}" cy="${76 + i * 4}" r="${14 - i * 2}" fill="#B86B35" stroke="#FFE194" stroke-width="2"/></g>`).join('')}
      <rect x="705" y="54" width="150" height="118" rx="12" fill="#091D16" stroke="#FAF2E6" stroke-width="6"/>
      <line x1="780" y1="54" x2="780" y2="172" stroke="#FAF2E6" stroke-width="4"/><line x1="705" y1="113" x2="855" y2="113" stroke="#FAF2E6" stroke-width="4"/>
      <circle cx="745" cy="86" r="3" fill="#F4B942" class="twinkle-even"/>
      <rect x="0" y="304" width="920" height="176" fill="#6E4730"/><rect x="0" y="294" width="920" height="18" fill="#FBEAC8"/>
      <g class="scene-hotspot" data-hotspot="oven_note" data-label-ar="الفرن والملاحظة الصفرا" data-label-en="Warm Oven & Secret Note" filter="url(#kitDrop)">
        <rect x="52" y="122" width="198" height="180" rx="16" fill="#C82838" stroke="#FAF2E6" stroke-width="4"/>
        <rect x="78" y="88" width="146" height="36" rx="6" fill="#9E1B28"/>
        <rect x="82" y="172" width="136" height="96" rx="10" fill="${solved ? 'url(#hearthGlow)' : '#281A18'}" stroke="#FBEAC8" stroke-width="4"/>
        ${solved ? '<path d="M 122 268 Q 150 210 178 268 Z" fill="#FFF7DA" class="twinkle-odd"/>' : ''}
        <rect x="206" y="136" width="36" height="36" rx="4" fill="#F4B942" stroke="#FFF3D6" stroke-width="2"/>
        <circle cx="224" cy="141" r="3" fill="#C82838"/>
        <line x1="212" y1="150" x2="236" y2="150" stroke="#132240" stroke-width="2.5"/><line x1="212" y1="160" x2="231" y2="160" stroke="#132240" stroke-width="2.5"/>
      </g>
      <g class="scene-hotspot" data-hotspot="jars_shelf" data-label-ar="برطمانات المكونات" data-label-en="Spice Jars Shelf" filter="url(#kitDrop)">
        <rect x="292" y="156" width="320" height="14" rx="4" fill="#FBEAC8" stroke="#C59853" stroke-width="2"/>
        ${[{ x: 312, c: '#F4B942' }, { x: 374, c: '#D97A3E' }, { x: 436, c: '#8B4513' }, { x: 498, c: '#19875E' }, { x: 560, c: '#48CAE4' }]
          .map((j) => `<rect x="${j.x}" y="98" width="42" height="58" rx="9" fill="${j.c}" stroke="#FFF7EA" stroke-width="2.5"/><rect x="${j.x + 7}" y="106" width="8" height="32" rx="4" fill="#FFFFFF" opacity="0.28"/><rect x="${j.x + 6}" y="88" width="30" height="12" rx="3" fill="#DFAA4B" stroke="#FFF7EA" stroke-width="1.5"/>`).join('')}
      </g>
      <g class="scene-hotspot" data-hotspot="recipe_book" data-label-ar="كتاب الوصفات السحري" data-label-en="Magical Recipe Book" filter="url(#kitDrop)">
        <rect x="304" y="246" width="140" height="48" rx="6" fill="#FFF7EA" stroke="#F4B942" stroke-width="3.5"/>
        <line x1="374" y1="246" x2="374" y2="294" stroke="#D93848" stroke-width="3.5"/>
        <line x1="318" y1="262" x2="360" y2="262" stroke="#4D2F20" stroke-width="3"/><line x1="318" y1="274" x2="352" y2="274" stroke="#4D2F20" stroke-width="3"/><line x1="388" y1="262" x2="430" y2="262" stroke="#4D2F20" stroke-width="3"/>
      </g>
      <g class="scene-hotspot" data-hotspot="mixing_bowl" data-label-ar="طبق العجن السحري" data-label-en="Magic Mixing Bowl" filter="url(#kitDrop)">
        ${!solved ? `<circle cx="591" cy="272" r="62" fill="none" stroke="#F4B942" stroke-width="3" class="animate-pulse-ring" style="transform-origin:591px 272px"/>` : ''}
        <path d="M 518 248 L 664 248 Q 648 304 591 304 Q 534 304 518 248 Z" fill="#38BDF8" stroke="#FFF7EA" stroke-width="3.5"/>
        <rect x="618" y="206" width="11" height="52" rx="4" fill="#FBEAC8" transform="rotate(20 623 228)"/>
      </g>
      <g transform="translate(756, 188)" class="animate-float" filter="url(#kitDrop)">
        <circle cx="34" cy="24" r="20" fill="#C67B42" stroke="#FAF2E6" stroke-width="2"/><rect x="18" y="42" width="32" height="48" rx="12" fill="#C67B42" stroke="#FAF2E6" stroke-width="2"/>
        <circle cx="27" cy="21" r="3.5" fill="#FFF7EA"/><circle cx="41" cy="21" r="3.5" fill="#FFF7EA"/>
        <path d="M 27 31 Q 34 37 41 31" fill="none" stroke="#FFF7EA" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="34" cy="56" r="4.5" fill="#D93848"/><circle cx="34" cy="72" r="4.5" fill="#19875E"/>
      </g>
    </svg>`;
  } else {
    objects = [
      { id: 'tower_alcove', ar: 'خزنة البلورة', en: 'Crystal Alcove' },
      { id: 'clock_plaque', ar: 'اللوحة النحاسية', en: 'Brass Plaque' },
      { id: 'final_clock', ar: 'لوحة الساعة السحرية', en: 'Magical Clock Panel' },
    ];
    svg = `<svg viewBox="0 0 920 480">
      <defs>
        <radialGradient id="towerGlow" cx="50%" cy="44%" r="60%"><stop offset="0%" stop-color="#164234"/><stop offset="100%" stop-color="#071711"/></radialGradient>
        <filter id="towerDrop" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#020906" flood-opacity="0.65"/></filter>
      </defs>
      <rect width="920" height="480" fill="url(#towerGlow)"/>
      <path d="M 68 308 L 68 136 A 62 62 0 0 1 192 136 L 192 308 Z" fill="#06120E" stroke="#DFAA4B" stroke-width="6"/>
      <path d="M 728 308 L 728 136 A 62 62 0 0 1 852 136 L 852 308 Z" fill="#06120E" stroke="#DFAA4B" stroke-width="6"/>
      <circle cx="130" cy="126" r="2.8" fill="#F4B942" class="twinkle-odd"/><circle cx="790" cy="118" r="2.8" fill="#FFF7EA" class="twinkle-even"/>
      <g opacity="0.48" class="${solved ? 'animate-spin-slow' : ''}" style="transform-origin:310px 180px">
        ${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((d) => `<rect x="303" y="96" width="14" height="22" rx="3" fill="#B8832A" transform="rotate(${d} 310 180)"/>`).join('')}
        <circle cx="310" cy="180" r="66" fill="#8C6220" stroke="#DFAA4B" stroke-width="5"/>
      </g>
      <g opacity="0.48" class="${solved ? 'animate-spin-slow' : ''}" style="transform-origin:610px 215px">
        ${[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((d) => `<rect x="604" y="146" width="12" height="18" rx="3" fill="#B8832A" transform="rotate(${d} 610 215)"/>`).join('')}
        <circle cx="610" cy="215" r="54" fill="#8C6220" stroke="#DFAA4B" stroke-width="5"/>
      </g>
      <rect x="0" y="376" width="920" height="104" fill="#133328"/>
      <g opacity="0.72">
        <line x1="460" y1="330" x2="${solved ? 460 : 444}" y2="412" stroke="#DFAA4B" stroke-width="5"/>
        <circle cx="${solved ? 460 : 444}" cy="416" r="22" fill="#F4B942" stroke="#FFF4CC" stroke-width="3"/>
      </g>
      <g class="scene-hotspot" data-hotspot="final_clock" data-label-ar="لوحة الساعة السحرية" data-label-en="Magical Christmas Clock" filter="url(#towerDrop)">
        ${!solved ? `<circle cx="460" cy="210" r="152" fill="none" stroke="#F4B942" stroke-width="3.5" class="animate-pulse-ring" style="transform-origin:460px 210px"/>` : ''}
        <circle cx="460" cy="210" r="142" fill="#183E31" stroke="#F4B942" stroke-width="11"/>
        <circle cx="460" cy="210" r="116" fill="#081712" stroke="#DFAA4B" stroke-width="2.5"/>
        <text x="460" y="92" text-anchor="middle" fill="#FFE6A3" font-size="13" font-weight="900">XII</text>
        <text x="582" y="215" text-anchor="middle" fill="#FFE6A3" font-size="13" font-weight="900">III</text>
        <text x="460" y="336" text-anchor="middle" fill="#FFE6A3" font-size="13" font-weight="900">VI</text>
        <text x="338" y="215" text-anchor="middle" fill="#FFE6A3" font-size="13" font-weight="900">IX</text>
        <circle cx="460" cy="114" r="17" fill="${solved ? '#F4B942' : '#1E3E33'}" stroke="#F4B942" stroke-width="2.5"/>
        <circle cx="556" cy="210" r="17" fill="${solved ? '#F4B942' : '#1E3E33'}" stroke="#F4B942" stroke-width="2.5"/>
        <circle cx="460" cy="306" r="17" fill="${solved ? '#D97A3E' : '#1E3E33'}" stroke="#F4B942" stroke-width="2.5"/>
        <circle cx="364" cy="210" r="17" fill="${solved ? '#48CAE4' : '#1E3E33'}" stroke="#F4B942" stroke-width="2.5"/>
        <line x1="460" y1="210" x2="${solved ? 460 : 510}" y2="${solved ? 140 : 175}" stroke="#FFF7EA" stroke-width="7.5" stroke-linecap="round"/>
        <line x1="460" y1="210" x2="${solved ? 460 : 418}" y2="${solved ? 128 : 252}" stroke="#D93848" stroke-width="5" stroke-linecap="round"/>
        <circle cx="460" cy="210" r="11" fill="#F4B942"/>
      </g>
      <g class="scene-hotspot" data-hotspot="clock_plaque" data-label-ar="اللوحة النحاسية" data-label-en="Brass Dial Plaque" filter="url(#towerDrop)">
        <rect x="200" y="344" width="134" height="66" rx="10" fill="#8C6220" stroke="#F4B942" stroke-width="3.5"/>
        <line x1="220" y1="366" x2="314" y2="366" stroke="#FFF4CC" stroke-width="4"/><line x1="220" y1="384" x2="294" y2="384" stroke="#FFF4CC" stroke-width="4"/>
      </g>
      <g class="scene-hotspot" data-hotspot="tower_alcove" data-label-ar="خزنة البلورة" data-label-en="Crystal Alcove" filter="url(#towerDrop)">
        ${!hasItem('frag_tower') ? `<rect x="619" y="314" width="106" height="96" rx="14" fill="none" stroke="#48CAE4" stroke-width="3" class="animate-pulse-ring" style="transform-origin:672px 362px"/>` : ''}
        <rect x="625" y="320" width="94" height="84" rx="10" fill="#143329" stroke="#48CAE4" stroke-width="3.5"/>
        ${!hasItem('frag_tower') ? '<polygon points="672,338 690,358 672,386 654,358" fill="#48CAE4" stroke="#E0F7FF" stroke-width="2"/>' : ''}
      </g>
    </svg>`;
  }

  return `<div class="scene-stage">
    <div id="scene-hover-badge" class="hidden" style="position:absolute;top:0.75rem;inset-inline-start:0.75rem;z-index:20;padding:0.35rem 0.8rem;border-radius:0.75rem;background:rgba(11,31,24,0.95);border:2px solid #F4B942;font-size:0.76rem;font-weight:800;color:#FAF2E6;"></div>
    ${svg}
    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;padding:0.85rem;background:var(--bg-surface-2);border-top:1px solid var(--border-subtle);">
      <span style="font-size:0.76rem;font-weight:800;color:var(--text-accent-gold);">${lang === 'ar' ? 'أماكن تقدر تفحصها:' : 'Inspectable Objects:'}</span>
      ${objects
        .map(
          (o) =>
            `<button type="button" data-hotspot="${o.id}" class="btn btn-surface" style="padding:0.4rem 0.75rem;font-size:0.76rem;">${escapeHtml(
              o[lang]
            )}</button>`
        )
        .join('')}
    </div>
  </div>`;
}
