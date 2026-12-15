import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { Language } from '../../types/arcade';
import { soundManager } from '../../audio/soundManager';
import { ReindeerCharacter, SantaCharacter } from '../../components/art/Characters';

interface GiftDashProps {
  lang: Language;
  onFinishScore: (score: number, metricLabel: string, metricValue: string, durationSec: number) => void;
  onBackToArcade: () => void;
}

type ItemKind = 'gift' | 'candy' | 'coal';

interface TrackItem {
  id: number;
  lane: 0 | 1 | 2;
  progress: number;
  kind: ItemKind;
}

export const GiftDashGame: React.FC<GiftDashProps> = ({
  lang,
  onFinishScore,
  onBackToArcade,
}) => {
  const [phase, setPhase] = useState<'MENU' | 'PLAYING' | 'RESULTS'>('MENU');
  const [timeLeft, setTimeLeft] = useState(45);
  const [p1Lane, setP1Lane] = useState<0 | 1 | 2>(1);
  const [p2Lane, setP2Lane] = useState<0 | 1 | 2>(1);
  const [p1Score, setP1Score] = useState(0);
  const [p2Score, setP2Score] = useState(0);
  const [items, setItems] = useState<TrackItem[]>([]);
  const [p1Burst, setP1Burst] = useState<string | null>(null);
  const [p2Burst, setP2Burst] = useState<string | null>(null);

  const p1LaneRef = useRef<0 | 1 | 2>(1);
  const p2LaneRef = useRef<0 | 1 | 2>(1);
  const p1ScoreRef = useRef(0);
  const p2ScoreRef = useRef(0);
  const nextIdRef = useRef(1);
  const finishSavedRef = useRef(false);

  const movePlayer = useCallback((player: 1 | 2, delta: -1 | 1) => {
    soundManager.playSfx('tick');
    if (player === 1) {
      setP1Lane((prev) => {
        const next = Math.max(0, Math.min(2, prev + delta)) as 0 | 1 | 2;
        p1LaneRef.current = next;
        return next;
      });
    } else {
      setP2Lane((prev) => {
        const next = Math.max(0, Math.min(2, prev + delta)) as 0 | 1 | 2;
        p2LaneRef.current = next;
        return next;
      });
    }
  }, []);

  const startRace = () => {
    soundManager.playSfx('unlock');
    p1LaneRef.current = 1;
    p2LaneRef.current = 1;
    p1ScoreRef.current = 0;
    p2ScoreRef.current = 0;
    finishSavedRef.current = false;
    setP1Lane(1);
    setP2Lane(1);
    setP1Score(0);
    setP2Score(0);
    setP1Burst(null);
    setP2Burst(null);
    setItems([]);
    setTimeLeft(45);
    setPhase('PLAYING');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [movePlayer, phase]);

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPhase('RESULTS');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'RESULTS' && !finishSavedRef.current) {
      finishSavedRef.current = true;
      soundManager.playSfx('victory');
      const s1 = p1ScoreRef.current;
      const s2 = p2ScoreRef.current;
      const topScore = Math.max(50, s1, s2);
      const winnerLabel =
        s1 === s2
          ? lang === 'ar'
            ? 'تعادل!'
            : 'Tie!'
          : s1 > s2
          ? lang === 'ar'
            ? 'سانتا'
            : 'Santa'
          : lang === 'ar'
          ? 'ريندي'
          : 'Rendi';
      onFinishScore(topScore, lang === 'ar' ? 'الفائز' : 'Winner', `${winnerLabel} (${topScore})`, 45);
    }
  }, [lang, onFinishScore, phase]);

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    let tickCount = 0;

    const loopId = window.setInterval(() => {
      tickCount += 1;

      setItems((prev) => {
        const moved: TrackItem[] = [];
        for (const it of prev) {
          const nextProg = it.progress + 3.2;
          if (nextProg >= 94) {
            const pts = it.kind === 'candy' ? 25 : it.kind === 'gift' ? 10 : -10;
            const tag = it.kind === 'candy' ? '+25 🍬' : it.kind === 'gift' ? '+10 🎁' : '-10 🪨';
            let hitAny = false;
            if (p1LaneRef.current === it.lane) {
              p1ScoreRef.current = Math.max(0, p1ScoreRef.current + pts);
              setP1Score(p1ScoreRef.current);
              setP1Burst(tag);
              window.setTimeout(() => setP1Burst(null), 500);
              hitAny = true;
            }
            if (p2LaneRef.current === it.lane) {
              p2ScoreRef.current = Math.max(0, p2ScoreRef.current + pts);
              setP2Score(p2ScoreRef.current);
              setP2Burst(tag);
              window.setTimeout(() => setP2Burst(null), 500);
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
          const kind: ItemKind = roll < 0.24 ? 'coal' : roll < 0.45 ? 'candy' : 'gift';
          const lane = Math.floor(Math.random() * 3) as 0 | 1 | 2;
          moved.push({
            id: nextIdRef.current++,
            lane,
            progress: 0,
            kind,
          });
        }

        return moved;
      });
    }, 50);

    return () => clearInterval(loopId);
  }, [phase]);

  if (phase === 'MENU') {
    return (
      <div className="max-w-3xl mx-auto rounded-3xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 md:p-8 space-y-6 shadow-md text-center">
        <h2 className="font-display text-3xl font-extrabold text-[var(--text-accent-pine)]">
          {lang === 'ar' ? 'سباق الهدايا السريع — ٢ لاعبين' : 'Gift Dash Duel — 2-Player Race'}
        </h2>
        <p className="text-sm text-[var(--text-muted)] max-w-xl mx-auto">
          {lang === 'ar'
            ? 'اتحرك بين ٣ مسارات على نفس الكيبورد عشان تجمع الهدايا (+١٠) وعصي الحلوى (+٢٥) وابعد عن الفحم (-١٠) في ٤٥ ثانية!'
            : 'Swap across 3 snowy lanes to catch Gifts (+10) & Candy Canes (+25) while dodging Coal (-10) in a 45-second sprint!'}
        </p>

        <div className="grid sm:grid-cols-2 gap-4 text-start">
          <div className="p-5 rounded-2xl bg-[var(--bg-surface-2)] border-2 border-[#D93848]/45 flex items-center gap-4">
            <SantaCharacter expression="neutral" size={76} className="shrink-0" />
            <div>
              <div className="font-display font-extrabold text-lg text-[var(--text-accent-red)]">
                {lang === 'ar' ? 'لاعب ١ — سانتا (يسار)' : 'Player 1 — Santa (Left)'}
              </div>
              <p className="text-xs font-bold text-[var(--text-primary)] mt-1">
                {lang === 'ar' ? 'مفاتيح W (فوق) و S (تحت) أو أزرار الشاشة' : 'Keys W (Up) & S (Down) or touch buttons'}
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[var(--bg-surface-2)] border-2 border-[#19875E]/55 flex items-center gap-4">
            <ReindeerCharacter expression="neutral" size={76} className="shrink-0" />
            <div>
              <div className="font-display font-extrabold text-lg text-[var(--text-accent-pine)]">
                {lang === 'ar' ? 'لاعب ٢ — الغزالة ريندي (يمين)' : 'Player 2 — Rendi (Right)'}
              </div>
              <p className="text-xs font-bold text-[var(--text-primary)] mt-1">
                {lang === 'ar' ? 'أسهم فوق ↑ وتحت ↓ أو أزرار الشاشة' : 'Arrow Up ↑ & Arrow Down ↓ or touch buttons'}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={startRace}
          className="px-9 py-3.5 rounded-xl bg-[var(--btn-pine)] hover:bg-[var(--btn-pine-hover)] text-white font-display font-extrabold text-lg cursor-pointer shadow-sm"
        >
          {lang === 'ar' ? 'ابدأ سباق الهدايا! 🛷🎁' : 'Start Gift Dash! 🛷🎁'}
        </button>
      </div>
    );
  }

  if (phase === 'RESULTS') {
    const tie = p1Score === p2Score;
    const winner = p1Score > p2Score ? 1 : 2;
    return (
      <div className="max-w-xl mx-auto rounded-3xl border-2 border-[#F4B942] bg-[var(--bg-surface)] p-8 text-center space-y-6 shadow-md animate-pop">
        <div className="flex justify-center gap-3">
          {tie ? (
            <>
              <SantaCharacter expression="delighted" size={96} className="animate-bounce-joy" />
              <ReindeerCharacter expression="delighted" size={96} className="animate-bounce-joy" />
            </>
          ) : winner === 1 ? (
            <SantaCharacter expression="delighted" size={118} className="animate-bounce-joy" />
          ) : (
            <ReindeerCharacter expression="delighted" size={118} className="animate-bounce-joy" />
          )}
        </div>
        <h2 className="font-display text-3xl font-extrabold text-[var(--text-accent-gold)]">
          {tie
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
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'سانتا (لاعب ١)' : 'Santa (P1)'}</div>
            <div className="font-mono-tabular text-3xl font-extrabold text-[var(--text-accent-red)]">{p1Score}</div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)]">{lang === 'ar' ? 'ريندي (لاعب ٢)' : 'Rendi (P2)'}</div>
            <div className="font-mono-tabular text-3xl font-extrabold text-[var(--text-accent-pine)]">{p2Score}</div>
          </div>
        </div>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={startRace}
            className="px-6 py-3 rounded-xl bg-[var(--btn-red)] text-white font-display font-extrabold cursor-pointer"
          >
            {lang === 'ar' ? 'سباق تاني' : 'Race Again'}
          </button>
          <button
            type="button"
            onClick={onBackToArcade}
            className="px-6 py-3 rounded-xl bg-[var(--btn-pine)] text-white font-display font-bold cursor-pointer"
          >
            {lang === 'ar' ? 'الرجوع للأركيد' : 'Back to Arcade'}
          </button>
        </div>
      </div>
    );
  }

  const laneCenters = [58, 150, 242];

  return (
    <div className="max-w-5xl mx-auto rounded-3xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-4 shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-strong)] font-extrabold text-sm">
        <span className="text-[var(--text-accent-red)] font-mono-tabular flex items-center gap-2">
          {lang === 'ar' ? `🎅 سانتا: ${p1Score}` : `🎅 Santa: ${p1Score}`}
          {p1Burst && (
            <span
              className={`px-2 py-0.5 rounded text-xs font-extrabold ${
                p1Burst.includes('-10')
                  ? 'bg-[#D93848] text-white animate-shake'
                  : 'bg-[#F4B942] text-[#132A23] animate-pop'
              }`}
            >
              {p1Burst}
            </span>
          )}
        </span>
        <span className={`font-mono-tabular text-lg ${timeLeft <= 10 ? 'text-[var(--text-accent-red)] animate-pop' : 'text-[var(--text-primary)]'}`}>
          ⏱ {timeLeft}s
        </span>
        <span className="text-[var(--text-accent-pine)] font-mono-tabular flex items-center gap-2">
          {p2Burst && (
            <span
              className={`px-2 py-0.5 rounded text-xs font-extrabold ${
                p2Burst.includes('-10')
                  ? 'bg-[#D93848] text-white animate-shake'
                  : 'bg-[#F4B942] text-[#132A23] animate-pop'
              }`}
            >
              {p2Burst}
            </span>
          )}
          {lang === 'ar' ? `🦌 ريندي: ${p2Score}` : `🦌 Rendi: ${p2Score}`}
        </span>
      </div>

      <div className="rounded-2xl overflow-hidden border-2 border-[var(--border-strong)] bg-[#091D16]" dir="ltr">
        <svg viewBox="0 0 900 300" className="w-full h-auto block">
          <rect width="900" height="300" fill="#0B221B" />
          {/* Frosted Timber Guardrails + Fairy Lights Top & Bottom */}
          <rect x="0" y="0" width="900" height="14" fill="#5C3A28" />
          <rect x="0" y="286" width="900" height="14" fill="#5C3A28" />
          {[50, 140, 230, 320, 580, 670, 760, 850].map((bx, i) => (
            <g key={bx}>
              <circle cx={bx} cy="7" r="3.8" fill={i % 2 === 0 ? '#F4B942' : '#38BDF8'} className={i % 2 === 0 ? 'twinkle-odd' : 'twinkle-even'} />
              <circle cx={bx} cy="293" r="3.8" fill={i % 2 === 0 ? '#38BDF8' : '#F4B942'} className={i % 2 === 0 ? 'twinkle-even' : 'twinkle-odd'} />
            </g>
          ))}

          <rect x="0" y="14" width="900" height="86" fill="#13382C" />
          <rect x="0" y="107" width="900" height="86" fill="#174436" />
          <rect x="0" y="200" width="900" height="86" fill="#13382C" />

          <line x1="0" y1="103" x2="900" y2="103" stroke="#2D6D56" strokeWidth="3" strokeDasharray="10 8" />
          <line x1="0" y1="196" x2="900" y2="196" stroke="#2D6D56" strokeWidth="3" strokeDasharray="10 8" />

          {/* Center Festive Gift Spawner Ribbon */}
          <rect x="434" y="0" width="32" height="300" fill="#D93848" />
          <rect x="446" y="0" width="8" height="300" fill="#F4B942" />
          {[58, 150, 242].map((sy) => (
            <circle key={sy} cx="450" cy={sy} r="8" fill="#FFF7EA" stroke="#F4B942" strokeWidth="2.5" />
          ))}

          {items.map((it) => {
            const cy = laneCenters[it.lane];
            const offset = (it.progress / 100) * 362;
            const lx = 450 - offset;
            const rx = 450 + offset;
            return (
              <g key={it.id}>
                {[lx, rx].map((ix, sideIdx) => (
                  <g key={sideIdx} transform={`translate(${ix}, ${cy})`}>
                    {it.kind === 'gift' && (
                      <>
                        <rect x="-15" y="-15" width="30" height="30" rx="5" fill="#D93848" stroke="#FFF7EA" strokeWidth="2" />
                        <rect x="-3" y="-15" width="6" height="30" fill="#F4B942" />
                        <rect x="-15" y="-3" width="30" height="6" fill="#F4B942" />
                      </>
                    )}
                    {it.kind === 'candy' && (
                      <>
                        <circle cx="0" cy="0" r="18" fill="#F4B942" opacity="0.25" />
                        <circle cx="0" cy="0" r="15" fill="#F4B942" stroke="#FFF7EA" strokeWidth="2" />
                        <rect x="-4" y="-10" width="8" height="20" rx="3" fill="#D93848" />
                      </>
                    )}
                    {it.kind === 'coal' && (
                      <polygon
                        points="-14,6 -8,-14 10,-12 16,4 6,14 -10,12"
                        fill="#2A323D"
                        stroke="#EE525F"
                        strokeWidth="2.2"
                      />
                    )}
                  </g>
                ))}
              </g>
            );
          })}

          {p1Burst && (
            <circle
              cx="60"
              cy={laneCenters[p1Lane]}
              r="42"
              fill={p1Burst.includes('-10') ? '#D93848' : '#2FB080'}
              opacity="0.32"
            />
          )}
          <g transform={`translate(24, ${laneCenters[p1Lane] - 36})`}>
            <SantaCharacter expression={p1Burst?.includes('-10') ? 'worried' : 'delighted'} size={72} />
          </g>

          {p2Burst && (
            <circle
              cx="840"
              cy={laneCenters[p2Lane]}
              r="42"
              fill={p2Burst.includes('-10') ? '#D93848' : '#2FB080'}
              opacity="0.32"
            />
          )}
          <g transform={`translate(804, ${laneCenters[p2Lane] - 36})`}>
            <ReindeerCharacter expression={p2Burst?.includes('-10') ? 'worried' : 'delighted'} size={72} />
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-4" dir="ltr">
        <div className="p-3 rounded-2xl bg-[var(--bg-surface-2)] border border-[#D93848]/35 flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[var(--text-accent-red)]">
            {lang === 'ar' ? 'سانتا (W / S)' : 'Santa (W / S)'}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => movePlayer(1, -1)}
              className="p-3 rounded-xl bg-[var(--btn-red)] text-white cursor-pointer active:scale-95"
              aria-label="Player 1 Up"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => movePlayer(1, 1)}
              className="p-3 rounded-xl bg-[var(--btn-red)] text-white cursor-pointer active:scale-95"
              aria-label="Player 1 Down"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-[var(--bg-surface-2)] border border-[#19875E]/40 flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[var(--text-accent-pine)]">
            {lang === 'ar' ? 'ريندي (↑ / ↓)' : 'Rendi (↑ / ↓)'}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => movePlayer(2, -1)}
              className="p-3 rounded-xl bg-[var(--btn-pine)] text-white cursor-pointer active:scale-95"
              aria-label="Player 2 Up"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => movePlayer(2, 1)}
              className="p-3 rounded-xl bg-[var(--btn-pine)] text-white cursor-pointer active:scale-95"
              aria-label="Player 2 Down"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
