import type Lenis from "lenis";

let instance: Lenis | null = null;

export const setLenis = (lenis: Lenis | null) => {
  instance = lenis;
};

export const getLenis = () => instance;

/** Height of the visible (collapsed) header row, used as a scroll offset. */
export const headerOffset = () => {
  const row = document.querySelector<HTMLElement>(".wm-navrow");
  return row ? row.offsetHeight : 0;
};
