import { soundManager } from '../audio.js';
import { renderSantaCharacter, renderSnowyCharacter } from '../characters.js';

export function mountSnowTugGame(host, { lang, onFinishScore, onBackToArcade }) {
  let phase = 'MENU'; // MENU | PLAYING | ROUND_END | RESULTS
  let roundNum = 1;
  let p1Rounds = 0;
  let p2Rounds = 0;
  let ropePos = 0;
  let goldRush = false;
  let roundWinner = null;
  let p1Taps = 0;
  let p2Taps = 0;
  let lastPuller = null;

  let startMs = Date.now();
  let roundLock = false;
  let rushTimerId = null;

  function clearRushTimer() {
    if (rushTimerId) {
      clearInterval(rushTimerId);
      rushTimerId = null;
    }
  }

  function startRushTimer() {
    clearRushTimer();
    rushTimerId = window.setInterval(() => {
      if (phase !== 'PLAYING') return;
      goldRush = !goldRush;
      if (goldRush) soundManager.playSfx('discover');
      updatePlayingStage();
    }, 3200);
  }

  function startMatch() {
    soundManager.playSfx('unlock');
    roundNum = 1;
    p1Rounds = 0;
    p2Rounds = 0;
    p1Taps = 0;
    p2Taps = 0;
    ropePos = 0;
    goldRush = false;
    roundWinner = null;
    lastPuller = null;
    roundLock = false;
    startMs = Date.now();
    phase = 'PLAYING';
    renderPlayingStage();
    startRushTimer();
  }

  function startNextRound() {
    soundManager.playSfx('click');
    roundNum += 1;
    ropePos = 0;
    roundWinner = null;
    lastPuller = null;
    goldRush = false;
    roundLock = false;
    phase = 'PLAYING';
    renderPlayingStage();
    startRushTimer();
  }

  function handlePull(player) {
    if (phase !== 'PLAYING' || roundLock) return;
    soundManager.playSfx('tick');
    const power = goldRush ? 11 : 6;
    lastPuller = player;
    if (player === 1) p1Taps += 1;
    else p2Taps += 1;

    const next = player === 1 ? ropePos - power : ropePos + power;
    if (next <= -100 || next >= 100) {
      roundLock = true;
      clearRushTimer();
      const winner = next <= -100 ? 1 : 2;
      roundWinner = winner;
      ropePos = winner === 1 ? -100 : 100;

      if (winner === 1) p1Rounds += 1;
      else p2Rounds += 1;

      if (p1Rounds >= 2 || p2Rounds >= 2) {
        soundManager.playSfx('victory');
        phase = 'RESULTS';
        const dur = Math.max(5, Math.round((Date.now() - startMs) / 1000));
        const winTaps = winner === 1 ? p1Taps : p2Taps;
        const totalScore = Math.max(300, 900 + winTaps * 8 - dur * 3);
        onFinishScore(
          totalScore,
          lang === 'ar' ? 'الفائز' : 'Winner',
          winner === 1
            ? lang === 'ar'
              ? 'لاعب ١ (سانتا)'
              : 'P1 (Santa)'
            : lang === 'ar'
            ? 'لاعب ٢ (سنوي)'
            : 'P2 (Snowy)',
          dur
        );
        render();
      } else {
        soundManager.playSfx('correct');
        phase = 'ROUND_END';
        updatePlayingStage();
      }
      return;
    }

    ropePos = next;
    updatePlayingStage();
  }

  function updatePlayingStage() {
    const flagX = 450 + ropePos * 2.4;

    const hudP1 = host.querySelector('#tug-p1-score');
    const hudRound = host.querySelector('#tug-round-label');
    const hudP2 = host.querySelector('#tug-p2-score');
    if (hudP1) hudP1.textContent = lang === 'ar' ? `سانتا: ${p1Rounds}` : `Santa: ${p1Rounds}`;
    if (hudRound) {
      hudRound.textContent =
        lang === 'ar' ? `جولة ${roundNum} (الأفضل من ٣)` : `Round ${roundNum} (Best of 3)`;
    }
    if (hudP2) hudP2.textContent = lang === 'ar' ? `سنوي: ${p2Rounds}` : `Snowy: ${p2Rounds}`;

    const banner = host.querySelector('#tug-rush-banner');
    if (banner) {
      banner.className = `status-banner ${goldRush ? 'status-warn animate-pop' : ''}`;
      if (goldRush) {
        banner.style.background = '#E4B254';
        banner.style.color = '#1B1110';
        banner.style.borderColor = '#FFF7EA';
      } else {
        banner.style.background = 'var(--bg-surface-2)';
        banner.style.color = 'var(--text-muted)';
        banner.style.borderColor = 'transparent';
      }
      banner.textContent = goldRush
        ? lang === 'ar'
          ? '⭐ نجمة ذهبية! اضغط دلوقتي لشدة مضاعفة ×٢! ⭐'
          : '⭐ GOLDEN STAR RUSH! 2X PULL POWER RIGHT NOW! ⭐'
        : lang === 'ar'
        ? 'شد الحبل ناحيتك! استخدم A لليسار و L / السهم لليمين'
        : 'Pull the candy-cane rope to your line! Mash A vs L / Right Arrow';
    }

    const r1 = host.querySelector('#tug-rope-red');
    const r2 = host.querySelector('#tug-rope-white');
    const pole = host.querySelector('#tug-flag-pole');
    const tri = host.querySelector('#tug-flag-tri');
    if (r1) {
      r1.setAttribute('x1', String(flagX - 280));
      r1.setAttribute('x2', String(flagX + 280));
    }
    if (r2) {
      r2.setAttribute('x1', String(flagX - 280));
      r2.setAttribute('x2', String(flagX + 280));
    }
    if (pole) pole.setAttribute('x', String(flagX - 3));
    if (tri) {
      tri.setAttribute('points', `${flagX + 3},154 ${flagX + 36},165 ${flagX + 3},176`);
    }

    const spark1 = host.querySelector('#tug-spark-1');
    const spark2 = host.querySelector('#tug-spark-2');
    if (spark1) {
      spark1.setAttribute('cx', String(flagX - 270));
      spark1.setAttribute('r', String(goldRush ? 16 : 11));
      spark1.setAttribute('opacity', lastPuller === 1 ? '0.68' : '0');
    }
    if (spark2) {
      spark2.setAttribute('cx', String(flagX + 270));
      spark2.setAttribute('r', String(goldRush ? 16 : 11));
      spark2.setAttribute('opacity', lastPuller === 2 ? '0.68' : '0');
    }

    const santaG = host.querySelector('#tug-santa-group');
    const snowyG = host.querySelector('#tug-snowy-group');
    if (santaG) {
      santaG.setAttribute('transform', `translate(${flagX - 340}, ${lastPuller === 1 ? 100 : 105})`);
    }
    if (snowyG) {
      snowyG.setAttribute('transform', `translate(${flagX + 225}, ${lastPuller === 2 ? 110 : 115})`);
    }

    const btn1 = host.querySelector('#tug-btn-1');
    const btn2 = host.querySelector('#tug-btn-2');
    if (btn1) btn1.style.borderColor = lastPuller === 1 ? '#E4B254' : 'rgba(255,255,255,0.2)';
    if (btn2) btn2.style.borderColor = lastPuller === 2 ? '#E4B254' : 'rgba(255,255,255,0.2)';

    const roundOv = host.querySelector('#tug-round-overlay');
    if (roundOv) {
      if (phase === 'ROUND_END') {
        roundOv.classList.remove('hidden');
        roundOv.innerHTML = `<div class="surface-card animate-pop" style="max-width:22rem;width:100%;text-align:center;border:2px solid #E4B254;">
          <h3 style="margin:0 0 1rem;font-size:1.5rem;font-weight:800;color:var(--text-accent-gold);">
            ${roundWinner === 1
              ? lang === 'ar'
                ? 'سانتا كسب الجولة! 🎅'
                : 'Santa Won the Round! 🎅'
              : lang === 'ar'
              ? 'Snowy كسب الجولة! ☃️'
              : 'Snowy Won the Round! ☃️'}
          </h3>
          <button type="button" id="tug-next-round" class="btn btn-red" style="width:100%;">
            ${lang === 'ar' ? 'الجولة التالية! ←' : 'Next Round! →'}
          </button>
        </div>`;
        roundOv.querySelector('#tug-next-round')?.addEventListener('click', startNextRound);
      } else {
        roundOv.classList.add('hidden');
        roundOv.innerHTML = '';
      }
    }
  }

  function renderPlayingStage() {
    const stars = [
      [90, 40],
      [260, 26],
      [450, 38],
      [640, 28],
      [810, 44],
      [350, 62],
      [560, 56],
    ]
      .map(
        ([sx, sy], i) =>
          `<circle cx="${sx}" cy="${sy}" r="2.3" fill="#F4B942" class="${i % 2 === 0 ? 'twinkle-odd' : 'twinkle-even'}" />`
      )
      .join('');

    const pines = [68, 152, 748, 835]
      .map(
        (tx) =>
          `<g transform="translate(${tx}, 168)">
            <polygon points="0,-46 -20,-4 20,-4" fill="#136B4B" />
            <polygon points="0,-60 -14,-22 14,-22" fill="#1C8C62" />
          </g>`
      )
      .join('');

    host.innerHTML = `<div class="surface-card" style="max-width:56rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem;">
      <div class="duel-score-grid" style="padding:0.85rem 1rem;border-radius:1rem;background:var(--bg-surface-2);border:1px solid var(--border-strong);font-size:0.9rem;font-weight:800;">
        <span id="tug-p1-score" style="color:var(--text-accent-red);"></span>
        <span id="tug-round-label" class="font-display" style="color:var(--text-primary);text-align:center;"></span>
        <span id="tug-p2-score" style="color:var(--text-accent-pine);text-align:end;"></span>
      </div>

      <div id="tug-rush-banner" class="status-banner"></div>

      <div style="position:relative;border-radius:1rem;overflow:hidden;border:2px solid var(--border-strong);background:#091D16;" dir="ltr">
        <svg viewBox="0 0 900 280" style="width:100%;height:auto;display:block;">
          <defs>
            <linearGradient id="tugSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#05130E" />
              <stop offset="65%" stop-color="#0D2B20" />
              <stop offset="100%" stop-color="#163F30" />
            </linearGradient>
            <linearGradient id="tugAurora" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#19875E" stop-opacity="0.15" />
              <stop offset="48%" stop-color="#38BDF8" stop-opacity="0.45" />
              <stop offset="85%" stop-color="#2FB080" stop-opacity="0.35" />
              <stop offset="100%" stop-color="#19875E" stop-opacity="0.1" />
            </linearGradient>
            <radialGradient id="tugLanternHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#FFE17D" stop-opacity="0.65" />
              <stop offset="100%" stop-color="#F4B942" stop-opacity="0" />
            </radialGradient>
          </defs>
          <rect width="900" height="280" fill="url(#tugSky)" />
          <path d="M 0 64 Q 230 22 470 58 T 900 38 L 900 88 Q 660 112 410 78 T 0 96 Z" fill="url(#tugAurora)" />
          ${stars}
          <path d="M 0 176 L 120 98 L 250 170 L 420 92 L 580 170 L 740 100 L 900 165 L 900 220 L 0 220 Z" fill="#0F2D23" />
          ${pines}
          <path d="M 0 185 Q 230 145 450 175 T 900 165 L 900 280 L 0 280 Z" fill="#DCE9F6" />
          <path d="M 0 218 Q 280 200 600 220 T 900 210 L 900 280 L 0 280 Z" fill="#F5F9FD" />
          <g>
            <circle cx="210" cy="130" r="30" fill="url(#tugLanternHalo)" />
            <rect x="207" y="136" width="6" height="48" fill="#1F2937" />
            <circle cx="210" cy="130" r="9" fill="#D93848" stroke="#FFE184" stroke-width="2.5" />
          </g>
          <g>
            <circle cx="690" cy="130" r="30" fill="url(#tugLanternHalo)" />
            <rect x="687" y="136" width="6" height="48" fill="#1F2937" />
            <circle cx="690" cy="130" r="9" fill="#19875E" stroke="#FFE184" stroke-width="2.5" />
          </g>
          <line x1="210" y1="176" x2="210" y2="265" stroke="#D93848" stroke-width="6" stroke-dasharray="10 6" />
          <line x1="450" y1="168" x2="450" y2="265" stroke="#F4B942" stroke-width="4" stroke-dasharray="6 6" />
          <line x1="690" y1="176" x2="690" y2="265" stroke="#19875E" stroke-width="6" stroke-dasharray="10 6" />
          <line id="tug-rope-red" x1="170" y1="196" x2="730" y2="196" stroke="#D93848" stroke-width="12" stroke-linecap="round" />
          <line id="tug-rope-white" x1="170" y1="196" x2="730" y2="196" stroke="#FFF7EA" stroke-width="10" stroke-dasharray="12 12" />
          <rect id="tug-flag-pole" x="447" y="152" width="6" height="54" fill="#132A23" />
          <polygon id="tug-flag-tri" points="453,154 486,165 453,176" fill="#F4B942" stroke="#132A23" stroke-width="2" />
          <circle id="tug-spark-1" cx="180" cy="160" r="11" fill="#F4B942" opacity="0" />
          <circle id="tug-spark-2" cx="720" cy="160" r="11" fill="#F4B942" opacity="0" />
          <g id="tug-santa-group" transform="translate(110, 105)">${renderSantaCharacter('determined', 115)}</g>
          <g id="tug-snowy-group" transform="translate(675, 115)">${renderSnowyCharacter('determined', 105)}</g>
        </svg>
        <div id="tug-round-overlay" class="hidden" style="position:absolute;inset:0;background:rgba(0,0,0,0.72);display:flex;align-items:center;justify-content:center;padding:1rem;"></div>
      </div>

      <div class="tug-mash-grid" dir="ltr">
        <button type="button" id="tug-btn-1" class="tug-mash-btn btn-red">
          ${lang === 'ar' ? '🎅 شد يا سانتا! (زرار A)' : '🎅 PULL SANTA! (Key A)'}
        </button>
        <button type="button" id="tug-btn-2" class="tug-mash-btn btn-pine">
          ${lang === 'ar' ? '☃️ شد يا Snowy! (L أو →)' : '☃️ PULL SNOWY! (L / →)'}
        </button>
      </div>
    </div>`;

    host.querySelector('#tug-btn-1')?.addEventListener('click', () => handlePull(1));
    host.querySelector('#tug-btn-2')?.addEventListener('click', () => handlePull(2));
    updatePlayingStage();
  }

  function render() {
    if (phase === 'MENU') {
      clearRushTimer();
      host.innerHTML = `<div class="surface-card" style="max-width:48rem;margin:0 auto;text-align:center;display:flex;flex-direction:column;gap:1.5rem;">
        <div>
          <h2 style="font-size:1.85rem;font-weight:800;color:var(--text-accent-red);margin-bottom:0.5rem;">
            ${lang === 'ar' ? 'شد الحبل الثلجي — تحدي ٢ لاعبين' : 'Snowball Tug-of-War — 2-Player Duel'}
          </h2>
          <p style="font-size:0.9rem;color:var(--text-muted);max-width:36rem;margin:0 auto;">
            ${lang === 'ar'
              ? 'صاحبين على كيبورد واحد! فريق سانتا ضد فريق Snowy في ٣ جولات حماسية. لما تظهر النجمة الذهبية الشدة بتتضاعف ×٢!'
              : 'Two friends on one keyboard! Team Santa vs Team Snowy in Best-of-3 rounds. Tap fast when the Golden Star shines for 2x power!'}
          </p>
        </div>

        <div class="duels-grid" style="text-align:start;">
          <div class="info-box" style="display:flex;align-items:center;gap:1rem;border-color:rgba(217,56,72,0.5);">
            ${renderSantaCharacter('determined', 76)}
            <div>
              <div class="font-display" style="font-size:1.1rem;font-weight:800;color:var(--text-accent-red);">
                ${lang === 'ar' ? 'اللاعب ١ — فريق سانتا' : 'Player 1 — Team Santa'}
              </div>
              <p style="font-size:0.8rem;font-weight:700;margin:0.25rem 0 0;">
                ${lang === 'ar' ? 'اضغط زرار (A) بسرعة أو الزرار الأحمر!' : 'Mash key (A) or tap the Red button!'}
              </p>
            </div>
          </div>
          <div class="info-box" style="display:flex;align-items:center;gap:1rem;border-color:rgba(25,135,94,0.55);">
            ${renderSnowyCharacter('determined', 76)}
            <div>
              <div class="font-display" style="font-size:1.1rem;font-weight:800;color:var(--text-accent-pine);">
                ${lang === 'ar' ? 'اللاعب ٢ — فريق Snowy' : 'Player 2 — Team Snowy'}
              </div>
              <p style="font-size:0.8rem;font-weight:700;margin:0.25rem 0 0;">
                ${lang === 'ar'
                  ? 'اضغط زرار (L) أو السهم اليمين ← أو الزرار الأخضر!'
                  : 'Mash key (L) or Right Arrow or the Green button!'}
              </p>
            </div>
          </div>
        </div>

        <div>
          <button type="button" id="tug-start-btn" class="btn btn-red" style="padding:0.9rem 2.2rem;font-size:1.1rem;">
            ${lang === 'ar' ? 'ابدأ شد الحبل! 💪🎄' : 'Start Tug Duel! 💪🎄'}
          </button>
        </div>
      </div>`;
      host.querySelector('#tug-start-btn')?.addEventListener('click', startMatch);
      return;
    }

    if (phase === 'RESULTS') {
      clearRushTimer();
      const winner = p1Rounds > p2Rounds ? 1 : 2;
      host.innerHTML = `<div class="surface-card animate-pop" style="max-width:36rem;margin:0 auto;text-align:center;border:2px solid #E4B254;display:flex;flex-direction:column;gap:1.25rem;">
        <div style="display:flex;justify-content:center;">
          ${winner === 1
            ? renderSantaCharacter('delighted', 124, 'animate-bounce-joy')
            : renderSnowyCharacter('delighted', 124, 'animate-bounce-joy')}
        </div>
        <h2 style="font-size:1.85rem;font-weight:800;color:var(--text-accent-gold);margin:0;">
          ${winner === 1
            ? lang === 'ar'
              ? 'فريق سانتا كسب التحدي! 🏆🎅'
              : 'Team Santa Wins the Match! 🏆🎅'
            : lang === 'ar'
            ? 'فريق Snowy كسب التحدي! 🏆☃️'
            : 'Team Snowy Wins the Match! 🏆☃️'}
        </h2>
        <div class="duels-grid">
          <div class="info-box">
            <div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'لاعب ١ (سانتا)' : 'Player 1 (Santa)'}</div>
            <div class="font-mono-tabular" style="font-size:1.4rem;font-weight:800;color:var(--text-accent-red);">
              ${p1Rounds} ${lang === 'ar' ? 'جولات' : 'Rounds'} · ${p1Taps} ${lang === 'ar' ? 'ضغطة' : 'taps'}
            </div>
          </div>
          <div class="info-box">
            <div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'لاعب ٢ (سنوي)' : 'Player 2 (Snowy)'}</div>
            <div class="font-mono-tabular" style="font-size:1.4rem;font-weight:800;color:var(--text-accent-pine);">
              ${p2Rounds} ${lang === 'ar' ? 'جولات' : 'Rounds'} · ${p2Taps} ${lang === 'ar' ? 'ضغطة' : 'taps'}
            </div>
          </div>
        </div>
        <div style="display:flex;justify-content:center;gap:0.75rem;flex-wrap:wrap;">
          <button type="button" id="tug-rematch" class="btn btn-red">${lang === 'ar' ? 'مباراة تانية' : 'Rematch'}</button>
          <button type="button" id="tug-back" class="btn btn-pine">${lang === 'ar' ? 'الرجوع للأركيد' : 'Back to Arcade'}</button>
        </div>
      </div>`;
      host.querySelector('#tug-rematch')?.addEventListener('click', startMatch);
      host.querySelector('#tug-back')?.addEventListener('click', onBackToArcade);
      return;
    }

    renderPlayingStage();
  }

  function onKeyDown(e) {
    if (phase !== 'PLAYING' || e.repeat) return;
    const key = e.key.toLowerCase();
    if (key === 'a' || key === 'ش') {
      e.preventDefault();
      handlePull(1);
    } else if (key === 'l' || key === 'م' || e.key === 'ArrowRight') {
      e.preventDefault();
      handlePull(2);
    }
  }

  window.addEventListener('keydown', onKeyDown);
  render();

  return {
    destroy() {
      clearRushTimer();
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}
