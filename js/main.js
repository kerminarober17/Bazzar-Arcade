import { renderGameArtwork, renderHeroDiorama } from './artwork.js';
import { soundManager } from './audio.js';
import { GAMES_CATALOG, UI_TEXT } from './i18n.js';
import { svgIcon } from './icons.js';
import {
  clearAllScores,
  createInitialSessionState,
  filterScores,
  formatClock,
  loadSavedPlayerName,
  loadSavedSessionState,
  loadScores,
  loadSessionConfig,
  savePlayerName,
  saveScore,
  saveSessionConfig,
  saveSessionState,
  SUPERVISOR_PASSWORD,
} from './session.js';
import { escapeHtml, triggerShake } from './utils.js';

import { mountBrainBattleGame } from './games/brainBattle.js';
import { mountDrawGuessGame } from './games/drawGuess.js';
import { mountEscapeRoomGame } from './games/escapeRoom.js';
import { mountGiftDashGame } from './games/giftDash.js';
import { mountMemoryMastersGame } from './games/memoryMasters.js';
import { mountReflexRushGame } from './games/reflexRush.js';
import { mountSnowTugGame } from './games/snowTug.js';
import { mountSpotTheGlitchGame } from './games/spotTheGlitch.js';
import { mountTypeMasterGame } from './games/typeMaster.js';

const THEME_KEY = 'christmas_arcade_theme';

const GAME_MOUNTERS = {
  'escape-room': mountEscapeRoomGame,
  'snow-tug': mountSnowTugGame,
  'gift-dash': mountGiftDashGame,
  'brain-battle': mountBrainBattleGame,
  'memory-masters': mountMemoryMastersGame,
  'spot-the-glitch': mountSpotTheGlitchGame,
  'reflex-rush': mountReflexRushGame,
  'type-master': mountTypeMasterGame,
  'draw-guess': mountDrawGuessGame,
};

let lang = 'ar';
let theme = (() => {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  } catch {
    return 'dark';
  }
})();
let view = 'LOBBY'; // LOBBY | INSTRUCTIONS | GAME | LEADERBOARD
let selectedGameId = 'escape-room';
let playerName = loadSavedPlayerName();
let scores = loadScores();
let sessionConfig = loadSessionConfig();
let sessionState = loadSavedSessionState(sessionConfig, playerName);
let lbFilter = 'all';
let lbSort = 'highest';

let audioModalOpen = false;
let sessionModalOpen = false;
let adminPinVerified = false;
let adminPinValue = '';
let adminPinError = false;
let customMinutesInput = String(sessionConfig.durationMinutes || 10);

let overlayPinExpanded = false;
let overlayPinInput = '';
let overlayPinError = false;

let activeGameInstance = null;
let toastTimer = null;

function initSnowLayer() {
  const snowHost = document.getElementById('snow-layer');
  if (!snowHost) return;
  const flakes = Array.from({ length: 16 }, (_, i) => {
    const size = 4 + (i % 4) * 2;
    const left = (i * 6.5) % 100;
    const duration = 11 + (i % 6) * 2.8;
    const delay = -((i * 1.9) % 10);
    return `<span class="snowflake-particle" style="left:${left}%;width:${size}px;height:${size}px;animation-duration:${duration}s;animation-delay:${delay}s;"></span>`;
  }).join('');
  snowHost.innerHTML = flakes;
}

function applyDocAttributes() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.dataset.theme = theme;
}

function showToast(msg) {
  const host = document.getElementById('toast-host');
  if (!host) return;
  host.innerHTML = `<div class="toast-banner animate-pop">${escapeHtml(msg)}</div>`;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    host.innerHTML = '';
  }, 3000);
}

function destroyActiveGame() {
  if (activeGameInstance && typeof activeGameInstance.destroy === 'function') {
    try {
      activeGameInstance.destroy();
    } catch {
      // ignore cleanup error
    }
  }
  activeGameInstance = null;
}

function readStoryProgress(storageKey, invIds, roomIds) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    const inv = Array.isArray(parsed?.inventory) ? parsed.inventory : [];
    const byInv = invIds.filter((id) => inv.includes(id)).length;
    const bySolved = roomIds.filter((id) => Boolean(parsed?.solved?.[id])).length;
    return Math.max(byInv, bySolved);
  } catch {
    return 0;
  }
}

function syncHeaderAndFooter() {
  const brandBtn = document.getElementById('brand-btn');
  const navLobby = document.getElementById('nav-lobby-btn');
  const navLb = document.getElementById('nav-leaderboard-btn');
  const timerBtn = document.getElementById('nav-timer-btn');
  const timerIcon = document.getElementById('nav-timer-icon');
  const timerText = document.getElementById('header-timer-text');
  const audioIcon = document.getElementById('nav-audio-icon');
  const audioLabel = document.getElementById('nav-audio-label');
  const langBtn = document.getElementById('lang-toggle-btn');
  const footer = document.getElementById('app-footer');

  if (brandBtn) brandBtn.textContent = UI_TEXT.brandName[lang];
  if (navLobby) {
    navLobby.textContent = UI_TEXT.navLobby[lang];
    navLobby.classList.toggle('active', view === 'LOBBY' || view === 'INSTRUCTIONS' || view === 'GAME');
  }
  if (navLb) {
    navLb.textContent = UI_TEXT.navLeaderboard[lang];
    navLb.classList.toggle('active', view === 'LEADERBOARD');
  }

  const audioCfg = soundManager.getSettings();
  if (audioIcon) audioIcon.innerHTML = svgIcon(audioCfg.muted ? 'volumeX' : 'volume2', 16);
  if (audioLabel) audioLabel.textContent = UI_TEXT.navAudio[lang];

  if (langBtn) {
    langBtn.innerHTML = `${svgIcon('globe', 14)}<span>${lang === 'ar' ? 'English' : 'عربي'}</span>`;
  }

  if (timerIcon) {
    timerIcon.innerHTML = svgIcon(sessionState.expired ? 'lock' : 'clock', 15);
  }
  if (timerText) {
    timerText.textContent = sessionState.active
      ? formatClock(sessionState.remainingSeconds)
      : lang === 'ar'
      ? 'مفتوح'
      : 'Free';
  }
  if (timerBtn) {
    const isUrgent = sessionState.active && sessionState.remainingSeconds <= 60 && sessionState.remainingSeconds > 0;
    timerBtn.classList.toggle('urgent', isUrgent || sessionState.expired);
  }

  if (footer) {
    footer.textContent =
      lang === 'ar'
        ? 'أركيد الكريسماس — قسم التكنولوجيا · كل الألعاب والموسيقى بتشتغل محلياً بدون نت'
        : 'Christmas Bazaar Tech Arcade · Local Browser Games, Visual SFX & Festive Music';
  }
}

