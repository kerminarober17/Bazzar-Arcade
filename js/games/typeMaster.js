import { soundManager } from '../audio.js';
import { svgIcon } from '../icons.js';
import { escapeHtml, shuffleArray, triggerShake } from '../utils.js';

const WORD_PROMPTS = {
  ar: {
    easy: [
      'سانتا بيحب الهدايا الجميلة',
      'شجرة الكريسماس منورة في القرية',
      'الثلج الأبيض بيغطي البيوت',
      'الروبوت الذكي بيساعد الأطفال',
      'نجمة ذهبية فوق الشجرة الكبيرة',
    ],
    medium: [
      'فريق إنقاذ الكريسماس وصل برج الساعة في الميعاد المظبوط.',
      'صوت الأجراس الدافية بيملى ساحة القرية بالفرحة والبهجة.',
      'الألعاب بتتحرك بسرعة على خط الإنتاج في ورشة سانتا.',
      'مطبخ البسكوت ريحته قرفة وعسل وزنجبيل لذيذ جداً.',
    ],
    hard: [
      'أركيد قسم التكنولوجيا بيجمع بين السرعة والذكاء وروح التعاون الجميلة في بازار الكريسماس!',
      'برمجة الألعاب الممتعة بتبدأ بفكرة واضحة وتصميم جميل وتجربة سهلة لكل الزوار.',
      'لما نشتغل مع بعض بتركيز وإبداع، نقدر نحل أصعب الألغاز قبل دقات منتصف الليل.',
    ],
  },
  en: {
    easy: [
      'santa loves shiny red gifts',
      'snowy wears a bright blue scarf',
      'golden star on the green tree',
      'jingle builds fast wooden toys',
      'warm lights glow in the night',
    ],
    medium: [
      'The Christmas Rescue Team fixed the giant golden clock before midnight.',
      'Warm cinnamon cookies bake inside the cheerful gingerbread kitchen.',
      'Every bright bulb in the village square shines with festive holiday spirit.',
    ],
    hard: [
      'Technology Department visitors race across seven festive arcade challenges tonight!',
      'Quick fingers, careful eyes, and clever logic unlock every glowing winter puzzle.',
      'Precision typing powers Santa’s navigation console through starry Arctic clouds.',
    ],
  },
};

