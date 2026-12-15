import { escapeHtml } from '../utils.js';

export function renderTrainItemSymbolSvg(symbol, size = 34) {
  switch (symbol) {
    case 'ticket':
      return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
        <defs><linearGradient id="tSymGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFE99E"/><stop offset="100%" stop-color="#C98A22"/></linearGradient></defs>
        <rect x="5" y="12" width="38" height="24" rx="4" fill="url(#tSymGold)" stroke="#FFF7DA" stroke-width="1.5"/>
        <circle cx="5" cy="24" r="4" fill="#0B1F18"/><circle cx="43" cy="24" r="4" fill="#0B1F18"/>
        <rect x="10" y="16" width="28" height="16" rx="2" fill="none" stroke="#6E4414" stroke-width="1.2" stroke-dasharray="3 2"/>
        <polygon points="24,17 26.2,21.5 31,22 27.3,25.2 28.5,30 24,27.3 19.5,30 20.7,25.2 17,22 21.8,21.5" fill="#C82838"/>
      </svg>`;
    case 'gear':
      return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
        <defs><linearGradient id="tSymBrass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFE194"/><stop offset="100%" stop-color="#B8761A"/></linearGradient></defs>
        ${[0, 45, 90, 135, 180, 225, 270, 315].map((d) => `<rect x="20.5" y="3" width="7" height="10" rx="2" fill="url(#tSymBrass)" transform="rotate(${d} 24 24)"/>`).join('')}
        <circle cx="24" cy="24" r="14.5" fill="url(#tSymBrass)" stroke="#FFF4CC" stroke-width="1.5"/>
        <circle cx="24" cy="24" r="6" fill="#0E241C" stroke="#8C5912" stroke-width="2"/>
      </svg>`;
    case 'parcel':
      return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="8" y="13" width="32" height="26" rx="4" fill="#C82838" stroke="#FAF2E6" stroke-width="2"/>
        <rect x="7" y="11" width="34" height="7" rx="3" fill="#E03848"/>
        <rect x="21" y="11" width="6" height="28" fill="#F4B942"/><rect x="8" y="23" width="32" height="5" fill="#F4B942"/>
        <circle cx="20" cy="8.5" r="3.5" fill="#F4B942"/><circle cx="28" cy="8.5" r="3.5" fill="#F4B942"/>
      </svg>`;
    case 'compass':
      return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="18" fill="#38BDF8" stroke="#FFF7EA" stroke-width="2"/>
        <circle cx="24" cy="24" r="13" fill="#0B1F36" stroke="#DFAA4B" stroke-width="1.5"/>
        <polygon points="24,12 28.5,24 24,22 19.5,24" fill="#D93848"/>
        <polygon points="24,36 28.5,24 24,26 19.5,24" fill="#FAF2E6"/>
        <circle cx="24" cy="24" r="2.5" fill="#F4B942"/>
      </svg>`;
    case 'scroll':
      return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="10" y="9" width="28" height="30" rx="4" fill="#FAF0DC" stroke="#C59853" stroke-width="1.5"/>
        <rect x="7" y="7" width="34" height="7" rx="3.5" fill="#DFAA4B"/><rect x="7" y="34" width="34" height="7" rx="3.5" fill="#DFAA4B"/>
        <rect x="15" y="19" width="18" height="3" rx="1.5" fill="#6E4427"/><rect x="15" y="25" width="13" height="3" rx="1.5" fill="#C82838"/>
      </svg>`;
    default:
      return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
        <defs><linearGradient id="tSymWhistle" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFE8A3"/><stop offset="100%" stop-color="#C1811D"/></linearGradient></defs>
        <circle cx="17" cy="28" r="10.5" fill="url(#tSymWhistle)" stroke="#FFF4CC" stroke-width="1.5"/>
        <rect x="17" y="17.5" width="24" height="10" rx="3.5" fill="url(#tSymWhistle)" stroke="#FFF4CC" stroke-width="1.5"/>
        <circle cx="17" cy="28" r="4.2" fill="#0E241C"/><rect x="25" y="17.5" width="5" height="4" fill="#0E241C"/>
      </svg>`;
  }
}