function handleFinishScore(gameId, score, metricLabel, metricValue, durationSec) {
  const effectiveName = playerName.trim() || UI_TEXT.defaultPlayer[lang];
  saveScore({
    gameId,
    playerName: effectiveName,
    score: Math.max(0, Math.round(score)),
    metricLabel,
    metricValue,
    durationSec,
  });
  scores = loadScores();
  showToast(UI_TEXT.scoreSaved[lang]);
  const lobbyStat = document.getElementById('lobby-total-plays');
  if (lobbyStat) lobbyStat.textContent = String(scores.length);
}

function navigateTo(nextView, gameId = selectedGameId) {
  soundManager.playSfx('click');
  destroyActiveGame();
  view = nextView;
  selectedGameId = gameId;
  syncHeaderAndFooter();
  renderMainView();
  syncSessionOverlay();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openSessionModal() {
  soundManager.playSfx('click');
  const needsPin = sessionState.active || sessionState.expired;
  adminPinVerified = !needsPin;
  adminPinValue = '';
  adminPinError = false;
  customMinutesInput = String(sessionConfig.durationMinutes || 10);
  sessionModalOpen = true;
  renderModals();
}

function applySessionDuration(mins, finishToggle) {
  soundManager.playSfx('unlock');
  const nextCfg = {
    durationMinutes: mins,
    allowFinishCurrentRound: finishToggle,
  };
  sessionConfig = nextCfg;
  saveSessionConfig(nextCfg);
  sessionState = createInitialSessionState(nextCfg, playerName.trim() || UI_TEXT.defaultPlayer[lang]);
  saveSessionState(sessionState);
  overlayPinExpanded = false;
  overlayPinInput = '';
  overlayPinError = false;
  sessionModalOpen = false;
  syncHeaderAndFooter();
  renderModals();
  syncSessionOverlay();
  showToast(
    mins > 0
      ? lang === 'ar'
        ? `تم ضبط الجلسة على ${mins} دقائق!`
        : `Session set to ${mins} minutes!`
      : lang === 'ar'
      ? 'تم تفعيل اللعب المفتوح بدون وقت!'
      : 'Free Play enabled!'
  );
}

function renderSessionOverlayContent() {
  const root = document.getElementById('session-overlay-root');
  if (!root) return;

  const canExtend = sessionState.renewalsUsed < 1;

  if (!canExtend || overlayPinExpanded) {
    root.innerHTML = `<div class="session-overlay-backdrop" role="dialog" aria-modal="true">
      <div class="session-overlay-card animate-pop">
        <div style="width:3.5rem;height:3.5rem;border-radius:1rem;background:rgba(200,40,56,0.2);color:var(--text-accent-red);display:flex;align-items:center;justify-content:center;">
          ${svgIcon('lock', 28)}
        </div>
        <h2 style="margin:0;font-size:1.55rem;font-weight:800;color:var(--text-accent-gold);">
          ${!canExtend
            ? lang === 'ar'
              ? 'انتهى وقت التجديد المجاني!'
              : 'Extended Session Complete!'
            : lang === 'ar'
            ? 'موافقة المشرف مطلوبة'
            : 'Supervisor Approval Required'}
        </h2>
        <p style="margin:0;font-size:0.86rem;color:var(--text-muted);line-height:1.55;">
          ${!canExtend
            ? lang === 'ar'
              ? 'لقد استخدمت التجديد المجاني (١٠ دقائق) بالفعل. لفتح وقت إضافي يرجى إدخال رقم المشرف السري.'
              : 'You already used your one free 10-minute extension. Please ask the booth supervisor to enter the passcode.'
            : lang === 'ar'
            ? 'أدخل رقم المشرف السري لفتح جلسة جديدة أو تعديل الوقت.'
            : 'Enter the booth supervisor passcode to start a new session.'}
        </p>

        ${
          overlayPinError
            ? `<div id="ov-pin-err" class="pin-error-box">${
                lang === 'ar'
                  ? '❌ الرقم السري غلط! اسأل المشرف وحاول تاني.'
                  : '❌ Wrong passcode! Ask the booth supervisor and try again.'
              }</div>`
            : ''
        }

        <form id="ov-pin-form" style="width:100%;display:flex;flex-direction:column;gap:0.75rem;">
          <input id="ov-pin-input" type="password" inputmode="numeric" class="pin-input ${overlayPinError ? 'error' : ''}"
            value="${escapeHtml(overlayPinInput)}"
            placeholder="${lang === 'ar' ? 'الرقم السري للمشرف' : 'Supervisor Passcode'}" />
          <div style="display:flex;gap:0.65rem;">
            ${
              canExtend
                ? `<button type="button" id="ov-pin-cancel" class="btn btn-surface" style="flex:1;">${
                    lang === 'ar' ? 'رجوع' : 'Back'
                  }</button>`
                : ''
            }
            <button type="submit" class="btn btn-gold" style="flex:1;">
              ${lang === 'ar' ? 'فتح الجلسة 🔓' : 'Unlock Session 🔓'}
            </button>
          </div>
        </form>
      </div>
    </div>`;

    const pinEl = root.querySelector('#ov-pin-input');
    pinEl?.focus();
    pinEl?.addEventListener('input', (e) => {
      overlayPinInput = e.target.value;
      if (overlayPinError) {
        overlayPinError = false;
        pinEl.classList.remove('error');
        root.querySelector('#ov-pin-err')?.remove();
      }
    });
    root.querySelector('#ov-pin-cancel')?.addEventListener('click', () => {
      overlayPinExpanded = false;
      overlayPinError = false;
      renderSessionOverlayContent();
    });
    root.querySelector('#ov-pin-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (overlayPinInput.trim() === SUPERVISOR_PASSWORD) {
        soundManager.playSfx('unlock');
        const secs = sessionConfig.durationMinutes > 0 ? sessionConfig.durationMinutes * 60 : 600;
        sessionState = {
          ...sessionState,
          active: true,
          expired: false,
          remainingSeconds: secs,
          totalSeconds: secs,
          renewalsUsed: 0,
        };
        saveSessionState(sessionState);
        overlayPinExpanded = false;
        overlayPinInput = '';
        overlayPinError = false;
        syncHeaderAndFooter();
        syncSessionOverlay();
        showToast(lang === 'ar' ? 'تم فتح جلسة جديدة بواسطة المشرف!' : 'Unlocked by supervisor!');
      } else {
        soundManager.playSfx('wrong');
        overlayPinError = true;
        renderSessionOverlayContent();
        triggerShake(root.querySelector('.session-overlay-card'));
      }
    });
    return;
  }

  root.innerHTML = `<div class="session-overlay-backdrop" role="dialog" aria-modal="true">
    <div class="session-overlay-card animate-pop">
      <div style="width:3.75rem;height:3.75rem;border-radius:1rem;background:rgba(228,178,84,0.18);color:var(--text-accent-gold);display:flex;align-items:center;justify-content:center;">
        ${svgIcon('clock', 30)}
      </div>
      <h2 style="margin:0;font-size:1.75rem;font-weight:800;color:var(--text-accent-red);">${UI_TEXT.sessionEndedTitle[lang]}</h2>
      <p style="margin:0;font-size:0.9rem;color:var(--text-muted);line-height:1.55;">
        ${lang === 'ar'
          ? 'انتهت الـ ١٠ دقائق الأولى! تقدر تجدد ١٠ دقائق مجاناً مرة واحدة فقط لتكملة لعبك فوراً.'
          : 'Your first 10 minutes are up! You can renew for 10 more minutes once to continue right where you left off.'}
      </p>
      <button type="button" id="ov-renew-10" class="btn btn-pine" style="width:100%;padding:0.9rem;font-size:1.05rem;">
        ${lang === 'ar' ? 'تجديد ١٠ دقائق مجاناً (مرة واحدة) ⏱' : 'Renew +10 Minutes Free (Once) ⏱'}
      </button>
      <button type="button" id="ov-show-pin" class="btn btn-surface" style="width:100%;font-size:0.82rem;">
        ${svgIcon('shieldCheck', 15)}
        <span>${lang === 'ar' ? 'دخول المشرف بالرقم السري' : 'Supervisor Passcode Unlock'}</span>
      </button>
    </div>
  </div>`;

  root.querySelector('#ov-renew-10')?.addEventListener('click', () => {
    soundManager.playSfx('unlock');
    sessionState = {
      ...sessionState,
      active: true,
      expired: false,
      remainingSeconds: 600,
      totalSeconds: 600,
      renewalsUsed: sessionState.renewalsUsed + 1,
    };
    saveSessionState(sessionState);
    overlayPinExpanded = false;
    overlayPinError = false;
    syncHeaderAndFooter();
    syncSessionOverlay();
    showToast(lang === 'ar' ? 'تم تجديد ١٠ دقائق إضافية! استمتع!' : 'Extended +10 minutes! Have fun!');
  });

  root.querySelector('#ov-show-pin')?.addEventListener('click', () => {
    overlayPinExpanded = true;
    overlayPinInput = '';
    overlayPinError = false;
    renderSessionOverlayContent();
  });
}