export function mountTypeMasterGame(host, { lang, onFinishScore, onBackToArcade }) {
  let diff = 'medium';
  let suddenDeath = false;
  let typingLang = lang;
  let phase = 'MENU'; // MENU | PLAYING | RESULTS

  let prompts = [];
  let promptIdx = 0;
  let typed = '';
  let timeLeft = 45;
  let correctChars = 0;
  let wrongChars = 0;
  let completedLines = 0;
  let personalBest = (() => {
    const v = Number(localStorage.getItem('christmas_type_best_wpm') || '0');
    return Number.isFinite(v) ? v : 0;
  })();
  let mistypeFlash = false;
  let dispatchToast = null;

  let startMs = Date.now();
  let clockId = null;
  let mistypeTimer = null;
  let dispatchTimer = null;

  function clearTimers() {
    if (clockId) {
      clearInterval(clockId);
      clockId = null;
    }
    if (mistypeTimer) {
      clearTimeout(mistypeTimer);
      mistypeTimer = null;
    }
    if (dispatchTimer) {
      clearTimeout(dispatchTimer);
      dispatchTimer = null;
    }
  }

  function calcMetrics() {
    const elapsedSec = Math.max(1, Math.round((Date.now() - startMs) / 1000));
    const minutes = Math.max(0.1, elapsedSec / 60);
    const wpm = Math.round(correctChars / 5 / minutes);
    const total = correctChars + wrongChars;
    const accuracy = total === 0 ? 100 : Math.round((correctChars / total) * 100);
    return { elapsedSec, wpm, accuracy };
  }

  function finishSession() {
    clearTimers();
    soundManager.playSfx('victory');
    phase = 'RESULTS';
    const { elapsedSec, wpm, accuracy } = calcMetrics();
    if (wpm > personalBest) {
      personalBest = wpm;
      try {
        localStorage.setItem('christmas_type_best_wpm', String(wpm));
      } catch {
        // ignore
      }
    }
    const finalScore = Math.max(50, wpm * 12 + accuracy * 4 + completedLines * 60);
    onFinishScore(finalScore, 'WPM', `${wpm} WPM`, elapsedSec);
    render();
  }

  function syncPlayingZones() {
    const { wpm, accuracy } = calcMetrics();
    const targetText = prompts[promptIdx] || '';
    const progressPct = targetText.length > 0 ? Math.min(100, Math.round((typed.length / targetText.length) * 100)) : 0;

    const tmEl = host.querySelector('#tm-time');
    const wpmEl = host.querySelector('#tm-wpm');
    const accEl = host.querySelector('#tm-acc');
    const dispEl = host.querySelector('#tm-disp');
    if (tmEl) {
      tmEl.textContent = `${timeLeft}s`;
      tmEl.style.color = timeLeft <= 8 ? 'var(--text-accent-red)' : 'var(--text-accent-pine)';
    }
    if (wpmEl) wpmEl.textContent = String(wpm);
    if (accEl) accEl.textContent = `${accuracy}%`;
    if (dispEl) dispEl.innerHTML = `${svgIcon('mailCheck', 18)}<span>${completedLines}</span>`;

    const fillEl = host.querySelector('#tm-track-fill');
    if (fillEl) fillEl.style.width = `${progressPct}%`;

    const promptEl = host.querySelector('#tm-prompt');
    if (promptEl) {
      promptEl.setAttribute('dir', typingLang === 'ar' ? 'rtl' : 'ltr');
      promptEl.innerHTML = targetText
        .split('')
        .map((ch, i) => {
          const entered = typed[i];
          let cls = '';
          let style = 'color:var(--text-muted);';
          if (entered === undefined) {
            if (i === typed.length) {
              cls = 'char-next';
              style = 'color:var(--text-accent-gold);';
            }
          } else if (entered === ch) {
            cls = 'char-ok';
            style = 'color:var(--text-accent-pine);';
          } else {
            cls = 'char-err';
            style = '';
          }
          return `<span class="${cls}" style="${style}">${escapeHtml(ch)}</span>`;
        })
        .join('');
    }

    const toastEl = host.querySelector('#tm-toast');
    if (toastEl) {
      if (mistypeFlash || dispatchToast !== null) {
        toastEl.className = `status-banner ${mistypeFlash ? 'status-err animate-shake' : 'status-ok animate-pop'}`;
        toastEl.textContent = mistypeFlash
          ? lang === 'ar'
            ? `❌ حرف غلط! راجع الحرف الذهبي${suddenDeath ? ' (-٣ ثواني)' : ''}`
            : `❌ Wrong character! Check the highlighted letter${suddenDeath ? ' (-3s)' : ''}`
          : lang === 'ar'
          ? `✉️✅ تم ختم وإرسال الرسالة رقم #${dispatchToast} لزلاجة سانتا!`
          : `✉️✅ Dispatch #${dispatchToast} stamped and loaded into Santa’s sleigh!`;
        toastEl.classList.remove('hidden');
      } else {
        toastEl.classList.add('hidden');
      }
    }

    const inputEl = host.querySelector('#tm-input');
    if (inputEl) {
      if (inputEl.value !== typed) inputEl.value = typed;
      inputEl.style.borderColor = mistypeFlash ? '#EE525F' : '#E4B254';
      inputEl.style.backgroundColor = mistypeFlash ? 'rgba(217,56,72,0.16)' : 'var(--bg-surface-2)';
    }

    const nextChar = targetText[typed.length]?.toUpperCase();
    host.querySelectorAll('#tm-kbd [data-keycap]').forEach((btn) => {
      const keyCap = btn.getAttribute('data-keycap');
      const isNext = keyCap === 'SPACE' || keyCap === 'مسافة' ? nextChar === ' ' : nextChar === keyCap;
      btn.classList.toggle('target', isNext);
    });
  }

  function handleInputChange(val) {
    if (phase !== 'PLAYING') return;
    const targetText = prompts[promptIdx] || '';

    if (val.length > typed.length) {
      const idx = val.length - 1;
      if (val[idx] === targetText[idx]) {
        soundManager.playSfx('tick');
        correctChars += 1;
      } else {
        soundManager.playSfx('wrong');
        wrongChars += 1;
        mistypeFlash = true;
        triggerShake(host.querySelector('#tm-input'));
        if (mistypeTimer) clearTimeout(mistypeTimer);
        mistypeTimer = window.setTimeout(() => {
          mistypeFlash = false;
          if (phase === 'PLAYING') syncPlayingZones();
        }, 520);
        if (suddenDeath) {
          timeLeft = Math.max(0, timeLeft - 3);
        }
      }
    }

    typed = val;

    if (timeLeft === 0) {
      finishSession();
      return;
    }

    if (val === targetText && targetText.length > 0) {
      soundManager.playSfx('correct');
      completedLines += 1;
      dispatchToast = completedLines;
      if (dispatchTimer) clearTimeout(dispatchTimer);
      dispatchTimer = window.setTimeout(() => {
        dispatchToast = null;
        if (phase === 'PLAYING') syncPlayingZones();
      }, 1600);
      typed = '';
      promptIdx = (promptIdx + 1) % prompts.length;
    }

    syncPlayingZones();
  }

  function startSession() {
    clearTimers();
    soundManager.playSfx('click');
    prompts = shuffleArray(WORD_PROMPTS[typingLang][diff]);
    promptIdx = 0;
    typed = '';
    timeLeft = suddenDeath ? 35 : 45;
    correctChars = 0;
    wrongChars = 0;
    completedLines = 0;
    mistypeFlash = false;
    dispatchToast = null;
    startMs = Date.now();
    phase = 'PLAYING';
    renderPlayingStage();

    clockId = window.setInterval(() => {
      if (phase !== 'PLAYING') return;
      timeLeft -= 1;
      if (timeLeft <= 0) {
        timeLeft = 0;
        finishSession();
      } else {
        syncPlayingZones();
      }
    }, 1000);
  }

  function renderPlayingStage() {
    const keys =
      typingLang === 'en'
        ? ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'SPACE']
        : ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'مسافة'];

    const kbdHtml = keys
      .map((kc) => `<button type="button" class="kbd-key" data-keycap="${kc}">${kc}</button>`)
      .join('');

    host.innerHTML = `<div class="surface-card" style="max-width:56rem;margin:0 auto;display:flex;flex-direction:column;gap:1.1rem;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:0.75rem;text-align:center;">
        <div class="info-box"><div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'الوقت' : 'Time'}</div><div id="tm-time" class="font-mono-tabular" style="font-size:1.5rem;font-weight:800;"></div></div>
        <div class="info-box"><div style="font-size:0.75rem;color:var(--text-muted);">WPM</div><div id="tm-wpm" class="font-mono-tabular" style="font-size:1.5rem;font-weight:800;color:var(--text-accent-gold);"></div></div>
        <div class="info-box"><div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'الدقة' : 'Accuracy'}</div><div id="tm-acc" class="font-mono-tabular" style="font-size:1.5rem;font-weight:800;color:var(--text-accent-red);"></div></div>
        <div class="info-box"><div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'الرسائل المرسلة' : 'Dispatched'}</div><div id="tm-disp" class="font-mono-tabular" style="font-size:1.5rem;font-weight:800;color:var(--text-accent-pine);display:inline-flex;align-items:center;gap:0.3rem;justify-content:center;"></div></div>
      </div>

      <div style="position:relative;height:2rem;border-radius:9999px;background:var(--bg-surface-2);border:2px solid #E4B254;overflow:hidden;display:flex;align-items:center;padding:0 0.5rem;">
        <div id="tm-track-fill" style="height:1rem;border-radius:9999px;background:#19875E;width:0%;transition:width 0.15s ease;"></div>
        <span style="margin-inline-start:0.35rem;font-size:1rem;" aria-hidden="true">✉️🛷</span>
      </div>

      <div id="tm-prompt" class="prompt-box"></div>
      <div id="tm-toast" role="status" class="hidden"></div>

      <input id="tm-input" type="text" dir="${typingLang === 'ar' ? 'rtl' : 'ltr'}" autocomplete="off" spellcheck="false"
        placeholder="${typingLang === 'ar' ? 'ابدأ الكتابة هنا...' : 'Start typing here...'}"
        style="width:100%;padding:1rem;border-radius:0.85rem;border:2px solid var(--border-strong);background:var(--bg-surface-2);color:var(--text-primary);font-size:1.1rem;font-weight:700;outline:none;" />

      <div id="tm-kbd" class="virtual-kbd" dir="ltr">${kbdHtml}</div>
    </div>`;

    const inputEl = host.querySelector('#tm-input');
    inputEl?.addEventListener('input', (e) => handleInputChange(e.target.value));
    host.querySelectorAll('#tm-kbd [data-keycap]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const keyCap = btn.getAttribute('data-keycap');
        const add = keyCap === 'SPACE' || keyCap === 'مسافة' ? ' ' : typingLang === 'en' ? keyCap.toLowerCase() : keyCap;
        handleInputChange(typed + add);
        inputEl?.focus();
      });
    });

    syncPlayingZones();
    window.setTimeout(() => inputEl?.focus(), 60);
  }

  function render() {
    if (phase === 'MENU') {
      clearTimers();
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
          return `<button type="button" data-tm-diff="${d}" class="btn ${diff === d ? 'btn-gold' : 'btn-surface'}" style="border:2px solid ${
            diff === d ? '#FFF7EA' : 'var(--border-subtle)'
          };">${label}</button>`;
        })
        .join('');

      host.innerHTML = `<div class="surface-card" style="max-width:48rem;margin:0 auto;display:flex;flex-direction:column;gap:1.35rem;">
        <div style="text-align:center;">
          <div style="font-size:0.75rem;font-weight:800;letter-spacing:0.06em;color:var(--text-accent-red);margin-bottom:0.25rem;">
            ${lang === 'ar' ? 'مهمة التلغراف السريع قبل الرحيل' : 'EXPRESS DISPATCH OFFICE MISSION'}
          </div>
          <h2 style="font-size:1.85rem;font-weight:800;color:var(--text-accent-gold);margin-bottom:0.35rem;">
            ${lang === 'ar' ? 'مكتب رسائل سانتا — بطل الكتابة' : 'Santa’s Express Telegraph'}
          </h2>
          <p style="font-size:0.88rem;color:var(--text-muted);max-width:36rem;margin:0 auto;">
            ${lang === 'ar'
              ? 'كل جملة بتخلصها بتتختم وتتبعت في مظروف بريدي لزلاجة سانتا! اكتب بسرعة ودقة.'
              : 'Every completed line stamps a festive wish-list dispatch into Santa’s mail sleigh!'}
          </p>
        </div>

        <div class="duels-grid">
          <div class="info-box">
            <div style="font-size:0.78rem;font-weight:800;color:var(--text-accent-gold);margin-bottom:0.5rem;">
              ${lang === 'ar' ? 'لغة الرسائل:' : 'Prompt Language:'}
            </div>
            <div style="display:flex;gap:0.5rem;">
              <button type="button" data-tm-lang="ar" class="btn ${typingLang === 'ar' ? 'btn-pine' : 'btn-surface'}" style="flex:1;font-size:0.8rem;">العربية</button>
              <button type="button" data-tm-lang="en" class="btn ${typingLang === 'en' ? 'btn-pine' : 'btn-surface'}" style="flex:1;font-size:0.8rem;">English</button>
            </div>
          </div>
          <div class="info-box">
            <div style="font-size:0.78rem;font-weight:800;color:var(--text-accent-gold);margin-bottom:0.5rem;">
              ${lang === 'ar' ? 'وضع التحدي:' : 'Game Mode:'}
            </div>
            <div style="display:flex;gap:0.5rem;">
              <button type="button" id="tm-mode-std" class="btn ${!suddenDeath ? 'btn-pine' : 'btn-surface'}" style="flex:1;font-size:0.75rem;">
                ${lang === 'ar' ? 'عادي (٤٥ ث)' : 'Standard (45s)'}
              </button>
              <button type="button" id="tm-mode-sd" class="btn ${suddenDeath ? 'btn-red' : 'btn-surface'}" style="flex:1;font-size:0.75rem;">
                ${lang === 'ar' ? 'البقاء (-٣ث للغلطة)' : 'Sudden Death (-3s)'}
              </button>
            </div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.75rem;">${diffBtns}</div>

        <div style="text-align:center;">
          <button type="button" id="tm-start-btn" class="btn btn-red" style="padding:0.9rem 2.1rem;font-size:1.05rem;">
            ${lang === 'ar' ? 'ابدأ إرسال الرسائل ⌨️🎄' : 'Start Dispatching ⌨️🎄'}
          </button>
        </div>
      </div>`;

      host.querySelectorAll('[data-tm-lang]').forEach((btn) => {
        btn.addEventListener('click', () => {
          typingLang = btn.getAttribute('data-tm-lang');
          render();
        });
      });
      host.querySelector('#tm-mode-std')?.addEventListener('click', () => {
        suddenDeath = false;
        render();
      });
      host.querySelector('#tm-mode-sd')?.addEventListener('click', () => {
        suddenDeath = true;
        render();
      });
      host.querySelectorAll('[data-tm-diff]').forEach((btn) => {
        btn.addEventListener('click', () => {
          diff = btn.getAttribute('data-tm-diff');
          render();
        });
      });
      host.querySelector('#tm-start-btn')?.addEventListener('click', startSession);
      return;
    }

    if (phase === 'RESULTS') {
      clearTimers();
      const { wpm, accuracy } = calcMetrics();
      host.innerHTML = `<div class="surface-card animate-pop" style="max-width:36rem;margin:0 auto;text-align:center;border:2px solid #E4B254;display:flex;flex-direction:column;gap:1.25rem;">
        <h2 style="font-size:1.85rem;font-weight:800;color:var(--text-accent-gold);margin:0;">
          ${wpm >= 45
            ? lang === 'ar'
              ? 'برق رسائل الكريسماس! 🚀🎄'
              : 'Blazing Telegraph Fingers! 🚀🎄'
            : lang === 'ar'
            ? 'أداء ممتاز! رسائل سانتا وصلت ⌨️'
            : 'Great Typing Run! Dispatches Sent ⌨️'}
        </h2>
        <div class="duels-grid">
          <div class="info-box"><div style="font-size:0.75rem;color:var(--text-muted);">WPM</div><div class="font-mono-tabular" style="font-size:1.8rem;font-weight:800;color:var(--text-accent-pine);">${wpm}</div></div>
          <div class="info-box"><div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'الدقة' : 'Accuracy'}</div><div class="font-mono-tabular" style="font-size:1.8rem;font-weight:800;color:var(--text-accent-red);">${accuracy}%</div></div>
          <div class="info-box"><div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'الرسائل المكتملة' : 'Dispatches'}</div><div class="font-mono-tabular" style="font-size:1.35rem;font-weight:800;">${completedLines}</div></div>
          <div class="info-box"><div style="font-size:0.75rem;color:var(--text-muted);">${lang === 'ar' ? 'أفضل رقم شخصي' : 'Personal Best'}</div><div class="font-mono-tabular" style="font-size:1.35rem;font-weight:800;color:var(--text-accent-gold);">${personalBest} WPM</div></div>
        </div>
        <div style="display:flex;justify-content:center;gap:0.75rem;flex-wrap:wrap;">
          <button type="button" id="tm-again" class="btn btn-red">${lang === 'ar' ? 'العب تاني' : 'Play Again'}</button>
          <button type="button" id="tm-back" class="btn btn-pine">${lang === 'ar' ? 'الرجوع للأركيد' : 'Back to Arcade'}</button>
        </div>
      </div>`;
      host.querySelector('#tm-again')?.addEventListener('click', startSession);
      host.querySelector('#tm-back')?.addEventListener('click', onBackToArcade);
      return;
    }

    renderPlayingStage();
  }

  render();

  return {
    destroy() {
      clearTimers();
    },
  };
}
