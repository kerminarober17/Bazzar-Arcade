# Christmas Tech Arcade — أركيد الكريسماس

A festive, offline-ready 9-game Christmas mini arcade built for a School Technology Department Bazaar, featuring an interactive 4-zone Escape Room adventure (**Christmas Mission: The Lost Christmas Magic / مهمة إنقاذ الكريسماس**), two same-keyboard 2-player friend duels, and six festive arcade challenges.

- **Default Language & Theme**: Egyptian Arabic (`ar`, RTL) with instant **English (`en`, LTR)** switching, and **Midnight Christmas Dark Mode** (`#081712`) default with a **Light Mode** (`#FFF7EA`) switcher in the top header.
- **Visual Style**: Rich Evergreen Pine, Candlelight Gold, Berry Red, and Snow-Cream storybook SVG & Canvas artwork with 4 original Christmas mascots (Santa, Snowy, Jingle, and Rendi the Reindeer) — zero external image dependencies, zero paid APIs.
- **Audio**: Cozy major-key synthesized Christmas Music-Box & sound effects via Web Audio API.

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. To create a production build:

```bash
npm run build
```

## Games Included (Exact Bazaar Order)

1. **Christmas Mission: The Lost Magic (`src/games/escape-room/`)** — Single authentic sealed-chamber Escape Room across 4 progressive zones (Village Square, Santa's Workshop, Gingerbread Kitchen, Christmas Clock Tower) with Stage Celebration & Auto-Advance cards.
2. **Snowball Tug-of-War (`src/games/snow-tug/`)** — 2-player same-keyboard duel (`A` vs `L`/`ArrowRight` + touch buttons), Best-of-3 rounds with Golden Star Rush bursts.
3. **Gift Dash Duel (`src/games/gift-dash/`)** — 2-player same-keyboard 3-lane race (`W`/`S` vs `ArrowUp`/`ArrowDown` + lane buttons), Santa vs Rendi catching Gifts & Candy Canes while dodging Coal in 45s.
4. **Gift Quiz Show / Brain Battle (`src/games/brain-battle/`)** — 10-round quiz packing presents onto Santa's sleigh across 6 categories & 5 formats, with a Snowball 50/50 lifeline.
5. **Memory Masters (`src/games/memory-masters/`)** — 3D CSS flip cards, 5 themes, 4 grid levels, and golden bonus cards.
6. **Christmas Inspector / Spot the Glitch (`src/games/spot-the-glitch/`)** — 3 dual-panel flat-graphic SVG Christmas scenes with Easy (4), Medium (6), and Hard (8) differences.
7. **Rendi's Sleigh Boost / Reflex Rush (`src/games/reflex-rush/`)** — Charge Rendi's sleigh meter to 100% across Classic, Sky Signals, and Star Sequence modes.
8. **Santa's Telegraph / Type Master (`src/games/type-master/`)** — Arabic & English wish-list dispatches, live WPM/accuracy, sleigh track, on-screen helper keys, and Sudden Death mode.
9. **Draw & Guess (`src/games/draw-guess/`)** — HTML5 Canvas studio with Solo, Pass & Play (word hiding), and Speed Draw modes.

## Changing Session Duration (Bazaar Organizer Mode)

- Click **إدارة الجلسة / Session** in the top navigation bar.
- Choose **5 Minutes**, **10 Minutes**, **Free Play**, or enter a custom demo duration (e.g., `1` or `2` minutes).
- Toggle whether visitors may finish their active round when the session clock expires.

## Adding New Questions & Words

- **Brain Battle questions**: Edit `src/data/brainBattleQuestions.ts` and append objects to `BRAIN_QUESTIONS`.
- **Draw & Guess prompts**: Edit `src/data/drawGuessWords.ts` and append `{ ar, en, category }` entries to `DRAW_WORDS`.
- **Escape Room clues & hints**: Edit `src/games/escape-room/escapeData.ts`.

## Testing Checklist

- [ ] Lobby loads cleanly in Dark Mode + Egyptian Arabic (RTL) and toggles smoothly to Light Mode & English (LTR) on every page.
- [ ] Sound Settings toggle Music Box & SFX volumes cleanly without autoplaying before user interaction.
- [ ] Escape Room: Complete Tutorial → Village Square Lights → Celebration Card → Santa's Workshop Shelf (`3-1-2`) → Celebration Card → Gingerbread Kitchen Recipe → Celebration Card → Clock Tower 12:00 Victory & Certificate.
- [ ] All 8 arcade games play from start screen through results and save scores to the local leaderboard.
- [ ] Session Manager countdown expires gracefully and resets cleanly for the next player.