function syncSessionOverlay() {
  const root = document.getElementById('session-overlay-root');
  if (!root) return;
  const shouldLock = sessionState.expired && !(view === 'GAME' && sessionState.allowFinishCurrentRound);
  if (!shouldLock) {
    root.innerHTML = '';
    return;
  }
  renderSessionOverlayContent();
}

function renderModals() {
  const host = document.getElementById('modal-host');
  if (!host) return;

  if (!audioModalOpen && !sessionModalOpen) {
    host.innerHTML = '';
    return;
  }

  if (audioModalOpen) {
    const s = soundManager.getSettings();
    host.innerHTML = `<div class="modal-backdrop" id="audio-backdrop">
      <div class="modal-card animate-pop" role="dialog" aria-modal="true">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <h3 style="margin:0;font-size:1.25rem;font-weight:800;color:var(--text-accent-gold);">${UI_TEXT.navAudio[lang]}</h3>
          <button type="button" id="close-audio-btn" class="btn btn-surface" style="padding:0.4rem;">${svgIcon('x', 18)}</button>
        </div>

        <label style="display:flex;align-items:center;justify-content:space-between;padding:0.85rem;border-radius:0.85rem;background:var(--bg-surface-2);cursor:pointer;">
          <span style="font-size:0.9rem;font-weight:800;">${UI_TEXT.soundMuteAll[lang]}</span>
          <input type="checkbox" id="aud-mute" ${s.muted ? 'checked' : ''} style="width:1.2rem;height:1.2rem;accent-color:#C82838;" />
        </label>

        <label style="display:flex;align-items:center;justify-content:space-between;padding:0.85rem;border-radius:0.85rem;background:var(--bg-surface-2);cursor:pointer;">
          <span style="font-size:0.9rem;font-weight:800;">${UI_TEXT.soundMusic[lang]}</span>
          <input type="checkbox" id="aud-music" ${s.musicEnabled ? 'checked' : ''} style="width:1.2rem;height:1.2rem;accent-color:#166B4E;" />
        </label>

        <div>
          <div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:800;margin-bottom:0.3rem;">
            <span>${UI_TEXT.soundMusic[lang]}</span>
            <span id="aud-music-pct" class="font-mono-tabular">${Math.round(s.musicVolume * 100)}%</span>
          </div>
          <input type="range" id="aud-music-vol" min="0" max="1" step="0.05" value="${s.musicVolume}" style="width:100%;accent-color:#E4B254;" />
        </div>

        <div>
          <div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:800;margin-bottom:0.3rem;">
            <span>${UI_TEXT.soundSfx[lang]}</span>
            <span id="aud-sfx-pct" class="font-mono-tabular">${Math.round(s.sfxVolume * 100)}%</span>
          </div>
          <input type="range" id="aud-sfx-vol" min="0" max="1" step="0.05" value="${s.sfxVolume}" style="width:100%;accent-color:#166B4E;" />
        </div>
      </div>
    </div>`;

    host.querySelector('#close-audio-btn')?.addEventListener('click', () => {
      audioModalOpen = false;
      renderModals();
    });
    host.querySelector('#audio-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'audio-backdrop') {
        audioModalOpen = false;
        renderModals();
      }
    });
    host.querySelector('#aud-mute')?.addEventListener('change', (e) => {
      soundManager.updateSettings({ muted: e.target.checked });
      syncHeaderAndFooter();
    });
    host.querySelector('#aud-music')?.addEventListener('change', (e) => {
      soundManager.updateSettings({ musicEnabled: e.target.checked });
      syncHeaderAndFooter();
    });
    host.querySelector('#aud-music-vol')?.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      soundManager.updateSettings({ musicVolume: val });
      const pct = host.querySelector('#aud-music-pct');
      if (pct) pct.textContent = `${Math.round(val * 100)}%`;
    });
    host.querySelector('#aud-sfx-vol')?.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      soundManager.updateSettings({ sfxVolume: val });
      const pct = host.querySelector('#aud-sfx-pct');
      if (pct) pct.textContent = `${Math.round(val * 100)}%`;
    });
    return;
  }

  if (sessionModalOpen) {
    if (!adminPinVerified) {
      host.innerHTML = `<div class="modal-backdrop" id="sess-backdrop">
        <div class="modal-card animate-pop" role="dialog" aria-modal="true">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <h3 style="margin:0;font-size:1.2rem;font-weight:800;color:var(--text-accent-gold);display:flex;align-items:center;gap:0.45rem;">
              ${svgIcon('shieldCheck', 18)}
              <span>${lang === 'ar' ? 'إعدادات المشرف' : 'Supervisor Session Control'}</span>
            </h3>
            <button type="button" id="close-sess-btn" class="btn btn-surface" style="padding:0.4rem;">${svgIcon('x', 18)}</button>
          </div>
          <p style="margin:0;font-size:0.85rem;color:var(--text-muted);line-height:1.5;">
            ${lang === 'ar'
              ? 'التحكم في وقت الجلسة أو إلغاء المؤقت محمي برقم سري خاص بمشرف البازار فقط.'
              : 'Changing or resetting the active booth session timer requires the supervisor passcode.'}
          </p>
          ${
            adminPinError
              ? `<div id="admin-pin-err" class="pin-error-box">${
                  lang === 'ar'
                    ? '❌ الرقم السري غلط! اسأل مشرف المنصة.'
                    : '❌ Wrong passcode! Ask the booth supervisor.'
                }</div>`
              : ''
          }
          <form id="admin-pin-form" style="display:flex;flex-direction:column;gap:0.75rem;">
            <input id="admin-pin-input" type="password" inputmode="numeric" class="pin-input ${adminPinError ? 'error' : ''}"
              value="${escapeHtml(adminPinValue)}"
              placeholder="${lang === 'ar' ? 'أدخل رقم المشرف السري' : 'Enter Supervisor Passcode'}" />
            <button type="submit" class="btn btn-gold" style="width:100%;">
              ${lang === 'ar' ? 'تأكيد ودخول 🔓' : 'Verify & Open 🔓'}
            </button>
          </form>
        </div>
      </div>`;

      const pinEl = host.querySelector('#admin-pin-input');
      pinEl?.focus();
      pinEl?.addEventListener('input', (e) => {
        adminPinValue = e.target.value;
        if (adminPinError) {
          adminPinError = false;
          pinEl.classList.remove('error');
          host.querySelector('#admin-pin-err')?.remove();
        }
      });
      host.querySelector('#close-sess-btn')?.addEventListener('click', () => {
        sessionModalOpen = false;
        renderModals();
      });
      host.querySelector('#sess-backdrop')?.addEventListener('click', (e) => {
        if (e.target.id === 'sess-backdrop') {
          sessionModalOpen = false;
          renderModals();
        }
      });
      host.querySelector('#admin-pin-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        if (adminPinValue.trim() === SUPERVISOR_PASSWORD) {
          soundManager.playSfx('unlock');
          adminPinVerified = true;
          adminPinError = false;
          renderModals();
        } else {
          soundManager.playSfx('wrong');
          adminPinError = true;
          renderModals();
          triggerShake(host.querySelector('.modal-card'));
        }
      });
      return;
    }

    let draftAllowFinish = sessionConfig.allowFinishCurrentRound;
    host.innerHTML = `<div class="modal-backdrop" id="sess-backdrop">
      <div class="modal-card animate-pop" role="dialog" aria-modal="true">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <h3 style="margin:0;font-size:1.2rem;font-weight:800;color:var(--text-accent-gold);display:flex;align-items:center;gap:0.45rem;">
            ${svgIcon('shieldCheck', 18)}
            <span>${lang === 'ar' ? 'إدارة الجلسة (للمنظمين)' : 'Organizer Session Mode'}</span>
          </h3>
          <button type="button" id="close-sess-btn" class="btn btn-surface" style="padding:0.4rem;">${svgIcon('x', 18)}</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.5rem;">
          <button type="button" id="sess-10m" class="btn btn-pine" style="padding:0.65rem 0.3rem;font-size:0.8rem;">${
            lang === 'ar' ? '١٠ دقائق' : '10 Min'
          }</button>
          <button type="button" id="sess-5m" class="btn btn-red" style="padding:0.65rem 0.3rem;font-size:0.8rem;">${
            lang === 'ar' ? '٥ دقائق' : '5 Min'
          }</button>
          <button type="button" id="sess-free" class="btn btn-gold" style="padding:0.65rem 0.3rem;font-size:0.8rem;">${
            lang === 'ar' ? 'لعب مفتوح' : 'Free Play'
          }</button>
        </div>

        <div style="display:flex;align-items:flex-end;gap:0.5rem;">
          <div style="flex:1;">
            <label for="sess-custom-min" style="display:block;font-size:0.75rem;font-weight:800;margin-bottom:0.25rem;">
              ${lang === 'ar' ? 'مدة مخصصة (بالدقائق):' : 'Custom Minutes:'}
            </label>
            <input id="sess-custom-min" type="number" min="1" max="120" value="${escapeHtml(customMinutesInput)}"
              style="width:100%;padding:0.55rem 0.75rem;border-radius:0.6rem;background:var(--bg-surface-2);border:1px solid var(--border-subtle);color:var(--text-primary);font-size:0.9rem;outline:none;" />
          </div>
          <button type="button" id="sess-apply-custom" class="btn btn-pine" style="padding:0.6rem 1rem;font-size:0.8rem;">
            ${lang === 'ar' ? 'تشغيل' : 'Start'}
          </button>
        </div>

        <label style="display:flex;align-items:center;justify-content:space-between;padding:0.75rem;border-radius:0.85rem;background:var(--bg-surface-2);cursor:pointer;font-size:0.8rem;font-weight:800;">
          <span>${lang === 'ar' ? 'السماح بإنهاء الدور الحالي بعد الوقت' : 'Finish active round when time ends'}</span>
          <input type="checkbox" id="sess-finish-chk" ${draftAllowFinish ? 'checked' : ''} style="width:1.1rem;height:1.1rem;accent-color:#166B4E;" />
        </label>
      </div>
    </div>`;

    host.querySelector('#close-sess-btn')?.addEventListener('click', () => {
      sessionModalOpen = false;
      renderModals();
    });
    host.querySelector('#sess-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'sess-backdrop') {
        sessionModalOpen = false;
        renderModals();
      }
    });
    const finishChk = host.querySelector('#sess-finish-chk');
    finishChk?.addEventListener('change', (e) => {
      draftAllowFinish = e.target.checked;
      sessionConfig = { ...sessionConfig, allowFinishCurrentRound: draftAllowFinish };
      saveSessionConfig(sessionConfig);
      sessionState = { ...sessionState, allowFinishCurrentRound: draftAllowFinish };
      saveSessionState(sessionState);
    });
    host.querySelector('#sess-10m')?.addEventListener('click', () => applySessionDuration(10, draftAllowFinish));
    host.querySelector('#sess-5m')?.addEventListener('click', () => applySessionDuration(5, draftAllowFinish));
    host.querySelector('#sess-free')?.addEventListener('click', () => applySessionDuration(0, draftAllowFinish));
    host.querySelector('#sess-apply-custom')?.addEventListener('click', () => {
      const m = Math.max(1, Math.min(120, Number(host.querySelector('#sess-custom-min')?.value) || 10));
      applySessionDuration(m, draftAllowFinish);
    });
  }
}

