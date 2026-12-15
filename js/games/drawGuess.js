import { soundManager } from '../audio.js';
import { DRAW_CATEGORIES, DRAW_WORDS } from '../data/drawWords.js';
import { svgIcon } from '../icons.js';
import { escapeHtml } from '../utils.js';

const PALETTE = [
  '#0A1124',
  '#F8FAFC',
  '#D93848',
  '#19875E',
  '#F4B942',
  '#48CAE4',
  '#388BFF',
  '#E69F2E',
  '#9466FF',
  '#7A4E32',
];

export function mountDrawGuessGame(host, { lang, onFinishScore, onBackToArcade }) {
  let mode = 'solo'; // solo | passplay | speed
  let catFilter = 'all';
  let phase = 'MENU'; // MENU | DRAWING | RESULTS

  let currentWord = DRAW_WORDS[0];
  let wordHidden = false;
  let timeLeft = 60;
  let wordsDrawn = 0;
  let printedCards = [];
  let guessFeedback = '';
  let guessStatus = 'idle'; // idle | ok | err
  let studioToast = null;
  let score = 0;

  let color = '#D93848';
  let brushSize = 6;
  let isEraser = false;

  let drawing = false;
  let history = [];
  let startTimeMs = Date.now();
  let clockId = null;
  let toastTimer = null;

  function clearTimers() {
    if (clockId) {
      clearInterval(clockId);
      clockId = null;
    }
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
  }

  function pickRandomWord() {
    const pool = catFilter === 'all' ? DRAW_WORDS : DRAW_WORDS.filter((w) => w.category === catFilter);
    return pool[Math.floor(Math.random() * pool.length)] || DRAW_WORDS[0];
  }

  function pushStudioToast(type, ar, en) {
    studioToast = { type, ar, en };
    syncStudioUi();
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      studioToast = null;
      syncStudioUi();
    }, 1800);
  }

  function getCanvas() {
    return host.querySelector('#draw-canvas');
  }

  function clearCanvas() {
    const canvas = getCanvas();
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    history = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
  }

  function stampSticker(kind) {
    const canvas = getCanvas();
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    soundManager.playSfx('discover');
    const cx = 100 + Math.random() * (canvas.width - 200);
    const cy = 90 + Math.random() * (canvas.height - 180);
    ctx.save();
    ctx.fillStyle = color === '#F8FAFC' ? '#D93848' : color;
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const glyph = kind === 'star' ? '★' : kind === 'heart' ? '♥' : '🎄';
    ctx.fillText(glyph, cx, cy);
    ctx.restore();
    history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (history.length > 25) history.shift();
    pushStudioToast('info', '✨ تم إضافة ختم للوحة!', '✨ Festive stamp added!');
  }

  function undoCanvas() {
    const canvas = getCanvas();
    if (!canvas || history.length <= 1) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    history.pop();
    const prev = history[history.length - 1];
    if (prev) ctx.putImageData(prev, 0, 0);
  }

  function syncStudioUi() {
    const wordEl = host.querySelector('#dg-word-text');
    const hideBtn = host.querySelector('#dg-hide-btn');
    const cardsEl = host.querySelector('#dg-cards-count');
    const timerEl = host.querySelector('#dg-timer');
    const toastEl = host.querySelector('#dg-toast');
    const albumEl = host.querySelector('#dg-album');
    const fbEl = host.querySelector('#dg-feedback');

    if (wordEl) {
      wordEl.textContent = wordHidden
        ? '••••••'
        : `${currentWord[lang]} (${DRAW_CATEGORIES[currentWord.category][lang]})`;
    }
    if (hideBtn) {
      hideBtn.innerHTML = `${svgIcon(wordHidden ? 'eye' : 'eyeOff', 14)}<span>${
        wordHidden ? (lang === 'ar' ? 'إظهار' : 'Reveal') : lang === 'ar' ? 'إخفاء عن صحابك' : 'Hide Word'
      }</span>`;
    }
    if (cardsEl) {
      cardsEl.textContent = lang === 'ar' ? `كروت مطبوعة: ${wordsDrawn}` : `Cards: ${wordsDrawn}`;
    }
    if (timerEl) {
      timerEl.textContent = `${timeLeft}s`;
    }
    if (toastEl) {
      if (studioToast) {
        toastEl.className = `status-banner ${studioToast.type === 'ok' ? 'status-ok' : 'status-warn'} animate-pop`;
        toastEl.textContent = studioToast[lang];
        toastEl.classList.remove('hidden');
      } else {
        toastEl.classList.add('hidden');
      }
    }
    if (albumEl) {
      if (printedCards.length > 0) {
        albumEl.classList.remove('hidden');
        albumEl.innerHTML = `${svgIcon('sparkles', 14)}
          <span style="color:var(--text-accent-gold);">${lang === 'ar' ? 'ألبوم الكروت المطبوعة:' : 'Printed Album:'}</span>
          ${printedCards.map((title, idx) => `<span>#${idx + 1} ${escapeHtml(title)}</span>`).join(' ')}`;
      } else {
        albumEl.classList.add('hidden');
      }
    }
    if (fbEl) {
      if (guessFeedback) {
        fbEl.className = `status-banner ${guessStatus === 'ok' ? 'status-ok animate-pop' : 'status-err animate-shake'}`;
        fbEl.style.fontSize = '0.75rem';
        fbEl.style.padding = '0.5rem 0.75rem';
        fbEl.textContent = guessFeedback;
        fbEl.classList.remove('hidden');
      } else {
        fbEl.classList.add('hidden');
      }
    }

    host.querySelectorAll('[data-dg-color]').forEach((btn) => {
      const c = btn.getAttribute('data-dg-color');
      btn.classList.toggle('active', !isEraser && color === c);
    });
    host.querySelectorAll('[data-dg-size]').forEach((btn) => {
      const sz = Number(btn.getAttribute('data-dg-size'));
      btn.className = `btn ${brushSize === sz ? 'btn-gold' : 'btn-surface'}`;
    });
    const eraserBtn = host.querySelector('#dg-eraser-btn');
    if (eraserBtn) {
      eraserBtn.style.background = isEraser ? '#48CAE4' : 'var(--bg-surface-2)';
      eraserBtn.style.color = isEraser ? '#081712' : 'var(--text-primary)';
    }
  }

  function finishAndSave(finalScore, count) {
    const dur = Math.max(10, Math.round((Date.now() - startTimeMs) / 1000));
    onFinishScore(finalScore, lang === 'ar' ? 'رسومات' : 'Drawings', `${count}`, dur);
  }

  function startGame() {
    clearTimers();
    soundManager.playSfx('click');
    currentWord = pickRandomWord();
    wordHidden = false;
    timeLeft = mode === 'speed' ? 90 : 60;
    wordsDrawn = 0;
    printedCards = [];
    score = 0;
    guessFeedback = '';
    guessStatus = 'idle';
    studioToast = null;
    startTimeMs = Date.now();
    phase = 'DRAWING';
    renderDrawingStage();

    clockId = window.setInterval(() => {
      if (phase !== 'DRAWING') return;
      timeLeft -= 1;
      if (timeLeft <= 0) {
        timeLeft = 0;
        clearTimers();
        soundManager.playSfx('victory');
        phase = 'RESULTS';
        render();
      } else {
        const timerEl = host.querySelector('#dg-timer');
        if (timerEl) timerEl.textContent = `${timeLeft}s`;
      }
    }, 1000);
  }

  function renderDrawingStage() {
    const swatches = PALETTE.map(
      (c) => `<button type="button" class="swatch-btn" data-dg-color="${c}" style="background:${c};" aria-label="${c}"></button>`
    ).join('');

    const sizes = [3, 6, 12, 20]
      .map(
        (sz) =>
          `<button type="button" class="btn btn-surface" data-dg-size="${sz}" style="flex:1;padding:0.4rem 0.25rem;font-size:0.75rem;">${sz}</button>`
      )
      .join('');

    host.innerHTML = `<div style="max-width:64rem;margin:0 auto;display:flex;flex-direction:column;gap:0.9rem;">
      <div class="surface-card" style="padding:0.85rem 1rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.65rem;">
          <span style="font-size:0.78rem;font-weight:800;color:var(--text-muted);">${lang === 'ar' ? 'الكلمة السرية:' : 'Secret Word:'}</span>
          <span id="dg-word-text" class="font-display" style="font-size:1.15rem;font-weight:800;color:var(--text-accent-gold);"></span>
          ${
            mode === 'passplay'
              ? `<button type="button" id="dg-hide-btn" class="btn btn-surface" style="padding:0.35rem 0.7rem;font-size:0.75rem;color:var(--text-accent-pine);"></button>`
              : ''
          }
        </div>
        <div style="display:flex;align-items:center;gap:0.85rem;font-size:0.85rem;font-weight:800;">
          <span id="dg-cards-count" style="font-size:0.78rem;color:var(--text-accent-gold);"></span>
          <span id="dg-timer" class="font-mono-tabular" style="color:var(--text-accent-pine);">${timeLeft}s</span>
          ${
            mode !== 'passplay'
              ? `<button type="button" id="dg-next-word" class="btn btn-pine" style="padding:0.45rem 0.85rem;font-size:0.78rem;">
                  ${mode === 'speed' ? (lang === 'ar' ? 'اطبع الكارت والتالي ←' : 'Print & Next →') : lang === 'ar' ? 'اطبع الكارت ✓' : 'Print Card ✓'}
                </button>`
              : ''
          }
        </div>
      </div>

      <div id="dg-toast" role="status" class="hidden"></div>
      <div id="dg-album" class="info-box hidden" style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;font-size:0.78rem;font-weight:800;"></div>

      <div class="draw-layout" style="align-items:start;">
        <div class="draw-canvas-frame">
          <canvas id="draw-canvas" width="780" height="440"></canvas>
        </div>

        <div class="surface-card" style="display:flex;flex-direction:column;gap:1rem;">
          <div>
            <div style="font-size:0.75rem;font-weight:800;color:var(--text-accent-gold);margin-bottom:0.45rem;">${lang === 'ar' ? 'الألوان:' : 'Colors:'}</div>
            <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:0.45rem;">${swatches}</div>
          </div>

          <div>
            <div style="font-size:0.75rem;font-weight:800;color:var(--text-accent-gold);margin-bottom:0.45rem;">${lang === 'ar' ? 'حجم الفرشة:' : 'Brush Size:'}</div>
            <div style="display:flex;gap:0.4rem;">${sizes}</div>
          </div>

          <div>
            <div style="font-size:0.75rem;font-weight:800;color:var(--text-accent-gold);margin-bottom:0.45rem;">${lang === 'ar' ? 'أختام كريسماس سريعة:' : 'Festive Stamps:'}</div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.45rem;">
              <button type="button" data-dg-stamp="star" class="btn btn-surface" style="padding:0.45rem;color:#F4B942;">★</button>
              <button type="button" data-dg-stamp="heart" class="btn btn-surface" style="padding:0.45rem;color:#D93848;">♥</button>
              <button type="button" data-dg-stamp="tree" class="btn btn-surface" style="padding:0.45rem;">🎄</button>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.45rem;">
            <button type="button" id="dg-eraser-btn" class="btn btn-surface" style="flex-direction:column;padding:0.5rem 0.25rem;font-size:0.7rem;gap:0.2rem;">
              ${svgIcon('eraser', 15)}<span>${lang === 'ar' ? 'أستيكة' : 'Eraser'}</span>
            </button>
            <button type="button" id="dg-undo-btn" class="btn btn-surface" style="flex-direction:column;padding:0.5rem 0.25rem;font-size:0.7rem;gap:0.2rem;">
              ${svgIcon('rotateCcw', 15)}<span>${lang === 'ar' ? 'تراجع' : 'Undo'}</span>
            </button>
            <button type="button" id="dg-clear-btn" class="btn btn-red" style="flex-direction:column;padding:0.5rem 0.25rem;font-size:0.7rem;gap:0.2rem;">
              ${svgIcon('trash', 15)}<span>${lang === 'ar' ? 'مسح' : 'Clear'}</span>
            </button>
          </div>

          ${
            mode === 'passplay'
              ? `<form id="dg-guess-form" style="padding-top:0.75rem;border-top:1px solid var(--border-subtle);display:flex;flex-direction:column;gap:0.5rem;">
                  <label for="dg-guess-input" style="font-size:0.75rem;font-weight:800;color:var(--text-accent-gold);">
                    ${lang === 'ar' ? 'تخمين صحابك:' : 'Friend’s Guess:'}
                  </label>
                  <input id="dg-guess-input" type="text" placeholder="${lang === 'ar' ? 'اكتب التخمين...' : 'Type guess...'}"
                    style="width:100%;padding:0.55rem 0.75rem;border-radius:0.55rem;background:var(--bg-surface-2);border:1px solid var(--border-subtle);color:var(--text-primary);font-size:0.85rem;outline:none;" />
                  <button type="submit" class="btn btn-gold" style="padding:0.55rem;font-size:0.78rem;">
                    ${lang === 'ar' ? 'تحقق من الإجابة' : 'Submit Guess'}
                  </button>
                  <div id="dg-feedback" role="status" class="hidden"></div>
                </form>`
              : ''
          }
        </div>
      </div>
    </div>`;

    const canvas = getCanvas();
    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * canvas.width,
        y: ((e.clientY - rect.top) / rect.height) * canvas.height,
      };
    };

    canvas.addEventListener('pointerdown', (e) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      canvas.setPointerCapture(e.pointerId);
      drawing = true;
      const { x, y } = getPos(e);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = isEraser ? '#FFFFFF' : color;
      ctx.lineWidth = isEraser ? brushSize * 2.5 : brushSize;
      ctx.lineTo(x + 0.1, y + 0.1);
      ctx.stroke();
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const { x, y } = getPos(e);
      ctx.lineTo(x, y);
      ctx.stroke();
    });

    const endDraw = () => {
      if (!drawing) return;
      drawing = false;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
      if (history.length > 25) history.shift();
    };
    canvas.addEventListener('pointerup', endDraw);
    canvas.addEventListener('pointercancel', endDraw);

    host.querySelector('#dg-hide-btn')?.addEventListener('click', () => {
      wordHidden = !wordHidden;
      syncStudioUi();
    });
    host.querySelector('#dg-next-word')?.addEventListener('click', () => {
      soundManager.playSfx('correct');
      wordsDrawn += 1;
      score += 120;
      printedCards.push(currentWord[lang]);
      pushStudioToast(
        'ok',
        `🖨️✅ تم طباعة كارت "${currentWord.ar}" (+120 نقطة)!`,
        `🖨️✅ Printed "${currentWord.en}" (+120 pts)!`
      );
      currentWord = pickRandomWord();
      clearCanvas();
      syncStudioUi();
    });
    host.querySelectorAll('[data-dg-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        isEraser = false;
        color = btn.getAttribute('data-dg-color');
        syncStudioUi();
      });
    });
    host.querySelectorAll('[data-dg-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        brushSize = Number(btn.getAttribute('data-dg-size'));
        syncStudioUi();
      });
    });
    host.querySelectorAll('[data-dg-stamp]').forEach((btn) => {
      btn.addEventListener('click', () => stampSticker(btn.getAttribute('data-dg-stamp')));
    });
    host.querySelector('#dg-eraser-btn')?.addEventListener('click', () => {
      isEraser = !isEraser;
      syncStudioUi();
    });
    host.querySelector('#dg-undo-btn')?.addEventListener('click', undoCanvas);
    host.querySelector('#dg-clear-btn')?.addEventListener('click', clearCanvas);

    const form = host.querySelector('#dg-guess-form');
    const gInput = host.querySelector('#dg-guess-input');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const clean = (gInput?.value || '').trim().toLowerCase();
      if (!clean) return;
      const matchAr = currentWord.ar.toLowerCase();
      const matchEn = currentWord.en.toLowerCase();
      if (clean === matchAr || clean === matchEn || (matchAr.includes(clean) && clean.length >= 3)) {
        soundManager.playSfx('correct');
        wordsDrawn += 1;
        score += 200;
        printedCards.push(currentWord[lang]);
        if (gInput) gInput.value = '';
        guessStatus = 'ok';
        guessFeedback = lang === 'ar' ? '✅ تخمين صحيح! الكارت اتطبع!' : '✅ Correct Guess! Card printed!';
        pushStudioToast('ok', '🖨️✅ تخمين صح! الكارت اتطبع واتضاف للألبوم!', '🖨️✅ Correct guess! Card added to album!');
        currentWord = pickRandomWord();
        wordHidden = false;
        clearCanvas();
        syncStudioUi();
      } else {
        soundManager.playSfx('wrong');
        guessStatus = 'err';
        guessFeedback = lang === 'ar' ? '❌ تخمين غلط! جرب كلمة تانية!' : '❌ Not quite! Try another guess!';
        syncStudioUi();
      }
    });

    clearCanvas();
    syncStudioUi();
  }

  function render() {
    if (phase === 'MENU') {
      clearTimers();
      const modes = [
        {
          id: 'solo',
          ar: 'رسم فردي (٦٠ث)',
          en: 'Solo Challenge (60s)',
          dAr: 'ارسم الكلمة السرية بأحلى شكل في دقيقة.',
          dEn: 'Sketch the secret prompt in 60 seconds.',
        },
        {
          id: 'passplay',
          ar: 'العب مع صحابك',
          en: 'Pass & Play',
          dAr: 'واحد يرسم والتاني يخمن على نفس الشاشة!',
          dEn: 'Hide the secret word and let friends guess!',
        },
        {
          id: 'speed',
          ar: 'رسم سريع (٩٠ث)',
          en: 'Speed Draw (90s)',
          dAr: 'ارسم أكبر عدد من الكلمات قبل ما الوقت يخلص.',
          dEn: 'Draw as many prompts as possible in 90s.',
        },
      ];
      const modeBtns = modes
        .map(
          (m) => `<button type="button" data-dg-mode="${m.id}" class="btn ${mode === m.id ? 'btn-pine' : 'btn-surface'}" style="flex-direction:column;align-items:flex-start;text-align:start;border:2px solid ${
            mode === m.id ? '#F4B942' : 'var(--border-subtle)'
          };padding:1rem;">
          <span style="font-size:1rem;">${m[lang]}</span>
          <span style="font-size:0.75rem;font-weight:600;opacity:0.85;">${lang === 'ar' ? m.dAr : m.dEn}</span>
        </button>`
        )
        .join('');

      const catBtns = [
        `<button type="button" data-dg-cat="all" class="btn ${catFilter === 'all' ? 'btn-gold' : 'btn-surface'}" style="font-size:0.75rem;padding:0.4rem 0.85rem;">${lang === 'ar' ? 'كل الفئات' : 'All Categories'}</button>`,
        ...Object.keys(DRAW_CATEGORIES).map(
          (cid) => `<button type="button" data-dg-cat="${cid}" class="btn ${catFilter === cid ? 'btn-gold' : 'btn-surface'}" style="font-size:0.75rem;padding:0.4rem 0.85rem;">${escapeHtml(DRAW_CATEGORIES[cid][lang])}</button>`
        ),
      ].join('');

      host.innerHTML = `<div class="surface-card" style="max-width:48rem;margin:0 auto;display:flex;flex-direction:column;gap:1.35rem;">
        <div style="text-align:center;">
          <div style="font-size:0.75rem;font-weight:800;letter-spacing:0.06em;color:var(--text-accent-gold);margin-bottom:0.25rem;">
            ${lang === 'ar' ? 'مهمة مطبعة كروت الكريسماس' : 'CHRISTMAS CARD PRINT STUDIO'}
          </div>
          <h2 style="font-size:1.85rem;font-weight:800;color:var(--text-accent-pine);margin-bottom:0.35rem;">
            ${lang === 'ar' ? 'ارسم وخمّن — مرسم الكريسماس' : 'Draw & Guess Studio'}
          </h2>
          <p style="font-size:0.88rem;color:var(--text-muted);max-width:36rem;margin:0 auto;">
            ${lang === 'ar'
              ? 'ارسم كروت المعايدة واطبعها للبازار! تقدر تلعب لوحدك أو تخبّي الكلمة وتخلي صحابك يخمنوها.'
              : 'Illustrate holiday greeting cards solo, race in Speed Draw, or Pass & Play with friends!'}
          </p>
        </div>

        <div class="challenges-grid" style="gap:0.75rem;">${modeBtns}</div>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.5rem;">${catBtns}</div>
        <div style="text-align:center;">
          <button type="button" id="dg-start-btn" class="btn btn-red" style="padding:0.9rem 2.1rem;font-size:1.05rem;">
            ${lang === 'ar' ? 'افتح لوحة الرسم 🎨' : 'Open Canvas 🎨'}
          </button>
        </div>
      </div>`;

      host.querySelectorAll('[data-dg-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          mode = btn.getAttribute('data-dg-mode');
          render();
        });
      });
      host.querySelectorAll('[data-dg-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          catFilter = btn.getAttribute('data-dg-cat');
          render();
        });
      });
      host.querySelector('#dg-start-btn')?.addEventListener('click', startGame);
      return;
    }

    if (phase === 'RESULTS') {
      clearTimers();
      const finalScore = Math.max(100, score + 150);
      host.innerHTML = `<div class="surface-card animate-pop" style="max-width:36rem;margin:0 auto;text-align:center;border:2px solid #E4B254;display:flex;flex-direction:column;gap:1.15rem;">
        <h2 style="font-size:1.85rem;font-weight:800;color:var(--text-accent-gold);margin:0;">
          ${lang === 'ar' ? 'فنان البازار! 🎨🎄' : 'Great Artwork! 🎨🎄'}
        </h2>
        <p style="margin:0;font-size:0.95rem;font-weight:700;">
          ${lang === 'ar' ? `الكلمة كانت: ${escapeHtml(currentWord.ar)}` : `The word was: ${escapeHtml(currentWord.en)}`}
        </p>
        <div class="duels-grid">
          <div class="info-box"><div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'الكروت المطبوعة' : 'Cards Printed'}</div><div class="font-mono-tabular" style="font-size:1.6rem;font-weight:800;color:var(--text-accent-pine);">${Math.max(1, wordsDrawn)}</div></div>
          <div class="info-box"><div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'النقاط' : 'Score'}</div><div class="font-mono-tabular" style="font-size:1.6rem;font-weight:800;color:var(--text-accent-red);">${finalScore}</div></div>
        </div>
        <div style="display:flex;justify-content:center;gap:0.75rem;flex-wrap:wrap;">
          <button type="button" id="dg-again" class="btn btn-red">${lang === 'ar' ? 'العب تاني' : 'Draw Again'}</button>
          <button type="button" id="dg-save-back" class="btn btn-pine">${lang === 'ar' ? 'حفظ والرجوع للأركيد' : 'Save & Back to Arcade'}</button>
        </div>
      </div>`;
      host.querySelector('#dg-again')?.addEventListener('click', () => {
        finishAndSave(finalScore, Math.max(1, wordsDrawn));
        startGame();
      });
      host.querySelector('#dg-save-back')?.addEventListener('click', () => {
        finishAndSave(finalScore, Math.max(1, wordsDrawn));
        onBackToArcade();
      });
      return;
    }

    renderDrawingStage();
  }

  render();

  return {
    destroy() {
      clearTimers();
    },
  };
}
