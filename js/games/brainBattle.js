import { soundManager } from '../audio.js';
import { renderSantaCharacter } from '../characters.js';
import { BRAIN_CATEGORY_LABELS, BRAIN_QUESTIONS } from '../data/brainQuestions.js';
import { svgIcon } from '../icons.js';
import { escapeHtml, shuffleArray } from '../utils.js';

const FORMAT_TAG = {
  mcq: { ar: 'اختيار متعدد', en: 'Multiple Choice' },
  tf: { ar: 'صح أم خطأ', en: 'True or False' },
  odd: { ar: 'اكتشف المختلف', en: 'Odd One Out' },
  pattern: { ar: 'أكمل النمط', en: 'Pattern Challenge' },
  math: { ar: 'حساب سريع', en: 'Quick Math' },
};

const GIFT_COLORS = ['#D93848', '#19875E', '#F4B942', '#38BDF8', '#C82838'];

export function mountBrainBattleGame(host, { lang, onFinishScore, onBackToArcade }) {
  let phase = 'MENU'; // MENU | PLAYING | RESULTS
  let questions = [];
  let qIdx = 0;
  let timeLeft = 15;
  let score = 0;
  let streak = 0;
  let correctCount = 0;
  let pickedIndex = null;
  let hiddenOptions = [];
  let snowballLeft = true;
  let responseTimes = [];
  let qStartMs = Date.now();
  let roundStartMs = Date.now();

  let tickId = null;
  let advanceId = null;

  function clearTimers() {
    if (tickId) {
      clearInterval(tickId);
      tickId = null;
    }
    if (advanceId) {
      clearTimeout(advanceId);
      advanceId = null;
    }
  }

  function startQuestionTimer() {
    if (tickId) clearInterval(tickId);
    tickId = window.setInterval(() => {
      if (phase !== 'PLAYING' || pickedIndex !== null) return;
      timeLeft -= 1;
      if (timeLeft <= 0) {
        timeLeft = 0;
        handleAnswer(-1);
      } else {
        const bar = host.querySelector('#bb-time-bar');
        if (bar) {
          bar.style.width = `${(timeLeft / 15) * 100}%`;
          bar.style.backgroundColor = timeLeft <= 5 ? '#D93848' : '#19875E';
        }
      }
    }, 1000);
  }

  function startBattle() {
    clearTimers();
    soundManager.playSfx('click');
    questions = shuffleArray(BRAIN_QUESTIONS).slice(0, 10);
    qIdx = 0;
    timeLeft = 15;
    score = 0;
    streak = 0;
    correctCount = 0;
    pickedIndex = null;
    hiddenOptions = [];
    snowballLeft = true;
    responseTimes = [];
    const now = Date.now();
    qStartMs = now;
    roundStartMs = now;
    phase = 'PLAYING';
    render();
    startQuestionTimer();
  }

  function advanceNext() {
    if (qIdx + 1 >= questions.length) {
      clearTimers();
      soundManager.playSfx('victory');
      phase = 'RESULTS';
      const dur = Math.max(10, Math.round((Date.now() - roundStartMs) / 1000));
      onFinishScore(
        score,
        lang === 'ar' ? 'هدايا مغلّفة' : 'Gifts Packed',
        `${correctCount}/${questions.length}`,
        dur
      );
      render();
    } else {
      qIdx += 1;
      pickedIndex = null;
      hiddenOptions = [];
      timeLeft = 15;
      qStartMs = Date.now();
      render();
      startQuestionTimer();
    }
  }

  function handleAnswer(optIdx) {
    if (pickedIndex !== null || phase !== 'PLAYING' || hiddenOptions.includes(optIdx)) return;
    const q = questions[qIdx];
    if (!q) return;

    if (tickId) clearInterval(tickId);
    const rtSec = Math.max(0.4, (Date.now() - qStartMs) / 1000);
    responseTimes.push(rtSec);
    pickedIndex = optIdx;

    if (optIdx === q.correctIndex) {
      soundManager.playSfx('correct');
      const speedBonus = timeLeft * 8;
      const streakBonus = streak * 25;
      score += 100 + speedBonus + streakBonus;
      streak += 1;
      correctCount += 1;
    } else {
      soundManager.playSfx('wrong');
      streak = 0;
    }

    render();
    advanceId = window.setTimeout(advanceNext, 950);
  }

  function useSnowball5050() {
    const q = questions[qIdx];
    if (!snowballLeft || !q || pickedIndex !== null || q.options.length <= 2) return;
    soundManager.playSfx('discover');
    const wrongs = shuffleArray(q.options.map((_, i) => i).filter((i) => i !== q.correctIndex));
    hiddenOptions = wrongs.slice(0, 2);
    snowballLeft = false;
    render();
  }

  function render() {
    if (phase === 'MENU') {
      clearTimers();
      const cats = Object.values(BRAIN_CATEGORY_LABELS)
        .map(
          (c) =>
            `<div class="info-box" style="padding:0.75rem;text-align:center;font-size:0.8rem;font-weight:800;">${escapeHtml(c[lang])}</div>`
        )
        .join('');

      host.innerHTML = `<div class="surface-card" style="max-width:48rem;margin:0 auto;text-align:center;display:flex;flex-direction:column;gap:1.5rem;">
        <div style="display:flex;justify-content:center;">${renderSantaCharacter('delighted', 96, 'animate-float')}</div>
        <div>
          <div style="font-size:0.75rem;font-weight:800;letter-spacing:0.06em;color:var(--text-accent-gold);margin-bottom:0.25rem;">
            ${lang === 'ar' ? 'مهمة تغليف الهدايا العاجلة' : 'SANTA’S EXPRESS PACKING LINE'}
          </div>
          <h2 style="font-size:1.85rem;font-weight:800;color:var(--text-accent-red);margin-bottom:0.5rem;">
            ${lang === 'ar' ? 'تغليف الهدايا بالذكاء — مسابقة سانتا' : 'Gift Quiz Show — Brain Battle'}
          </h2>
          <p style="font-size:0.9rem;color:var(--text-muted);max-width:36rem;margin:0 auto;">
            ${lang === 'ar'
              ? 'كل إجابة صح بتغلف هدية على خط السير وتحطها في زلاجة سانتا! ١٠ أسئلة ذكاء ومعاك كرة تلج ٥٠/٥٠.'
              : 'Every right answer wraps a gift down the conveyor into Santa’s sleigh! 10 smart questions + Snowball 50/50.'}
          </p>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:0.65rem;max-width:36rem;margin:0 auto;width:100%;">
          ${cats}
        </div>
        <div>
          <button type="button" id="bb-start-btn" class="btn btn-pine" style="padding:0.9rem 2.1rem;font-size:1.05rem;">
            ${lang === 'ar' ? 'ابدأ تغليف الهدايا 🎁🧠' : 'Start Gift Quiz 🎁🧠'}
          </button>
        </div>
      </div>`;
      host.querySelector('#bb-start-btn')?.addEventListener('click', startBattle);
      return;
    }

    if (phase === 'RESULTS') {
      clearTimers();
      const avgRt =
        responseTimes.length > 0
          ? (responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length).toFixed(1)
          : '0';
      const giftsIcons = Array.from(
        { length: questions.length },
        (_, i) =>
          `<span style="color:${i < correctCount ? 'var(--text-accent-red)' : 'var(--text-muted)'};opacity:${
            i < correctCount ? '1' : '0.35'
          };">${svgIcon('gift', 24, i < correctCount ? 'animate-pop' : '')}</span>`
      ).join('');

      host.innerHTML = `<div class="surface-card animate-pop" style="max-width:36rem;margin:0 auto;text-align:center;border:2px solid #E4B254;display:flex;flex-direction:column;gap:1.25rem;">
        <div style="display:flex;justify-content:center;">${renderSantaCharacter('delighted', 108, 'animate-bounce-joy')}</div>
        <h2 style="font-size:1.85rem;font-weight:800;color:var(--text-accent-gold);margin:0;">
          ${correctCount >= 8
            ? lang === 'ar'
              ? 'عبقري ورشة الهدايا! 🏆🎁'
              : 'Gift Packing Genius! 🏆🎁'
            : lang === 'ar'
            ? 'نتيجة جميلة! جهزنا هدايا كتير 💡'
            : 'Great Job! Sleigh Loaded! 💡'}
        </h2>
        <div class="info-box" style="display:flex;justify-content:center;gap:0.4rem;flex-wrap:wrap;">${giftsIcons}</div>
        <div class="duels-grid">
          <div class="info-box">
            <div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'مجموع النقاط' : 'Total Score'}</div>
            <div class="font-mono-tabular" style="font-size:1.75rem;font-weight:800;color:var(--text-accent-red);">${score}</div>
          </div>
          <div class="info-box">
            <div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'هدايا مغلفة' : 'Gifts Packed'}</div>
            <div class="font-mono-tabular" style="font-size:1.75rem;font-weight:800;color:var(--text-accent-pine);">${correctCount} / ${questions.length}</div>
          </div>
          <div class="info-box">
            <div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'إجابات غلط' : 'Missed'}</div>
            <div class="font-mono-tabular" style="font-size:1.35rem;font-weight:800;color:var(--text-accent-red);">${questions.length - correctCount}</div>
          </div>
          <div class="info-box">
            <div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'متوسط الرد' : 'Avg Speed'}</div>
            <div class="font-mono-tabular" style="font-size:1.35rem;font-weight:800;color:var(--text-accent-gold);">${avgRt}s</div>
          </div>
        </div>
        <div style="display:flex;justify-content:center;gap:0.75rem;flex-wrap:wrap;">
          <button type="button" id="bb-rematch" class="btn btn-red">${lang === 'ar' ? 'مباراة جديدة' : 'Rematch'}</button>
          <button type="button" id="bb-back" class="btn btn-pine">${lang === 'ar' ? 'الرجوع للأركيد' : 'Back to Arcade'}</button>
        </div>
      </div>`;
      host.querySelector('#bb-rematch')?.addEventListener('click', startBattle);
      host.querySelector('#bb-back')?.addEventListener('click', onBackToArcade);
      return;
    }

    const currentQ = questions[qIdx];
    if (!currentQ) return;
    const santaExpr =
      pickedIndex === null ? 'neutral' : pickedIndex === currentQ.correctIndex ? 'delighted' : 'worried';

    const packedSvg = Array.from({ length: questions.length }, (_, i) => {
      const packed = i < correctCount;
      const gx = 16 + i * 30;
      const gy = packed ? 18 : 24;
      return `<g opacity="${packed ? 1 : 0.25}">
        <rect x="${gx}" y="${gy}" width="22" height="22" rx="4" fill="${GIFT_COLORS[i % GIFT_COLORS.length]}" stroke="#FFF7EA" stroke-width="1.5" />
        <rect x="${gx + 9}" y="${gy}" width="4" height="22" fill="#F4B942" />
      </g>`;
    }).join('');

    const rollersSvg = [36, 96, 156, 216, 276]
      .map((cx) => `<circle cx="${cx}" cy="52" r="4" fill="#F4B942" />`)
      .join('');

    let feedbackHtml = '';
    if (pickedIndex !== null) {
      const isRight = pickedIndex === currentQ.correctIndex;
      const msg = isRight
        ? lang === 'ar'
          ? '✅ إجابة صح! الهدية اتغلفت واتحطت في الزلاجة!'
          : '✅ Correct! Gift wrapped and loaded onto the sleigh!'
        : pickedIndex === -1
        ? lang === 'ar'
          ? `⏰ الوقت خلص! الصح: ${currentQ.options[currentQ.correctIndex][lang]}`
          : `⏰ Time’s up! Answer: ${currentQ.options[currentQ.correctIndex][lang]}`
        : lang === 'ar'
        ? `❌ إجابة غلط! الصح: ${currentQ.options[currentQ.correctIndex][lang]}`
        : `❌ Wrong! Correct answer: ${currentQ.options[currentQ.correctIndex][lang]}`;
      feedbackHtml = `<div role="status" class="status-banner ${isRight ? 'status-ok animate-pop' : 'status-err animate-shake'}">${escapeHtml(msg)}</div>`;
    }

    const optsHtml = currentQ.options
      .map((opt, idx) => {
        const isHidden = hiddenOptions.includes(idx);
        const isPicked = pickedIndex === idx;
        const isCorrect = idx === currentQ.correctIndex;
        let style =
          'background:var(--bg-surface-2);border:2px solid var(--border-subtle);color:var(--text-primary);text-align:start;justify-content:flex-start;padding:1rem;';
        let cls = 'btn';
        if (isHidden) {
          style += 'opacity:0.28;cursor:not-allowed;border-color:transparent;';
        } else if (pickedIndex !== null) {
          if (isCorrect) {
            style += 'background:var(--btn-pine);border-color:#F4B942;color:#fff;';
            cls += ' animate-pop';
          } else if (isPicked) {
            style += 'background:var(--btn-red);border-color:#FFE2E6;color:#fff;';
            cls += ' animate-shake';
          } else {
            style += 'opacity:0.5;border-color:transparent;';
          }
        }
        return `<button type="button" class="${cls}" data-opt="${idx}" ${
          pickedIndex !== null || isHidden ? 'disabled' : ''
        } style="${style}">
          <span class="font-mono-tabular" style="width:1.75rem;height:1.75rem;border-radius:0.5rem;background:rgba(244,185,66,0.22);color:var(--text-accent-gold);display:inline-flex;align-items:center;justify-content:center;font-size:0.78rem;flex-shrink:0;">
            ${idx + 1}
          </span>
          <span>${escapeHtml(opt[lang])}</span>
        </button>`;
      })
      .join('');

    host.innerHTML = `<div class="surface-card" style="max-width:48rem;margin:0 auto;display:flex;flex-direction:column;gap:1.1rem;">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.5rem;font-size:0.8rem;font-weight:800;">
        <span style="color:var(--text-accent-pine);">
          ${escapeHtml(BRAIN_CATEGORY_LABELS[currentQ.category][lang])} · ${escapeHtml(FORMAT_TAG[currentQ.format][lang])}
        </span>
        <div style="display:flex;align-items:center;gap:1rem;">
          ${streak >= 2 ? `<span class="font-mono-tabular animate-pop" style="display:inline-flex;align-items:center;gap:0.25rem;color:#F4B942;">${svgIcon('flame', 14)}${lang === 'ar' ? `سلسلة ×${streak}` : `Streak ×${streak}`}</span>` : ''}
          <span class="font-mono-tabular" style="color:var(--text-accent-gold);">${lang === 'ar' ? `نقاط: ${score}` : `Score: ${score}`}</span>
          <span class="font-mono-tabular" style="color:var(--text-muted);">${qIdx + 1} / ${questions.length}</span>
        </div>
      </div>

      <div style="border-radius:1rem;border:1px solid var(--border-strong);background:#091D16;padding:0.75rem;display:flex;flex-wrap:wrap;align-items:center;gap:0.75rem;">
        ${renderSantaCharacter(santaExpr, 64)}
        <div style="flex:1;min-width:210px;">
          <svg viewBox="0 0 460 66" style="width:100%;height:auto;display:block;" aria-hidden="true">
            <rect x="6" y="46" width="320" height="12" rx="6" fill="#1F3E31" stroke="#DFAA4B" stroke-width="2" />
            ${rollersSvg}
            <rect x="336" y="24" width="110" height="30" rx="10" fill="#C82838" stroke="#F4B942" stroke-width="2.5" />
            <path d="M 328 58 Q 395 66 452 54" fill="none" stroke="#F4B942" stroke-width="3.5" stroke-linecap="round" />
            ${packedSvg}
          </svg>
        </div>
        <button type="button" id="bb-snowball" class="btn" ${
          !snowballLeft || currentQ.options.length <= 2 || pickedIndex !== null ? 'disabled' : ''
        } style="font-size:0.75rem;padding:0.55rem 0.85rem;background:#48CAE4;color:#081712;">
          ${svgIcon('snowflake', 15)}
          <span>${lang === 'ar' ? 'كرة تلج ٥٠/٥٠' : 'Snowball 50/50'}</span>
        </button>
      </div>

      <div class="progress-track" style="height:0.65rem;border:1px solid var(--border-subtle);">
        <div id="bb-time-bar" class="progress-fill" style="width:${(timeLeft / 15) * 100}%;background:${timeLeft <= 5 ? '#D93848' : '#19875E'};"></div>
      </div>

      <div class="info-box" style="padding:1.35rem;border-color:var(--border-strong);">
        <h3 style="margin:0;font-size:1.3rem;font-weight:800;line-height:1.4;">${escapeHtml(currentQ.question[lang])}</h3>
      </div>

      ${feedbackHtml}

      <div class="duels-grid">${optsHtml}</div>
    </div>`;

    host.querySelector('#bb-snowball')?.addEventListener('click', useSnowball5050);
    host.querySelectorAll('[data-opt]').forEach((btn) => {
      btn.addEventListener('click', () => handleAnswer(Number(btn.getAttribute('data-opt'))));
    });
  }

  function onKeyDown(e) {
    if (phase !== 'PLAYING' || pickedIndex !== null) return;
    const num = Number(e.key);
    const q = questions[qIdx];
    if (q && num >= 1 && num <= q.options.length) {
      handleAnswer(num - 1);
    }
  }

  window.addEventListener('keydown', onKeyDown);
  render();

  return {
    destroy() {
      clearTimers();
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}