function renderLobby(host) {
  const villageSavedCount = readStoryProgress(
    'christmas_escape_v4',
    ['frag_village', 'frag_workshop', 'frag_kitchen', 'frag_tower'],
    ['village', 'workshop', 'kitchen', 'clocktower']
  );
  const trainSavedCount = readStoryProgress(
    'christmas_escape_train_v1',
    ['train_seal_1', 'train_seal_2', 'train_seal_3', 'train_seal_4'],
    ['ticketbooth', 'boiler', 'cargo', 'locomotive']
  );

  const featuredGame = GAMES_CATALOG[0];
  const twoPlayerGames = GAMES_CATALOG.filter((g) => g.twoPlayer);
  const challengeGames = GAMES_CATALOG.filter((g) => !g.featured && !g.twoPlayer);

  const renderStandardCard = (g, btnColorClass) => `
    <article class="game-card group">
      <div class="game-card-poster">${renderGameArtwork(g.id, lang, true)}</div>
      <div class="game-card-body">
        <div class="game-card-kicker" style="color:${g.accentColor};">${escapeHtml(g.category[lang])} · ${escapeHtml(g.difficulty[lang])} · ${escapeHtml(g.duration[lang])}</div>
        <h3 class="game-card-title">${escapeHtml(g.title[lang])}</h3>
        <p class="game-card-desc">${escapeHtml(g.subtitle[lang])}</p>
      </div>
      <div class="game-card-foot">
        <button type="button" data-play-game="${g.id}" class="btn ${btnColorClass}" style="width:100%;">
          ${UI_TEXT.playNow[lang]}
        </button>
      </div>
    </article>`;

  host.innerHTML = `<div class="lobby-stack">
    <!-- Hero Diorama + Controls -->
    <section class="hero-card">
      <div class="hero-grid">
        <div class="hero-copy">
          <div>
            <div class="hero-top-row">
              <p class="hero-tagline">${UI_TEXT.tagline[lang]}</p>
              <button type="button" id="theme-toggle-btn" class="theme-btn">
                ${svgIcon(theme === 'dark' ? 'sun' : 'moon', 14)}
                <span>${theme === 'dark' ? UI_TEXT.themeLight[lang] : UI_TEXT.themeDark[lang]}</span>
              </button>
            </div>
            <h1 class="hero-title">${UI_TEXT.heroHeadline[lang]}</h1>
            <p class="hero-sub">${UI_TEXT.heroSub[lang]}</p>
          </div>

          <div class="hero-kpi-grid">
            <div>
              <div class="hero-kpi-label">${lang === 'ar' ? 'عدد الألعاب' : 'Arcade Games'}</div>
              <div class="hero-kpi-val font-mono-tabular" style="color:#B81D2D;">${GAMES_CATALOG.length}</div>
            </div>
            <div>
              <div class="hero-kpi-label">${lang === 'ar' ? 'تحديات ٢ لاعبين' : '2-Player Duels'}</div>
              <div class="hero-kpi-val font-mono-tabular" style="color:#135F45;">2</div>
            </div>
            <div>
              <div class="hero-kpi-label">${lang === 'ar' ? 'نتائج مسجلة' : 'Saved Runs'}</div>
              <div id="lobby-total-plays" class="hero-kpi-val font-mono-tabular" style="color:#A76B12;">${scores.length}</div>
            </div>
          </div>

          <div class="hero-controls">
            <div class="hero-name-field">
              <label for="player-name-input" class="hero-name-label">${UI_TEXT.playerLabel[lang]}</label>
              <input id="player-name-input" type="text" maxlength="20" class="hero-input"
                value="${escapeHtml(playerName)}" placeholder="${escapeHtml(UI_TEXT.defaultPlayer[lang])}" />
            </div>
            <button type="button" id="hero-play-escape" class="hero-cta-btn">
              ${lang === 'ar' ? 'ابدأ السكيب روم الآن!' : 'Play Escape Rooms!'}
            </button>
          </div>
        </div>

        <div class="hero-diorama-wrap">${renderHeroDiorama()}</div>
      </div>
    </section>

    <!-- Flagship 2-Story Escape Room Showcase -->
    <section class="flagship-card">
      <div class="flagship-header">
        <div>
          <span class="flagship-kicker">${UI_TEXT.featuredLabel[lang]}</span>
          <h2 class="flagship-title">${escapeHtml(featuredGame.title[lang])}</h2>
          <p class="flagship-sub">${escapeHtml(featuredGame.subtitle[lang])}</p>
        </div>
        <button type="button" data-play-game="escape-room" class="btn btn-gold" style="padding:0.85rem 1.75rem;font-size:1rem;flex-shrink:0;">
          <span>${lang === 'ar' ? 'اختار القصة وابدأ!' : 'Choose Your Story!'}</span>
          ${svgIcon(lang === 'ar' ? 'arrowLeft' : 'arrowRight', 18)}
        </button>
      </div>

      <div class="flagship-stories-grid">
        <button type="button" data-play-game="escape-room" class="story-cover-card story-gold">
          ${renderGameArtwork('escape-room', lang, true)}
          <div class="story-cover-body">
            <div class="story-cover-meta">
              <span style="color:var(--text-accent-gold);">${lang === 'ar' ? 'القصة ١ · إنقاذ ساعة القرية' : 'Story 1 · Village Magic Clock'}</span>
              <span class="font-mono-tabular" style="color:var(--text-accent-pine);">${villageSavedCount} / 4</span>
            </div>
            <p class="story-cover-desc">
              ${lang === 'ar'
                ? '١. ساحة القرية ← ٢. ورشة الروبوت ← ٣. مطبخ البسكوت ← ٤. برج الساعة'
                : '1. Village Square → 2. Toy Workshop → 3. Cookie Kitchen → 4. Clock Tower'}
            </p>
            <div class="progress-track"><div class="progress-fill" style="width:${(villageSavedCount / 4) * 100}%;background:#32BC89;"></div></div>
          </div>
        </button>

        <button type="button" data-play-game="escape-room" class="story-cover-card story-sky">
          ${renderGameArtwork('escape-train', lang, true)}
          <div class="story-cover-body">
            <div class="story-cover-meta">
              <span style="color:var(--text-accent-sky);">${lang === 'ar' ? 'القصة ٢ · قطار القطب الشمالي' : 'Story 2 · North Pole Express'}</span>
              <span class="font-mono-tabular" style="color:var(--text-accent-gold);">${trainSavedCount} / 4</span>
            </div>
            <p class="story-cover-desc">
              ${lang === 'ar'
                ? '١. عربة التذاكر ← ٢. غلاية البخار ← ٣. شحنة الهدايا ← ٤. قمرة الشفق'
                : '1. Ticket Booth → 2. Steam Boiler → 3. Cargo Car → 4. Aurora Cab'}
            </p>
            <div class="progress-track"><div class="progress-fill" style="width:${(trainSavedCount / 4) * 100}%;background:#E4B254;"></div></div>
          </div>
        </button>
      </div>
    </section>

    <!-- 2-Player Duels -->
    <section class="arcade-section">
      <div class="section-head">
        <h2 class="section-title">
          <span style="color:var(--text-accent-red);display:inline-flex;">${svgIcon('users', 26)}</span>
          <span>${lang === 'ar' ? '٢. ألعاب الصحاب (٢ لاعبين على نفس الجهاز!)' : '2. Party Duels (2 Players on 1 Device!)'}</span>
        </h2>
        <span class="section-sub">${lang === 'ar' ? 'اتحدوا بعض على نفس الكيبورد أو شاشة التاتش' : 'Challenge a friend on the same keyboard or touchscreen'}</span>
      </div>
      <div class="duels-grid">
        ${twoPlayerGames.map((g) => renderStandardCard(g, 'btn-red')).join('')}
      </div>
    </section>

    <!-- 6 Arcade Challenges -->
    <section class="arcade-section">
      <div class="section-head">
        <h2 class="section-title">${lang === 'ar' ? '٣. تحديات البازار (أسئلة، ذاكرة، اختلافات، سرعة، كتابة، رسم)' : '3. Bazaar Challenges (Quiz, Memory, Spot, Speed, Typing, Draw)'}</h2>
        <span class="section-sub">${lang === 'ar' ? '٦ تحديات سريعة ومبهجة' : '6 Fast Arcade Challenges'}</span>
      </div>
      <div class="challenges-grid">
        ${challengeGames.map((g) => renderStandardCard(g, 'btn-pine')).join('')}
      </div>
    </section>
  </div>`;

  host.querySelector('#theme-toggle-btn')?.addEventListener('click', () => {
    soundManager.playSfx('click');
    theme = theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
    applyDocAttributes();
    renderLobby(host);
  });

  host.querySelector('#player-name-input')?.addEventListener('input', (e) => {
    playerName = e.target.value;
    savePlayerName(playerName);
  });

  host.querySelector('#hero-play-escape')?.addEventListener('click', () => {
    navigateTo('INSTRUCTIONS', 'escape-room');
  });

  host.querySelectorAll('[data-play-game]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const gid = btn.getAttribute('data-play-game');
      navigateTo('INSTRUCTIONS', gid);
    });
  });
}

