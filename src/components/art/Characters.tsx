import React from 'react';

export type CharacterExpression = 'neutral' | 'surprised' | 'worried' | 'delighted' | 'determined';

interface CharacterProps {
  expression?: CharacterExpression;
  className?: string;
  size?: number;
}

function renderStoryEyes(
  expression: CharacterExpression,
  leftX: number,
  rightX: number,
  y: number,
  browColor = '#2B1B18',
  irisColor = '#241816'
) {
  if (expression === 'delighted') {
    return (
      <g>
        <path
          d={`M ${leftX - 7} ${y + 2} Q ${leftX} ${y - 7} ${leftX + 7} ${y + 2}`}
          fill="none"
          stroke={irisColor}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d={`M ${rightX - 7} ${y + 2} Q ${rightX} ${y - 7} ${rightX + 7} ${y + 2}`}
          fill="none"
          stroke={irisColor}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d={`M ${leftX - 8} ${y - 8} Q ${leftX} ${y - 13} ${leftX + 7} ${y - 8}`}
          fill="none"
          stroke={browColor}
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d={`M ${rightX - 7} ${y - 8} Q ${rightX} ${y - 13} ${rightX + 8} ${y - 8}`}
          fill="none"
          stroke={browColor}
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </g>
    );
  }

  const eyeR = expression === 'surprised' ? 6.8 : 5.6;
  const pupilR = expression === 'surprised' ? 3.4 : 4;

  const leftBrow =
    expression === 'worried'
      ? `M ${leftX - 7} ${y - 7} L ${leftX + 6} ${y - 11}`
      : expression === 'determined'
      ? `M ${leftX - 7} ${y - 11} L ${leftX + 7} ${y - 7}`
      : `M ${leftX - 7} ${y - 9} Q ${leftX} ${y - 13} ${leftX + 6} ${y - 9}`;

  const rightBrow =
    expression === 'worried'
      ? `M ${rightX - 6} ${y - 11} L ${rightX + 7} ${y - 7}`
      : expression === 'determined'
      ? `M ${rightX - 7} ${y - 7} L ${rightX + 7} ${y - 11}`
      : `M ${rightX - 6} ${y - 9} Q ${rightX} ${y - 13} ${rightX + 7} ${y - 9}`;

  return (
    <g>
      <circle cx={leftX} cy={y} r={eyeR + 1.4} fill="#FFFFFF" />
      <circle cx={rightX} cy={y} r={eyeR + 1.4} fill="#FFFFFF" />
      <circle cx={leftX + 0.6} cy={y + 0.5} r={pupilR} fill={irisColor} />
      <circle cx={rightX - 0.6} cy={y + 0.5} r={pupilR} fill={irisColor} />
      <circle cx={leftX + 2.2} cy={y - 1.6} r="1.7" fill="#FFFFFF" />
      <circle cx={rightX + 0.9} cy={y - 1.6} r="1.7" fill="#FFFFFF" />
      <circle cx={leftX - 1.3} cy={y + 1.9} r="0.8" fill="#FFFFFF" opacity="0.7" />
      <circle cx={rightX - 2.3} cy={y + 1.9} r="0.8" fill="#FFFFFF" opacity="0.7" />
      <path d={leftBrow} fill="none" stroke={browColor} strokeWidth="2.4" strokeLinecap="round" />
      <path d={rightBrow} fill="none" stroke={browColor} strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

function renderStoryMouth(expression: CharacterExpression, cx: number, cy: number, color = '#611D25') {
  switch (expression) {
    case 'surprised':
      return <ellipse cx={cx} cy={cy + 1} rx="4.2" ry="5.2" fill={color} />;
    case 'worried':
      return (
        <path
          d={`M ${cx - 6.5} ${cy + 3} Q ${cx} ${cy - 2} ${cx + 6.5} ${cy + 3}`}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      );
    case 'delighted':
      return (
        <g>
          <path d={`M ${cx - 9} ${cy - 1} Q ${cx} ${cy + 10} ${cx + 9} ${cy - 1} Z`} fill={color} />
          <path d={`M ${cx - 4.5} ${cy + 4} Q ${cx} ${cy + 7.5} ${cx + 4.5} ${cy + 4}`} fill="#EA6D76" />
        </g>
      );
    case 'determined':
      return (
        <path
          d={`M ${cx - 6.5} ${cy + 1} L ${cx + 6.5} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      );
    default:
      return (
        <path
          d={`M ${cx - 7.5} ${cy - 1} Q ${cx} ${cy + 6} ${cx + 7.5} ${cy - 1}`}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      );
  }
}

/**
 * SNOWY — Cozy Storybook Snowman Guide
 * Soft snow shading, warm knitted striped beanie, crimson-pine scarf, carved carrot nose,
 * and warm glowing brass lantern.
 */
export const SnowyCharacter: React.FC<CharacterProps> = ({
  expression = 'neutral',
  className = '',
  size = 120,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 168"
      className={className}
      role="img"
      aria-label="Snowy"
    >
      <defs>
        <radialGradient id="snowBodyGrad" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#F2ECE4" />
          <stop offset="100%" stopColor="#D4DEE8" />
        </radialGradient>
        <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F4B942" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#F4B942" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="80" cy="156" rx="45" ry="7" fill="#0B0708" opacity="0.45" />

      {/* Brass lantern & warm glow */}
      <circle cx="22" cy="108" r="24" fill="url(#lanternGlow)" className="twinkle-odd" />
      <path d="M 46 98 Q 32 88 22 83" fill="none" stroke="#6B4228" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M 33 90 L 28 81" stroke="#6B4228" strokeWidth="3" strokeLinecap="round" />
      <line x1="22" y1="83" x2="22" y2="95" stroke="#2B1C18" strokeWidth="2.5" />
      <polygon points="12,96 22,88 32,96" fill="#2A1D19" />
      <rect x="13.5" y="96" width="17" height="21" rx="3" fill="#E4B254" stroke="#2A1D19" strokeWidth="2" />
      <rect x="16.5" y="100" width="11" height="12" rx="1.5" fill="#FFF7DA" />
      <rect x="12" y="116" width="20" height="4" rx="1.5" fill="#2A1D19" />

      {/* Waving branch arm with tiny pine sprig */}
      <path d="M 110 98 Q 126 86 138 71" fill="none" stroke="#6B4228" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M 129 80 L 141 78" stroke="#6B4228" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="137" cy="67" rx="5" ry="2.5" fill="#186E50" transform="rotate(-30 137 67)" />

      {/* Body & Head with soft volume shading */}
      <ellipse cx="80" cy="122" rx="38" ry="31" fill="url(#snowBodyGrad)" stroke="#C7D2DE" strokeWidth="1.5" />
      <circle cx="80" cy="112" r="4.5" fill="#C82838" />
      <circle cx="80" cy="112" r="1.5" fill="#FAF2E6" />
      <circle cx="80" cy="129" r="4.5" fill="#166B4E" />
      <circle cx="80" cy="129" r="1.5" fill="#FAF2E6" />

      <circle cx="80" cy="63" r="28" fill="url(#snowBodyGrad)" stroke="#C7D2DE" strokeWidth="1.5" />

      {/* Warm rosy cheeks */}
      <ellipse cx="60" cy="69" rx="5.5" ry="3.2" fill="#E87D84" opacity="0.65" />
      <ellipse cx="100" cy="69" rx="5.5" ry="3.2" fill="#E87D84" opacity="0.65" />

      {/* Knitted Crimson & Beige Beanie */}
      <path d="M 52 50 C 52 24 108 24 108 50 Z" fill="#C82838" />
      <path d="M 55 43 Q 80 39 105 43" fill="none" stroke="#F4EAD8" strokeWidth="3.5" strokeDasharray="5 3" />
      <circle cx="80" cy="22" r="8.5" fill="#FAF2E6" stroke="#DDD0BC" strokeWidth="1.5" />
      <rect x="49" y="45" width="62" height="12" rx="6" fill="#166B4E" stroke="#0F4B37" strokeWidth="1.5" />
      {[56, 64, 72, 80, 88, 96, 104].map((rx) => (
        <line key={rx} x1={rx} y1="46" x2={rx} y2="56" stroke="#0F4B37" strokeWidth="1.4" opacity="0.55" />
      ))}

      {/* Eyes, textured carrot nose & mouth */}
      {renderStoryEyes(expression, 68, 92, 62, '#2B1B18', '#1F1615')}
      <path d="M 79 65 Q 88 66 99 70 Q 88 74 79 74 Z" fill="#EF7D30" />
      <path d="M 79 70 L 99 70 Q 88 74 79 74 Z" fill="#CD5B1B" />
      {renderStoryMouth(expression, 79, 80, '#5A1B23')}

      {/* Warm Striped Christmas Scarf */}
      <path d="M 53 86 Q 80 94 107 86 L 104 99 Q 80 105 56 99 Z" fill="#C82838" />
      <path d="M 86 92 L 103 92 L 108 126 L 89 121 Z" fill="#B52130" />
      <line x1="87" y1="103" x2="104" y2="104" stroke="#F4EAD8" strokeWidth="3.2" />
      <line x1="88" y1="112" x2="106" y2="113" stroke="#166B4E" strokeWidth="3.2" />
    </svg>
  );
};

/**
 * SANTA CLAUS — Warm Storybook Santa
 * Sculpted velvet crimson coat, plush cream-beige fur cuffs, curly mustache & beard,
 * pine holly hat pin, and gift sack.
 */
export const SantaCharacter: React.FC<CharacterProps> = ({
  expression = 'neutral',
  className = '',
  size = 136,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 168 174"
      className={className}
      role="img"
      aria-label="Santa Claus"
    >
      <defs>
        <linearGradient id="santaCoatGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#DF3A49" />
          <stop offset="55%" stopColor="#C82838" />
          <stop offset="100%" stopColor="#9E1B28" />
        </linearGradient>
        <linearGradient id="santaSkinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE2C8" />
          <stop offset="100%" stopColor="#F0BC96" />
        </linearGradient>
      </defs>

      <ellipse cx="84" cy="162" rx="48" ry="7" fill="#0B0708" opacity="0.45" />

      {/* Burlap Toy Sack behind shoulder */}
      <path d="M 32 86 C 17 95 20 134 38 140 L 56 132 L 47 86 Z" fill="#8C5936" stroke="#663E22" strokeWidth="1.5" />
      <rect x="26" y="74" width="14" height="14" rx="2.5" fill="#166B4E" transform="rotate(-14 33 81)" />
      <rect x="31" y="74" width="4" height="14" fill="#E4B254" transform="rotate(-14 33 81)" />

      {/* Warm leather boots with brass buckles */}
      <rect x="57" y="139" width="20" height="19" rx="6" fill="#2A1D1B" />
      <rect x="91" y="139" width="20" height="19" rx="6" fill="#2A1D1B" />
      <rect x="56" y="135" width="22" height="6" rx="2.5" fill="#DFAA4B" />
      <rect x="90" y="135" width="22" height="6" rx="2.5" fill="#DFAA4B" />

      {/* Velvet Crimson Coat */}
      <path d="M 50 84 L 118 84 L 130 139 L 38 139 Z" fill="url(#santaCoatGrad)" />
      <rect x="35" y="131" width="98" height="11" rx="5" fill="#FAF2E6" stroke="#E2D5BF" strokeWidth="1.5" />
      <rect x="78" y="84" width="12" height="50" rx="3" fill="#FAF2E6" />

      {/* Leather Belt & Rounded Brass Buckle */}
      <rect x="43" y="111" width="82" height="10" fill="#241917" />
      <rect x="73" y="106.5" width="22" height="18.5" rx="4" fill="#DFAA4B" stroke="#9B6E22" strokeWidth="1.5" />
      <rect x="78" y="111.5" width="12" height="8.5" rx="1.5" fill="#241917" />

      {/* Sleeves, Fur Cuffs & Pine Mittens */}
      <path d="M 50 86 L 26 112 L 37 121 L 56 99 Z" fill="#C82838" />
      <path d="M 118 86 L 142 112 L 131 121 L 112 99 Z" fill="#A61D2A" />
      <rect x="24" y="108" width="16" height="7" rx="3" fill="#FAF2E6" transform="rotate(-40 32 111)" />
      <rect x="128" y="108" width="16" height="7" rx="3" fill="#FAF2E6" transform="rotate(40 136 111)" />
      <circle cx="29" cy="119" r="9" fill="#166B4E" />
      <circle cx="139" cy="119" r="9" fill="#166B4E" />

      {/* Face & Ears */}
      <circle cx="59" cy="56" r="6" fill="#F0BC96" />
      <circle cx="109" cy="56" r="6" fill="#F0BC96" />
      <ellipse cx="84" cy="56" rx="24" ry="21" fill="url(#santaSkinGrad)" />
      <ellipse cx="66" cy="61" rx="5" ry="2.8" fill="#E87D84" opacity="0.55" />
      <ellipse cx="102" cy="61" rx="5" ry="2.8" fill="#E87D84" opacity="0.55" />

      {/* Fluffy Layered Beard & Mustache */}
      <path
        d="M 57 59 C 52 84 65 98 84 100 C 103 98 116 84 111 59 C 104 65 95 66 84 65 C 73 66 64 65 57 59 Z"
        fill="#FAF2E6"
        stroke="#E4D7C3"
        strokeWidth="1.5"
      />
      <path d="M 65 66 Q 74 61 84 66 Q 94 61 103 66 Q 94 74 84 69 Q 74 74 65 66 Z" fill="#FFFFFF" />

      {/* Warm Eyes & Rosy Nose */}
      {renderStoryEyes(expression, 72, 96, 52, '#FAF2E6', '#231715')}
      <circle cx="84" cy="59" r="5.2" fill="#E36E64" />
      <circle cx="82.5" cy="57.5" r="1.5" fill="#FDE2C8" opacity="0.7" />
      {renderStoryMouth(expression, 84, 74, '#7D2028')}

      {/* Santa Velvet Hat with Holly & Pom */}
      <path d="M 56 44 C 58 14 98 11 118 29 L 130 43 L 112 48 L 102 36 Z" fill="#C82838" />
      <circle cx="128" cy="43" r="8" fill="#FAF2E6" stroke="#E2D5BF" strokeWidth="1.5" />
      <rect x="53" y="39" width="60" height="12" rx="6" fill="#FAF2E6" stroke="#E2D5BF" strokeWidth="1.5" />
      <ellipse cx="63" cy="40" rx="5.5" ry="2.7" fill="#166B4E" transform="rotate(-24 63 40)" />
      <ellipse cx="70" cy="40" rx="5.5" ry="2.7" fill="#166B4E" transform="rotate(24 70 40)" />
      <circle cx="66.5" cy="42.5" r="2.8" fill="#C82838" />
    </svg>
  );
};

/**
 * JINGLE — Cute Hovering Glossy Pearl-White Helper Robot
 * Matches our hero EVE-style silhouette: smooth rounded white head, sleek dark visor screen
 * with glowing sky-blue eyes & smile, hovering tapered pearl-white egg torso, sleek paddle arms,
 * and optional festive knit scarf.
 */
export const JingleCharacter: React.FC<CharacterProps> = ({
  expression = 'neutral',
  className = '',
  size = 120,
}) => {
  const eyeGlow = '#38BDF8';
  const eyeBright = '#93E6FF';

  const renderBlueScreenFace = () => {
    if (expression === 'delighted') {
      return (
        <g>
          <path d="M 55 56 Q 63 45 71 56" fill="none" stroke={eyeBright} strokeWidth="4.2" strokeLinecap="round" />
          <path d="M 85 56 Q 93 45 101 56" fill="none" stroke={eyeBright} strokeWidth="4.2" strokeLinecap="round" />
          <path d="M 67 66 Q 78 77 89 66" fill="none" stroke={eyeGlow} strokeWidth="3.8" strokeLinecap="round" />
        </g>
      );
    }
    if (expression === 'worried') {
      return (
        <g>
          <ellipse cx="63" cy="56" rx="5.5" ry="6.2" fill={eyeBright} />
          <ellipse cx="93" cy="56" rx="5.5" ry="6.2" fill={eyeBright} />
          <path d="M 54 46 L 70 49" stroke={eyeGlow} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M 102 46 L 86 49" stroke={eyeGlow} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M 69 71 Q 78 65 87 71" fill="none" stroke={eyeGlow} strokeWidth="3.2" strokeLinecap="round" />
        </g>
      );
    }
    if (expression === 'surprised') {
      return (
        <g>
          <circle cx="63" cy="55" r="6.5" fill={eyeBright} />
          <circle cx="93" cy="55" r="6.5" fill={eyeBright} />
          <circle cx="65" cy="52.5" r="2" fill="#FFFFFF" />
          <circle cx="95" cy="52.5" r="2" fill="#FFFFFF" />
          <ellipse cx="78" cy="69" rx="4.5" ry="5.5" fill={eyeGlow} />
        </g>
      );
    }
    if (expression === 'determined') {
      return (
        <g>
          <rect x="55" y="50" width="15" height="9" rx="4.5" fill={eyeBright} />
          <rect x="86" y="50" width="15" height="9" rx="4.5" fill={eyeBright} />
          <path d="M 69 68 Q 78 73 87 68" fill="none" stroke={eyeGlow} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    }
    return (
      <g>
        <path d="M 56 56 Q 63 48 70 56" fill="none" stroke={eyeBright} strokeWidth="4" strokeLinecap="round" />
        <path d="M 86 56 Q 93 48 100 56" fill="none" stroke={eyeBright} strokeWidth="4" strokeLinecap="round" />
        <path d="M 69 66 Q 78 73 87 66" fill="none" stroke={eyeGlow} strokeWidth="3.5" strokeLinecap="round" />
      </g>
    );
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 156 168"
      className={className}
      role="img"
      aria-label="Jingle the Cute Floating White Robot"
    >
      <defs>
        <radialGradient id="whiteRobotShell" cx="35%" cy="25%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#EDF4FA" />
          <stop offset="100%" stopColor="#C4D4E4" />
        </radialGradient>
        <linearGradient id="visorScreenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#142034" />
          <stop offset="100%" stopColor="#050A14" />
        </linearGradient>
      </defs>

      {/* Soft Hover Shadow */}
      <ellipse cx="78" cy="158" rx="30" ry="5.5" fill="#06120E" opacity="0.4" />

      {/* Sleek Tapered Floating Paddle Arms */}
      <path
        d="M 42 94 C 24 98 18 118 28 134 C 33 142 42 132 45 112 Z"
        fill="url(#whiteRobotShell)"
        stroke="#B5C7D9"
        strokeWidth="1.6"
      />
      <path
        d="M 114 94 C 132 98 138 118 128 134 C 123 142 114 132 111 112 Z"
        fill="url(#whiteRobotShell)"
        stroke="#B5C7D9"
        strokeWidth="1.6"
      />

      {/* Hovering Tapered Pearl-White Egg Capsule Body */}
      <path
        d="M 45 92 C 45 84 111 84 111 92 C 111 124 94 148 78 148 C 62 148 45 124 45 92 Z"
        fill="url(#whiteRobotShell)"
        stroke="#B5C7D9"
        strokeWidth="1.8"
      />
      <path
        d="M 54 96 C 54 116 62 134 72 140"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3"
        opacity="0.65"
        strokeLinecap="round"
      />

      {/* Cozy Striped Christmas Scarf Accent (No Suit) */}
      <path d="M 49 85 Q 78 93 107 85 L 105 93 Q 78 99 51 93 Z" fill="#166B4E" />
      <path d="M 55 88 Q 78 95 101 88" fill="none" stroke="#C82838" strokeWidth="3.2" strokeDasharray="6 4" />
      <rect x="86" y="88" width="10" height="18" rx="4" fill="#C82838" />
      <line x1="86" y1="95" x2="96" y2="95" stroke="#FAF2E6" strokeWidth="2.5" />

      {/* Smooth Dome White Head */}
      <ellipse cx="78" cy="54" rx="42" ry="33" fill="url(#whiteRobotShell)" stroke="#B5C7D9" strokeWidth="1.8" />
      <path
        d="M 52 29 Q 78 21 102 29"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3"
        opacity="0.7"
        strokeLinecap="round"
      />

      {/* Glossy Curved Black Visor + Glowing Sky-Blue LED Eyes & Smile */}
      <ellipse cx="78" cy="58" rx="32" ry="22" fill="url(#visorScreenGrad)" stroke="#334B6B" strokeWidth="1.8" />
      <path d="M 52 45 Q 78 37 103 46" fill="none" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.22" strokeLinecap="round" />
      {renderBlueScreenFace()}
    </svg>
  );
};

/**
 * RENDI — Cozy Storybook Reindeer Hero
 * Warm chestnut fur shading, sculpted golden antlers, knitted green-and-cream scarf,
 * brass jingle bell, and glowing crimson nose.
 */
export const ReindeerCharacter: React.FC<CharacterProps> = ({
  expression = 'neutral',
  className = '',
  size = 124,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 168"
      className={className}
      role="img"
      aria-label="Rendi the Reindeer"
    >
      <defs>
        <linearGradient id="deerFurGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#B8774C" />
          <stop offset="100%" stopColor="#7C4A2B" />
        </linearGradient>
      </defs>

      <ellipse cx="80" cy="156" rx="42" ry="7" fill="#0B0708" opacity="0.45" />

      {/* Sculpted Antlers */}
      <g stroke="#DFAA4B" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M 60 40 C 50 24 46 15 39 9" />
        <path d="M 50 26 L 36 23" />
        <path d="M 54 31 L 60 17" />
        <path d="M 100 40 C 110 24 114 15 121 9" />
        <path d="M 110 26 L 124 23" />
        <path d="M 106 31 L 100 17" />
      </g>

      {/* Ears */}
      <ellipse cx="44" cy="49" rx="12" ry="6.5" fill="#9E623B" transform="rotate(-22 44 49)" />
      <ellipse cx="116" cy="49" rx="12" ry="6.5" fill="#7D4A2B" transform="rotate(22 116 49)" />
      <ellipse cx="44" cy="50" rx="6.5" ry="3.2" fill="#F4CBB0" transform="rotate(-22 44 50)" />
      <ellipse cx="116" cy="50" rx="6.5" ry="3.2" fill="#E3AD8A" transform="rotate(22 116 50)" />

      {/* Hooves */}
      <rect x="58" y="138" width="16" height="16" rx="4.5" fill="#2A1C18" />
      <rect x="86" y="138" width="16" height="16" rx="4.5" fill="#2A1C18" />

      {/* Torso + Cream Chest Patch */}
      <ellipse cx="80" cy="119" rx="29" ry="27" fill="url(#deerFurGrad)" />
      <ellipse cx="80" cy="122" rx="17" ry="19" fill="#F4EAD8" />

      {/* Paws */}
      <ellipse cx="48" cy="113" rx="8.5" ry="15" fill="#9E623B" transform="rotate(20 48 113)" />
      <ellipse cx="112" cy="113" rx="8.5" ry="15" fill="#7D4A2B" transform="rotate(-20 112 113)" />

      {/* Crimson & Pine Collar + Brass Bell */}
      <path d="M 55 90 Q 80 101 105 90 L 102 101 Q 80 110 58 101 Z" fill="#C82838" />
      <path d="M 60 95 Q 80 103 100 95" fill="none" stroke="#166B4E" strokeWidth="3" />
      <circle cx="80" cy="105" r="8" fill="#E4B254" stroke="#241816" strokeWidth="2" />
      <circle cx="80" cy="106" r="2.1" fill="#241816" />

      {/* Head & Cream Muzzle */}
      <ellipse cx="80" cy="65" rx="29" ry="25" fill="url(#deerFurGrad)" />
      <ellipse cx="80" cy="75" rx="19" ry="14" fill="#F4EAD8" />
      <ellipse cx="57" cy="69" rx="4.8" ry="2.8" fill="#E87D84" opacity="0.65" />
      <ellipse cx="103" cy="69" rx="4.8" ry="2.8" fill="#E87D84" opacity="0.65" />

      {/* Eyes, Glowing Crimson Nose & Smile */}
      {renderStoryEyes(expression, 67, 93, 57, '#2A1C18', '#1F1615')}
      <circle cx="80" cy="70" r="11" fill="#D93848" opacity="0.3" className="twinkle-odd" />
      <circle cx="80" cy="70" r="6.8" fill="#C82838" />
      <circle cx="77.8" cy="67.8" r="2.1" fill="#FAF2E6" opacity="0.88" />
      {renderStoryMouth(expression, 80, 81, '#5C1B26')}
    </svg>
  );
};
