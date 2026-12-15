import { soundManager } from '../audio.js';
import { svgIcon } from '../icons.js';
import { escapeHtml, shuffleArray } from '../utils.js';

const THEME_LABELS = {
  christmas: { ar: 'قرية الكريسماس', en: 'Christmas Village' },
  robots: { ar: 'روبوتات لطيفة', en: 'Cute Robots' },
  space: { ar: 'رحلة الفضاء', en: 'Space Winter' },
  animals: { ar: 'حيوانات الشتا', en: 'Winter Animals' },
  tech: { ar: 'أجهزة وتكنولوجيا', en: 'Tech & Gadgets' },
};

const LEVELS = [
  { level: 1, rows: 3, cols: 4, label: '3 × 4' },
  { level: 2, rows: 4, cols: 4, label: '4 × 4' },
  { level: 3, rows: 4, cols: 5, label: '4 × 5' },
  { level: 4, rows: 5, cols: 6, label: '5 × 6' },
];

function renderCardIllustration(pairId, theme) {
  const palette = {
    christmas: ['#D93848', '#19875E', '#F4B942'],
    robots: ['#38BDF8', '#19875E', '#F4B942'],
    space: ['#38BDF8', '#F4B942', '#7C3AED'],
    animals: ['#E69F2E', '#38BDF8', '#D93848'],
    tech: ['#2563EB', '#38BDF8', '#F4B942'],
  };
  const [c1, c2, c3] = palette[theme] || palette.christmas;
  const idx = Number(pairId.replace('p', '')) || 0;

  if (theme === 'robots' && idx % 5 === 3) {
    return `<svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">
      <ellipse cx="32" cy="57" rx="13" ry="3.2" fill="#0B1626" opacity="0.18" />
      <path d="M 19 37 Q 32 34 45 37 Q 44 51 32 53 Q 20 51 19 37 Z" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.6" />
      <ellipse cx="14.5" cy="43" rx="3.2" ry="6.5" fill="#E2E8F0" stroke="#CBD5E1" stroke-width="1.2" />
      <ellipse cx="49.5" cy="43" rx="3.2" ry="6.5" fill="#E2E8F0" stroke="#CBD5E1" stroke-width="1.2" />
      <circle cx="32" cy="44" r="4" fill="#38BDF8" />
      <ellipse cx="32" cy="23" rx="19" ry="16" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.8" />
      <rect x="17.5" y="13" width="29" height="19" rx="9.5" fill="#0B1626" />
      <path d="M 22.5 22 Q 25.5 18 28.5 22" fill="none" stroke="#38BDF8" stroke-width="2.4" stroke-linecap="round" />
      <path d="M 35.5 22 Q 38.5 18 41.5 22" fill="none" stroke="#38BDF8" stroke-width="2.4" stroke-linecap="round" />
      <path d="M 28.5 26 Q 32 29 35.5 26" fill="none" stroke="#38BDF8" stroke-width="2.2" stroke-linecap="round" />
    </svg>`;
  }

  let shape = '';
  if (idx % 5 === 0) {
    shape = `<g>
      <polygon points="32,8 14,48 50,48" fill="${c2}" stroke="#0B1F18" stroke-width="1.5" />
      <polygon points="32,16 19,40 45,40" fill="#22A06B" opacity="0.5" />
      <rect x="28" y="48" width="8" height="8" rx="1.5" fill="#7A4E32" />
      <circle cx="32" cy="10" r="5.5" fill="${c3}" stroke="#FFF7EA" stroke-width="1.2" />
    </g>`;
  } else if (idx % 5 === 1) {
    shape = `<g>
      <rect x="13" y="22" width="38" height="30" rx="5" fill="${c1}" stroke="#0B1F18" stroke-width="1.5" />
      <rect x="11" y="19" width="42" height="8" rx="3" fill="${c1}" />
      <rect x="29" y="19" width="6" height="33" fill="${c3}" />
      <rect x="13" y="34" width="38" height="6" fill="${c3}" />
      <circle cx="26" cy="15" r="4.5" fill="${c3}" />
      <circle cx="38" cy="15" r="4.5" fill="${c3}" />
    </g>`;
  } else if (idx % 5 === 2) {
    shape = `<g>
      <polygon points="32,8 38,24 55,25 42,36 46,53 32,44 18,53 22,36 9,25 26,24" fill="${c3}" stroke="#9C6A12" stroke-width="1.5" />
      <circle cx="32" cy="32" r="6.5" fill="#0B1626" />
      <circle cx="32" cy="32" r="2.5" fill="#38BDF8" />
    </g>`;
  } else if (idx % 5 === 3) {
    shape = `<g>
      <circle cx="32" cy="34" r="18" fill="${c1}" stroke="#0B1F18" stroke-width="1.5" />
      <rect x="26" y="10" width="12" height="8" rx="2" fill="${c3}" />
      <circle cx="26" cy="30" r="4.2" fill="#FFFFFF" />
      <circle cx="38" cy="30" r="4.2" fill="#FFFFFF" />
      <circle cx="26" cy="30" r="1.8" fill="#0B1626" />
      <circle cx="38" cy="30" r="1.8" fill="#0B1626" />
    </g>`;
  } else {
    shape = `<g>
      <polygon points="32,8 48,28 32,56 16,28" fill="${c2}" stroke="#0B1F18" stroke-width="1.5" />
      <polygon points="32,16 41,28 32,46 23,28" fill="#FFFFFF" opacity="0.55" />
    </g>`;
  }

  const badge =
    idx >= 5 && idx < 10
      ? `<circle cx="52" cy="12" r="6" fill="${c1}" stroke="#0B1F18" stroke-width="2" />`
      : idx >= 10
      ? `<rect x="46" y="6" width="12" height="12" rx="3" fill="${c3}" stroke="#0D162C" stroke-width="2" />`
      : '';

  return `<svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">${shape}${badge}</svg>`;
}