function renderInstructions(host) {
  const g = GAMES_CATALOG.find((item) => item.id === selectedGameId) || GAMES_CATALOG[0];
  host.innerHTML = `<div class="instructions-card animate-pop">
    ${renderGameArtwork(g.id, lang, false)}
    <div class="instructions-body">
      <div>
        <span style="font-size:0.75rem;font-weight:800;color:${g.accentColor};">${escapeHtml(g.category[lang])} · ${escapeHtml(g.duration[lang])}</span>
        <h2 style="margin:0.25rem 0 0;font-size:1.75rem;font-weight:800;">${escapeHtml(g.title[lang])}</h2>
      </div>
      <div style="display:flex;flex-direction:column;gap:0.75rem;">
        <div class="info-box">
          <div class="info-box-label" style="color:var(--text-accent-gold);">${UI_TEXT.objective[lang]}</div>
          <div>${escapeHtml(g.instructions.objective[lang])}</div>
        </div>
        <div class="info-box">
          <div class="info-box-label" style="color:var(--text-accent-pine);">${UI_TEXT.controls[lang]}</div>
          <div>${escapeHtml(g.instructions.controls[lang])}</div>
        </div>
        <div class="info-box">
          <div class="info-box-label" style="color:var(--text-accent-red);">${UI_TEXT.rules[lang]}</div>
          <div>${escapeHtml(g.instructions.rules[lang])}</div>
        </div>
      </div>
      <div style="display:flex;gap:0.75rem;padding-top:0.25rem;">
        <button type="button" id="inst-back-btn" class="btn btn-surface">${UI_TEXT.backToArcade[lang]}</button>
        <button type="button" id="inst-start-btn" class="btn btn-red" style="flex:1;font-size:1.05rem;">${UI_TEXT.startGame[lang]}</button>
      </div>
    </div>
  </div>`;

  host.querySelector('#inst-back-btn')?.addEventListener('click', () => navigateTo('LOBBY'));
  host.querySelector('#inst-start-btn')?.addEventListener('click', () => navigateTo('GAME', g.id));
}

