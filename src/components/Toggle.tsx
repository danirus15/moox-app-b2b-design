"use client";

import { useTheme } from "./ThemeProvider";

/** Dark/Light mode switch wired to the global theme. */
export default function Toggle() {
  const { theme, toggle } = useTheme();
  const on = theme === "dark";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Toggle dark mode"
      onClick={toggle}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
        on ? "bg-[#5fd34d]" : "bg-neutral-300"
      }`}
    >
      <span
        className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
          on ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}