export function renderTrainRouteMap(lang, unlocked, solved) {
  const nodes = [
    { id: 'ticketbooth', x: 155, y: 222, label: { ar: '١. عربة التذاكر', en: '1. Ticket Booth' }, color: '#C82838' },
    { id: 'boiler', x: 375, y: 222, label: { ar: '٢. عربة البخار', en: '2. Steam Boiler' }, color: '#DF9B36' },
    { id: 'cargo', x: 595, y: 222, label: { ar: '٣. عربة الهدايا', en: '3. Cargo Car' }, color: '#166B4E' },
    { id: 'locomotive', x: 810, y: 215, label: { ar: '٤. قمرة القيادة', en: '4. Aurora Cab' }, color: '#38BDF8' },
  ];

  const cars = nodes
    .map((node, idx) => {
      const isOpen = unlocked[node.id];
      const isDone = solved[node.id];
      const isLoco = node.id === 'locomotive';
      return `<g data-train-loc="${node.id}" style="cursor:${isOpen ? 'pointer' : 'not-allowed'};opacity:${
        isOpen ? 1 : 0.7
      }" filter="url(#trDrop)">
        ${
          isOpen && !isDone
            ? `<circle cx="${node.x}" cy="${node.y}" r="64" fill="none" stroke="#F4B942" stroke-width="3.5" class="animate-pulse-ring" style="transform-origin:${node.x}px ${node.y}px"/>`
            : ''
        }
        ${
          isLoco
            ? `<rect x="${node.x + 26}" y="${node.y - 68}" width="18" height="32" rx="3" fill="#2A1D1B" stroke="#DFAA4B" stroke-width="2.5"/>
               <polygon points="${node.x + 68},${node.y + 44} ${node.x + 88},${node.y + 44} ${node.x + 68},${node.y + 18}" fill="#C82838"/>
               <rect x="${node.x - 68}" y="${node.y - 38}" width="140" height="82" rx="16" fill="${
                isDone ? '#166B4E' : isOpen ? '#182C42' : '#1A232B'
              }" stroke="${isDone ? '#FFE9A8' : isOpen ? node.color : '#5C6B73'}" stroke-width="4"/>
               <circle cx="${node.x + 72}" cy="${node.y + 8}" r="10" fill="${isOpen ? '#FFE48B' : '#4A5568'}" stroke="#DFAA4B" stroke-width="2"/>`
            : `<rect x="${node.x - 74}" y="${node.y - 54}" width="148" height="12" rx="6" fill="#FAF2E6"/>
               <rect x="${node.x - 70}" y="${node.y - 44}" width="140" height="88" rx="14" fill="${
                isDone ? '#166B4E' : isOpen ? '#3A1D22' : '#1E2824'
              }" stroke="${isDone ? '#FFE9A8' : isOpen ? node.color : '#546860'}" stroke-width="4"/>`
        }
        <rect x="${node.x - 54}" y="${node.y - 24}" width="32" height="30" rx="8" fill="${isOpen ? '#FFE084' : '#2C3A35'}" stroke="#DFAA4B" stroke-width="2"/>
        <rect x="${node.x + 22}" y="${node.y - 24}" width="32" height="30" rx="8" fill="${isOpen ? '#FFE084' : '#2C3A35'}" stroke="#DFAA4B" stroke-width="2"/>
        <circle cx="${node.x - 42}" cy="${node.y + 49}" r="11" fill="#211615" stroke="#DFAA4B" stroke-width="3"/>
        <circle cx="${node.x + 42}" cy="${node.y + 49}" r="11" fill="#211615" stroke="#DFAA4B" stroke-width="3"/>
        <circle cx="${node.x}" cy="${node.y - 8}" r="18" fill="${isDone ? '#F4B942' : node.color}" stroke="#FFF7EA" stroke-width="2.5"/>
        <text x="${node.x}" y="${node.y - 2}" text-anchor="middle" fill="${isDone ? '#081712' : '#FAF2E6'}" font-size="15" font-weight="900">${
          isDone ? '✓' : isOpen ? idx + 1 : '🔒'
        }</text>
        <rect x="${node.x - 78}" y="${node.y + 72}" width="156" height="30" rx="10" fill="#0E241C" stroke="${node.color}" stroke-width="2.5"/>
        <text x="${node.x}" y="${node.y + 92}" text-anchor="middle" fill="#FAF2E6" font-size="13" font-weight="800">${escapeHtml(node.label[lang])}</text>
      </g>`;
    })
    .join('');

  const cards = nodes
    .map((node) => {
      const isOpen = unlocked[node.id];
      const isDone = solved[node.id];
      const col = isDone ? 'var(--text-accent-pine)' : isOpen ? 'var(--text-accent-gold)' : 'var(--text-muted)';
      const st = isDone
        ? lang === 'ar'
          ? 'جاهزة ✓'
          : 'Ready ✓'
        : isOpen
        ? lang === 'ar'
          ? 'ادخل الآن!'
          : 'Board Now!'
        : lang === 'ar'
        ? '🔒 مقفولة'
        : '🔒 Locked';
      const sub = isDone
        ? lang === 'ar'
          ? 'اكتملت العربة! تقدر تزورها تاني'
          : 'Cleared! Revisit anytime'
        : isOpen
        ? lang === 'ar'
          ? 'اضغط لدخول العربة وحل اللغز'
          : 'Click to enter & solve'
        : lang === 'ar'
        ? 'خلّص العربة اللي قبلها عشان تتفتح'
        : 'Clear previous car to unlock';

      return `<button type="button" data-train-loc="${node.id}" ${isOpen ? '' : 'disabled'}
        class="btn btn-surface" style="flex-direction:column;align-items:stretch;text-align:start;padding:0.85rem;${
          isOpen ? 'border-color:var(--border-strong);' : 'opacity:0.6;'
        }">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
          <span style="font-weight:800;font-size:0.88rem;color:var(--text-primary);">${escapeHtml(node.label[lang])}</span>
          <span style="font-size:0.75rem;font-weight:800;color:${col};">${st}</span>
        </div>
        <div style="font-size:0.74rem;font-weight:600;color:var(--text-muted);margin-top:0.25rem;">${sub}</div>
      </button>`;
    })
    .join('');

  return `<div class="scene-stage">
    <svg viewBox="0 0 960 390">
      <defs>
        <linearGradient id="trSkyGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#05130E"/><stop offset="65%" stop-color="#0B271D"/><stop offset="100%" stop-color="#144031"/></linearGradient>
        <linearGradient id="trAurora" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#19875E" stop-opacity="0.15"/><stop offset="48%" stop-color="#38BDF8" stop-opacity="0.48"/><stop offset="82%" stop-color="#2FB080" stop-opacity="0.42"/><stop offset="100%" stop-color="#19875E" stop-opacity="0.1"/></linearGradient>
        <linearGradient id="trSnowGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F5EFE6"/><stop offset="100%" stop-color="#BDD3E8"/></linearGradient>
        <filter id="trDrop" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="4" flood-color="#04110B" flood-opacity="0.65"/></filter>
      </defs>
      <rect width="960" height="390" fill="url(#trSkyGrad)"/>
      <circle cx="115" cy="64" r="44" fill="#FFE79E" opacity="0.14"/>
      <circle cx="115" cy="64" r="24" fill="#FFF4D1"/>
      <circle cx="127" cy="57" r="20" fill="#061610"/>
      <path d="M 0 78 Q 250 28 500 72 T 960 44 L 960 105 Q 690 132 430 92 T 0 112 Z" fill="url(#trAurora)"/>
      ${[[210, 38], [320, 26], [460, 52], [610, 30], [740, 44], [885, 62], [690, 82]]
        .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 === 0 ? 2.8 : 2.1}" fill="#FFE28C" class="${i % 2 === 0 ? 'twinkle-odd' : 'twinkle-even'}"/>`).join('')}
      <path d="M 0 218 L 140 120 L 290 210 L 470 110 L 650 212 L 820 122 L 960 206 L 960 320 L 0 320 Z" fill="#0F2D23"/>
      ${[82, 315, 535, 920].map((px) => `<g transform="translate(${px}, 248)"><polygon points="0,-42 -22,6 22,6" fill="#136B4B"/><polygon points="0,-58 -15,-14 15,-14" fill="#1C8C62"/></g>`).join('')}
      <path d="M 0 278 Q 240 262 480 278 T 960 270 L 960 390 L 0 390 Z" fill="url(#trSnowGround)"/>
      <rect x="24" y="280" width="912" height="12" rx="4" fill="#3B241A"/>
      <line x1="24" y1="286" x2="936" y2="286" stroke="#DFAA4B" stroke-width="3.5" stroke-dasharray="18 14"/>
      <g opacity="0.55">
        <circle cx="842" cy="128" r="10" fill="#EBF4FC" class="twinkle-odd"/>
        <circle cx="826" cy="106" r="14" fill="#EBF4FC" class="twinkle-even"/>
        <circle cx="804" cy="84" r="18" fill="#EBF4FC" class="twinkle-odd"/>
      </g>
      <line x1="155" y1="238" x2="810" y2="238" stroke="#DFAA4B" stroke-width="7"/>
      ${cars}
    </svg>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:0.75rem;padding:1rem;background:var(--bg-surface-2);border-top:1px solid var(--border-subtle);">
      ${cards}
    </div>
  </div>`;
}

export function renderTrainCabinScene(cabin, lang, inventory, solved) {
  const has = (id) => inventory.includes(id);
  const pulseRing = (cx, cy, r, active) =>
    active
      ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#E4B254" stroke-width="3.5" class="animate-pulse-ring" style="pointer-events:none;transform-origin:${cx}px ${cy}px"/>`
      : '';

  const inspectList = {
    ticketbooth: [
      { id: 'schedule_board', ar: 'جدول مواعيد القطار', en: 'Departure Board' },
      { id: 'luggage_trunk', ar: 'شنطة السفر الحمرا', en: 'Red Luggage Trunk' },
      { id: 'signal_panel', ar: 'لوحة إشارات الانطلاق', en: 'Signal Panel' },
    ],
    boiler: [
      { id: 'boiler_blueprint', ar: 'خريطة ضغط الغلاية', en: 'Boiler Blueprint' },
      { id: 'steam_console', ar: 'خزنة الفحم ولوحة البخار', en: 'Coal Vault & Steam Levers' },
    ],
    cargo: [
      { id: 'cargo_manifest', ar: 'قائمة شحن الهدايا', en: 'Cargo Manifest' },
      { id: 'cargo_sorter', ar: 'جهاز فرز الطرود والتدفئة', en: 'Parcel Sorter & Heater' },
    ],
    locomotive: [
      { id: 'aurora_alcove', ar: 'مكتب السائق والختم الرابع', en: 'Engineer Desk' },
      { id: 'master_console', ar: 'لوحة القيادة السحرية', en: 'Master Throttle Console' },
    ],
  };

  let svg = '';
  if (cabin === 'ticketbooth') {
    svg = `<svg viewBox="0 0 920 480">
      <defs>
        <linearGradient id="tbWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3B141A"/><stop offset="100%" stop-color="#220C10"/></linearGradient>
        <linearGradient id="tbCarpet" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6E1621"/><stop offset="100%" stop-color="#460C13"/></linearGradient>
        <filter id="tbDrop" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="4" flood-color="#090304" flood-opacity="0.65"/></filter>
      </defs>
      <rect width="920" height="480" fill="url(#tbWall)"/>
      <rect x="0" y="265" width="920" height="80" fill="#4B281B"/><rect x="0" y="262" width="920" height="8" fill="#DFAA4B"/>
      <rect x="0" y="345" width="920" height="135" fill="url(#tbCarpet)"/><rect x="0" y="345" width="920" height="6" fill="#E4B254"/>
      ${[140, 290, 630, 780].map((px) => `<line x1="${px}" y1="270" x2="${px}" y2="345" stroke="#2B150E" stroke-width="3"/>`).join('')}
      <path d="M 0 22 Q 230 56 460 22 Q 690 56 920 22" fill="none" stroke="#166B4E" stroke-width="10"/>
      ${[160, 460, 760].map((gx) => `<circle cx="${gx}" cy="36" r="6" fill="#F4B942" class="twinkle-odd"/>`).join('')}
      ${[36, 884].map((sx) => `<circle cx="${sx}" cy="150" r="28" fill="#FFE084" opacity="0.22"/><rect x="${sx - 6}" y="142" width="12" height="16" rx="4" fill="#FFE8A3" stroke="#DFAA4B" stroke-width="2"/>`).join('')}
      ${[80, 670]
        .map(
          (wx, idx) => `<g filter="url(#tbDrop)">
            <rect x="${wx}" y="66" width="170" height="162" rx="22" fill="#0B1B2E" stroke="#DFAA4B" stroke-width="6"/>
            ${
              idx === 0
                ? `<circle cx="${wx + 55}" cy="112" r="18" fill="#FFF3D6"/><circle cx="${wx + 64}" cy="107" r="15" fill="#0B1B2E"/><path d="M ${wx} 200 Q ${wx + 85} 182 ${wx + 170} 200 L ${wx + 170} 228 L ${wx} 228 Z" fill="#DCE9F6"/>`
                : `<polygon points="${wx + 85},105 ${wx + 42},198 ${wx + 128},198" fill="#166B4E"/><circle cx="${wx + 85}" cy="102" r="6" fill="#F4B942"/><path d="M ${wx} 200 Q ${wx + 85} 184 ${wx + 170} 200 L ${wx + 170} 228 L ${wx} 228 Z" fill="#DCE9F6"/>`
            }
            <line x1="${wx + 85}" y1="66" x2="${wx + 85}" y2="228" stroke="#DFAA4B" stroke-width="3.5"/>
            <path d="M ${wx - 10} 62 Q ${wx + 14} 145 ${wx - 6} 232 L ${wx - 22} 232 L ${wx - 22} 62 Z" fill="#9C1A28"/>
            <path d="M ${wx + 180} 62 Q ${wx + 156} 145 ${wx + 176} 232 L ${wx + 192} 232 L ${wx + 192} 62 Z" fill="#9C1A28"/>
          </g>`
        )
        .join('')}
      <g class="scene-hotspot" data-hotspot="schedule_board" data-label-ar="جدول مواعيد القطار" data-label-en="Departure Board" filter="url(#tbDrop)">
        ${pulseRing(460, 148, 86, !has('schedule_note'))}
        <rect x="330" y="62" width="260" height="172" rx="16" fill="#123C2E" stroke="#DFAA4B" stroke-width="5.5"/>
        <rect x="352" y="84" width="216" height="26" rx="6" fill="#FAF2E6"/>
        <text x="460" y="102" text-anchor="middle" fill="#69141F" font-size="13" font-weight="900">${lang === 'ar' ? 'ترتيب إشارات القطار' : 'DEPARTURE SIGNALS'}</text>
        ${[{ cx: 382, fill: '#C82838' }, { cx: 434, fill: '#E4B254' }, { cx: 486, fill: '#166B4E' }, { cx: 538, fill: '#63CBE3' }]
          .map((l) => `<circle cx="${l.cx}" cy="154" r="18" fill="${l.fill}" stroke="#FFF7EA" stroke-width="2.5"/><circle cx="${l.cx - 5}" cy="148" r="4" fill="#FFFFFF" opacity="0.55"/>`).join('')}
        <text x="460" y="212" text-anchor="middle" fill="#FFE6A3" font-size="13" font-weight="800">${lang === 'ar' ? 'اضغط للفحص' : 'CLICK TO INSPECT'}</text>
      </g>
      <g class="scene-hotspot" data-hotspot="luggage_trunk" data-label-ar="شنطة السفر الحمرا" data-label-en="Red Luggage Trunk" filter="url(#tbDrop)">
        ${pulseRing(200, 354, 68, !has('conductor_whistle'))}
        <rect x="115" y="294" width="170" height="104" rx="14" fill="#B81D2D" stroke="#DFAA4B" stroke-width="4.5"/>
        <rect x="115" y="324" width="170" height="10" fill="#7D111C"/>
        <rect x="155" y="294" width="16" height="104" fill="#6F4428" stroke="#DFAA4B" stroke-width="1.5"/>
        <rect x="229" y="294" width="16" height="104" fill="#6F4428" stroke="#DFAA4B" stroke-width="1.5"/>
        <rect x="184" y="330" width="32" height="24" rx="5" fill="#F4B942" stroke="#FFF4CC" stroke-width="1.5"/>
        <rect x="184" y="280" width="32" height="14" rx="7" fill="none" stroke="#DFAA4B" stroke-width="4"/>
      </g>
      <g class="scene-hotspot" data-hotspot="signal_panel" data-label-ar="لوحة إشارات الانطلاق" data-label-en="Departure Signal Panel" filter="url(#tbDrop)">
        ${pulseRing(700, 336, 72, !solved.ticketbooth)}
        <rect x="625" y="258" width="150" height="156" rx="16" fill="#152822" stroke="${solved.ticketbooth ? '#2FB080' : '#DFAA4B'}" stroke-width="5"/>
        <rect x="642" y="274" width="116" height="54" rx="10" fill="#0B1713" stroke="#365A4D" stroke-width="2"/>
        <circle cx="664" cy="301" r="12" fill="${solved.ticketbooth ? '#C82838' : '#3C2F32'}" stroke="#FFF7EA" stroke-width="1.5"/>
        <circle cx="700" cy="301" r="12" fill="${solved.ticketbooth ? '#E4B254' : '#3C2F32'}" stroke="#FFF7EA" stroke-width="1.5"/>
        <circle cx="736" cy="301" r="12" fill="${solved.ticketbooth ? '#166B4E' : '#3C2F32'}" stroke="#FFF7EA" stroke-width="1.5"/>
        <rect x="648" y="346" width="104" height="42" rx="10" fill="${solved.ticketbooth ? '#166B4E' : '#C82838'}" stroke="#FFF4CC" stroke-width="2"/>
        <text x="700" y="372" text-anchor="middle" fill="#FAF2E6" font-size="14" font-weight="900">${solved.ticketbooth ? 'OPEN ✓' : lang === 'ar' ? 'الإشارات' : 'SIGNALS'}</text>
      </g>
    </svg>`;
  } else if (cabin === 'boiler') {
    svg = `<svg viewBox="0 0 920 480">
      <defs>
        <linearGradient id="boilWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1A1516"/><stop offset="100%" stop-color="#2A201E"/></linearGradient>
        <radialGradient id="fireGlow" cx="50%" cy="55%" r="55%"><stop offset="0%" stop-color="#FFE082"/><stop offset="65%" stop-color="#EA580C"/><stop offset="100%" stop-color="#7C2D12"/></radialGradient>
        <filter id="boilDrop" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="4" flood-color="#050303" flood-opacity="0.65"/></filter>
      </defs>
      <rect width="920" height="480" fill="url(#boilWall)"/>
      <rect x="0" y="28" width="920" height="16" fill="#C4842E"/>
      <rect x="520" y="28" width="18" height="230" fill="#B57522"/><rect x="600" y="28" width="18" height="230" fill="#8C591A"/>
      <circle cx="529" cy="84" r="11" fill="#EBF4FC" opacity="0.22" class="twinkle-odd"/><circle cx="544" cy="68" r="15" fill="#EBF4FC" opacity="0.18" class="twinkle-even"/>
      <rect x="0" y="352" width="920" height="128" fill="#3B241C"/>
      <g filter="url(#boilDrop)">
        <ellipse cx="460" cy="252" rx="148" ry="132" fill="#2A2223" stroke="#DFAA4B" stroke-width="6"/>
        <ellipse cx="460" cy="252" rx="122" ry="108" fill="none" stroke="#5A4540" stroke-width="3" stroke-dasharray="6 10"/>
        <circle cx="460" cy="268" r="60" fill="${solved.boiler ? 'url(#fireGlow)' : '#120C0C'}" stroke="#C82838" stroke-width="6"/>
        ${!solved.boiler ? '<line x1="422" y1="242" x2="422" y2="294" stroke="#4D3735" stroke-width="6"/><line x1="460" y1="226" x2="460" y2="310" stroke="#4D3735" stroke-width="6"/><line x1="498" y1="242" x2="498" y2="294" stroke="#4D3735" stroke-width="6"/>' : '<path d="M 424 306 Q 460 218 496 306 Z" fill="#FFF2B2" class="twinkle-odd"/>'}
      </g>
      <g filter="url(#boilDrop)">
        <rect x="52" y="54" width="404" height="104" rx="14" fill="#131D1A" stroke="#DFAA4B" stroke-width="4"/>
        ${[0, 1, 2, 3].map((i) => `<g transform="translate(${78 + i * 34}, 72)"><rect x="7" y="0" width="4.5" height="38" rx="2" fill="#FAF2E6"/><polygon points="1,38 18,38 14,62 5,62" fill="#D93848" stroke="#FFF4CC" stroke-width="1"/></g>`).join('')}
        ${[0, 1].map((i) => `<g transform="translate(${248 + i * 42}, 104)"><circle cx="0" cy="0" r="15" fill="none" stroke="#F4B942" stroke-width="5"/><line x1="-12" y1="0" x2="12" y2="0" stroke="#F4B942" stroke-width="3.5"/><line x1="0" y1="-12" x2="0" y2="12" stroke="#F4B942" stroke-width="3.5"/></g>`).join('')}
        ${[0, 1, 2].map((i) => `<g transform="translate(${346 + i * 36}, 104)"><circle cx="0" cy="0" r="13.5" fill="#FAF2E6" stroke="#38BDF8" stroke-width="3"/><line x1="0" y1="0" x2="7" y2="-7" stroke="#C82838" stroke-width="2.8" stroke-linecap="round"/></g>`).join('')}
      </g>
      <g class="scene-hotspot" data-hotspot="boiler_blueprint" data-label-ar="خريطة ضغط الغلاية" data-label-en="Boiler Blueprint" filter="url(#boilDrop)">
        ${pulseRing(165, 316, 62, !has('boiler_blueprint'))}
        <rect x="76" y="274" width="178" height="96" rx="10" fill="#6F4428" stroke="#462A17" stroke-width="2.5"/>
        <rect x="102" y="286" width="126" height="62" rx="6" fill="#15476B" stroke="#FAF2E6" stroke-width="2.5"/>
        <line x1="120" y1="306" x2="210" y2="306" stroke="#F4B942" stroke-width="3.5"/><line x1="120" y1="324" x2="188" y2="324" stroke="#BAE6FD" stroke-width="3"/>
      </g>
      <g class="scene-hotspot" data-hotspot="steam_console" data-label-ar="خزنة الفحم ولوحة البخار" data-label-en="Coal Vault & Steam Console" filter="url(#boilDrop)">
        ${pulseRing(735, 282, 74, !solved.boiler)}
        <rect x="648" y="190" width="174" height="184" rx="16" fill="#172420" stroke="${solved.boiler ? '#2FB080' : '#DFAA4B'}" stroke-width="5"/>
        <circle cx="735" cy="248" r="28" fill="${has('ember_core') ? '#F4B942' : '#332729'}" stroke="#FFF4CC" stroke-width="2"/>
        <rect x="674" y="302" width="122" height="44" rx="10" fill="${solved.boiler ? '#166B4E' : '#C82838'}" stroke="#FFF4CC" stroke-width="2"/>
        <text x="735" y="330" text-anchor="middle" fill="#FAF2E6" font-size="14" font-weight="900">${solved.boiler ? 'STEAM 100% ✓' : lang === 'ar' ? 'شغّل المحرك' : 'STEAM LOCK'}</text>
      </g>
    </svg>`;
  } else if (cabin === 'cargo') {
    svg = `<svg viewBox="0 0 920 480">
      <defs>
        <linearGradient id="cgWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#162E24"/><stop offset="100%" stop-color="#234536"/></linearGradient>
        <filter id="cgDrop" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="4" flood-color="#04110B" flood-opacity="0.6"/></filter>
      </defs>
      <rect width="920" height="480" fill="url(#cgWall)"/>
      <path d="M 0 24 Q 230 58 460 24 Q 690 58 920 24" fill="none" stroke="#C82838" stroke-width="8" stroke-dasharray="16 14"/>
      <circle cx="460" cy="68" r="34" fill="#FFE084" opacity="0.2"/><line x1="460" y1="24" x2="460" y2="54" stroke="#DFAA4B" stroke-width="3"/>
      <rect x="448" y="54" width="24" height="26" rx="6" fill="#FFE8A3" stroke="#DFAA4B" stroke-width="2.5"/>
      <rect x="0" y="346" width="920" height="134" fill="#5A3928"/>
      <g filter="url(#cgDrop)">
        <rect x="60" y="128" width="320" height="16" rx="4" fill="#7D4E33"/>
        <rect x="86" y="74" width="52" height="54" rx="6" fill="#C82838" stroke="#FFF7EA" stroke-width="2"/><rect x="108" y="74" width="8" height="54" fill="#F4B942"/>
        <rect x="162" y="80" width="48" height="48" rx="6" fill="#166B4E" stroke="#FFF7EA" stroke-width="2"/><rect x="182" y="80" width="8" height="48" fill="#FAF2E6"/>
        <rect x="234" y="68" width="58" height="60" rx="6" fill="#DFAA4B" stroke="#FFF7EA" stroke-width="2"/><rect x="259" y="68" width="8" height="60" fill="#C82838"/>
      </g>
      <g class="scene-hotspot" data-hotspot="cargo_manifest" data-label-ar="قائمة شحن الهدايا" data-label-en="Cargo Manifest" filter="url(#cgDrop)">
        ${pulseRing(210, 294, 68, !has('cargo_manifest'))}
        <rect x="115" y="252" width="190" height="96" rx="12" fill="#7D4E33" stroke="#4E2F1E" stroke-width="3"/>
        <rect x="155" y="260" width="110" height="72" rx="6" fill="#FAF2E6" stroke="#C82838" stroke-width="3"/>
        <line x1="175" y1="282" x2="245" y2="282" stroke="#1F1615" stroke-width="3.5"/><line x1="175" y1="298" x2="232" y2="298" stroke="#C82838" stroke-width="3.5"/><line x1="175" y1="314" x2="220" y2="314" stroke="#166B4E" stroke-width="3.5"/>
      </g>
      <g class="scene-hotspot" data-hotspot="cargo_sorter" data-label-ar="فرز الطرود وتدفئة العربة" data-label-en="Sort Parcels & Set Heater" filter="url(#cgDrop)">
        ${pulseRing(635, 246, 86, !solved.cargo)}
        <rect x="465" y="124" width="340" height="232" rx="18" fill="#1D2E27" stroke="${solved.cargo ? '#2FB080' : '#DFAA4B'}" stroke-width="5"/>
        ${[{ x: 495, col: '#C82838', label: '🕰️' }, { x: 595, col: '#166B4E', label: '🚂' }, { x: 695, col: '#DFAA4B', label: '⭐' }]
          .map((c) => `<rect x="${c.x}" y="154" width="80" height="92" rx="10" fill="${c.col}" stroke="#FFF7EA" stroke-width="2.5"/><text x="${c.x + 40}" y="208" text-anchor="middle" font-size="28">${c.label}</text>`).join('')}
        <rect x="520" y="276" width="230" height="48" rx="12" fill="${solved.cargo ? '#166B4E' : '#C82838'}" stroke="#FFF4CC" stroke-width="2"/>
        <text x="635" y="306" text-anchor="middle" fill="#FAF2E6" font-size="15" font-weight="900">${solved.cargo ? 'CARGO READY ✓' : lang === 'ar' ? 'افتح فرز الهدايا' : 'SORT PARCELS'}</text>
      </g>
    </svg>`;
  } else {
    svg = `<svg viewBox="0 0 920 480">
      <defs>
        <linearGradient id="lcWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0E1B2A"/><stop offset="100%" stop-color="#172A3D"/></linearGradient>
        <linearGradient id="lcAurora" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#19875E" stop-opacity="0.2"/><stop offset="50%" stop-color="#38BDF8" stop-opacity="0.58"/><stop offset="100%" stop-color="#2FB080" stop-opacity="0.25"/></linearGradient>
        <filter id="lcDrop" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="4" flood-color="#040A12" flood-opacity="0.65"/></filter>
      </defs>
      <rect width="920" height="480" fill="url(#lcWall)"/>
      <g filter="url(#lcDrop)">
        <rect x="82" y="34" width="756" height="194" rx="26" fill="#071322" stroke="#DFAA4B" stroke-width="7"/>
        <path d="M 85 118 Q 315 52 545 104 T 835 80 L 835 150 Q 560 185 325 135 T 85 165 Z" fill="url(#lcAurora)"/>
        <path d="M 85 202 L 220 142 L 360 202 L 510 138 L 675 202 L 835 152 L 835 224 L 85 224 Z" fill="#10293D"/>
        <path d="M 85 206 Q 270 188 460 204 T 835 198 L 835 226 L 85 226 Z" fill="#DCE9F6" opacity="0.72"/>
        ${[[170, 74], [310, 58], [465, 88], [625, 62], [755, 92], [540, 48]]
          .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.8" fill="#FFE8A3" class="${i % 2 === 0 ? 'twinkle-odd' : 'twinkle-even'}"/>`).join('')}
        <line x1="460" y1="34" x2="460" y2="228" stroke="#DFAA4B" stroke-width="5"/>
      </g>
      <rect x="0" y="348" width="920" height="132" fill="#3B231C"/>
      <g class="scene-hotspot" data-hotspot="aurora_alcove" data-label-ar="مكتب السائق والختم الرابع" data-label-en="Engineer Desk & Seal #4" filter="url(#lcDrop)">
        ${pulseRing(190, 310, 62, !has('train_seal_4'))}
        <rect x="104" y="274" width="172" height="88" rx="12" fill="#6F4428" stroke="#DFAA4B" stroke-width="4"/>
        ${!has('train_seal_4') ? '<g class="twinkle-odd"><circle cx="190" cy="252" r="24" fill="#38BDF8" stroke="#FFF7EA" stroke-width="3"/><polygon points="190,234 195,252 190,249 185,252" fill="#D93848"/><polygon points="190,270 195,252 190,255 185,252" fill="#FAF2E6"/></g>' : ''}
      </g>
      <g class="scene-hotspot" data-hotspot="master_console" data-label-ar="لوحة القيادة السحرية" data-label-en="Master Throttle Console" filter="url(#lcDrop)">
        ${pulseRing(565, 310, 92, !solved.locomotive)}
        <rect x="372" y="242" width="386" height="152" rx="18" fill="#172432" stroke="${solved.locomotive ? '#2FB080' : '#DFAA4B'}" stroke-width="5"/>
        <circle cx="436" cy="306" r="26" fill="#F4B942" stroke="#FFF4CC" stroke-width="2.5" class="${solved.locomotive ? 'animate-spin-slow' : ''}" style="transform-origin:436px 306px"/>
        <circle cx="508" cy="306" r="26" fill="#38BDF8" stroke="#FFF4CC" stroke-width="2.5" class="${solved.locomotive ? 'animate-spin-slow' : ''}" style="transform-origin:508px 306px"/>
        <rect x="568" y="278" width="160" height="56" rx="12" fill="${solved.locomotive ? '#166B4E' : '#C82838'}" stroke="#FFF7EA" stroke-width="2.5"/>
        <text x="648" y="312" text-anchor="middle" fill="#FAF2E6" font-size="15" font-weight="900">${solved.locomotive ? 'EXPRESS GO! ✓' : lang === 'ar' ? 'شغّل القطار!' : 'LAUNCH TRAIN!'}</text>
      </g>
    </svg>`;
  }

  return `<div class="scene-stage">
    <div id="scene-hover-badge" class="hidden" style="position:absolute;top:0.75rem;inset-inline-start:0.75rem;z-index:20;padding:0.35rem 0.8rem;border-radius:0.75rem;background:rgba(11,31,24,0.95);border:2px solid #F4B942;font-size:0.76rem;font-weight:800;color:#FAF2E6;"></div>
    ${svg}
    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;padding:0.85rem;background:var(--bg-surface-2);border-top:1px solid var(--border-subtle);">
      <span style="font-size:0.76rem;font-weight:800;color:var(--text-accent-gold);">${lang === 'ar' ? 'أماكن تقدر تفحصها:' : 'Inspectable Objects:'}</span>
      ${inspectList[cabin]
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