function renderGameView(host) {
  const g = GAMES_CATALOG.find((item) => item.id === selectedGameId) || GAMES_CATALOG[0];
  host.innerHTML = `<div class="game-view-shell">
    <div class="game-view-bar">
      <button type="button" id="game-back-btn" class="back-arcade-btn">
        ${svgIcon(lang === 'ar' ? 'arrowRight' : 'arrowLeft', 16)}
        <span>${UI_TEXT.backToArcade[lang]}</span>
      </button>
      <div style="font-size:0.8rem;font-weight:800;color:var(--text-muted);">
        <span style="color:var(--text-accent-gold);">${escapeHtml(playerName.trim() || UI_TEXT.defaultPlayer[lang])}</span>
        ·
        <span>${escapeHtml(g.title[lang])}</span>
      </div>
    </div>
    <div id="game-host"></div>
  </div>`;

  host.querySelector('#game-back-btn')?.addEventListener('click', () => navigateTo('LOBBY'));

  const gameHost = host.querySelector('#game-host');
  const mounter = GAME_MOUNTERS[g.id] || mountEscapeRoomGame;
  activeGameInstance = mounter(gameHost, {
    lang,
    playerName: playerName.trim() || UI_TEXT.defaultPlayer[lang],
    onFinishScore: (sc, metricLabel, metricValue, dur) => handleFinishScore(g.id, sc, metricLabel, metricValue, dur),
    onBackToArcade: () => navigateTo('LOBBY'),
  });
}

