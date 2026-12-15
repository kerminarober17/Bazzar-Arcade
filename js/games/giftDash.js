import { soundManager } from '../audio.js';
import { renderReindeerCharacter, renderSantaCharacter } from '../characters.js';
import { svgIcon } from '../icons.js';
import { clamp } from '../utils.js';

export function mountGiftDashGame(host, { lang, onFinishScore, onBackToArcade }) {
  let phase = 'MENU'; // MENU | PLAYING | RESULTS
  let timeLeft = 45;
  let p1Lane = 1;
  let p2Lane = 1;
  let p1Score = 0;
  let p2Score = 0;
  let items = [];
  let p1Burst = null;
  let p2Burst = null;
  let nextId = 1;
  let tickCount = 0;
  let finishSaved = false;

  let clockId = null;
  let loopId = null;
  let burst1Timer = null;
  let burst2Timer = null;

  const laneCenters = [58, 150, 242];

  function clearLoops() {
    if (clockId) {
      clearInterval(clockId);
      clockId = null;
    }
    if (loopId) {
      clearInterval(loopId);
      loopId = null;
    }
    if (burst1Timer) {
      clearTimeout(burst1Timer);
      burst1Timer = null;
    }
    if (burst2Timer) {
      clearTimeout(burst2Timer);
      burst2Timer = null;
    }
  }

  function renderPlayersAndHud() {
    const s1 = host.querySelector('#gd-p1-score');
    const s2 = host.querySelector('#gd-p2-score');
    const clk = host.querySelector('#gd-timer');
    if (s1) {
      s1.innerHTML = `${lang === 'ar' ? `🎅 سانتا: ${p1Score}` : `🎅 Santa: ${p1Score}`} ${
        p1Burst
          ? `<span style="padding:0.15rem 0.45rem;border-radius:0.35rem;font-size:0.75rem;background:${
              p1Burst.includes('-10') ? '#D93848;color:#fff' : '#E4B254;color:#1B1110'
            }">${p1Burst}</span>`
          : ''
      }`;
    }
    if (s2) {
      s2.innerHTML = `${
        p2Burst
          ? `<span style="padding:0.15rem 0.45rem;border-radius:0.35rem;font-size:0.75rem;background:${
              p2Burst.includes('-10') ? '#D93848;color:#fff' : '#E4B254;color:#1B1110'
            }">${p2Burst}</span>`
          : ''
      } ${lang === 'ar' ? `🦌 ريندي: ${p2Score}` : `🦌 Rendi: ${p2Score}`}`;
    }
    if (clk) {
      clk.textContent = `⏱ ${timeLeft}s`;
      clk.style.color = timeLeft <= 10 ? 'var(--text-accent-red)' : 'var(--text-primary)';
    }

    const p1G = host.querySelector('#gd-p1-group');
    const p2G = host.querySelector('#gd-p2-group');
    if (p1G) p1G.setAttribute('transform', `translate(24, ${laneCenters[p1Lane] - 36})`);
    if (p2G) p2G.setAttribute('transform', `translate(804, ${laneCenters[p2Lane] - 36})`);

    const b1C = host.querySelector('#gd-p1-burst-circle');
    const b2C = host.querySelector('#gd-p2-burst-circle');
    if (b1C) {
      b1C.setAttribute('cy', String(laneCenters[p1Lane]));
      b1C.setAttribute('fill', p1Burst && p1Burst.includes('-10') ? '#D93848' : '#2FB080');
      b1C.setAttribute('opacity', p1Burst ? '0.35' : '0');
    }
    if (b2C) {
      b2C.setAttribute('cy', String(laneCenters[p2Lane]));
      b2C.setAttribute('fill', p2Burst && p2Burst.includes('-10') ? '#D93848' : '#2FB080');
      b2C.setAttribute('opacity', p2Burst ? '0.35' : '0');
    }
  }

  function renderItemsLayer() {
    const layer = host.querySelector('#gd-items-layer');
    if (!layer) return;
    layer.innerHTML = items
      .map((it) => {
        const cy = laneCenters[it.lane];
        const offset = (it.progress / 100) * 362;
        const lx = 450 - offset;
        const rx = 450 + offset;
        const shape =
          it.kind === 'gift'
            ? `<rect x="-15" y="-15" width="30" height="30" rx="5" fill="#D93848" stroke="#FFF7EA" stroke-width="2" />
               <rect x="-3" y="-15" width="6" height="30" fill="#F4B942" />
               <rect x="-15" y="-3" width="30" height="6" fill="#F4B942" />`
            : it.kind === 'candy'
            ? `<circle cx="0" cy="0" r="18" fill="#F4B942" opacity="0.25" />
               <circle cx="0" cy="0" r="15" fill="#F4B942" stroke="#FFF7EA" stroke-width="2" />
               <rect x="-4" y="-10" width="8" height="20" rx="3" fill="#D93848" />`
            : `<polygon points="-14,6 -8,-14 10,-12 16,4 6,14 -10,12" fill="#2A323D" stroke="#EE525F" stroke-width="2.2" />`;
        return `<g transform="translate(${lx}, ${cy})">${shape}</g><g transform="translate(${rx}, ${cy})">${shape}</g>`;
      })
      .join('');
  }

  function movePlayer(player, delta) {
    if (phase !== 'PLAYING') return;
    soundManager.playSfx('tick');
    if (player === 1) {
      p1Lane = clamp(p1Lane + delta, 0, 2);
    } else {
      p2Lane = clamp(p2Lane + delta, 0, 2);
    }
    renderPlayersAndHud();
  }

  function startRace() {
    clearLoops();
    soundManager.playSfx('unlock');
    p1Lane = 1;
    p2Lane = 1;
    p1Score = 0;
    p2Score = 0;
    items = [];
    p1Burst = null;
    p2Burst = null;
    tickCount = 0;
    timeLeft = 45;
    finishSaved = false;
    phase = 'PLAYING';
    renderPlayingStage();

    clockId = window.setInterval(() => {
      timeLeft -= 1;
      if (timeLeft <= 0) {
        timeLeft = 0;
        clearLoops();
        phase = 'RESULTS';
        if (!finishSaved) {
          finishSaved = true;
          soundManager.playSfx('victory');
          const topScore = Math.max(50, p1Score, p2Score);
          const winnerLabel =
            p1Score === p2Score
              ? lang === 'ar'
                ? 'تعادل!'
                : 'Tie!'
              : p1Score > p2Score
              ? lang === 'ar'
                ? 'سانتا'
                : 'Santa'
              : lang === 'ar'
              ? 'ريندي'
              : 'Rendi';
          onFinishScore(topScore, lang === 'ar' ? 'الفائز' : 'Winner', `${winnerLabel} (${topScore})`, 45);
        }
        render();
      } else {
        renderPlayersAndHud();
      }
    }, 1000);

    loopId = window.setInterval(() => {
      tickCount += 1;
      const moved = [];
      for (const it of items) {
        const nextProg = it.progress + 3.2;
        if (nextProg >= 94) {
          const pts = it.kind === 'candy' ? 25 : it.kind === 'gift' ? 10 : -10;
          const tag = it.kind === 'candy' ? '+25 🍬' : it.kind === 'gift' ? '+10 🎁' : '-10 🪨';
          let hitAny = false;
          if (p1Lane === it.lane) {
            p1Score = Math.max(0, p1Score + pts);
            p1Burst = tag;
            if (burst1Timer) clearTimeout(burst1Timer);
            burst1Timer = window.setTimeout(() => {
              p1Burst = null;
              renderPlayersAndHud();
            }, 500);
            hitAny = true;
          }
          if (p2Lane === it.lane) {
            p2Score = Math.max(0, p2Score + pts);
            p2Burst = tag;
            if (burst2Timer) clearTimeout(burst2Timer);
            burst2Timer = window.setTimeout(() => {
              p2Burst = null;
              renderPlayersAndHud();
            }, 500);
            hitAny = true;
          }
          if (hitAny) {
            soundManager.playSfx(it.kind === 'coal' ? 'wrong' : 'correct');
          }
        } else {
          moved.push({ ...it, progress: nextProg });
        }
      }

      if (tickCount % 14 === 1) {
        const roll = Math.random();
        const kind = roll < 0.24 ? 'coal' : roll < 0.45 ? 'candy' : 'gift';
        const lane = Math.floor(Math.random() * 3);
        moved.push({ id: nextId++, lane, progress: 0, kind });
      }
      items = moved;
      renderItemsLayer();
      renderPlayersAndHud();
    }, 50);
  }

  function renderPlayingStage() {
    const lights = [50, 140, 230, 320, 580, 670, 760, 850]
      .map(
        (bx, i) => `
      <circle cx="${bx}" cy="7" r="3.8" fill="${i % 2 === 0 ? '#F4B942' : '#38BDF8'}" class="${i % 2 === 0 ? 'twinkle-odd' : 'twinkle-even'}" />
      <circle cx="${bx}" cy="293" r="3.8" fill="${i % 2 === 0 ? '#38BDF8' : '#F4B942'}" class="${i % 2 === 0 ? 'twinkle-even' : 'twinkle-odd'}" />`
      )
      .join('');

    const hubs = laneCenters
      .map((sy) => `<circle cx="450" cy="${sy}" r="8" fill="#FFF7EA" stroke="#F4B942" stroke-width="2.5" />`)
      .join('');

    host.innerHTML = `<div class="surface-card" style="max-width:62rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem;">
      <div class="duel-score-grid" style="padding:0.85rem 1rem;border-radius:1rem;background:var(--bg-surface-2);border:1px solid var(--border-strong);font-size:0.9rem;font-weight:800;">
        <span id="gd-p1-score" class="font-mono-tabular" style="color:var(--text-accent-red);display:flex;align-items:center;gap:0.5rem;"></span>
        <span id="gd-timer" class="font-mono-tabular" style="font-size:1.15rem;text-align:center;">⏱ ${timeLeft}s</span>
        <span id="gd-p2-score" class="font-mono-tabular" style="color:var(--text-accent-pine);display:flex;align-items:center;justify-content:flex-end;gap:0.5rem;"></span>
      </div>

      <div style="border-radius:1rem;overflow:hidden;border:2px solid var(--border-strong);background:#091D16;" dir="ltr">
        <svg viewBox="0 0 900 300" style="width:100%;height:auto;display:block;">
          <rect width="900" height="300" fill="#0B221B" />
          <rect x="0" y="0" width="900" height="14" fill="#5C3A28" />
          <rect x="0" y="286" width="900" height="14" fill="#5C3A28" />
          ${lights}
          <rect x="0" y="14" width="900" height="86" fill="#13382C" />
          <rect x="0" y="107" width="900" height="86" fill="#174436" />
          <rect x="0" y="200" width="900" height="86" fill="#13382C" />
          <line x1="0" y1="103" x2="900" y2="103" stroke="#2D6D56" stroke-width="3" stroke-dasharray="10 8" />
          <line x1="0" y1="196" x2="900" y2="196" stroke="#2D6D56" stroke-width="3" stroke-dasharray="10 8" />
          <rect x="434" y="0" width="32" height="300" fill="#D93848" />
          <rect x="446" y="0" width="8" height="300" fill="#F4B942" />
          ${hubs}
          <g id="gd-items-layer"></g>
          <circle id="gd-p1-burst-circle" cx="60" cy="150" r="42" fill="#2FB080" opacity="0" />
          <g id="gd-p1-group" transform="translate(24, 114)">${renderSantaCharacter('delighted', 72)}</g>
          <circle id="gd-p2-burst-circle" cx="840" cy="150" r="42" fill="#2FB080" opacity="0" />
          <g id="gd-p2-group" transform="translate(804, 114)">${renderReindeerCharacter('delighted', 72)}</g>
        </svg>
      </div>

      <div class="tug-mash-grid" dir="ltr">
        <div class="info-box" style="display:flex;align-items:center;justify-content:space-between;border-color:rgba(217,56,72,0.4);">
          <span style="font-size:0.8rem;font-weight:800;color:var(--text-accent-red);">${lang === 'ar' ? 'سانتا (W / S)' : 'Santa (W / S)'}</span>
          <div style="display:flex;gap:0.5rem;">
            <button type="button" id="gd-p1-up" class="btn btn-red" style="padding:0.65rem;" aria-label="Player 1 Up">${svgIcon('arrowUp', 20)}</button>
            <button type="button" id="gd-p1-dn" class="btn btn-red" style="padding:0.65rem;" aria-label="Player 1 Down">${svgIcon('arrowDown', 20)}</button>
          </div>
        </div>
        <div class="info-box" style="display:flex;align-items:center;justify-content:space-between;border-color:rgba(25,135,94,0.45);">
          <span style="font-size:0.8rem;font-weight:800;color:var(--text-accent-pine);">${lang === 'ar' ? 'ريندي (↑ / ↓)' : 'Rendi (↑ / ↓)'}</span>
          <div style="display:flex;gap:0.5rem;">
            <button type="button" id="gd-p2-up" class="btn btn-pine" style="padding:0.65rem;" aria-label="Player 2 Up">${svgIcon('arrowUp', 20)}</button>
            <button type="button" id="gd-p2-dn" class="btn btn-pine" style="padding:0.65rem;" aria-label="Player 2 Down">${svgIcon('arrowDown', 20)}</button>
          </div>
        </div>
      </div>
    </div>`;

    host.querySelector('#gd-p1-up')?.addEventListener('click', () => movePlayer(1, -1));
    host.querySelector('#gd-p1-dn')?.addEventListener('click', () => movePlayer(1, 1));
    host.querySelector('#gd-p2-up')?.addEventListener('click', () => movePlayer(2, -1));
    host.querySelector('#gd-p2-dn')?.addEventListener('click', () => movePlayer(2, 1));
    renderPlayersAndHud();
    renderItemsLayer();
  }

  function render() {
    if (phase === 'MENU') {
      clearLoops();
      host.innerHTML = `<div class="surface-card" style="max-width:48rem;margin:0 auto;text-align:center;display:flex;flex-direction:column;gap:1.5rem;">
        <div>
          <h2 style="font-size:1.85rem;font-weight:800;color:var(--text-accent-pine);margin-bottom:0.5rem;">
            ${lang === 'ar' ? 'سباق الهدايا السريع — ٢ لاعبين' : 'Gift Dash Duel — 2-Player Race'}
          </h2>
          <p style="font-size:0.9rem;color:var(--text-muted);max-width:36rem;margin:0 auto;">
            ${lang === 'ar'
              ? 'اتحرك بين ٣ مسارات على نفس الكيبورد عشان تجمع الهدايا (+١٠) وعصي الحلوى (+٢٥) وابعد عن الفحم (-١٠) في ٤٥ ثانية!'
              : 'Swap across 3 snowy lanes to catch Gifts (+10) & Candy Canes (+25) while dodging Coal (-10) in a 45-second sprint!'}
          </p>
        </div>

        <div class="duels-grid" style="text-align:start;">
          <div class="info-box" style="display:flex;align-items:center;gap:1rem;border-color:rgba(217,56,72,0.5);">
            ${renderSantaCharacter('neutral', 76)}
            <div>
              <div class="font-display" style="font-size:1.1rem;font-weight:800;color:var(--text-accent-red);">
                ${lang === 'ar' ? 'لاعب ١ — سانتا (يسار)' : 'Player 1 — Santa (Left)'}
              </div>
              <p style="font-size:0.8rem;font-weight:700;margin:0.25rem 0 0;">
                ${lang === 'ar' ? 'مفاتيح W (فوق) و S (تحت) أو أزرار الشاشة' : 'Keys W (Up) & S (Down) or touch buttons'}
              </p>
            </div>
          </div>
          <div class="info-box" style="display:flex;align-items:center;gap:1rem;border-color:rgba(25,135,94,0.55);">
            ${renderReindeerCharacter('neutral', 76)}
            <div>
              <div class="font-display" style="font-size:1.1rem;font-weight:800;color:var(--text-accent-pine);">
                ${lang === 'ar' ? 'لاعب ٢ — الغزالة ريندي (يمين)' : 'Player 2 — Rendi (Right)'}
              </div>
              <p style="font-size:0.8rem;font-weight:700;margin:0.25rem 0 0;">
                ${lang === 'ar' ? 'أسهم فوق ↑ وتحت ↓ أو أزرار الشاشة' : 'Arrow Up ↑ & Arrow Down ↓ or touch buttons'}
              </p>
            </div>
          </div>
        </div>

        <div>
          <button type="button" id="gd-start-btn" class="btn btn-pine" style="padding:0.9rem 2.2rem;font-size:1.1rem;">
            ${lang === 'ar' ? 'ابدأ سباق الهدايا! 🛷🎁' : 'Start Gift Dash! 🛷🎁'}
          </button>
        </div>
      </div>`;
      host.querySelector('#gd-start-btn')?.addEventListener('click', startRace);
      return;
    }

    if (phase === 'RESULTS') {
      clearLoops();
      const tie = p1Score === p2Score;
      const winner = p1Score > p2Score ? 1 : 2;
      host.innerHTML = `<div class="surface-card animate-pop" style="max-width:36rem;margin:0 auto;text-align:center;border:2px solid #E4B254;display:flex;flex-direction:column;gap:1.25rem;">
        <div style="display:flex;justify-content:center;gap:0.75rem;">
          ${tie
            ? `${renderSantaCharacter('delighted', 96, 'animate-bounce-joy')}${renderReindeerCharacter('delighted', 96, 'animate-bounce-joy')}`
            : winner === 1
            ? renderSantaCharacter('delighted', 118, 'animate-bounce-joy')
            : renderReindeerCharacter('delighted', 118, 'animate-bounce-joy')}
        </div>
        <h2 style="font-size:1.85rem;font-weight:800;color:var(--text-accent-gold);margin:0;">
          ${tie
            ? lang === 'ar'
              ? 'تعادل رائع بين البطلين! 🤝🎄'
              : 'Incredible Tie! 🤝🎄'
            : winner === 1
            ? lang === 'ar'
              ? 'سانتا بطل سباق الهدايا! 🏆🎅'
              : 'Santa Wins the Gift Dash! 🏆🎅'
            : lang === 'ar'
            ? 'الغزالة ريندي بطلة السباق! 🏆🦌'
            : 'Rendi Wins the Gift Dash! 🏆🦌'}
        </h2>
        <div class="duels-grid">
          <div class="info-box">
            <div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'سانتا (لاعب ١)' : 'Santa (P1)'}</div>
            <div class="font-mono-tabular" style="font-size:1.85rem;font-weight:800;color:var(--text-accent-red);">${p1Score}</div>
          </div>
          <div class="info-box">
            <div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'ريندي (لاعب ٢)' : 'Rendi (P2)'}</div>
            <div class="font-mono-tabular" style="font-size:1.85rem;font-weight:800;color:var(--text-accent-pine);">${p2Score}</div>
          </div>
        </div>
        <div style="display:flex;justify-content:center;gap:0.75rem;flex-wrap:wrap;">
          <button type="button" id="gd-rematch" class="btn btn-red">${lang === 'ar' ? 'سباق تاني' : 'Race Again'}</button>
          <button type="button" id="gd-back" class="btn btn-pine">${lang === 'ar' ? 'الرجوع للأركيد' : 'Back to Arcade'}</button>
        </div>
      </div>`;
      host.querySelector('#gd-rematch')?.addEventListener('click', startRace);
      host.querySelector('#gd-back')?.addEventListener('click', onBackToArcade);
      return;
    }

    renderPlayingStage();
  }

  function onKeyDown(e) {
    if (phase !== 'PLAYING') return;
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'ص') {
      e.preventDefault();
      movePlayer(1, -1);
    } else if (k === 's' || k === 'س') {
      e.preventDefault();
      movePlayer(1, 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      movePlayer(2, -1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      movePlayer(2, 1);
    }
  }

  window.addEventListener('keydown', onKeyDown);
  render();

  return {
    destroy() {
      clearLoops();
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}