export function mountMemoryMastersGame(host, { lang, onFinishScore, onBackToArcade }) {
  let levelIdx = 0;
  let theme = 'christmas';
  let playing = false;
  let won = false;

  let cards = [];
  let flippedIds = [];
  let moves = 0;
  let matches = 0;
  let streak = 0;
  let elapsed = 0;
  let bonusPoints = 0;
  let lockedBoard = false;
  let peekUsed = false;
  let peeking = false;
  let mismatchIds = null;
  let boardStatus = null;

  let clockId = null;
  let peekTimer = null;
  let mismatchTimer = null;

  function clearTimers() {
    if (clockId) {
      clearInterval(clockId);
      clockId = null;
    }
    if (peekTimer) {
      clearTimeout(peekTimer);
      peekTimer = null;
    }
    if (mismatchTimer) {
      clearTimeout(mismatchTimer);
      mismatchTimer = null;
    }
  }

  function startClock() {
    if (clockId) clearInterval(clockId);
    clockId = window.setInterval(() => {
      if (!playing || won) return;
      elapsed += 1;
      const clk = host.querySelector('#mem-clock');
      if (clk) clk.textContent = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`;
    }, 1000);
  }

  function startBoard(lvl = levelIdx) {
    clearTimers();
    soundManager.playSfx('click');
    const cfg = LEVELS[lvl];
    const pairCount = (cfg.rows * cfg.cols) / 2;
    const deck = [];
    let uid = 1;
    for (let i = 0; i < pairCount; i++) {
      const pid = `p${i}`;
      const bonus = i === 0 ? 'points' : i === 1 ? 'time' : undefined;
      deck.push({ uid: uid++, pairId: pid, bonus, flipped: false, matched: false });
      deck.push({ uid: uid++, pairId: pid, bonus, flipped: false, matched: false });
    }
    cards = shuffleArray(deck);
    flippedIds = [];
    moves = 0;
    matches = 0;
    streak = 0;
    elapsed = 0;
    bonusPoints = 0;
    lockedBoard = false;
    peekUsed = false;
    peeking = false;
    mismatchIds = null;
    boardStatus = null;
    won = false;
    playing = true;
    renderBoardView();
    startClock();
  }

  function syncBoardHudAndCards() {
    const cfg = LEVELS[levelIdx];
    const totalPairs = (cfg.rows * cfg.cols) / 2;
    const accuracy = moves === 0 ? 100 : Math.min(100, Math.round((matches / moves) * 100));
    const vaultPct = Math.round((matches / totalPairs) * 100);

    const mvEl = host.querySelector('#mem-moves');
    const accEl = host.querySelector('#mem-acc');
    const clkEl = host.querySelector('#mem-clock');
    const strEl = host.querySelector('#mem-streak');
    const peekBtn = host.querySelector('#mem-peek-btn');
    const vLabel = host.querySelector('#mem-vault-label');
    const vFill = host.querySelector('#mem-vault-fill');
    const vPct = host.querySelector('#mem-vault-pct');

    if (mvEl) mvEl.textContent = lang === 'ar' ? `الحركات: ${moves}` : `Moves: ${moves}`;
    if (accEl) accEl.textContent = lang === 'ar' ? `الدقة: ${accuracy}%` : `Accuracy: ${accuracy}%`;
    if (clkEl) clkEl.textContent = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`;
    if (strEl) {
      if (streak >= 2) {
        strEl.classList.remove('hidden');
        strEl.innerHTML = `${svgIcon('flame', 14)}<span>${lang === 'ar' ? `كومبو ×${streak}` : `Combo ×${streak}`}</span>`;
      } else {
        strEl.classList.add('hidden');
      }
    }
    if (peekBtn) {
      peekBtn.disabled = peekUsed || won;
      peekBtn.innerHTML = `${svgIcon('eye', 14)}<span>${
        lang === 'ar' ? (peekUsed ? 'تمت النظرة' : 'نظرة سحرية (١)') : peekUsed ? 'Peek Used' : 'Magic Peek (1)'
      }</span>`;
    }
    if (vLabel) {
      vLabel.textContent = lang === 'ar' ? `خزنة الهدايا (${matches}/${totalPairs})` : `Gift Vault (${matches}/${totalPairs})`;
    }
    if (vFill) vFill.style.width = `${vaultPct}%`;
    if (vPct) vPct.textContent = `${vaultPct}%`;

    const stEl = host.querySelector('#mem-status');
    if (stEl) {
      if (!won && boardStatus) {
        stEl.className = `status-banner ${
          boardStatus.type === 'mismatch'
            ? 'status-err animate-shake'
            : boardStatus.type === 'bonus'
            ? 'status-warn animate-pop'
            : 'status-ok animate-pop'
        }`;
        stEl.textContent = boardStatus[lang];
        stEl.classList.remove('hidden');
      } else {
        stEl.classList.add('hidden');
      }
    }

    cards.forEach((c) => {
      const btn = host.querySelector(`[data-card-uid="${c.uid}"]`);
      if (!btn) return;
      const revealed = peeking || c.flipped || c.matched;
      const isMis = mismatchIds ? mismatchIds.includes(c.uid) : false;
      btn.classList.toggle('animate-shake', isMis);
      const inner = btn.querySelector('.mem-card-inner');
      const back = btn.querySelector('.mem-back');
      if (inner) inner.classList.toggle('flipped', revealed);
      if (back) {
        back.classList.toggle('matched', c.matched && !isMis);
        if (isMis) {
          back.style.background = '#FFE4E8';
          back.style.borderColor = '#D93848';
        } else if (c.matched) {
          back.style.background = '#DDF5EA';
          back.style.borderColor = '#19875E';
        } else {
          back.style.background = '#FFFDF8';
          back.style.borderColor = '#F4B942';
        }
      }
    });
  }

  function handleMagicPeek() {
    if (peekUsed || lockedBoard || won) return;
    soundManager.playSfx('discover');
    peekUsed = true;
    peeking = true;
    lockedBoard = true;
    syncBoardHudAndCards();
    peekTimer = window.setTimeout(() => {
      peeking = false;
      lockedBoard = false;
      syncBoardHudAndCards();
    }, 2000);
  }

  function handleCardClick(uid) {
    if (lockedBoard || won || peeking) return;
    const target = cards.find((c) => c.uid === uid);
    if (!target || target.flipped || target.matched) return;

    soundManager.playSfx('flip');
    target.flipped = true;
    flippedIds.push(uid);
    syncBoardHudAndCards();

    if (flippedIds.length === 2) {
      lockedBoard = true;
      moves += 1;
      const [idA, idB] = flippedIds;
      const cardA = cards.find((c) => c.uid === idA);
      const cardB = cards.find((c) => c.uid === idB);

      if (cardA && cardB && cardA.pairId === cardB.pairId) {
        soundManager.playSfx('correct');
        matches += 1;
        streak += 1;
        const extra = (cardA.bonus === 'points' ? 120 : 0) + (streak >= 2 ? streak * 25 : 0);
        bonusPoints += extra;
        if (cardA.bonus === 'time') {
          elapsed = Math.max(0, elapsed - 5);
        }
        cardA.matched = true;
        cardB.matched = true;
        mismatchIds = null;
        boardStatus =
          cardA.bonus === 'points'
            ? {
                type: 'bonus',
                ar: '🌟 كارت ذهبي! +١٢٠ نقطة إضافية!',
                en: '🌟 Bonus Pair! +120 extra points!',
              }
            : cardA.bonus === 'time'
            ? {
                type: 'bonus',
                ar: '⏱️ كارت الوقت! -٥ ثواني من العداد!',
                en: '⏱️ Time Pair! -5 seconds!',
              }
            : {
                type: 'match',
                ar: streak >= 2 ? `🔥 تطابق متتالي ×${streak}! ممتاز!` : '✅ تطابق صح! كمّل فتح الخزنة!',
                en: streak >= 2 ? `🔥 Streak ×${streak}! Great match!` : '✅ Matched pair! Keep going!',
              };
        flippedIds = [];
        lockedBoard = false;

        const cfg = LEVELS[levelIdx];
        const totalPairs = (cfg.rows * cfg.cols) / 2;
        if (matches === totalPairs) {
          clearTimers();
          soundManager.playSfx('victory');
          won = true;
          const finalScore = Math.max(200, totalPairs * 120 + bonusPoints - moves * 10 - elapsed * 2);
          onFinishScore(
            finalScore,
            lang === 'ar' ? 'الحركات' : 'Moves',
            `${moves}`,
            Math.max(5, elapsed)
          );
          renderWinView();
          return;
        }
        syncBoardHudAndCards();
      } else {
        soundManager.playSfx('wrong');
        streak = 0;
        mismatchIds = [idA, idB];
        boardStatus = {
          type: 'mismatch',
          ar: '❌ الكارتين مش زي بعض — افتكر أماكنهم وجرب تاني!',
          en: '❌ Not a match — remember their spots and try again!',
        };
        syncBoardHudAndCards();
        mismatchTimer = window.setTimeout(() => {
          if (cardA) cardA.flipped = false;
          if (cardB) cardB.flipped = false;
          mismatchIds = null;
          flippedIds = [];
          lockedBoard = false;
          syncBoardHudAndCards();
        }, 780);
      }
    }
  }

  function renderWinView() {
    const cfg = LEVELS[levelIdx];
    const totalPairs = (cfg.rows * cfg.cols) / 2;
    const accuracy = moves === 0 ? 100 : Math.min(100, Math.round((matches / moves) * 100));
    const stars = moves <= totalPairs * 1.45 ? 3 : moves <= totalPairs * 2 ? 2 : 1;

    const area = host.querySelector('#mem-board-area');
    if (!area) return;
    syncBoardHudAndCards();
    area.innerHTML = `<div class="surface-card animate-pop" style="text-align:center;border:2px solid #E4B254;display:flex;flex-direction:column;gap:1.15rem;padding:2rem;">
      <div class="animate-bounce-joy" style="font-size:2.5rem;color:#F4B942;">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      <h3 style="margin:0;font-size:1.85rem;font-weight:800;color:var(--text-accent-gold);">
        ${lang === 'ar' ? 'ممتاز! الخزنة اتفتحت بالكامل! 🎁' : 'Gift Vault Unlocked! 🎁'}
      </h3>
      <p style="margin:0;font-size:0.95rem;color:var(--text-muted);font-weight:700;">
        ${lang === 'ar'
          ? `خلّصتها في ${moves} حركة و ${elapsed} ثانية بدقة ${accuracy}%`
          : `Completed in ${moves} moves and ${elapsed}s (${accuracy}% accuracy)`}
      </p>
      <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.75rem;">
        ${levelIdx < LEVELS.length - 1 ? `<button type="button" id="mem-next-lvl" class="btn btn-gold">${lang === 'ar' ? 'المستوى اللي بعده ←' : 'Next Level →'}</button>` : ''}
        <button type="button" id="mem-replay" class="btn btn-red">${lang === 'ar' ? 'العب تاني' : 'Replay'}</button>
        <button type="button" id="mem-back" class="btn btn-pine">${lang === 'ar' ? 'الرجوع للأركيد' : 'Back to Arcade'}</button>
      </div>
    </div>`;

    area.querySelector('#mem-next-lvl')?.addEventListener('click', () => {
      levelIdx += 1;
      startBoard(levelIdx);
    });
    area.querySelector('#mem-replay')?.addEventListener('click', () => startBoard(levelIdx));
    area.querySelector('#mem-back')?.addEventListener('click', onBackToArcade);
  }

  function renderBoardView() {
    const cfg = LEVELS[levelIdx];
    const cardsHtml = cards
      .map(
        (card) => `
      <button type="button" class="mem-card-btn" data-card-uid="${card.uid}" style="height:6.25rem;">
        <div class="mem-card-inner">
          <div class="mem-face mem-front">
            <div style="width:1.65rem;height:1.65rem;transform:rotate(45deg);border-radius:0.2rem;background:#B52736;border:1.5px solid #F4B942;"></div>
          </div>
          <div class="mem-face mem-back" style="background:#FFFDF8;border-color:#F4B942;">
            ${card.bonus ? `<span style="position:absolute;top:0.25rem;inset-inline-end:0.35rem;font-size:0.65rem;font-weight:800;color:#D93848;">${card.bonus === 'points' ? '+120' : '-5s'}</span>` : ''}
            ${renderCardIllustration(card.pairId, theme)}
          </div>
        </div>
      </button>`
      )
      .join('');

    host.innerHTML = `<div style="max-width:56rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem;">
      <div class="surface-card" style="padding:0.85rem 1rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;font-size:0.78rem;font-weight:800;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:1rem;">
          <span style="color:var(--text-accent-red);">${escapeHtml(THEME_LABELS[theme][lang])} · ${cfg.label}</span>
          <span id="mem-moves" class="font-mono-tabular" style="color:var(--text-accent-pine);"></span>
          <span id="mem-acc" class="font-mono-tabular" style="color:var(--text-accent-gold);"></span>
          <span id="mem-streak" class="font-mono-tabular animate-pop hidden" style="display:inline-flex;align-items:center;gap:0.25rem;color:#F4B942;"></span>
        </div>
        <div style="display:flex;align-items:center;gap:0.65rem;">
          <button type="button" id="mem-peek-btn" class="btn btn-gold" style="padding:0.4rem 0.75rem;font-size:0.75rem;"></button>
          <span id="mem-clock" class="font-mono-tabular"></span>
          <button type="button" id="mem-change-btn" class="btn btn-surface" style="padding:0.4rem 0.75rem;font-size:0.75rem;">
            ${lang === 'ar' ? 'تغيير المستوى' : 'Change Level'}
          </button>
        </div>
      </div>

      <div class="surface-card" style="padding:0.75rem 1rem;display:flex;align-items:center;gap:0.75rem;">
        <span id="mem-vault-label" style="font-size:0.78rem;font-weight:800;color:var(--text-accent-gold);flex-shrink:0;"></span>
        <div class="progress-track" style="flex:1;height:0.7rem;border:1px solid var(--border-subtle);">
          <div id="mem-vault-fill" class="progress-fill" style="width:0%;background:#19875E;"></div>
        </div>
        <span id="mem-vault-pct" class="font-mono-tabular" style="font-size:0.78rem;font-weight:800;color:var(--text-accent-pine);">0%</span>
      </div>

      <div id="mem-status" role="status" class="hidden"></div>

      <div id="mem-board-area" class="surface-card" style="background:#0C271E;border:3px solid #E4B254;padding:1rem;">
        <div class="mem-grid" style="grid-template-columns:repeat(${cfg.cols},minmax(0,1fr));">
          ${cardsHtml}
        </div>
      </div>
    </div>`;

    host.querySelector('#mem-peek-btn')?.addEventListener('click', handleMagicPeek);
    host.querySelector('#mem-change-btn')?.addEventListener('click', () => {
      clearTimers();
      playing = false;
      renderMenu();
    });
    host.querySelectorAll('[data-card-uid]').forEach((btn) => {
      btn.addEventListener('click', () => handleCardClick(Number(btn.getAttribute('data-card-uid'))));
    });
    syncBoardHudAndCards();
  }

  function renderMenu() {
    clearTimers();
    const themeBtns = Object.keys(THEME_LABELS)
      .map(
        (tid) => `<button type="button" data-theme-id="${tid}" class="btn ${theme === tid ? 'btn-pine' : 'btn-surface'}" style="border:2px solid ${
          theme === tid ? '#E4B254' : 'var(--border-subtle)'
        };font-size:0.85rem;">${escapeHtml(THEME_LABELS[tid][lang])}</button>`
      )
      .join('');

    const lvlBtns = LEVELS.map(
      (l, idx) => `<button type="button" data-lvl-idx="${idx}" class="btn ${levelIdx === idx ? 'btn-gold' : 'btn-surface'}" style="flex-direction:column;gap:0.15rem;border:2px solid ${
        levelIdx === idx ? '#FFF7EA' : 'var(--border-subtle)'
      };">
        <span style="font-size:0.88rem;">${lang === 'ar' ? `مستوى ${l.level}` : `Lvl ${l.level}`}</span>
        <span class="font-mono-tabular" style="font-size:0.72rem;opacity:0.85;">${l.label}</span>
      </button>`
    ).join('');

    host.innerHTML = `<div class="surface-card" style="max-width:48rem;margin:0 auto;display:flex;flex-direction:column;gap:1.35rem;">
      <div style="text-align:center;">
        <div style="font-size:0.75rem;font-weight:800;letter-spacing:0.06em;color:var(--text-accent-gold);margin-bottom:0.25rem;">
          ${lang === 'ar' ? 'مهمة فتح خزنة الهدايا السحرية' : 'SANTA’S GIFT VAULT MISSION'}
        </div>
        <h2 style="font-size:1.85rem;font-weight:800;color:var(--text-accent-pine);margin-bottom:0.35rem;">
          ${lang === 'ar' ? 'أبطال الذاكرة — خزنة الهدايا' : 'Memory Masters — Gift Vault'}
        </h2>
        <p style="font-size:0.88rem;color:var(--text-muted);max-width:36rem;margin:0 auto;">
          ${lang === 'ar'
            ? 'طابق أزواج الهدايا لفتح الخزنة وتعبية شوال سانتا! كل سلسلة نجاح بتديك نقاط مضاعفة، ومعاك نظرة سحرية ثانية واحدة.'
            : 'Match gift pairs to unlock Santa’s vault! Streaks award combo points, plus a 1-time Magic Peek.'}
        </p>
      </div>

      <div>
        <div style="font-size:0.78rem;font-weight:800;color:var(--text-accent-gold);margin-bottom:0.5rem;">
          ${lang === 'ar' ? 'اختار شكل الكروت:' : 'Select Theme:'}
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:0.65rem;">${themeBtns}</div>
      </div>

      <div>
        <div style="font-size:0.78rem;font-weight:800;color:var(--text-accent-gold);margin-bottom:0.5rem;">
          ${lang === 'ar' ? 'اختار المستوى:' : 'Select Level:'}
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.65rem;">${lvlBtns}</div>
      </div>

      <div style="text-align:center;">
        <button type="button" id="mem-start-btn" class="btn btn-red" style="padding:0.9rem 2.1rem;font-size:1.05rem;">
          ${lang === 'ar' ? 'افتح خزنة الكروت 🃏🎁' : 'Open Gift Vault 🃏🎁'}
        </button>
      </div>
    </div>`;

    host.querySelectorAll('[data-theme-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundManager.playSfx('click');
        theme = btn.getAttribute('data-theme-id');
        renderMenu();
      });
    });
    host.querySelectorAll('[data-lvl-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        levelIdx = Number(btn.getAttribute('data-lvl-idx'));
        renderMenu();
      });
    });
    host.querySelector('#mem-start-btn')?.addEventListener('click', () => startBoard(levelIdx));
  }

  renderMenu();

  return {
    destroy() {
      clearTimers();
    },
  };
}