function renderLeaderboard(host) {
  const visibleScores = filterScores(scores, lbFilter, lbSort);

  const filterChips = [
    `<button type="button" data-lb-filter="all" class="chip-btn ${lbFilter === 'all' ? 'active-red' : ''}">${lang === 'ar' ? 'الكل' : 'All'}</button>`,
    ...GAMES_CATALOG.map(
      (g) =>
        `<button type="button" data-lb-filter="${g.id}" class="chip-btn ${lbFilter === g.id ? 'active-red' : ''}">${escapeHtml(g.title[lang])}</button>`
    ),
  ].join('');

  const rowsHtml =
    visibleScores.length === 0
      ? `<tr><td colspan="5" style="padding:2.5rem;text-align:center;color:var(--text-muted);font-weight:700;">${
          lang === 'ar' ? 'مفيش نتائج متسجلة لسه — العب أول لعبة!' : 'No scores yet — play your first game!'
        }</td></tr>`
      : visibleScores
          .map((s, idx) => {
            const gTitle = GAMES_CATALOG.find((g) => g.id === s.gameId)?.title[lang] || s.gameId;
            return `<tr>
              <td class="font-mono-tabular" style="font-weight:800;color:var(--text-accent-gold);">#${idx + 1}</td>
              <td style="font-weight:800;">${escapeHtml(s.playerName)}</td>
              <td style="color:var(--text-muted);">${escapeHtml(gTitle)}</td>
              <td class="font-mono-tabular" style="font-weight:800;color:var(--text-accent-pine);">${s.score}</td>
              <td class="font-mono-tabular" style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(s.metricValue)}</td>
            </tr>`;
          })
          .join('');

  host.innerHTML = `<div class="lb-wrap animate-pop">
    <div class="lb-header">
      <div>
        <h2 style="margin:0;font-size:1.85rem;font-weight:800;color:var(--text-accent-gold);display:flex;align-items:center;gap:0.6rem;">
          ${svgIcon('trophy', 28)}
          <span>${UI_TEXT.navLeaderboard[lang]}</span>
        </h2>
        <p style="margin:0.25rem 0 0;font-size:0.78rem;color:var(--text-muted);font-weight:700;">${UI_TEXT.localScoreNotice[lang]}</p>
      </div>
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
        <button type="button" id="lb-back-btn" class="btn btn-pine" style="font-size:0.8rem;">${UI_TEXT.backToArcade[lang]}</button>
        <button type="button" id="lb-clear-btn" class="btn btn-red" style="font-size:0.8rem;">${lang === 'ar' ? 'مسح السجل المحلي' : 'Clear Local Scores'}</button>
      </div>
    </div>

    <div class="lb-controls">
      <div class="lb-chips">${filterChips}</div>
      <div style="display:flex;gap:0.4rem;">
        <button type="button" data-lb-sort="highest" class="chip-btn ${lbSort === 'highest' ? 'active-pine' : ''}">${
          lang === 'ar' ? 'أعلى نقاط' : 'Highest Score'
        }</button>
        <button type="button" data-lb-sort="recent" class="chip-btn ${lbSort === 'recent' ? 'active-pine' : ''}">${
          lang === 'ar' ? 'الأحدث' : 'Most Recent'
        }</button>
      </div>
    </div>

    <div class="lb-table-wrap">
      <table class="lb-table">
        <thead>
          <tr>
            <th>#</th>
            <th>${lang === 'ar' ? 'اللاعب' : 'Player'}</th>
            <th>${lang === 'ar' ? 'اللعبة' : 'Game'}</th>
            <th>${lang === 'ar' ? 'النقاط' : 'Score'}</th>
            <th>${lang === 'ar' ? 'التفاصيل' : 'Metric'}</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  </div>`;

  host.querySelector('#lb-back-btn')?.addEventListener('click', () => navigateTo('LOBBY'));
  host.querySelector('#lb-clear-btn')?.addEventListener('click', () => {
    clearAllScores();
    scores = [];
    renderLeaderboard(host);
  });
  host.querySelectorAll('[data-lb-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lbFilter = btn.getAttribute('data-lb-filter');
      renderLeaderboard(host);
    });
  });
  host.querySelectorAll('[data-lb-sort]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lbSort = btn.getAttribute('data-lb-sort');
      renderLeaderboard(host);
    });
  });
}

