import { soundManager } from '../audio.js';
import { renderReindeerCharacter } from '../characters.js';

export function mountReflexRushGame(host, { lang, onFinishScore, onBackToArcade }) {
  let mode = 'classic'; // classic | color | sequence
  let difficulty = 'medium'; // easy | medium | hard
  let phase = 'MENU'; // MENU | WAITING | SIGNAL | FEEDBACK | RESULTS

  let round = 1;
  let signalKind = 'green'; // green | red | blue
  let seqTargets = [];
  let seqIndex = 0;

  let sleighCharge = 0;
  let times = [];
  let falseStarts = 0;
  let successCount = 0;
  let feedbackIsError = false;
  let feedbackMsg = { ar: '', en: '' };

  let signalStart = 0;
  let timerId = null;
  let roundStartAll = Date.now();
  let responded = false;

  function totalRounds() {
    return mode === 'sequence' ? 4 : 5;
  }

  function chargePerSuccess() {
    return Math.ceil(100 / totalRounds());
  }

  function clearTimer() {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  }

  function finishGame() {
    clearTimer();
    phase = 'RESULTS';
    soundManager.playSfx('victory');
    const avg = times.length > 0 ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 999;
    const speedBonus = Math.max(0, 700 - avg);
    const score = Math.max(100, successCount * 200 + speedBonus + sleighCharge * 2 - falseStarts * 60);
    const dur = Math.max(5, Math.round((Date.now() - roundStartAll) / 1000));
    onFinishScore(
      score,
      lang === 'ar' ? 'شحن الزلاجة' : 'Sleigh Power',
      `${sleighCharge}% (${avg}ms)`,
      dur
    );
    render();
  }

  function startNextRound(nextRoundNum) {
    clearTimer();
    if (nextRoundNum > totalRounds()) {
      finishGame();
      return;
    }
    round = nextRoundNum;
    phase = 'WAITING';
    responded = false;
    render();

    const minDelay = difficulty === 'hard' ? 900 : difficulty === 'medium' ? 1200 : 1600;
    const maxDelay = difficulty === 'hard' ? 2800 : difficulty === 'medium' ? 3400 : 3800;
    const waitMs = minDelay + Math.random() * (maxDelay - minDelay);

    timerId = window.setTimeout(() => {
      signalStart = performance.now();
      if (mode === 'color') {
        const pool = ['green', 'green', 'blue', 'red'];
        signalKind = pool[Math.floor(Math.random() * pool.length)];
        phase = 'SIGNAL';
        soundManager.playSfx('tick');
        render();

        const redHoldMs = difficulty === 'hard' ? 1400 : 1900;
        if (signalKind === 'red') {
          timerId = window.setTimeout(() => {
            if (!responded) {
              responded = true;
              soundManager.playSfx('correct');
              successCount += 1;
              sleighCharge = Math.min(100, sleighCharge + chargePerSuccess());
              feedbackIsError = false;
              feedbackMsg = {
                ar: 'برافو! تفاديت سحابة الفحم والزلاجة اتشحنت!',
                en: 'Awesome restraint! You dodged the coal cloud!',
              };
              phase = 'FEEDBACK';
              render();
              timerId = window.setTimeout(() => startNextRound(round + 1), 1050);
            }
          }, redHoldMs);
        }
      } else if (mode === 'sequence') {
        const seqLen = difficulty === 'hard' ? 5 : difficulty === 'medium' ? 4 : 3;
        seqTargets = Array.from({ length: seqLen }, () => Math.floor(Math.random() * 4));
        seqIndex = 0;
        phase = 'SIGNAL';
        soundManager.playSfx('tick');
        render();
      } else {
        signalKind = 'green';
        phase = 'SIGNAL';
        soundManager.playSfx('tick');
        render();
      }
    }, waitMs);
  }

  function handleBegin() {
    soundManager.playSfx('click');
    times = [];
    falseStarts = 0;
    successCount = 0;
    sleighCharge = 0;
    roundStartAll = Date.now();
    startNextRound(1);
  }

  function handlePrimaryTap(source) {
    if (phase === 'WAITING') {
      if (responded) return;
      responded = true;
      clearTimer();
      soundManager.playSfx('wrong');
      falseStarts += 1;
      sleighCharge = Math.max(0, sleighCharge - 10);
      feedbackIsError = true;
      feedbackMsg = {
        ar: '❌ استعجلت شوية! استنى النجمة تنور الأول.',
        en: '❌ Too early! Wait for the star signal first.',
      };
      phase = 'FEEDBACK';
      render();
      timerId = window.setTimeout(() => startNextRound(round + 1), 1150);
      return;
    }

    if (phase === 'SIGNAL' && mode !== 'sequence') {
      if (responded) return;
      responded = true;
      clearTimer();
      const rt = Math.round(performance.now() - signalStart);

      if (mode === 'color') {
        if (signalKind === 'red') {
          soundManager.playSfx('wrong');
          falseStarts += 1;
          sleighCharge = Math.max(0, sleighCharge - 10);
          feedbackIsError = true;
          feedbackMsg = {
            ar: '❌ أوبس! دي سحابة فحم حمرا — متضغطش عليها!',
            en: '❌ Oops! Red coal cloud means DO NOT press!',
          };
          phase = 'FEEDBACK';
          render();
          timerId = window.setTimeout(() => startNextRound(round + 1), 1100);
          return;
        }
        if (signalKind === 'blue' && source !== 'space') {
          soundManager.playSfx('wrong');
          falseStarts += 1;
          sleighCharge = Math.max(0, sleighCharge - 10);
          feedbackIsError = true;
          feedbackMsg = {
            ar: '❌ نجمة التلج الزرقا محتاجة زرار المسطرة (Space) أو زرار التلج!',
            en: '❌ Blue ice star requires Spacebar or the Ice Button!',
          };
          phase = 'FEEDBACK';
          render();
          timerId = window.setTimeout(() => startNextRound(round + 1), 1100);
          return;
        }
      }

      soundManager.playSfx('correct');
      times.push(rt);
      successCount += 1;
      sleighCharge = Math.min(100, sleighCharge + chargePerSuccess());
      feedbackIsError = false;
      feedbackMsg = {
        ar: `✅ شحنة هايلة في ${rt} مللي ثانية! ⭐`,
        en: `✅ Super star boost in ${rt} ms! ⭐`,
      };
      phase = 'FEEDBACK';
      render();
      timerId = window.setTimeout(() => startNextRound(round + 1), 1050);
    }
  }

  function handleSequencePad(padIdx) {
    if (phase !== 'SIGNAL' || mode !== 'sequence' || responded) return;
    if (seqTargets[seqIndex] === padIdx) {
      soundManager.playSfx('correct');
      seqIndex += 1;
      if (seqIndex >= seqTargets.length) {
        responded = true;
        const rt = Math.round(performance.now() - signalStart);
        times.push(rt);
        successCount += 1;
        sleighCharge = Math.min(100, sleighCharge + chargePerSuccess());
        feedbackIsError = false;
        feedbackMsg = {
          ar: `✅ سلسلة نجوم كاملة في ${rt} مللي ثانية!`,
          en: `✅ Full star path lit in ${rt} ms!`,
        };
        phase = 'FEEDBACK';
        render();
        timerId = window.setTimeout(() => startNextRound(round + 1), 1050);
      } else {
        render();
      }
    } else {
      responded = true;
      soundManager.playSfx('wrong');
      falseStarts += 1;
      sleighCharge = Math.max(0, sleighCharge - 10);
      feedbackIsError = true;
      feedbackMsg = {
        ar: '❌ ضغطت نجمة غلط! اتبع النجمة الذهبية المضيئة.',
        en: '❌ Wrong star pad! Follow the glowing golden star.',
      };
      phase = 'FEEDBACK';
      render();
      timerId = window.setTimeout(() => startNextRound(round + 1), 1050);
    }
  }

  function render() {
    const tr = totalRounds();

    if (phase === 'MENU') {
      clearTimer();
      const modes = [
        {
          id: 'classic',
          ar: 'انطلاقة النجمة',
          en: 'Star Catch',
          descAr: '٥ جولات: أول ما النجمة الخضرا تنور اضغط فوراً!',
          descEn: '5 rounds: Tap the moment the bright green star shines!',
        },
        {
          id: 'color',
          ar: 'إشارات السما',
          en: 'Sky Signals',
          descAr: 'أخضر = اضغط · أحمر (فحم) = اوعى تضغط · أزرق = مسطرة/تلج',
          descEn: 'Green = Tap · Red Coal = Hold · Blue = Space / Ice button',
        },
        {
          id: 'sequence',
          ar: 'مسار النجوم',
          en: 'Star Sequence',
          descAr: 'نوّر مسار النجوم الأربعة بالترتيب بأسرع وقت!',
          descEn: 'Light up the glowing star pads in sequence!',
        },
      ];

      const modeBtns = modes
        .map(
          (m) => `<button type="button" data-rf-mode="${m.id}" class="btn ${mode === m.id ? 'btn-pine' : 'btn-surface'}" style="flex-direction:column;align-items:flex-start;text-align:start;border:2px solid ${
            mode === m.id ? '#F4B942' : 'var(--border-subtle)'
          };padding:1rem;">
          <span style="font-size:1rem;">${m[lang]}</span>
          <span style="font-size:0.75rem;font-weight:600;opacity:0.85;">${lang === 'ar' ? m.descAr : m.descEn}</span>
        </button>`
        )
        .join('');

      const diffBtns = ['easy', 'medium', 'hard']
        .map((d) => {
          const label =
            d === 'easy'
              ? lang === 'ar'
                ? 'سهل'
                : 'Easy'
              : d === 'medium'
              ? lang === 'ar'
                ? 'متوسط'
                : 'Medium'
              : lang === 'ar'
              ? 'صعب'
              : 'Hard';
          return `<button type="button" data-rf-diff="${d}" class="btn ${difficulty === d ? 'btn-gold' : 'btn-surface'}" style="font-size:0.78rem;padding:0.5rem 1.15rem;border:1px solid ${
            difficulty === d ? '#FFF7EA' : 'var(--border-subtle)'
          };">${label}</button>`;
        })
        .join('');

      host.innerHTML = `<div class="surface-card" style="max-width:48rem;margin:0 auto;display:flex;flex-direction:column;gap:1.35rem;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:1.15rem;">
          ${renderReindeerCharacter('determined', 102, 'animate-float')}
          <div style="flex:1;min-width:220px;">
            <div style="font-size:0.75rem;font-weight:800;letter-spacing:0.06em;color:var(--text-accent-red);margin-bottom:0.2rem;">
              ${lang === 'ar' ? 'مهمة طيران القطب الشمالي' : 'ARCTIC SKY FLIGHT MISSION'}
            </div>
            <h2 style="font-size:1.85rem;font-weight:800;color:var(--text-accent-gold);margin:0 0 0.35rem;">
              ${lang === 'ar' ? 'انطلاقة الغزالة ريندي — تحدي السرعة' : 'Rendi’s Sleigh Boost — Speed Lab'}
            </h2>
            <p style="font-size:0.88rem;color:var(--text-muted);margin:0;">
              ${lang === 'ar'
                ? 'ساعد ريندي تلقط بوابات النجوم وتشحن زلاجة سانتا لـ ١٠٠٪ عشان تعبر فوق القمم الثلجية!'
                : 'Help Rendi catch glowing Star Gates and boost Santa’s sleigh to 100% across the icy peaks!'}
            </p>
          </div>
        </div>

        <div class="challenges-grid" style="gap:0.75rem;">${modeBtns}</div>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.5rem;">${diffBtns}</div>
        <div style="text-align:center;">
          <button type="button" id="rf-start-btn" class="btn btn-red" style="padding:0.9rem 2.1rem;font-size:1.05rem;">
            ${lang === 'ar' ? 'شغّل محرك الزلاجة 🦌⚡' : 'Launch Sleigh Boost 🦌⚡'}
          </button>
        </div>
      </div>`;

      host.querySelectorAll('[data-rf-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundManager.playSfx('click');
          mode = btn.getAttribute('data-rf-mode');
          render();
        });
      });
      host.querySelectorAll('[data-rf-diff]').forEach((btn) => {
        btn.addEventListener('click', () => {
          difficulty = btn.getAttribute('data-rf-diff');
          render();
        });
      });
      host.querySelector('#rf-start-btn')?.addEventListener('click', handleBegin);
      return;
    }

    if (phase === 'RESULTS') {
      clearTimer();
      const avg = times.length > 0 ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
      const best = times.length > 0 ? Math.min(...times) : 0;
      const rating =
        sleighCharge >= 80 && avg > 0 && avg < 320
          ? lang === 'ar'
            ? 'انطلاقة صاروخية للزلاجة! 🚀🎄'
            : 'Supersonic Sleigh Takeoff! 🚀🎄'
          : sleighCharge >= 60
          ? lang === 'ar'
            ? 'الزلاجة شحنت وطارت بنجاح! ⭐'
            : 'Sleigh Charged & Airborne! ⭐'
          : lang === 'ar'
          ? 'محاولة حلوة! جرب تاني عشان تشحن ١٠٠٪ 💪'
          : 'Nice run! Try again for 100% sleigh boost 💪';

      host.innerHTML = `<div class="surface-card animate-pop" style="max-width:36rem;margin:0 auto;text-align:center;border:2px solid #E4B254;display:flex;flex-direction:column;gap:1.25rem;">
        <div style="display:flex;justify-content:center;">${renderReindeerCharacter('delighted', 115, 'animate-bounce-joy')}</div>
        <h2 style="font-size:1.85rem;font-weight:800;color:var(--text-accent-gold);margin:0;">${rating}</h2>
        <div class="info-box">
          <div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:800;margin-bottom:0.45rem;">
            <span>${lang === 'ar' ? 'طاقة زلاجة ريندي' : 'Rendi Sleigh Power'}</span>
            <span class="font-mono-tabular" style="color:var(--text-accent-red);">${sleighCharge}%</span>
          </div>
          <div class="progress-track" style="height:0.95rem;"><div class="progress-fill" style="width:${sleighCharge}%;background:#19875E;"></div></div>
        </div>
        <div class="duels-grid">
          <div class="info-box">
            <div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'متوسط السرعة' : 'Average'}</div>
            <div class="font-mono-tabular" style="font-size:1.5rem;font-weight:800;color:var(--text-accent-pine);">${avg > 0 ? `${avg} ms` : '—'}</div>
          </div>
          <div class="info-box">
            <div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'أسرع ضغطة' : 'Best Time'}</div>
            <div class="font-mono-tabular" style="font-size:1.5rem;font-weight:800;color:var(--text-accent-red);">${best > 0 ? `${best} ms` : '—'}</div>
          </div>
          <div class="info-box">
            <div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'نجوم الشحن' : 'Star Hits'}</div>
            <div class="font-mono-tabular" style="font-size:1.25rem;font-weight:800;">${successCount} / ${tr}</div>
          </div>
          <div class="info-box">
            <div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'أخطاء بداية' : 'False Starts'}</div>
            <div class="font-mono-tabular" style="font-size:1.25rem;font-weight:800;color:var(--text-accent-red);">${falseStarts}</div>
          </div>
        </div>
        <div style="display:flex;justify-content:center;gap:0.75rem;flex-wrap:wrap;">
          <button type="button" id="rf-again" class="btn btn-red">${lang === 'ar' ? 'العب تاني' : 'PLAY AGAIN'}</button>
          <button type="button" id="rf-back" class="btn btn-pine">${lang === 'ar' ? 'الرجوع للأركيد' : 'BACK TO ARCADE'}</button>
        </div>
      </div>`;
      host.querySelector('#rf-again')?.addEventListener('click', handleBegin);
      host.querySelector('#rf-back')?.addEventListener('click', onBackToArcade);
      return;
    }

    const sleighX = 65 + Math.round((sleighCharge / 100) * 510);
    const gatesSvg = Array.from({ length: tr }, (_, idx) => {
      const gx = 120 + idx * (470 / Math.max(1, tr - 1));
      const lit = idx < successCount;
      return `<g>
        <circle cx="${gx}" cy="54" r="14" fill="${lit ? '#F4B942' : '#102820'}" stroke="${lit ? '#FFF7EA' : '#3C6A58'}" stroke-width="2.5" />
        <text x="${gx}" y="59" text-anchor="middle" fill="${lit ? '#081712' : '#76A392'}" font-size="13" font-weight="900">★</text>
      </g>`;
    }).join('');

    let centerUi = '';
    if (mode === 'sequence' && phase === 'SIGNAL') {
      const pads = [0, 1, 2, 3]
        .map((idx) => {
          const active = seqTargets[seqIndex] === idx;
          return `<button type="button" data-seq-pad="${idx}" class="btn ${active ? 'btn-gold animate-pop' : 'btn-surface'}" style="height:6.5rem;font-size:1.45rem;border:3px solid ${
            active ? '#FFF7EA' : 'var(--border-subtle)'
          };">★ ${idx + 1}</button>`;
        })
        .join('');
      centerUi = `<div style="text-align:center;padding:1rem 0;display:flex;flex-direction:column;gap:1rem;">
        <p style="margin:0;font-size:0.9rem;font-weight:800;color:var(--text-accent-gold);">
          ${lang === 'ar' ? `اضغط النجمة الذهبية المضيئة (${seqIndex + 1} / ${seqTargets.length})` : `Tap the glowing gold star pad (${seqIndex + 1} / ${seqTargets.length})`}
        </p>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.75rem;max-width:34rem;margin:0 auto;width:100%;">${pads}</div>
      </div>`;
    } else {
      const bg =
        phase === 'FEEDBACK'
          ? feedbackIsError
            ? '#C82838'
            : '#19875E'
          : phase === 'SIGNAL'
          ? signalKind === 'red'
            ? '#D93848'
            : signalKind === 'blue'
            ? '#48CAE4'
            : '#19875E'
          : 'var(--bg-surface-2)';
      const border =
        phase === 'FEEDBACK'
          ? feedbackIsError
            ? '#FFE48B'
            : '#2FB080'
          : phase === 'WAITING'
          ? '#F4B942'
          : 'rgba(255,247,234,0.4)';

      let circleInner = '';
      if (phase === 'WAITING') {
        circleInner = `<span class="font-display" style="font-size:1.85rem;font-weight:800;color:var(--text-accent-gold);">${
          lang === 'ar' ? 'استعد...' : 'READY?'
        }</span><span style="font-size:0.78rem;font-weight:700;color:var(--text-muted);margin-top:0.4rem;">${
          lang === 'ar' ? 'استنى النجمة تنور الأول!' : 'Wait for the star to shine...'
        }</span>`;
      } else if (phase === 'SIGNAL') {
        circleInner = `<span class="font-display" style="font-size:1.85rem;font-weight:800;color:${
          signalKind === 'blue' ? '#081712' : '#FFFFFF'
        };">${
          signalKind === 'red'
            ? lang === 'ar'
              ? 'سحابة فحم! لا تضغط!'
              : 'COAL! DO NOT TAP'
            : signalKind === 'blue'
            ? lang === 'ar'
              ? 'مسطرة (Space)!'
              : 'PRESS SPACE!'
            : lang === 'ar'
            ? 'اضغط حالاً! ⭐'
            : 'TAP NOW! ⭐'
        }</span>`;
      } else if (phase === 'FEEDBACK') {
        circleInner = `<span class="font-display" style="font-size:1.25rem;font-weight:800;color:#FFFFFF;">${feedbackMsg[lang]}</span>`;
      }

      centerUi = `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0.75rem 0;gap:1rem;">
        <button type="button" id="rf-tap-btn" class="${
          phase === 'FEEDBACK' ? (feedbackIsError ? 'animate-shake' : 'animate-pop') : ''
        }" style="width:16.5rem;height:16.5rem;border-radius:9999px;border:8px solid ${border};background:${bg};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:1.25rem;cursor:pointer;user-select:none;">
          ${circleInner}
        </button>
        ${
          mode === 'color'
            ? `<button type="button" id="rf-space-btn" class="btn" style="background:#48CAE4;color:#081712;font-size:0.85rem;">
                ${lang === 'ar' ? 'زرار نجمة التلج الأزرق (Spacebar)' : 'Blue Ice Star Button (Spacebar)'}
              </button>`
            : ''
        }
      </div>`;
    }

    host.innerHTML = `<div class="surface-card" style="max-width:48rem;margin:0 auto;display:flex;flex-direction:column;gap:1.1rem;">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;font-size:0.88rem;font-weight:800;">
        <span style="color:var(--text-accent-pine);">${lang === 'ar' ? `بوابة النجمة ${round} من ${tr}` : `Star Gate ${round} of ${tr}`}</span>
        <span class="font-mono-tabular" style="color:var(--text-accent-gold);">${lang === 'ar' ? `طاقة الزلاجة: ${sleighCharge}%` : `Sleigh Boost: ${sleighCharge}%`}</span>
      </div>

      <div style="border-radius:1rem;overflow:hidden;border:2px solid #E4B254;background:#081913;">
        <svg viewBox="0 0 680 112" style="width:100%;height:auto;display:block;" aria-hidden="true">
          <defs>
            <linearGradient id="skyStageGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#05130E" />
              <stop offset="100%" stop-color="#0E2E23" />
            </linearGradient>
          </defs>
          <rect width="680" height="112" fill="url(#skyStageGrad)" />
          <path d="M 0 112 L 90 76 L 195 106 L 310 68 L 430 108 L 560 72 L 680 104 L 680 112 Z" fill="#133D2E" />
          <line x1="65" y1="54" x2="615" y2="54" stroke="#2D5A4B" stroke-width="3" stroke-dasharray="8 6" />
          <line x1="65" y1="54" x2="${sleighX}" y2="54" stroke="#F4B942" stroke-width="4" />
          ${gatesSvg}
          <g transform="translate(${sleighX - 24}, 24)" style="transition:transform 350ms ease-out;">
            <rect x="0" y="20" width="38" height="15" rx="5" fill="#C82838" stroke="#F4B942" stroke-width="2" />
            <path d="M -4 38 Q 20 42 42 36" fill="none" stroke="#F4B942" stroke-width="2.5" stroke-linecap="round" />
            <circle cx="48" cy="24" r="9" fill="#9D653C" />
            <circle cx="53" cy="24" r="4" fill="#D93848" />
          </g>
        </svg>
      </div>

      ${centerUi}
    </div>`;

    host.querySelector('#rf-tap-btn')?.addEventListener('click', () => handlePrimaryTap('click'));
    host.querySelector('#rf-space-btn')?.addEventListener('click', () => handlePrimaryTap('space'));
    host.querySelectorAll('[data-seq-pad]').forEach((btn) => {
      btn.addEventListener('click', () => handleSequencePad(Number(btn.getAttribute('data-seq-pad'))));
    });
  }

  function onKeyDown(e) {
    if (e.code === 'Space' && (phase === 'WAITING' || phase === 'SIGNAL')) {
      e.preventDefault();
      handlePrimaryTap('space');
    }
  }

  window.addEventListener('keydown', onKeyDown);
  render();

  return {
    destroy() {
      clearTimer();
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}
