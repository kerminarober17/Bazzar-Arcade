import React, { useState } from 'react';
import { SantaCharacter, SnowyCharacter } from './Characters';

/**
 * Slim Candy-Cane & Pine Accent Strip blended under the header.
 */
export const FestiveGarlandStrip: React.FC = () => {
  return (
    <div
      className="w-full h-1.5 pointer-events-none select-none"
      style={{
        background:
          'repeating-linear-gradient(135deg, #C82838 0px, #C82838 14px, #FAF2E6 14px, #FAF2E6 24px, #166B4E 24px, #166B4E 38px)',
      }}
      aria-hidden="true"
    />
  );
};

/**
 * Hero Showcase Diorama featuring the 3D Disney Pixar Christmas Toy Arcade render.
 */
export const ChristmasArcadeDiorama: React.FC = () => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative w-full h-full min-h-[310px] bg-[#0B1F18] overflow-hidden">
      {!imgFailed ? (
        <img
          src="/src/assets/images/pixar_hero_bazaar_cute_1797361357747.jpg"
          alt="3D Pixar style Christmas Toy Arcade Plaza with Cute White Robot, Santa, Snowman, and Reindeer"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center block"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center gap-4 p-6 bg-[#122B22]">
          <SnowyCharacter expression="delighted" size={110} />
          <SantaCharacter expression="delighted" size={124} />
        </div>
      )}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, rgba(11, 31, 24, 0.35) 0%, rgba(11, 31, 24, 0) 32%)',
        }}
        aria-hidden="true"
      />
    </div>
  );
};