function renderMainView() {
  const host = document.getElementById('view-host');
  if (!host) return;
  if (view === 'LOBBY') renderLobby(host);
  else if (view === 'INSTRUCTIONS') renderInstructions(host);
  else if (view === 'GAME') renderGameView(host);
  else renderLeaderboard(host);
}

function startSessionCountdownTicker() {
  window.setInterval(() => {
    if (!sessionState.active || sessionState.expired) return;

    const nextSec = Math.max(0, sessionState.remainingSeconds - 1);
    const becameExpired = nextSec <= 0;
    sessionState = {
      ...sessionState,
      remainingSeconds: nextSec,
      expired: becameExpired,
    };
    saveSessionState(sessionState);

    // Surgical update: update header timer & overlay WITHOUT destroying #view-host!
    syncHeaderAndFooter();
    if (becameExpired) {
      overlayPinExpanded = false;
      overlayPinInput = '';
      overlayPinError = false;
      syncSessionOverlay();
    }
  }, 1000);
}

function boot() {
  applyDocAttributes();
  initSnowLayer();
  syncHeaderAndFooter();
  renderMainView();
  syncSessionOverlay();
  startSessionCountdownTicker();

  document.getElementById('brand-btn')?.addEventListener('click', () => navigateTo('LOBBY'));
  document.getElementById('nav-lobby-btn')?.addEventListener('click', () => navigateTo('LOBBY'));
  document.getElementById('nav-leaderboard-btn')?.addEventListener('click', () => navigateTo('LEADERBOARD'));
  document.getElementById('nav-timer-btn')?.addEventListener('click', openSessionModal);
  document.getElementById('nav-audio-btn')?.addEventListener('click', () => {
    soundManager.playSfx('click');
    audioModalOpen = true;
    renderModals();
  });
  document.getElementById('lang-toggle-btn')?.addEventListener('click', () => {
    soundManager.playSfx('click');
    lang = lang === 'ar' ? 'en' : 'ar';
    applyDocAttributes();
    syncHeaderAndFooter();
    renderMainView();
    renderModals();
    syncSessionOverlay();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
