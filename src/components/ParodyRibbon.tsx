import React from 'react';
import { siteConfig } from '../data/siteConfig';

/** Candy-cane strip that tells every visitor this is a parody, on every page. */
export const ParodyRibbon: React.FC = () => (
  <div role="note" className="parody-ribbon shrink-0 px-3 py-1.5 flex justify-center">
    <span className="bg-[#8f1424] text-white text-[12px] sm:text-[13px] font-bold leading-snug text-center rounded-full px-4 py-0.5">
      {siteConfig.parodyRibbon}
    </span>
  </div>
);
