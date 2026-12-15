import { soundManager } from '../audio.js';
import { renderGameArtwork } from '../artwork.js';
import { renderJingleCharacter, renderSantaCharacter, renderSnowyCharacter } from '../characters.js';
import { ESCAPE_ITEMS, ESCAPE_TEXT, LOCATION_HINTS, STAGE_CELEBRATIONS } from '../data/escapeVillageData.js';
import { TRAIN_CELEBRATIONS, TRAIN_HINTS, TRAIN_ITEMS } from '../data/escapeTrainData.js';
import { renderItemSymbolSvg, renderLocationScene, renderVillageAdventureMap } from './escapeVillageScenes.js';
import { renderTrainCabinScene, renderTrainItemSymbolSvg, renderTrainRouteMap } from './escapeTrainScenes.js';
import { svgIcon } from '../icons.js';
import { escapeHtml, triggerShake } from '../utils.js';

const VILLAGE_KEY = 'christmas_escape_v4';
const TRAIN_KEY = 'christmas_escape_train_v1';

export function mountEscapeRoomGame(host, { lang, playerName, onFinishScore, onBackToArcade }) {
  let selectedStory = null; // null | 'village' | 'train'
  let timerId = null;
  let celebrationTimer = null;

  function countProgress(key, invKeys, roomKeys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return 0;
      const d = JSON.parse(raw);
      const inv = Array.isArray(d?.inventory) ? d.inventory : [];
      const fr = invKeys.filter((k) => inv.includes(k)).length;
      const sl = roomKeys.filter((k) => Boolean(d?.solved?.[k])).length;
      return Math.max(fr, sl);
    } catch {
      return 0;
    }
  }

  function clearTimers() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    if (celebrationTimer) {
      clearTimeout(celebrationTimer);
      celebrationTimer = null;
    }
  }

  function renderStoryPicker() {
    clearTimers();
    const vProg = countProgress(VILLAGE_KEY, ['frag_village', 'frag_workshop', 'frag_kitchen', 'frag_tower'], ['village', 'workshop', 'kitchen', 'clocktower']);
    const tProg = countProgress(TRAIN_KEY, ['train_seal_1', 'train_seal_2', 'train_seal_3', 'train_seal_4'], ['ticketbooth', 'boiler', 'cargo', 'locomotive']);

    host.innerHTML = `<div class="escape-wrap animate-pop" style="max-width:64rem;margin:0 auto;">
      <div style="text-align:center;margin-bottom:0.5rem;">
        <div style="font-size:0.82rem;font-weight:800;color:var(--text-accent-gold);margin-bottom:0.25rem;">
          ${lang === 'ar' ? '✨ اختار مغامرتك المفضلة ✨' : '✨ Pick Your Escape Adventure ✨'}
        </div>
        <h2 style="font-size:2rem;font-weight:800;margin:0;">
          ${lang === 'ar' ? 'غرفة الهروب السحرية — قصتين كاملتين!' : 'Christmas Escape Rooms — 2 Complete Stories!'}
        </h2>
        <p style="font-size:0.9rem;color:var(--text-muted);max-width:40rem;margin:0.5rem auto 0;">
          ${lang === 'ar'
            ? 'كل قصة فيها ٤ غرف أو عربات مقفولة بالترتيب! مع كل لغز بتحله بيتفتحلك الباب الجديد وتشوف كارد تشجيع.'
            : 'Each story features 4 strictly sequential sealed rooms! Solve puzzles step-by-step to celebrate and unlock each door.'}
        </p>
      </div>

      <div class="escape-story-grid">
        <button type="button" id="pick-village-story" class="story-cover-card story-gold">
          ${renderGameArtwork('escape-room', lang, true)}
          <div class="story-cover-body">
            <div class="story-cover-meta">
              <span style="color:var(--text-accent-gold);">${lang === 'ar' ? 'القصة ١ · ساعة القرية السحرية' : 'Story 1 · Village Magic Clock'}</span>
              <span class="font-mono-tabular" style="color:var(--text-accent-pine);">${vProg} / 4</span>
            </div>
            <h3 style="margin:0;font-size:1.3rem;font-weight:800;color:var(--text-primary);">
              ${lang === 'ar' ? 'مهمة إنقاذ ساعة الكريسماس' : 'Save the Village Magic Clock'}
            </h3>
            <p class="story-cover-desc">
              ${lang === 'ar'
                ? '١. ساحة القرية ← ٢. ورشة الروبوت Jingle ← ٣. مطبخ البسكوت ← ٤. برج الساعة'
                : '1. Village Square → 2. Toy Workshop → 3. Cookie Kitchen → 4. Clock Tower'}
            </p>
            <div class="progress-track"><div class="progress-fill" style="width:${(vProg / 4) * 100}%;background:#32BC89;"></div></div>
            <div class="btn btn-red" style="width:100%;margin-top:0.35rem;">${lang === 'ar' ? 'العب قصة القرية' : 'Play Village Story'}</div>
          </div>
        </button>

        <button type="button" id="pick-train-story" class="story-cover-card story-sky">
          ${renderGameArtwork('escape-train', lang, true)}
          <div class="story-cover-body">
            <div class="story-cover-meta">
              <span style="color:var(--text-accent-sky);">${lang === 'ar' ? 'القصة ٢ · القطار السريع' : 'Story 2 · North Pole Express'}</span>
              <span class="font-mono-tabular" style="color:var(--text-accent-gold);">${tProg} / 4</span>
            </div>
            <h3 style="margin:0;font-size:1.3rem;font-weight:800;color:var(--text-primary);">
              ${lang === 'ar' ? 'لغز قطار القطب الشمالي' : 'Mystery of the Polar Express'}
            </h3>
            <p class="story-cover-desc">
              ${lang === 'ar'
                ? '١. عربة التذاكر ← ٢. غلاية البخار ← ٣. شحنة الهدايا ← ٤. قمرة الشفق'
                : '1. Ticket Booth → 2. Steam Boiler → 3. Cargo Car → 4. Aurora Cab'}
            </p>
            <div class="progress-track"><div class="progress-fill" style="width:${(tProg / 4) * 100}%;background:#E4B254;"></div></div>
            <div class="btn btn-pine" style="width:100%;margin-top:0.35rem;">${lang === 'ar' ? 'العب قصة القطار' : 'Play Express Story'}</div>
          </div>
        </button>
      </div>
    </div>`;

    host.querySelector('#pick-village-story')?.addEventListener('click', () => {
      soundManager.playSfx('unlock');
      selectedStory = 'village';
      startVillageStory();
    });
    host.querySelector('#pick-train-story')?.addEventListener('click', () => {
      soundManager.playSfx('unlock');
      selectedStory = 'train';
      startTrainStory();
    });
  }

  /* ===========================================================
     STORY 1: VILLAGE CLOCK ESCAPE ROOM
     =========================================================== */
  function startVillageStory() {
    clearTimers();
    const ROOM_ORDER = ['village', 'workshop', 'kitchen', 'clocktower'];
    const ROOM_LABELS = {
      village: { ar: '١. ساحة القرية', en: '1. Village' },
      workshop: { ar: '٢. الورشة', en: '2. Workshop' },
      kitchen: { ar: '٣. المطبخ', en: '3. Kitchen' },
      clocktower: { ar: '٤. برج الساعة', en: '4. Clock Tower' },
    };

    function createFreshState() {
      return {
        phase: 'INTRO',
        location: 'village',
        viewMode: 'SCENE',
        inventory: [],
        solved: { village: false, workshop: false, kitchen: false, clocktower: false },
        unlocked: { village: true, workshop: false, kitchen: false, clocktower: false },
        elapsedSeconds: 0,
        hintsUsed: 0,
        wrongAttempts: 0,
        bulbs: ['red', 'red', 'red', 'red'],
        digits: [0, 0, 0],
        vaultUnlocked: false,
        toysSorted: { star: false, heart: false, gear: false },
        activeToy: 'star',
        cauldron: [],
        ovenTemp: 120,
        clockSlots: { '12': null, '3': null, '6': null, '9': null },
        gears: [90, 180, 270],
        clockHour: 6,
        clockMinute: 30,
      };
    }

    function loadState() {
      try {
        const raw = localStorage.getItem(VILLAGE_KEY);
        if (raw) return { ...createFreshState(), ...JSON.parse(raw) };
      } catch {
        // ignore
      }
      return createFreshState();
    }

    let state = loadState();
    let selectedItem = null;
    let activeModal = null; // null | 'gift_key' | 'lantern_poster' | 'lights' | 'blueprint' | 'machine' | 'sorter' | 'recipe' | 'oven_note' | 'jars' | 'kitchen' | 'plaque' | 'clock' | 'journal' | 'hint'
    let modalError = '';
    let celebrationStage = null;
    let hintLevel = 1;
    let toast = '';
    let dialogue = {
      speaker: 'snowy',
      expr: 'worried',
      text: lang === 'ar'
        ? 'أهلاً يا بطل! افتح صندوق الهدية الأحمر واقرأ ورقة عمود النور عشان تشغّل أنوار الشجرة!'
        : 'Welcome hero! Open the red Gift Box and check the Lantern Note to light the Village Tree!',
    };

    function save() {
      try {
        localStorage.setItem(VILLAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore
      }
    }

    function hasItem(id) {
      return state.inventory.includes(id);
    }

    function addItem(id) {
      if (!state.inventory.includes(id)) {
        state.inventory.push(id);
        save();
      }
    }

    function showToast(msg) {
      toast = msg;
      const el = host.querySelector('#esc-toast');
      if (el) {
        el.textContent = msg;
        el.classList.remove('hidden');
      }
      window.setTimeout(() => {
        if (toast === msg) {
          toast = '';
          host.querySelector('#esc-toast')?.classList.add('hidden');
        }
      }, 3000);
    }

    function setDialogue(speaker, expr, text) {
      dialogue = { speaker, expr, text };
    }

    function recordWrong(msg) {
      state.wrongAttempts += 1;
      modalError = msg;
      soundManager.playSfx('wrong');
      save();
      render();
      triggerShake(host.querySelector('#esc-modal-card'));
    }

    function advanceCelebration(stage) {
      if (celebrationTimer) {
        clearTimeout(celebrationTimer);
        celebrationTimer = null;
      }
      const cel = STAGE_CELEBRATIONS[stage];
      celebrationStage = null;
      state.unlocked[cel.nextLoc] = true;
      state.location = cel.nextLoc;
      state.viewMode = 'SCENE';
      activeModal = null;
      if (cel.nextLoc === 'workshop') {
        setDialogue('jingle', 'worried', lang === 'ar' ? 'يا بطل! خط الألعاب واقف، شوف المخطط والرف!' : 'Hero! The conveyor stopped — check the Workbench Blueprint and Shelf!');
      } else if (cel.nextLoc === 'kitchen') {
        setDialogue('santa', 'neutral', lang === 'ar' ? 'أهلاً بيك في المطبخ! اقرأ كتاب الوصفات وملاحظة الفرن!' : 'Welcome to the Bakery! Read the Recipe Book & Oven Note!');
      } else {
        setDialogue('snowy', 'determined', lang === 'ar' ? 'وصلنا برج الساعة! خد البلورة من الخزنة وركّب القطع الأربعة!' : 'We made it to the Clock Tower! Grab the Crystal and align the Clock!');
      }
      save();
      soundManager.playSfx('unlock');
      render();
    }

    function completeRoom(room) {
      state.solved[room] = true;
      activeModal = null;
      modalError = '';
      if (room === 'village') {
        addItem('frag_village');
        soundManager.playSfx('discover');
        celebrationStage = 'village';
        save();
        render();
        celebrationTimer = window.setTimeout(() => advanceCelebration('village'), 3600);
      } else if (room === 'workshop') {
        addItem('frag_workshop');
        soundManager.playSfx('discover');
        celebrationStage = 'workshop';
        save();
        render();
        celebrationTimer = window.setTimeout(() => advanceCelebration('workshop'), 3600);
      } else if (room === 'kitchen') {
        addItem('frag_kitchen');
        soundManager.playSfx('discover');
        celebrationStage = 'kitchen';
        save();
        render();
        celebrationTimer = window.setTimeout(() => advanceCelebration('kitchen'), 3600);
      } else if (room === 'clocktower') {
        soundManager.playSfx('victory');
        state.phase = 'VICTORY';
        save();
        const finalScore = Math.max(400, 1200 - state.elapsedSeconds - state.hintsUsed * 60 - state.wrongAttempts * 15);
        onFinishScore(finalScore, lang === 'ar' ? 'الوقت' : 'Clear Time', `${state.elapsedSeconds}s`, state.elapsedSeconds);
        render();
      }
    }

    function handleHotspot(id) {
      soundManager.playSfx('click');
      modalError = '';
      if (id === 'village_gift') {
        if (!hasItem('tree_brass_key')) {
          addItem('tree_brass_key');
          soundManager.playSfx('discover');
          showToast(lang === 'ar' ? '🗝️ لقيت مفتاح صندوق الشجرة!' : '🗝️ Found Brass Tree-Box Key!');
        }
        activeModal = 'gift_key';
      } else if (id === 'lantern_note' || id === 'garland_sign') {
        if (!hasItem('garland_note')) {
          addItem('garland_note');
          soundManager.playSfx('discover');
        }
        activeModal = 'lantern_poster';
      } else if (id === 'light_panel') {
        if (!hasItem('tree_brass_key')) {
          soundManager.playSfx('wrong');
          showToast(lang === 'ar' ? '🔒 اللوحة مقفولة! افتح صندوق الهدية الأحمر الأول!' : '🔒 Locked! Open the red Gift Box first!');
          setDialogue('snowy', 'worried', lang === 'ar' ? 'محتاجين المفتاح النحاسي من صندوق الهدية الأحمر!' : 'We need the Brass Key inside the red Gift Box!');
          render();
          return;
        }
        activeModal = 'lights';
      } else if (id === 'blueprint') {
        if (!hasItem('blueprint_note')) {
          addItem('blueprint_note');
          soundManager.playSfx('discover');
        }
        activeModal = 'blueprint';
      } else if (id === 'machine_panel') {
        activeModal = 'machine';
      } else if (id === 'toy_sorter') {
        if (!hasItem('jingle_battery')) {
          soundManager.playSfx('wrong');
          showToast(lang === 'ar' ? '⚡ شغّل بطارية Jingle من لوحة المكنة الأول!' : '⚡ Unlock Jingle’s Battery from Machine Panel first!');
          render();
          return;
        }
        activeModal = 'sorter';
      } else if (id === 'jingle_talk') {
        soundManager.playSfx('dialogue');
        setDialogue(
          'jingle',
          state.solved.workshop ? 'delighted' : 'determined',
          state.solved.workshop
            ? lang === 'ar'
              ? 'شكراً يا صديقي! الورشة بتشتغل والباب الجاي اتفتح!'
              : 'Beep boop! Workshop restored and the next door is open!'
            : lang === 'ar'
            ? 'عدّ الهدايا والنجوم والتروس على الرف، ودخّل الكود في لوحة المكنة!'
            : 'Count the red gifts, gold stars & gears on the wall shelf, then enter the code in the Machine Panel!'
        );
      } else if (id === 'recipe_book') {
        activeModal = 'recipe';
      } else if (id === 'oven_note') {
        if (!hasItem('secret_spice_note')) {
          addItem('secret_spice_note');
          soundManager.playSfx('discover');
        }
        activeModal = 'oven_note';
      } else if (id === 'jars_shelf') {
        activeModal = 'jars';
      } else if (id === 'mixing_bowl') {
        activeModal = 'kitchen';
      } else if (id === 'tower_alcove') {
        if (!hasItem('frag_tower')) {
          addItem('frag_tower');
          soundManager.playSfx('discover');
          showToast(lang === 'ar' ? '💎 لقيت القطعة الرابعة: بلورة البرج!' : '💎 Found Fragment 4: Tower Crystal!');
        }
        activeModal = 'plaque';
      } else if (id === 'clock_plaque') {
        activeModal = 'plaque';
      } else if (id === 'final_clock') {
        activeModal = 'clock';
      }
      render();
    }

    function renderModal() {
      if (!activeModal) return '';
      let title = '';
      let body = '';

      if (activeModal === 'gift_key') {
        title = lang === 'ar' ? 'صندوق الهدية النحاسي 🎁' : 'Festive Brass Gift Box 🎁';
        body = `<div style="display:flex;align-items:center;gap:1rem;">
          ${renderItemSymbolSvg('key', 54)}
          <p style="margin:0;font-size:0.9rem;font-weight:700;color:var(--text-primary);line-height:1.6;">
            ${lang === 'ar' ? 'ممتاز! لقيت المفتاح النحاسي! دلوقتي تقدر تفتح لوحة تحكم أنوار الشجرة.' : 'Awesome! You found the Brass Key! Now open the Tree Light Control Box.'}
          </p>
        </div>
        <button type="button" id="m-go-lights" class="btn btn-pine" style="width:100%;">${lang === 'ar' ? 'افتح لوحة الأنوار الآن ⚡' : 'Open Light Control Box ⚡'}</button>`;
      } else if (activeModal === 'lantern_poster') {
        title = lang === 'ar' ? 'بوستر ألوان الزينة 📜' : 'Garland Color Poster 📜';
        body = `<p style="font-size:0.88rem;font-weight:700;margin:0;">${ESCAPE_ITEMS.garland_note.desc[lang]}</p>
        <div style="display:flex;justify-content:center;gap:0.75rem;padding:0.85rem;border-radius:1rem;background:var(--bg-surface-2);">
          ${['#F4B942', '#D93848', '#48CAE4', '#19875E'].map((c, i) => `<div style="text-align:center;"><div style="width:2.5rem;height:2.5rem;border-radius:999px;background:${c};border:2px solid #FFF;"></div><div style="font-size:0.72rem;font-weight:800;margin-top:0.2rem;">${i + 1}</div></div>`).join('')}
        </div>`;
      } else if (activeModal === 'lights') {
        const colors = {
          gold: { hex: '#F4B942', ar: 'دهبي', en: 'Gold' },
          red: { hex: '#D93848', ar: 'أحمر', en: 'Red' },
          cyan: { hex: '#48CAE4', ar: 'لبني', en: 'Cyan' },
          green: { hex: '#19875E', ar: 'أخضر', en: 'Green' },
        };
        title = lang === 'ar' ? 'لوحة تحكم أنوار الشجرة 💡' : 'Village Tree Light Control Box 💡';
        body = `<p style="font-size:0.84rem;color:var(--text-muted);font-weight:700;margin:0;">
          ${lang === 'ar' ? 'اضغط على كل لمبة عشان تغير لونها، وظبط الترتيب زي بوستر الزينة!' : 'Click each bulb to cycle its color and match the Garland Poster!'}
        </p>
        ${modalError ? `<div class="status-banner status-err">${escapeHtml(modalError)}</div>` : ''}
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.6rem;">
          ${state.bulbs
            .map(
              (col, idx) => `<button type="button" data-cycle-bulb="${idx}" class="btn btn-surface" style="flex-direction:column;padding:0.75rem;">
                <span style="width:2.4rem;height:2.4rem;border-radius:999px;background:${colors[col].hex};border:2px solid #FFF;display:block;"></span>
                <span style="font-size:0.76rem;">${colors[col][lang]}</span>
              </button>`
            )
            .join('')}
        </div>
        <button type="button" id="m-check-bulbs" class="btn btn-red" style="width:100%;">${lang === 'ar' ? 'تشغيل الأنوار السحرية ✨' : 'Power Village Lights ✨'}</button>`;
      } else if (activeModal === 'blueprint') {
        title = lang === 'ar' ? 'مخطط عدّ الألعاب 📜' : 'Workbench Blueprint 📜';
        body = `<p style="font-size:0.9rem;font-weight:700;line-height:1.6;margin:0;">${ESCAPE_ITEMS.blueprint_note.desc[lang]}</p>
        <div class="status-banner status-warn">${lang === 'ar' ? 'بص على الرف فوق خط الإنتاج: ٣ هدايا حمرا · ١ نجمة · ٢ ترس' : 'Shelf count above conveyor: 3 Red Gifts · 1 Star · 2 Gears'}</div>`;
      } else if (activeModal === 'machine') {
        title = lang === 'ar' ? 'خزنة بطارية الروبوت Jingle 🔋' : 'Jingle’s Battery Vault 🔋';
        body = `<p style="font-size:0.84rem;color:var(--text-muted);font-weight:700;margin:0;">
          ${lang === 'ar' ? 'دخّل كود الـ ٣ أرقام حسب أشياء الرف (الهدايا الحمرا - النجمة - التروس):' : 'Enter the 3-digit shelf code (Red Gifts - Stars - Gears):'}
        </p>
        ${modalError ? `<div class="status-banner status-err">${escapeHtml(modalError)}</div>` : ''}
        <div style="display:flex;justify-content:center;gap:0.75rem;">
          ${state.digits
            .map(
              (d, i) => `<button type="button" data-digit="${i}" class="btn btn-surface font-mono-tabular" style="width:4rem;height:4.5rem;font-size:1.75rem;border:2px solid #E4B254;">${d}</button>`
            )
            .join('')}
        </div>
        <button type="button" id="m-check-vault" class="btn btn-pine" style="width:100%;">${lang === 'ar' ? 'فتح خزنة البطارية 🔓' : 'Unlock Battery Vault 🔓'}</button>`;
      } else if (activeModal === 'sorter') {
        const defs = [
          { k: 'star', label: { ar: 'نجمة دهبي ⭐', en: 'Gold Star ⭐' }, box: { ar: 'صندوق النجوم', en: 'Star Crate' } },
          { k: 'heart', label: { ar: 'هدية حمرا ❤️', en: 'Red Heart ❤️' }, box: { ar: 'صندوق القلوب', en: 'Heart Crate' } },
          { k: 'gear', label: { ar: 'ترس لبني ⚙️', en: 'Cyan Gear ⚙️' }, box: { ar: 'صندوق التروس', en: 'Gear Crate' } },
        ];
        title = lang === 'ar' ? 'صناديق فرز الألعاب 🎁' : 'Toy Conveyor Sorter 🎁';
        body = `<p style="font-size:0.84rem;color:var(--text-muted);font-weight:700;margin:0;">
          ${lang === 'ar' ? 'اختار اللعبة وبعدين اضغط على الصندوق المطابق لها:' : 'Select a toy below, then tap its matching crate:'}
        </p>
        ${modalError ? `<div class="status-banner status-err">${escapeHtml(modalError)}</div>` : ''}
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          ${defs
            .filter((d) => !state.toysSorted[d.k])
            .map(
              (d) => `<button type="button" data-pick-toy="${d.k}" class="btn ${state.activeToy === d.k ? 'btn-gold' : 'btn-surface'}" style="flex:1;">${d.label[lang]}</button>`
            )
            .join('')}
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.5rem;">
          ${defs
            .map(
              (d) => `<button type="button" data-drop-crate="${d.k}" class="btn ${state.toysSorted[d.k] ? 'btn-pine' : 'btn-red'}" style="padding:0.85rem 0.5rem;font-size:0.8rem;">
                ${state.toysSorted[d.k] ? '✓ ' : ''}${d.box[lang]}
              </button>`
            )
            .join('')}
        </div>`;
      } else if (activeModal === 'recipe' || activeModal === 'jars') {
        title = lang === 'ar' ? 'كتاب وصفات سانتا السحري 📖' : 'Santa’s Magic Recipe Book 📖';
        body = `<div class="status-banner status-warn" style="flex-direction:column;align-items:flex-start;text-align:start;line-height:1.7;">
          <div>١. ${lang === 'ar' ? 'عسل (Honey) 🍯' : '1. Golden Honey 🍯'}</div>
          <div>٢. ${lang === 'ar' ? 'زنجبيل (Ginger) 🫚' : '2. Fresh Ginger 🫚'}</div>
          <div>٣. ${lang === 'ar' ? 'قرفة (Cinnamon) 🤎' : '3. Cinnamon Spice 🤎'}</div>
          <div>٤. ${lang === 'ar' ? 'شوف الملاحظة الصفرا على الفرن!' : '4. Check the yellow note on the oven!'}</div>
        </div>`;
      } else if (activeModal === 'oven_note') {
        title = lang === 'ar' ? 'الملاحظة الصفرا على الفرن 📝' : 'Yellow Oven Note 📝';
        body = `<p style="font-size:0.95rem;font-weight:800;line-height:1.7;margin:0;">${ESCAPE_ITEMS.secret_spice_note.desc[lang]}</p>`;
      } else if (activeModal === 'kitchen') {
        const ingList = [
          { k: 'honey', ar: 'عسل 🍯', en: 'Honey 🍯' },
          { k: 'ginger', ar: 'زنجبيل 🫚', en: 'Ginger 🫚' },
          { k: 'cinnamon', ar: 'قرفة 🤎', en: 'Cinnamon 🤎' },
          { k: 'anise', ar: 'يانسون نجمي ⭐', en: 'Star Anise ⭐' },
          { k: 'pepper', ar: 'فلفل أسود 🌶️', en: 'Black Pepper 🌶️' },
        ];
        title = lang === 'ar' ? 'طبق العجن والفرن السحري 🍪' : 'Mixing Bowl & Magic Oven 🍪';
        body = `<p style="font-size:0.82rem;color:var(--text-muted);font-weight:700;margin:0;">
          ${lang === 'ar' ? 'حط المكونات الـ ٤ بالترتيب الصح واضبط حرارة الفرن:' : 'Add the 4 spices in order and set the oven dial:'}
        </p>
        ${modalError ? `<div class="status-banner status-err">${escapeHtml(modalError)}</div>` : ''}
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          ${ingList
            .map(
              (ing) => `<button type="button" data-add-ing="${ing.k}" class="btn ${state.cauldron.includes(ing.k) ? 'btn-pine' : 'btn-surface'}" style="font-size:0.78rem;padding:0.45rem 0.7rem;">${ing[lang]}</button>`
            )
            .join('')}
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;padding:0.6rem 0.85rem;border-radius:0.75rem;background:var(--bg-surface-2);">
          <span style="font-size:0.8rem;font-weight:800;">${lang === 'ar' ? 'المختار:' : 'In Bowl:'} ${state.cauldron.length} / 4</span>
          <button type="button" id="m-clear-bowl" class="btn btn-surface" style="padding:0.3rem 0.65rem;font-size:0.74rem;">${lang === 'ar' ? 'تفريغ' : 'Clear'}</button>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;padding:0.7rem 0.85rem;border-radius:0.75rem;background:var(--bg-surface-2);">
          <span style="font-size:0.85rem;font-weight:800;">${lang === 'ar' ? 'حرارة الفرن:' : 'Oven Temp:'} <strong class="font-mono-tabular" style="color:var(--text-accent-gold);">${state.ovenTemp}°</strong></span>
          <div style="display:flex;gap:0.4rem;">
            ${[120, 150, 180, 220]
              .map(
                (t) => `<button type="button" data-oven-temp="${t}" class="btn ${state.ovenTemp === t ? 'btn-gold' : 'btn-surface'}" style="padding:0.35rem 0.65rem;font-size:0.78rem;">${t}°</button>`
              )
              .join('')}
          </div>
        </div>
        <button type="button" id="m-bake-cookies" class="btn btn-red" style="width:100%;">${lang === 'ar' ? 'اخبز البسكوت السحري 🍪' : 'Bake Magic Cookies 🍪'}</button>`;
      } else if (activeModal === 'plaque') {
        title = lang === 'ar' ? 'اللوحة النحاسية السحرية 📜' : 'Brass Clock Plaque 📜';
        body = `<div class="status-banner status-warn" style="flex-direction:column;gap:0.35rem;text-align:start;align-items:flex-start;">
          <div>⏰ XII (12) = ${lang === 'ar' ? 'نجمة القرية' : 'Village Star'}</div>
          <div>⏰ III (3) = ${lang === 'ar' ? 'ترس الورشة' : 'Workshop Gear'}</div>
          <div>⏰ VI (6) = ${lang === 'ar' ? 'قلب المطبخ' : 'Kitchen Heart'}</div>
          <div>⏰ IX (9) = ${lang === 'ar' ? 'بلورة البرج' : 'Tower Crystal'}</div>
          <div style="margin-top:0.25rem;">⚙️ ${lang === 'ar' ? 'وجّه التروس التلاتة لفوق ⬆️ واضبط الساعة ١٢:٠٠!' : 'Point all 3 gears UP ⬆️ and set Clock to 12:00!'}</div>
        </div>`;
      } else if (activeModal === 'clock') {
        const slotKeys = ['12', '3', '6', '9'];
        title = lang === 'ar' ? 'لوحة الساعة السحرية الكبرى 🕰️' : 'Master Christmas Clock Panel 🕰️';
        body = `${modalError ? `<div class="status-banner status-err">${escapeHtml(modalError)}</div>` : ''}
        <div style="font-size:0.78rem;font-weight:800;color:var(--text-accent-gold);">${lang === 'ar' ? '١. اختار قطعة من الأسفل واضغط على ساعتها الصح:' : '1. Pick a fragment below then tap its clock socket:'}</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.4rem;">
          ${['frag_village', 'frag_workshop', 'frag_kitchen', 'frag_tower']
            .map((fid) =>
              hasItem(fid)
                ? `<button type="button" data-sel-frag="${fid}" class="btn ${selectedItem === fid ? 'btn-gold' : 'btn-surface'}" style="font-size:0.75rem;padding:0.4rem 0.65rem;">${escapeHtml(ESCAPE_ITEMS[fid].name[lang])}</button>`
                : ''
            )
            .join('')}
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.45rem;">
          ${slotKeys
            .map((sk) => {
              const placed = state.clockSlots[sk];
              return `<button type="button" data-clock-slot="${sk}" class="btn ${placed ? 'btn-pine' : 'btn-surface'}" style="flex-direction:column;padding:0.55rem 0.3rem;font-size:0.72rem;">
                <span>${sk}:00</span>
                <span>${placed ? ESCAPE_ITEMS[placed].name[lang].split(':')[0] : '---'}</span>
              </button>`;
            })
            .join('')}
        </div>
        <div style="font-size:0.78rem;font-weight:800;color:var(--text-accent-sky);">${lang === 'ar' ? '٢. لف التروس التلاتة لحد ما تشاور لفوق (0° ⬆️):' : '2. Rotate all 3 brass gears until pointing UP (0° ⬆️):'}</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.5rem;">
          ${state.gears
            .map(
              (deg, idx) => `<button type="button" data-rot-gear="${idx}" class="btn ${deg === 0 ? 'btn-pine' : 'btn-surface'}" style="flex-direction:column;">
                <span style="display:inline-block;font-size:1.3rem;transform:rotate(${deg}deg);">⬆️</span>
                <span class="font-mono-tabular" style="font-size:0.74rem;">${deg}°</span>
              </button>`
            )
            .join('')}
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;padding:0.65rem 0.85rem;border-radius:0.75rem;background:var(--bg-surface-2);">
          <span style="font-weight:800;">${lang === 'ar' ? 'الوقت:' : 'Time:'} <span class="font-mono-tabular" style="color:var(--text-accent-gold);">${String(state.clockHour).padStart(2, '0')}:${String(state.clockMinute).padStart(2, '0')}</span></span>
          <div style="display:flex;gap:0.4rem;">
            <button type="button" id="m-clk-h" class="btn btn-surface" style="padding:0.35rem 0.7rem;font-size:0.78rem;">+1 ${lang === 'ar' ? 'ساعة' : 'Hr'}</button>
            <button type="button" id="m-clk-m" class="btn btn-surface" style="padding:0.35rem 0.7rem;font-size:0.78rem;">+30 ${lang === 'ar' ? 'د' : 'm'}</button>
          </div>
        </div>
        <button type="button" id="m-activate-clock" class="btn btn-red" style="width:100%;">${lang === 'ar' ? 'تشغيل ساعة الكريسماس الكبرى 🕰️✨' : 'Activate Magical Christmas Clock 🕰️✨'}</button>`;
      } else if (activeModal === 'journal') {
        title = ESCAPE_TEXT.journal[lang];
        body = `<div style="display:flex;flex-direction:column;gap:0.6rem;">
          ${ROOM_ORDER.map((r) => `<div style="padding:0.7rem;border-radius:0.75rem;background:var(--bg-surface-2);display:flex;justify-content:space-between;font-weight:800;font-size:0.85rem;">
            <span>${ROOM_LABELS[r][lang]}</span>
            <span style="color:${state.solved[r] ? '#32BC89' : state.unlocked[r] ? '#E4B254' : 'var(--text-muted)'};">
              ${state.solved[r] ? '✓' : state.unlocked[r] ? (lang === 'ar' ? 'مفتوحة الآن' : 'Unlocked') : '🔒'}
            </span>
          </div>`).join('')}
        </div>`;
      } else if (activeModal === 'hint') {
        const hObj = LOCATION_HINTS[state.location];
        title = lang === 'ar' ? 'مساعدة الدليل 💡' : 'Guide Hint 💡';
        body = `<div class="status-banner status-warn" style="text-align:start;line-height:1.6;">
          ${escapeHtml(hintLevel === 1 ? hObj.h1[lang] : hintLevel === 2 ? hObj.h2[lang] : hObj.h3[lang])}
        </div>
        <div style="display:flex;gap:0.5rem;">
          <button type="button" id="m-more-hint" class="btn btn-gold" style="flex:1;">${lang === 'ar' ? 'مساعدة أوضح' : 'Stronger Hint'}</button>
        </div>`;
      }

      return `<div class="modal-backdrop" id="esc-modal-bg">
        <div class="modal-card animate-pop" id="esc-modal-card" style="max-width:32rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h3 style="margin:0;font-size:1.2rem;font-weight:800;">${escapeHtml(title)}</h3>
            <button type="button" id="esc-close-modal" class="btn btn-surface" style="padding:0.4rem;">${svgIcon('x', 16)}</button>
          </div>
          ${body}
        </div>
      </div>`;
    }

    function wireModalEvents() {
      host.querySelector('#esc-close-modal')?.addEventListener('click', () => {
        activeModal = null;
        render();
      });
      host.querySelector('#esc-modal-bg')?.addEventListener('click', (e) => {
        if (e.target.id === 'esc-modal-bg') {
          activeModal = null;
          render();
        }
      });

      host.querySelector('#m-go-lights')?.addEventListener('click', () => {
        activeModal = 'lights';
        render();
      });

      host.querySelectorAll('[data-cycle-bulb]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundManager.playSfx('tick');
          const idx = Number(btn.getAttribute('data-cycle-bulb'));
          const order = ['red', 'gold', 'cyan', 'green'];
          state.bulbs[idx] = order[(order.indexOf(state.bulbs[idx]) + 1) % order.length];
          save();
          render();
        });
      });

      host.querySelector('#m-check-bulbs')?.addEventListener('click', () => {
        if (state.bulbs.join(',') === 'gold,red,cyan,green') {
          completeRoom('village');
        } else {
          recordWrong(lang === 'ar' ? '❌ الترتيب غلط! افتكر البوستر: دهبي ← أحمر ← لبني ← أخضر.' : '❌ Wrong order! Check the poster: Gold → Red → Cyan → Green.');
        }
      });

      host.querySelectorAll('[data-digit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundManager.playSfx('tick');
          const idx = Number(btn.getAttribute('data-digit'));
          state.digits[idx] = (state.digits[idx] + 1) % 10;
          save();
          render();
        });
      });

      host.querySelector('#m-check-vault')?.addEventListener('click', () => {
        if (state.digits.join('-') === '3-1-2') {
          state.vaultUnlocked = true;
          addItem('jingle_battery');
          soundManager.playSfx('unlock');
          activeModal = 'sorter';
          modalError = '';
          showToast(lang === 'ar' ? '🔋 شغّلنا بطارية Jingle! دلوقتي فرّز الألعاب!' : '🔋 Jingle Battery Unlocked! Now sort the toys!');
          save();
          render();
        } else {
          recordWrong(lang === 'ar' ? '❌ الكود غلط! عدّ أشياء الرف: ٣ هدايا، ١ نجمة، ٢ ترس.' : '❌ Wrong code! Count the shelf items: 3 Gifts, 1 Star, 2 Gears.');
        }
      });

      host.querySelectorAll('[data-pick-toy]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.activeToy = btn.getAttribute('data-pick-toy');
          soundManager.playSfx('click');
          render();
        });
      });

      host.querySelectorAll('[data-drop-crate]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const crate = btn.getAttribute('data-drop-crate');
          if (state.activeToy === crate) {
            state.toysSorted[crate] = true;
            soundManager.playSfx('correct');
            modalError = '';
            const next = ['star', 'heart', 'gear'].find((k) => !state.toysSorted[k]);
            if (next) state.activeToy = next;
            save();
            if (state.toysSorted.star && state.toysSorted.heart && state.toysSorted.gear) {
              completeRoom('workshop');
              return;
            }
            render();
          } else {
            recordWrong(lang === 'ar' ? '❌ مش ده الصندوق المطابق للعبة المختارة!' : '❌ That crate does not match the selected toy!');
          }
        });
      });

      host.querySelectorAll('[data-add-ing]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const k = btn.getAttribute('data-add-ing');
          if (!state.cauldron.includes(k) && state.cauldron.length < 4) {
            state.cauldron.push(k);
            soundManager.playSfx('tick');
            save();
            render();
          }
        });
      });

      host.querySelector('#m-clear-bowl')?.addEventListener('click', () => {
        state.cauldron = [];
        modalError = '';
        save();
        render();
      });

      host.querySelectorAll('[data-oven-temp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.ovenTemp = Number(btn.getAttribute('data-oven-temp'));
          soundManager.playSfx('tick');
          save();
          render();
        });
      });

      host.querySelector('#m-bake-cookies')?.addEventListener('click', () => {
        if (state.cauldron.join(',') === 'honey,ginger,cinnamon,anise' && state.ovenTemp === 180) {
          completeRoom('kitchen');
        } else {
          state.cauldron = [];
          recordWrong(lang === 'ar' ? '❌ راجع الترتيب (عسل ← زنجبيل ← قرفة ← يانسون نجمي) وحرارة الفرن ١٨٠°!' : '❌ Check order (Honey → Ginger → Cinnamon → Star Anise) and 180° oven!');
        }
      });

      host.querySelectorAll('[data-sel-frag]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedItem = btn.getAttribute('data-sel-frag');
          soundManager.playSfx('click');
          render();
        });
      });

      host.querySelectorAll('[data-clock-slot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sk = btn.getAttribute('data-clock-slot');
          if (!selectedItem || !['frag_village', 'frag_workshop', 'frag_kitchen', 'frag_tower'].includes(selectedItem)) {
            modalError = lang === 'ar' ? 'اختار قطعة من الـ ٤ قطع الأول ثم اضغط على مكانها في الساعة!' : 'Pick one of the 4 fragments first, then tap its clock position!';
            render();
            return;
          }
          state.clockSlots[sk] = selectedItem;
          soundManager.playSfx('tick');
          modalError = '';
          save();
          render();
        });
      });

      host.querySelectorAll('[data-rot-gear]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-rot-gear'));
          state.gears[i] = (state.gears[i] + 90) % 360;
          soundManager.playSfx('tick');
          save();
          render();
        });
      });

      host.querySelector('#m-clk-h')?.addEventListener('click', () => {
        state.clockHour = (state.clockHour % 12) + 1;
        soundManager.playSfx('tick');
        save();
        render();
      });

      host.querySelector('#m-clk-m')?.addEventListener('click', () => {
        state.clockMinute = state.clockMinute === 0 ? 30 : 0;
        soundManager.playSfx('tick');
        save();
        render();
      });

      host.querySelector('#m-activate-clock')?.addEventListener('click', () => {
        const slotsOk =
          state.clockSlots['12'] === 'frag_village' &&
          state.clockSlots['3'] === 'frag_workshop' &&
          state.clockSlots['6'] === 'frag_kitchen' &&
          state.clockSlots['9'] === 'frag_tower';
        const gearsOk = state.gears.every((g) => g === 0);
        const timeOk = state.clockHour === 12 && state.clockMinute === 0;
        if (slotsOk && gearsOk && timeOk) {
          completeRoom('clocktower');
        } else {
          recordWrong(
            lang === 'ar'
              ? '❌ تأكد من القطع (١٢ نجمة، ٣ ترس، ٦ قلب، ٩ بلورة)، وكل التروس لفوق ⬆️، والساعة ١٢:٠٠!'
              : '❌ Check sockets (12=Star, 3=Gear, 6=Heart, 9=Crystal), all gears UP ⬆️, and Time 12:00!'
          );
        }
      });

      host.querySelector('#m-more-hint')?.addEventListener('click', () => {
        hintLevel = Math.min(3, hintLevel + 1);
        state.hintsUsed += 1;
        save();
        render();
      });
    }

    function render() {
      if (state.phase === 'INTRO') {
        host.innerHTML = `<div class="surface-card animate-pop" style="max-width:46rem;margin:0 auto;text-align:center;display:flex;flex-direction:column;gap:1.25rem;align-items:center;">
          <div style="display:flex;gap:0.75rem;justify-content:center;align-items:center;">
            ${renderSnowyCharacter('worried', 96, 'animate-float')}
            ${renderSantaCharacter('determined', 108)}
            ${renderJingleCharacter('neutral', 94, 'animate-float')}
          </div>
          <h2 style="font-size:2rem;font-weight:800;margin:0;">${ESCAPE_TEXT.title[lang]}</h2>
          <p style="font-size:0.95rem;color:var(--text-muted);font-weight:700;line-height:1.65;margin:0;">${ESCAPE_TEXT.introQuote[lang]}</p>
          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;justify-content:center;">
            <button type="button" id="v-start-btn" class="btn btn-red" style="padding:0.9rem 1.75rem;font-size:1.05rem;">${ESCAPE_TEXT.joinTeam[lang]}</button>
            <button type="button" id="v-change-story" class="btn btn-surface">${lang === 'ar' ? 'تغيير القصة' : 'Switch Story'}</button>
          </div>
        </div>`;

        host.querySelector('#v-start-btn')?.addEventListener('click', () => {
          soundManager.playSfx('unlock');
          state.phase = 'PLAYING';
          save();
          startClock();
          render();
        });
        host.querySelector('#v-change-story')?.addEventListener('click', renderStoryPicker);
        return;
      }

      if (state.phase === 'VICTORY') {
        host.innerHTML = `<div class="surface-card animate-pop" style="max-width:46rem;margin:0 auto;text-align:center;display:flex;flex-direction:column;gap:1.25rem;align-items:center;border:2px solid #E4B254;">
          <div style="display:flex;gap:1rem;justify-content:center;">
            ${renderSnowyCharacter('delighted', 100, 'animate-bounce-joy')}
            ${renderSantaCharacter('delighted', 112)}
            ${renderJingleCharacter('delighted', 98, 'animate-bounce-joy')}
          </div>
          <h2 style="font-size:2.2rem;font-weight:800;color:var(--text-accent-gold);margin:0;">${ESCAPE_TEXT.savedTitle[lang]}</h2>
          <p style="font-size:0.95rem;color:var(--text-muted);font-weight:700;line-height:1.6;margin:0;">${ESCAPE_TEXT.savedSub[lang]}</p>
          <div style="width:100%;padding:1.25rem;border-radius:1rem;background:var(--bg-surface-2);border:1px solid #E4B254;">
            <div style="font-size:0.78rem;font-weight:800;color:var(--text-accent-gold);">${ESCAPE_TEXT.certificateTitle[lang]}</div>
            <div style="font-size:0.85rem;color:var(--text-muted);margin-top:0.25rem;">${ESCAPE_TEXT.awardedTo[lang]}</div>
            <div style="font-size:1.75rem;font-weight:800;margin-top:0.2rem;">${escapeHtml(playerName)}</div>
            <div class="font-mono-tabular" style="font-size:0.85rem;color:var(--text-accent-pine);margin-top:0.35rem;">
              ${lang === 'ar' ? 'الوقت:' : 'Time:'} ${state.elapsedSeconds}s
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;justify-content:center;">
            <button type="button" id="v-replay" class="btn btn-red">${lang === 'ar' ? 'العب القصة تاني' : 'Replay Story'}</button>
            <button type="button" id="v-stories" class="btn btn-pine">${lang === 'ar' ? 'اختار قصة تانية' : 'Choose Other Story'}</button>
            <button type="button" id="v-back" class="btn btn-surface">${lang === 'ar' ? 'الأركيد' : 'Arcade'}</button>
          </div>
        </div>`;

        host.querySelector('#v-replay')?.addEventListener('click', () => {
          localStorage.removeItem(VILLAGE_KEY);
          startVillageStory();
        });
        host.querySelector('#v-stories')?.addEventListener('click', renderStoryPicker);
        host.querySelector('#v-back')?.addEventListener('click', onBackToArcade);
        return;
      }

      const dialogueAvatar =
        dialogue.speaker === 'santa'
          ? renderSantaCharacter(dialogue.expr, 68)
          : dialogue.speaker === 'jingle'
          ? renderJingleCharacter(dialogue.expr, 68)
          : renderSnowyCharacter(dialogue.expr, 68);

      host.innerHTML = `<div class="escape-wrap">
        <div class="escape-stepper">
          <div class="escape-rooms-bar">
            ${ROOM_ORDER.map((r) => {
              const cls = state.location === r && state.viewMode === 'SCENE' ? 'current' : state.solved[r] ? 'solved' : !state.unlocked[r] ? 'locked' : '';
              return `<button type="button" data-nav-room="${r}" class="room-tab ${cls}">
                <span>${state.solved[r] ? '✓' : !state.unlocked[r] ? '🔒' : '✨'}</span>
                <span>${ROOM_LABELS[r][lang]}</span>
              </button>`;
            }).join('')}
          </div>
          <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
            <button type="button" id="esc-map-btn" class="btn btn-surface" style="padding:0.45rem 0.75rem;font-size:0.78rem;">${ESCAPE_TEXT.villageMap[lang]}</button>
            <button type="button" id="esc-journal-btn" class="btn btn-surface" style="padding:0.45rem 0.75rem;font-size:0.78rem;">${svgIcon('bookOpen', 14)} ${ESCAPE_TEXT.journal[lang]}</button>
            <button type="button" id="esc-hint-btn" class="btn btn-gold" style="padding:0.45rem 0.75rem;font-size:0.78rem;">${svgIcon('helpCircle', 14)} ${ESCAPE_TEXT.needHint[lang]}</button>
            <button type="button" id="esc-stories-btn" class="btn btn-surface" style="padding:0.45rem 0.75rem;font-size:0.78rem;">${lang === 'ar' ? 'القصص' : 'Stories'}</button>
          </div>
        </div>

        <div id="esc-toast" class="status-banner status-ok ${toast ? '' : 'hidden'}">${escapeHtml(toast)}</div>

        <div class="escape-main-grid">
          <div>
            ${
              state.viewMode === 'MAP'
                ? renderVillageAdventureMap(lang, state.unlocked, state.solved)
                : renderLocationScene(state.location, lang, state.solved[state.location], hasItem)
            }
          </div>
          <div class="escape-side">
            <div class="dialogue-box">
              <div style="flex-shrink:0;">${dialogueAvatar}</div>
              <p style="margin:0;font-size:0.86rem;font-weight:700;line-height:1.55;">${escapeHtml(dialogue.text)}</p>
            </div>
            <div class="surface-card" style="padding:1rem;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.65rem;">
                <span style="font-weight:800;font-size:0.88rem;color:var(--text-accent-gold);">${svgIcon('backpack', 15)} ${ESCAPE_TEXT.clueBag[lang]}</span>
                <span class="font-mono-tabular" style="font-size:0.76rem;color:var(--text-muted);">${state.inventory.length}</span>
              </div>
              <div class="inventory-grid">
                ${
                  state.inventory.length === 0
                    ? `<div style="grid-column:1/-1;font-size:0.8rem;color:var(--text-muted);text-align:center;padding:1rem 0;">${lang === 'ar' ? 'لسه فاضية! اضغط على الأشياء اللامعة.' : 'Empty! Click glowing objects.'}</div>`
                    : state.inventory
                        .map((id) => {
                          const item = ESCAPE_ITEMS[id];
                          if (!item) return '';
                          return `<button type="button" data-inv-item="${id}" class="inv-item-btn ${selectedItem === id ? 'selected' : ''}" title="${escapeHtml(item.desc[lang])}">
                            ${renderItemSymbolSvg(item.symbol, 30)}
                            <span>${escapeHtml(item.name[lang])}</span>
                          </button>`;
                        })
                        .join('')
                }
              </div>
            </div>
          </div>
        </div>
        ${
          celebrationStage
            ? `<div class="modal-backdrop">
                <div class="modal-card animate-pop" style="max-width:29rem;text-align:center;border:2px solid #E4B254;">
                  ${renderSnowyCharacter('delighted', 88, 'animate-bounce-joy')}
                  <h3 style="margin:0;font-size:1.5rem;font-weight:800;color:var(--text-accent-gold);">${escapeHtml(STAGE_CELEBRATIONS[celebrationStage].title[lang])}</h3>
                  <p style="margin:0;font-size:0.9rem;color:var(--text-muted);font-weight:700;">${escapeHtml(STAGE_CELEBRATIONS[celebrationStage].praise[lang])}</p>
                  <div class="status-banner status-ok">${escapeHtml(STAGE_CELEBRATIONS[celebrationStage].nextPreview[lang])}</div>
                  <div class="celebration-progress-track"><div class="celebration-progress-bar"></div></div>
                  <button type="button" id="esc-cel-next" class="btn btn-pine" style="width:100%;">${lang === 'ar' ? 'ادخل المرحلة التالية الآن ➔' : 'Enter Next Room Now ➔'}</button>
                </div>
              </div>`
            : ''
        }
        ${renderModal()}
      </div>`;

      host.querySelectorAll('[data-nav-room]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const r = btn.getAttribute('data-nav-room');
          if (!state.unlocked[r]) {
            soundManager.playSfx('wrong');
            showToast(lang === 'ar' ? '🔒 هذه الغرفة مقفولة! حل المرحلة الحالية أولاً.' : '🔒 Room locked! Solve the current chamber first.');
            return;
          }
          soundManager.playSfx('click');
          state.location = r;
          state.viewMode = 'SCENE';
          save();
          render();
        });
      });

      host.querySelectorAll('[data-map-loc]').forEach((el) => {
        el.addEventListener('click', () => {
          const r = el.getAttribute('data-map-loc');
          if (!state.unlocked[r]) {
            soundManager.playSfx('wrong');
            showToast(lang === 'ar' ? '🔒 مقفولة! خلّص اللي قبلها.' : '🔒 Locked! Clear previous stage.');
            return;
          }
          state.location = r;
          state.viewMode = 'SCENE';
          save();
          render();
        });
      });

      host.querySelectorAll('[data-hotspot]').forEach((el) => {
        const id = el.getAttribute('data-hotspot');
        el.addEventListener('click', () => handleHotspot(id));
        const lbl = lang === 'ar' ? el.getAttribute('data-label-ar') : el.getAttribute('data-label-en');
        if (lbl) {
          el.addEventListener('mouseenter', () => {
            const b = host.querySelector('#scene-hover-badge');
            if (b) {
              b.textContent = lbl;
              b.classList.remove('hidden');
            }
          });
          el.addEventListener('mouseleave', () => {
            host.querySelector('#scene-hover-badge')?.classList.add('hidden');
          });
        }
      });

      host.querySelectorAll('[data-inv-item]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-inv-item');
          selectedItem = selectedItem === id ? null : id;
          const item = ESCAPE_ITEMS[id];
          if (item) showToast(item.desc[lang]);
          render();
        });
      });

      host.querySelector('#esc-map-btn')?.addEventListener('click', () => {
        soundManager.playSfx('click');
        state.viewMode = state.viewMode === 'MAP' ? 'SCENE' : 'MAP';
        render();
      });
      host.querySelector('#esc-journal-btn')?.addEventListener('click', () => {
        activeModal = 'journal';
        render();
      });
      host.querySelector('#esc-hint-btn')?.addEventListener('click', () => {
        hintLevel = 1;
        state.hintsUsed += 1;
        save();
        activeModal = 'hint';
        render();
      });
      host.querySelector('#esc-stories-btn')?.addEventListener('click', renderStoryPicker);
      host.querySelector('#esc-cel-next')?.addEventListener('click', () => advanceCelebration(celebrationStage));
      wireModalEvents();
    }

    function startClock() {
      if (timerId) clearInterval(timerId);
      timerId = window.setInterval(() => {
        if (state.phase === 'PLAYING') {
          state.elapsedSeconds += 1;
          save();
        }
      }, 1000);
    }

    if (state.phase === 'PLAYING') startClock();
    render();
  }

  /* ===========================================================
     STORY 2: NORTH POLE EXPRESS ESCAPE ROOM
     =========================================================== */
  function startTrainStory() {
    clearTimers();
    const CABINS = ['ticketbooth', 'boiler', 'cargo', 'locomotive'];
    const CABIN_LABELS = {
      ticketbooth: { ar: '١. عربة التذاكر', en: '1. Ticket Booth' },
      boiler: { ar: '٢. عربة البخار', en: '2. Steam Boiler' },
      cargo: { ar: '٣. شحنة الهدايا', en: '3. Cargo Car' },
      locomotive: { ar: '٤. قمرة القيادة', en: '4. Aurora Cab' },
    };

    function freshTrain() {
      return {
        phase: 'INTRO',
        cabin: 'ticketbooth',
        viewMode: 'SCENE',
        inventory: [],
        solved: { ticketbooth: false, boiler: false, cargo: false, locomotive: false },
        unlocked: { ticketbooth: true, boiler: false, cargo: false, locomotive: false },
        elapsedSeconds: 0,
        hintsUsed: 0,
        wrongAttempts: 0,
        lamps: ['gold', 'red', 'green', 'blue'],
        coalDigits: [0, 0, 0],
        coalOpen: false,
        steamLevers: [],
        activeParcel: 'watch',
        cargoSorted: { watch: false, train: false, star: false },
        heaterTemp: 40,
        sealSlots: { '1': null, '2': null, '3': null, '4': null },
        switches: [90, 180, 270],
        throttle: 25,
      };
    }

    function loadTrain() {
      try {
        const raw = localStorage.getItem(TRAIN_KEY);
        if (raw) return { ...freshTrain(), ...JSON.parse(raw) };
      } catch {
        // ignore
      }
      return freshTrain();
    }

    let st = loadTrain();
    let selSeal = null;
    let modal = null;
    let modalErr = '';
    let celStage = null;
    let hintLvl = 1;
    let toast = '';
    let dlg = {
      speaker: 'santa',
      expr: 'worried',
      text: lang === 'ar' ? 'يا بطل! قطار القطب الشمالي واقف! افتح الشنطة الحمرا واقرأ جدول الرحلات!' : 'Hero! Open the Red Luggage Trunk and inspect the Departure Board!',
    };

    function save() {
      try {
        localStorage.setItem(TRAIN_KEY, JSON.stringify(st));
      } catch {
        // ignore
      }
    }
    const has = (id) => st.inventory.includes(id);
    const add = (id) => {
      if (!st.inventory.includes(id)) {
        st.inventory.push(id);
        save();
      }
    };

    function showToast(m) {
      toast = m;
      const el = host.querySelector('#tr-toast');
      if (el) {
        el.textContent = m;
        el.classList.remove('hidden');
      }
      window.setTimeout(() => {
        if (toast === m) {
          toast = '';
          host.querySelector('#tr-toast')?.classList.add('hidden');
        }
      }, 3000);
    }

    function wrong(msg) {
      st.wrongAttempts += 1;
      modalErr = msg;
      soundManager.playSfx('wrong');
      save();
      render();
      triggerShake(host.querySelector('#tr-modal-card'));
    }

    function advanceCel(stage) {
      if (celebrationTimer) {
        clearTimeout(celebrationTimer);
        celebrationTimer = null;
      }
      const c = TRAIN_CELEBRATIONS[stage];
      celStage = null;
      st.unlocked[c.nextCabin] = true;
      st.cabin = c.nextCabin;
      st.viewMode = 'SCENE';
      modal = null;
      dlg = {
        speaker: c.nextCabin === 'boiler' ? 'jingle' : 'snowy',
        expr: 'determined',
        text: c.nextPreview[lang],
      };
      soundManager.playSfx('unlock');
      save();
      render();
    }

    function solveCabin(cab) {
      st.solved[cab] = true;
      modal = null;
      modalErr = '';
      if (cab === 'ticketbooth') add('train_seal_1');
      if (cab === 'boiler') add('train_seal_2');
      if (cab === 'cargo') add('train_seal_3');
      if (cab !== 'locomotive') {
        soundManager.playSfx('discover');
        celStage = cab;
        save();
        render();
        celebrationTimer = window.setTimeout(() => advanceCel(cab), 3600);
      } else {
        soundManager.playSfx('victory');
        st.phase = 'VICTORY';
        save();
        const sc = Math.max(450, 1300 - st.elapsedSeconds - st.hintsUsed * 60 - st.wrongAttempts * 15);
        onFinishScore(sc, lang === 'ar' ? 'القطار السريع' : 'Express Clear', `${st.elapsedSeconds}s`, st.elapsedSeconds);
        render();
      }
    }

    function handleInteract(id) {
      soundManager.playSfx('click');
      modalErr = '';
      if (id === 'luggage_trunk') {
        if (!has('conductor_whistle')) {
          add('conductor_whistle');
          soundManager.playSfx('discover');
          showToast(lang === 'ar' ? '📯 لقيت صافرة الكمسري!' : '📯 Found Conductor Whistle!');
        }
        modal = 'whistle';
      } else if (id === 'schedule_board') {
        if (!has('schedule_note')) add('schedule_note');
        modal = 'schedule';
      } else if (id === 'signal_panel') {
        if (!has('conductor_whistle')) {
          soundManager.playSfx('wrong');
          showToast(lang === 'ar' ? '🔒 افتح شنطة السفر الحمرا الأول!' : '🔒 Open Red Trunk first!');
          render();
          return;
        }
        modal = 'signals';
      } else if (id === 'boiler_blueprint') {
        if (!has('boiler_blueprint')) add('boiler_blueprint');
        modal = 'blueprint';
      } else if (id === 'steam_console') {
        modal = 'boiler_modal';
      } else if (id === 'cargo_manifest') {
        if (!has('cargo_manifest')) add('cargo_manifest');
        modal = 'manifest';
      } else if (id === 'cargo_sorter') {
        modal = 'sorter';
      } else if (id === 'aurora_alcove') {
        if (!has('train_seal_4')) {
          add('train_seal_4');
          soundManager.playSfx('discover');
          showToast(lang === 'ar' ? '🧭 لقيت ختم البوصلة الرابع!' : '🧭 Found Seal #4: Aurora Compass!');
        }
        modal = 'loco_note';
      } else if (id === 'master_console') {
        modal = 'master_console';
      }
      render();
    }

    function renderModal() {
      if (!modal) return '';
      let title = '';
      let body = '';

      if (modal === 'whistle') {
        title = lang === 'ar' ? 'شنطة السفر الحمرا 🧳' : 'Red Luggage Trunk 🧳';
        body = `<p style="font-weight:700;margin:0;">${TRAIN_ITEMS.conductor_whistle.desc[lang]}</p>
        <button type="button" id="tr-go-sig" class="btn btn-pine" style="width:100%;">${lang === 'ar' ? 'افتح لوحة الإشارات 🚦' : 'Open Signal Panel 🚦'}</button>`;
      } else if (modal === 'schedule') {
        title = lang === 'ar' ? 'جدول مواعيد القطار 📜' : 'Departure Board 📜';
        body = `<p style="font-weight:800;margin:0;">${TRAIN_ITEMS.schedule_note.desc[lang]}</p>`;
      } else if (modal === 'signals') {
        const cols = {
          red: { hex: '#C82838', ar: 'أحمر', en: 'Crimson' },
          gold: { hex: '#E4B254', ar: 'دهبي', en: 'Gold' },
          green: { hex: '#166B4E', ar: 'أخضر', en: 'Pine' },
          blue: { hex: '#63CBE3', ar: 'أزرق ثلجي', en: 'Frost' },
        };
        title = lang === 'ar' ? 'لوحة إشارات الانطلاق 🚦' : 'Departure Signal Panel 🚦';
        body = `${modalErr ? `<div class="status-banner status-err">${escapeHtml(modalErr)}</div>` : ''}
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.5rem;">
          ${st.lamps
            .map(
              (c, i) => `<button type="button" data-tr-lamp="${i}" class="btn btn-surface" style="flex-direction:column;padding:0.7rem;">
                <span style="width:2.3rem;height:2.3rem;border-radius:999px;background:${cols[c].hex};border:2px solid #FFF;display:block;"></span>
                <span style="font-size:0.74rem;">${cols[c][lang]}</span>
              </button>`
            )
            .join('')}
        </div>
        <button type="button" id="tr-check-sig" class="btn btn-red" style="width:100%;">${lang === 'ar' ? 'تشغيل إشارات القطار ✨' : 'Clear Station Signals ✨'}</button>`;
      } else if (modal === 'blueprint') {
        title = lang === 'ar' ? 'خريطة ضغط الغلاية 📜' : 'Boiler Blueprint 📜';
        body = `<p style="font-weight:800;margin:0;">${TRAIN_ITEMS.boiler_blueprint.desc[lang]}</p>
        <div class="status-banner status-warn">${lang === 'ar' ? 'على الحيط: ٤ جواريف · ٢ صمام · ٣ عدادات' : 'On Wall: 4 Shovels · 2 Valves · 3 Gauges'}</div>`;
      } else if (modal === 'boiler_modal') {
        title = lang === 'ar' ? 'خزنة الفحم ولوحة البخار 🔥' : 'Coal Vault & Steam Levers 🔥';
        body = `${modalErr ? `<div class="status-banner status-err">${escapeHtml(modalErr)}</div>` : ''}
        ${
          !st.coalOpen
            ? `<p style="font-size:0.84rem;font-weight:700;margin:0;">${lang === 'ar' ? 'دخّل كود الفحم (الجواريف - الصمامات - العدادات):' : 'Enter Coal Code (Shovels - Valves - Gauges):'}</p>
               <div style="display:flex;justify-content:center;gap:0.75rem;">
                 ${st.coalDigits.map((d, i) => `<button type="button" data-tr-cd="${i}" class="btn btn-surface font-mono-tabular" style="width:4rem;height:4.2rem;font-size:1.6rem;border:2px solid #E4B254;">${d}</button>`).join('')}
               </div>
               <button type="button" id="tr-open-coal" class="btn btn-pine" style="width:100%;">${lang === 'ar' ? 'افتح خزنة الفحم' : 'Unlock Coal Hatch'}</button>`
            : `<p style="font-size:0.84rem;font-weight:700;margin:0;">${lang === 'ar' ? 'اسحب ذراعات البخار بالترتيب: ١- منخفض ← ٢- متوسط ← ٣- أقصى قوة:' : 'Pull Steam Levers in order: 1. Low → 2. Medium → 3. Full Steam:'}</p>
               <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.5rem;">
                 ${[
                   { k: 'low', ar: 'منخفض 💨', en: 'Low 💨' },
                   { k: 'medium', ar: 'متوسط 🔥', en: 'Medium 🔥' },
                   { k: 'full', ar: 'أقصى قوة ⚡', en: 'Full ⚡' },
                 ]
                   .map((lv) => `<button type="button" data-tr-lever="${lv.k}" class="btn ${st.steamLevers.includes(lv.k) ? 'btn-pine' : 'btn-red'}" style="padding:0.85rem 0.4rem;font-size:0.78rem;">${lv[lang]}</button>`)
                   .join('')}
               </div>
               <button type="button" id="tr-reset-levers" class="btn btn-surface">${lang === 'ar' ? 'إعادة الترتيب' : 'Reset Levers'}</button>`
        }`;
      } else if (modal === 'manifest') {
        title = lang === 'ar' ? 'قائمة شحن الهدايا 📦' : 'Cargo Manifest 📦';
        body = `<p style="font-weight:800;line-height:1.6;margin:0;">${TRAIN_ITEMS.cargo_manifest.desc[lang]}</p>`;
      } else if (modal === 'sorter') {
        const parcels = [
          { k: 'watch', ar: 'طرد الساعة 🕰️', en: 'Watch 🕰️', city: { ar: 'القاهرة', en: 'Cairo' } },
          { k: 'train', ar: 'طرد القطار 🚂', en: 'Train 🚂', city: { ar: 'لندن', en: 'London' } },
          { k: 'star', ar: 'طرد النجمة ⭐', en: 'Star ⭐', city: { ar: 'القطب الشمالي', en: 'North Pole' } },
        ];
        title = lang === 'ar' ? 'فرز الطرود والتدفئة 📦' : 'Parcel Sorter & Heater 📦';
        body = `${modalErr ? `<div class="status-banner status-err">${escapeHtml(modalErr)}</div>` : ''}
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
          ${parcels
            .filter((p) => !st.cargoSorted[p.k])
            .map((p) => `<button type="button" data-tr-parcel="${p.k}" class="btn ${st.activeParcel === p.k ? 'btn-gold' : 'btn-surface'}" style="flex:1;font-size:0.78rem;">${p[lang]}</button>`)
            .join('')}
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.5rem;">
          ${parcels
            .map((p) => `<button type="button" data-tr-city="${p.k}" class="btn ${st.cargoSorted[p.k] ? 'btn-pine' : 'btn-red'}" style="padding:0.75rem 0.4rem;font-size:0.78rem;">${st.cargoSorted[p.k] ? '✓ ' : ''}${p.city[lang]}</button>`)
            .join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:0.65rem 0.85rem;border-radius:0.75rem;background:var(--bg-surface-2);">
          <span style="font-weight:800;font-size:0.84rem;">${lang === 'ar' ? 'التدفئة:' : 'Heater:'} <strong class="font-mono-tabular" style="color:var(--text-accent-gold);">${st.heaterTemp}°</strong></span>
          <div style="display:flex;gap:0.35rem;">
            ${[40, 60, 75, 95].map((t) => `<button type="button" data-tr-heat="${t}" class="btn ${st.heaterTemp === t ? 'btn-gold' : 'btn-surface'}" style="padding:0.35rem 0.65rem;font-size:0.78rem;">${t}°</button>`).join('')}
          </div>
        </div>
        <button type="button" id="tr-finish-cargo" class="btn btn-red" style="width:100%;">${lang === 'ar' ? 'تأكيد شحن العربة ✓' : 'Lock Cargo Doors ✓'}</button>`;
      } else if (modal === 'loco_note') {
        title = lang === 'ar' ? 'مكتب سائق القطار 🧭' : 'Engineer Desk 🧭';
        body = `<p style="font-weight:800;line-height:1.6;margin:0;">${lang === 'ar' ? 'ركّب الـ ٤ أختام بالترتيب (١ تذكرة، ٢ صمام، ٣ طرد، ٤ بوصلة)، لف المحولات لفوق ⬆️، وارفع السرعة ١٠٠٪!' : 'Insert all 4 seals (1 Ticket, 2 Steam, 3 Parcel, 4 Compass), turn all 3 switches UP ⬆️, and set Throttle to 100%!'}</p>`;
      } else if (modal === 'master_console') {
        title = lang === 'ar' ? 'لوحة قيادة القطار السريع 🚂✨' : 'Master Express Console 🚂✨';
        body = `${modalErr ? `<div class="status-banner status-err">${escapeHtml(modalErr)}</div>` : ''}
        <div style="display:flex;flex-wrap:wrap;gap:0.4rem;">
          ${['train_seal_1', 'train_seal_2', 'train_seal_3', 'train_seal_4']
            .map((sid) =>
              has(sid)
                ? `<button type="button" data-tr-selseal="${sid}" class="btn ${selSeal === sid ? 'btn-gold' : 'btn-surface'}" style="font-size:0.74rem;padding:0.4rem 0.65rem;">${escapeHtml(TRAIN_ITEMS[sid].name[lang])}</button>`
                : ''
            )
            .join('')}
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.45rem;">
          ${['1', '2', '3', '4']
            .map((sk) => {
              const p = st.sealSlots[sk];
              return `<button type="button" data-tr-sealslot="${sk}" class="btn ${p ? 'btn-pine' : 'btn-surface'}" style="flex-direction:column;padding:0.5rem 0.25rem;font-size:0.72rem;">
                <span>#${sk}</span>
                <span>${p ? TRAIN_ITEMS[p].name[lang].split(':')[0] : '---'}</span>
              </button>`;
            })
            .join('')}
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.5rem;">
          ${st.switches
            .map(
              (deg, idx) => `<button type="button" data-tr-sw="${idx}" class="btn ${deg === 0 ? 'btn-pine' : 'btn-surface'}" style="flex-direction:column;">
                <span style="display:inline-block;font-size:1.25rem;transform:rotate(${deg}deg);">⬆️</span>
                <span class="font-mono-tabular" style="font-size:0.74rem;">${deg}°</span>
              </button>`
            )
            .join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:0.65rem 0.85rem;border-radius:0.75rem;background:var(--bg-surface-2);">
          <span style="font-weight:800;">${lang === 'ar' ? 'السرعة:' : 'Throttle:'} <span class="font-mono-tabular" style="color:var(--text-accent-gold);">${st.throttle}%</span></span>
          <div style="display:flex;gap:0.35rem;">
            ${[25, 50, 75, 100].map((v) => `<button type="button" data-tr-thr="${v}" class="btn ${st.throttle === v ? 'btn-gold' : 'btn-surface'}" style="padding:0.35rem 0.65rem;font-size:0.78rem;">${v}%</button>`).join('')}
          </div>
        </div>
        <button type="button" id="tr-launch-btn" class="btn btn-red" style="width:100%;">${lang === 'ar' ? 'انطلاق قطار القطب الشمالي! 🚂✨' : 'Launch Polar Express! 🚂✨'}</button>`;
      } else if (modal === 'hint') {
        const hObj = TRAIN_HINTS[st.cabin];
        title = lang === 'ar' ? 'مساعدة الدليل 💡' : 'Express Hint 💡';
        body = `<div class="status-banner status-warn" style="text-align:start;line-height:1.6;">
          ${escapeHtml(hintLvl === 1 ? hObj.h1[lang] : hintLvl === 2 ? hObj.h2[lang] : hObj.h3[lang])}
        </div>
        <button type="button" id="tr-more-hint" class="btn btn-gold" style="width:100%;">${lang === 'ar' ? 'مساعدة أوضح' : 'Stronger Hint'}</button>`;
      }

      return `<div class="modal-backdrop" id="tr-modal-bg">
        <div class="modal-card animate-pop" id="tr-modal-card" style="max-width:32rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h3 style="margin:0;font-size:1.2rem;font-weight:800;">${escapeHtml(title)}</h3>
            <button type="button" id="tr-close-modal" class="btn btn-surface" style="padding:0.4rem;">${svgIcon('x', 16)}</button>
          </div>
          ${body}
        </div>
      </div>`;
    }

    function wireModal() {
      host.querySelector('#tr-close-modal')?.addEventListener('click', () => {
        modal = null;
        render();
      });
      host.querySelector('#tr-modal-bg')?.addEventListener('click', (e) => {
        if (e.target.id === 'tr-modal-bg') {
          modal = null;
          render();
        }
      });
      host.querySelector('#tr-go-sig')?.addEventListener('click', () => {
        modal = 'signals';
        render();
      });
      host.querySelectorAll('[data-tr-lamp]').forEach((b) =>
        b.addEventListener('click', () => {
          soundManager.playSfx('tick');
          const i = Number(b.getAttribute('data-tr-lamp'));
          const o = ['red', 'gold', 'green', 'blue'];
          st.lamps[i] = o[(o.indexOf(st.lamps[i]) + 1) % o.length];
          save();
          render();
        })
      );
      host.querySelector('#tr-check-sig')?.addEventListener('click', () => {
        if (st.lamps.join(',') === 'red,gold,green,blue') solveCabin('ticketbooth');
        else wrong(lang === 'ar' ? '❌ راجع جدول الرحلات: أحمر ← دهبي ← أخضر ← أزرق ثلجي!' : '❌ Check Departure Board: Crimson → Gold → Pine → Frost Blue!');
      });

      host.querySelectorAll('[data-tr-cd]').forEach((b) =>
        b.addEventListener('click', () => {
          soundManager.playSfx('tick');
          const i = Number(b.getAttribute('data-tr-cd'));
          st.coalDigits[i] = (st.coalDigits[i] + 1) % 10;
          save();
          render();
        })
      );
      host.querySelector('#tr-open-coal')?.addEventListener('click', () => {
        if (st.coalDigits.join('-') === '4-2-3') {
          st.coalOpen = true;
          add('ember_core');
          soundManager.playSfx('unlock');
          modalErr = '';
          save();
          render();
        } else {
          wrong(lang === 'ar' ? '❌ الكود غلط! على الحائط: ٤ جواريف، ٢ صمام، ٣ عدادات.' : '❌ Wrong code! Wall shows: 4 Shovels, 2 Valves, 3 Gauges.');
        }
      });
      host.querySelectorAll('[data-tr-lever]').forEach((b) =>
        b.addEventListener('click', () => {
          const lv = b.getAttribute('data-tr-lever');
          if (st.steamLevers.includes(lv)) return;
          const nextIdx = st.steamLevers.length;
          const expected = ['low', 'medium', 'full'][nextIdx];
          if (lv === expected) {
            st.steamLevers.push(lv);
            soundManager.playSfx('correct');
            modalErr = '';
            save();
            if (st.steamLevers.length === 3) {
              solveCabin('boiler');
              return;
            }
            render();
          } else {
            st.steamLevers = [];
            wrong(lang === 'ar' ? '❌ الترتيب الصح: منخفض ثم متوسط ثم أقصى قوة!' : '❌ Order must be: Low → Medium → Full Steam!');
          }
        })
      );
      host.querySelector('#tr-reset-levers')?.addEventListener('click', () => {
        st.steamLevers = [];
        modalErr = '';
        save();
        render();
      });

      host.querySelectorAll('[data-tr-parcel]').forEach((b) =>
        b.addEventListener('click', () => {
          st.activeParcel = b.getAttribute('data-tr-parcel');
          soundManager.playSfx('click');
          render();
        })
      );
      host.querySelectorAll('[data-tr-city]').forEach((b) =>
        b.addEventListener('click', () => {
          const c = b.getAttribute('data-tr-city');
          if (st.activeParcel === c) {
            st.cargoSorted[c] = true;
            soundManager.playSfx('correct');
            modalErr = '';
            const nxt = ['watch', 'train', 'star'].find((k) => !st.cargoSorted[k]);
            if (nxt) st.activeParcel = nxt;
            save();
            render();
          } else {
            wrong(lang === 'ar' ? '❌ مش دي المدينة الصحيحة للطرد ده!' : '❌ Wrong city for this parcel!');
          }
        })
      );
      host.querySelectorAll('[data-tr-heat]').forEach((b) =>
        b.addEventListener('click', () => {
          st.heaterTemp = Number(b.getAttribute('data-tr-heat'));
          soundManager.playSfx('tick');
          save();
          render();
        })
      );
      host.querySelector('#tr-finish-cargo')?.addEventListener('click', () => {
        if (st.cargoSorted.watch && st.cargoSorted.train && st.cargoSorted.star && st.heaterTemp === 75) {
          solveCabin('cargo');
        } else {
          wrong(lang === 'ar' ? '❌ رتّب الطرود التلاتة واضبط التدفئة على ٧٥°!' : '❌ Match all 3 parcels AND set heater dial to 75°!');
        }
      });

      host.querySelectorAll('[data-tr-selseal]').forEach((b) =>
        b.addEventListener('click', () => {
          selSeal = b.getAttribute('data-tr-selseal');
          soundManager.playSfx('click');
          render();
        })
      );
      host.querySelectorAll('[data-tr-sealslot]').forEach((b) =>
        b.addEventListener('click', () => {
          const sk = b.getAttribute('data-tr-sealslot');
          if (!selSeal) {
            modalErr = lang === 'ar' ? 'اختار الختم الأول ثم اضغط على مكانه!' : 'Select a seal first, then tap a slot!';
            render();
            return;
          }
          st.sealSlots[sk] = selSeal;
          soundManager.playSfx('tick');
          modalErr = '';
          save();
          render();
        })
      );
      host.querySelectorAll('[data-tr-sw]').forEach((b) =>
        b.addEventListener('click', () => {
          const i = Number(b.getAttribute('data-tr-sw'));
          st.switches[i] = (st.switches[i] + 90) % 360;
          soundManager.playSfx('tick');
          save();
          render();
        })
      );
      host.querySelectorAll('[data-tr-thr]').forEach((b) =>
        b.addEventListener('click', () => {
          st.throttle = Number(b.getAttribute('data-tr-thr'));
          soundManager.playSfx('tick');
          save();
          render();
        })
      );
      host.querySelector('#tr-launch-btn')?.addEventListener('click', () => {
        const sOk =
          st.sealSlots['1'] === 'train_seal_1' &&
          st.sealSlots['2'] === 'train_seal_2' &&
          st.sealSlots['3'] === 'train_seal_3' &&
          st.sealSlots['4'] === 'train_seal_4';
        const swOk = st.switches.every((g) => g === 0);
        if (sOk && swOk && st.throttle === 100) solveCabin('locomotive');
        else wrong(lang === 'ar' ? '❌ ركّب الـ ٤ أختام بالترتيب، لف المحولات لفوق ⬆️، وارفع السرعة ١٠٠٪!' : '❌ Slot seals #1-#4, point all switches UP ⬆️, and set Throttle 100%!');
      });

      host.querySelector('#tr-more-hint')?.addEventListener('click', () => {
        hintLvl = Math.min(3, hintLvl + 1);
        st.hintsUsed += 1;
        save();
        render();
      });
    }

    function render() {
      if (st.phase === 'INTRO') {
        host.innerHTML = `<div class="surface-card animate-pop" style="max-width:46rem;margin:0 auto;text-align:center;display:flex;flex-direction:column;gap:1.25rem;align-items:center;">
          <div style="display:flex;gap:0.75rem;justify-content:center;">
            ${renderSantaCharacter('determined', 108)}
            ${renderJingleCharacter('neutral', 94, 'animate-float')}
          </div>
          <h2 style="font-size:2rem;font-weight:800;margin:0;">${lang === 'ar' ? 'قطار القطب الشمالي السريع 🚂' : 'North Pole Express Escape 🚂'}</h2>
          <p style="font-size:0.95rem;color:var(--text-muted);font-weight:700;line-height:1.65;margin:0;">
            ${lang === 'ar' ? 'القطار السريع وقف قبل التوصيل! افتح ٤ عربات مقفولة بالترتيب واجمع الـ ٤ أختام لتشغيل القطار!' : 'The Express halted before delivery! Unlock 4 sealed train cars sequentially to collect all 4 Express Seals!'}
          </p>
          <div style="display:flex;gap:0.75rem;flex-wrap:wrap;justify-content:center;">
            <button type="button" id="tr-start-btn" class="btn btn-red" style="padding:0.9rem 1.75rem;">${lang === 'ar' ? 'اركب العربة الأولى 🚂' : 'Board Car 1 🚂'}</button>
            <button type="button" id="tr-change-btn" class="btn btn-surface">${lang === 'ar' ? 'تغيير القصة' : 'Switch Story'}</button>
          </div>
        </div>`;

        host.querySelector('#tr-start-btn')?.addEventListener('click', () => {
          soundManager.playSfx('unlock');
          st.phase = 'PLAYING';
          save();
          startClock();
          render();
        });
        host.querySelector('#tr-change-btn')?.addEventListener('click', renderStoryPicker);
        return;
      }

      if (st.phase === 'VICTORY') {
        host.innerHTML = `<div class="surface-card animate-pop" style="max-width:46rem;margin:0 auto;text-align:center;display:flex;flex-direction:column;gap:1.25rem;align-items:center;border:2px solid #63CBE3;">
          ${renderSantaCharacter('delighted', 112, 'animate-bounce-joy')}
          <h2 style="font-size:2.1rem;font-weight:800;color:var(--text-accent-sky);margin:0;">${lang === 'ar' ? 'انطلق القطار السريع نحو النجوم! 🚂✨' : 'THE POLAR EXPRESS LAUNCHED! 🚂✨'}</h2>
          <div style="width:100%;padding:1.15rem;border-radius:1rem;background:var(--bg-surface-2);border:1px solid #E4B254;">
            <div style="font-size:0.8rem;color:var(--text-accent-gold);font-weight:800;">${lang === 'ar' ? 'بطل قطار القطب الشمالي' : 'Express Conductor Hero'}</div>
            <div style="font-size:1.65rem;font-weight:800;">${escapeHtml(playerName)}</div>
            <div class="font-mono-tabular" style="font-size:0.85rem;color:var(--text-accent-pine);margin-top:0.25rem;">${st.elapsedSeconds}s</div>
          </div>
          <div style="display:flex;gap:0.75rem;flex-wrap:wrap;justify-content:center;">
            <button type="button" id="tr-replay" class="btn btn-red">${lang === 'ar' ? 'العب تاني' : 'Replay'}</button>
            <button type="button" id="tr-stories" class="btn btn-pine">${lang === 'ar' ? 'اختار قصة تانية' : 'Other Story'}</button>
            <button type="button" id="tr-back" class="btn btn-surface">${lang === 'ar' ? 'الأركيد' : 'Arcade'}</button>
          </div>
        </div>`;

        host.querySelector('#tr-replay')?.addEventListener('click', () => {
          localStorage.removeItem(TRAIN_KEY);
          startTrainStory();
        });
        host.querySelector('#tr-stories')?.addEventListener('click', renderStoryPicker);
        host.querySelector('#tr-back')?.addEventListener('click', onBackToArcade);
        return;
      }

      host.innerHTML = `<div class="escape-wrap">
        <div class="escape-stepper">
          <div class="escape-rooms-bar">
            ${CABINS.map((c) => {
              const cls = st.cabin === c && st.viewMode === 'SCENE' ? 'current' : st.solved[c] ? 'solved' : !st.unlocked[c] ? 'locked' : '';
              return `<button type="button" data-tr-cab="${c}" class="room-tab ${cls}">
                <span>${st.solved[c] ? '✓' : !st.unlocked[c] ? '🔒' : '🚂'}</span>
                <span>${CABIN_LABELS[c][lang]}</span>
              </button>`;
            }).join('')}
          </div>
          <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
            <button type="button" id="tr-map-btn" class="btn btn-surface" style="padding:0.45rem 0.75rem;font-size:0.78rem;">${lang === 'ar' ? 'خريطة القطار' : 'Train Map'}</button>
            <button type="button" id="tr-hint-btn" class="btn btn-gold" style="padding:0.45rem 0.75rem;font-size:0.78rem;">${svgIcon('helpCircle', 14)} ${ESCAPE_TEXT.needHint[lang]}</button>
            <button type="button" id="tr-stories-btn" class="btn btn-surface" style="padding:0.45rem 0.75rem;font-size:0.78rem;">${lang === 'ar' ? 'القصص' : 'Stories'}</button>
          </div>
        </div>

        <div id="tr-toast" class="status-banner status-ok ${toast ? '' : 'hidden'}">${escapeHtml(toast)}</div>

        <div class="escape-main-grid">
          <div>
            ${
              st.viewMode === 'MAP'
                ? renderTrainRouteMap(lang, st.unlocked, st.solved)
                : renderTrainCabinScene(st.cabin, lang, st.inventory, st.solved)
            }
          </div>
          <div class="escape-side">
            <div class="dialogue-box">
              <div style="flex-shrink:0;">${renderSantaCharacter(dlg.expr, 68)}</div>
              <p style="margin:0;font-size:0.86rem;font-weight:700;line-height:1.55;">${escapeHtml(dlg.text)}</p>
            </div>
            <div class="surface-card" style="padding:1rem;">
              <div style="display:flex;justify-content:space-between;margin-bottom:0.65rem;">
                <span style="font-weight:800;font-size:0.88rem;color:var(--text-accent-gold);">${ESCAPE_TEXT.clueBag[lang]}</span>
                <span class="font-mono-tabular" style="font-size:0.76rem;color:var(--text-muted);">${st.inventory.length}</span>
              </div>
              <div class="inventory-grid">
                ${
                  st.inventory.length === 0
                    ? `<div style="grid-column:1/-1;font-size:0.8rem;color:var(--text-muted);text-align:center;padding:1rem 0;">${lang === 'ar' ? 'فاضية! افحص أشياء العربة.' : 'Empty! Inspect cabin objects.'}</div>`
                    : st.inventory
                        .map((id) => {
                          const it = TRAIN_ITEMS[id];
                          if (!it) return '';
                          return `<button type="button" data-tr-inv="${id}" class="inv-item-btn ${selSeal === id ? 'selected' : ''}" title="${escapeHtml(it.desc[lang])}">
                            ${renderTrainItemSymbolSvg(it.symbol, 30)}
                            <span>${escapeHtml(it.name[lang])}</span>
                          </button>`;
                        })
                        .join('')
                }
              </div>
            </div>
          </div>
        </div>
        ${
          celStage
            ? `<div class="modal-backdrop">
                <div class="modal-card animate-pop" style="max-width:29rem;text-align:center;border:2px solid #E4B254;">
                  ${renderJingleCharacter('delighted', 88, 'animate-bounce-joy')}
                  <h3 style="margin:0;font-size:1.5rem;font-weight:800;color:var(--text-accent-gold);">${escapeHtml(TRAIN_CELEBRATIONS[celStage].title[lang])}</h3>
                  <p style="margin:0;font-size:0.9rem;color:var(--text-muted);font-weight:700;">${escapeHtml(TRAIN_CELEBRATIONS[celStage].praise[lang])}</p>
                  <div class="status-banner status-ok">${escapeHtml(TRAIN_CELEBRATIONS[celStage].nextPreview[lang])}</div>
                  <div class="celebration-progress-track"><div class="celebration-progress-bar"></div></div>
                  <button type="button" id="tr-cel-next" class="btn btn-pine" style="width:100%;">${lang === 'ar' ? 'ادخل العربة التالية ➔' : 'Enter Next Car ➔'}</button>
                </div>
              </div>`
            : ''
        }
        ${renderModal()}
      </div>`;

      host.querySelectorAll('[data-tr-cab]').forEach((b) =>
        b.addEventListener('click', () => {
          const c = b.getAttribute('data-tr-cab');
          if (!st.unlocked[c]) {
            soundManager.playSfx('wrong');
            showToast(lang === 'ar' ? '🔒 العربة مقفولة! حل العربة الحالية أولاً.' : '🔒 Car locked! Clear current car first.');
            return;
          }
          st.cabin = c;
          st.viewMode = 'SCENE';
          save();
          render();
        })
      );
      host.querySelectorAll('[data-train-loc]').forEach((b) =>
        b.addEventListener('click', () => {
          const c = b.getAttribute('data-train-loc');
          if (!st.unlocked[c]) return;
          st.cabin = c;
          st.viewMode = 'SCENE';
          save();
          render();
        })
      );
      host.querySelectorAll('[data-hotspot]').forEach((el) => {
        const id = el.getAttribute('data-hotspot');
        el.addEventListener('click', () => handleInteract(id));
        const lbl = lang === 'ar' ? el.getAttribute('data-label-ar') : el.getAttribute('data-label-en');
        if (lbl) {
          el.addEventListener('mouseenter', () => {
            const badge = host.querySelector('#scene-hover-badge');
            if (badge) {
              badge.textContent = lbl;
              badge.classList.remove('hidden');
            }
          });
          el.addEventListener('mouseleave', () => {
            host.querySelector('#scene-hover-badge')?.classList.add('hidden');
          });
        }
      });
      host.querySelectorAll('[data-tr-inv]').forEach((b) =>
        b.addEventListener('click', () => {
          const id = b.getAttribute('data-tr-inv');
          selSeal = selSeal === id ? null : id;
          const it = TRAIN_ITEMS[id];
          if (it) showToast(it.desc[lang]);
          render();
        })
      );
      host.querySelector('#tr-map-btn')?.addEventListener('click', () => {
        st.viewMode = st.viewMode === 'MAP' ? 'SCENE' : 'MAP';
        render();
      });
      host.querySelector('#tr-hint-btn')?.addEventListener('click', () => {
        hintLvl = 1;
        st.hintsUsed += 1;
        save();
        modal = 'hint';
        render();
      });
      host.querySelector('#tr-stories-btn')?.addEventListener('click', renderStoryPicker);
      host.querySelector('#tr-cel-next')?.addEventListener('click', () => advanceCel(celStage));
      wireModal();
    }

    function startClock() {
      if (timerId) clearInterval(timerId);
      timerId = window.setInterval(() => {
        if (st.phase === 'PLAYING') {
          st.elapsedSeconds += 1;
          save();
        }
      }, 1000);
    }

    if (st.phase === 'PLAYING') startClock();
    render();
  }

  renderStoryPicker();
  return { destroy: clearTimers };
}
