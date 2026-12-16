/* Shared class strings for the light-blue outlined "lip" cards (Home eye-check sections, Booking Detail). */

/** Light-blue card with a blue outline + bottom lip. Add transition/active styles when it's a link. */
export const blueCard =
  "rounded-[24px] border border-[#2a78d8] dark:border-[#01D3E6] bg-[#e7f3fc] p-4 shadow-[0_5px_0_#1b6fd6] dark:shadow-[0_5px_0_#01D3E6] dark:bg-card";
export const blueCardPress =
  "block transition active:translate-y-[2px] active:shadow-[0_3px_0_#1b6fd6] dark:active:shadow-[0_3px_0_#01D3E6]";

/** White inner tile. */
export const tile = "rounded-2xl bg-white p-4 dark:bg-white/5";
/** Icon + label line at the top of a tile. */
export const tileLabel = "flex items-center gap-2 text-sm font-medium text-[#0f4d50] dark:text-teal";
/** Big value inside a tile. */
export const tileValue = "mt-1.5 text-lg font-bold text-[#1A1D50] dark:text-ink";
