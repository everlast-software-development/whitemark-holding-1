import { gsap } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis-store";
import { getArrival } from "@/lib/passage";
import { ORDER, fullBox, hangAt, HANG_DELAY, middleBox, pieceAt, stoneIn, toPath, zoom, type Box, type Stone } from "./pieces";

/** Seconds a page may keep its visitor waiting; whatever is still missing then arrives in the open page. */
const PATIENCE = 6;
/** Milliseconds the covered screen may stand still before it turns into the loader. */
const GRACE = 300;

const root = () => document.documentElement;
const shown = <T extends Element>(selector: string) =>
  Array.from(document.querySelectorAll<T>(selector)).filter((el) => el.getClientRects().length > 0);
const inWindow = (el: Element) => {
  const { top, bottom } = el.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight;
};
const frames = (n: number) => new Promise<void>((done) => {
  const next = () => (n-- > 0 ? requestAnimationFrame(next) : done());
  next();
});

/** Asks every frame, because an image that is still loading cannot be decoded yet. */
const decoded = (img: HTMLImageElement) => {
  let state = 0;
  return () => {
    if (!state && img.complete) {
      state = 1;
      img.decode().then(() => (state = 2), () => (state = 2));
    }
    return state === 2;
  };
};
const yes = () => true;

/**
 * What the five pieces wait for. On the home page each one waits for the photograph that lives in
 * it; elsewhere for the type (1, 5), the first photograph (2, 3) and the page itself (4). Only what
 * is in the window counts: a link can also lead to a section further down.
 */
const thingsToWaitFor = (): Array<() => boolean> => {
  let type = false;
  document.fonts.ready.then(() => (type = true));
  const hasType = () => type;
  const plate = shown(".wm-plate").find(inWindow);
  if (plate) return Array.from(plate.querySelectorAll<HTMLImageElement>(".wm-facet img")).map(decoded);
  const first = shown<HTMLImageElement>('main img[fetchpriority="high"]').find(inWindow);
  const photo = first ? decoded(first) : yes;
  return [hasType, photo, photo, yes, hasType];
};

/**
 * Loading and going from page to page are one gesture. A page is made of the five pieces of the W,
 * closed. Leaving it, they part, the white M opens between them, and they draw together into the
 * mark; teal stones slide into them, then slide on out, and the next page is behind. The loader is
 * the second half of that, with each stone waiting for something that really has to arrive.
 *
 * Everything is drawn in one full-window SVG from the state below: a white sheet with five holes,
 * the pale pieces, and the stones.
 */
export function createPassage(stage: HTMLElement, push: (href: string) => void) {
  const sheet = stage.querySelector<SVGPathElement>("[data-sheet]")!;
  const pales = Array.from(stage.querySelectorAll<SVGPathElement>(".wm-pass__stage [data-pale]"));
  const teals = Array.from(stage.querySelectorAll<SVGPathElement>("[data-teal]"));

  const stones: Stone[] = pales.map(() => ({ p: 0, q: 0 }));
  const state = { u: 0, closed: 0, sheet: true, pale: true };
  let from: Box = { cx: 0, cy: 0, s: 1 };
  let to = from;
  let W = 0, H = 0, tall = 0;
  /** The hero's plate, while it travels with the pieces. */
  let plate: { el: HTMLElement; left: number; top: number; s: number } | null = null;

  let busy = false;
  let dead = false;
  let running: gsap.core.Timeline | null = null;
  let committed: (() => void) | null = null;

  /* ---------- Drawing ---------- */
  const where = () => zoom(from, to, state.u);
  const draw = () => {
    const w = where();
    const x = w.cx - 120 * w.s, y = w.cy - 84 * w.s;
    const pieces = stones.map((_, i) => pieceAt(i, state.closed, tall));
    const outlines = pieces.map((p) => toPath(p, x, y, w.s));
    // Far larger than the window, in case that grows meanwhile (a turned phone, a browser bar sliding away).
    sheet.setAttribute("d", state.sheet ? `M-3000-3000H6000V6000H-3000Z${outlines.join("")}` : "");
    pieces.forEach((p, i) => {
      pales[i].setAttribute("d", state.pale ? outlines[i] : "");
      teals[i].setAttribute("d", toPath(stoneIn(i, p, stones[i]), x, y, w.s));
    });
    if (plate) {
      plate.el.style.translate = `${x - plate.left}px ${y - plate.top}px`;
      plate.el.style.scale = `${w.s / plate.s}`;
    }
  };
  const measure = () => {
    W = stage.clientWidth;
    H = stage.clientHeight;
    tall = fullBox(W, H).tall;
  };
  const standAt = (box: Box) => {
    from = to = box;
    state.u = 0;
  };
  const headFor = (box: Box) => {
    from = where();
    to = box;
    state.u = 0;
  };
  const clearStones = () => stones.forEach((s) => (s.p = s.q = 0));

  const boxOf = (el: Element): Box => {
    const r = el.getBoundingClientRect();
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, s: r.width / 240 };
  };
  /** The W of the page, if it stands in the window as the page opens on it. */
  const seat = () => {
    const offer = getArrival();
    if (!offer || window.scrollY > 4) return null;
    const { top, bottom } = offer.seat.getBoundingClientRect();
    return top >= 0 && (offer.cropped ? top < H : bottom <= H + 4) ? offer.seat : null;
  };

  /* ---------- Begin and end ---------- */
  const begin = () => {
    busy = true;
    stage.dataset.on = "";
    measure();
    root().classList.add("wm-covered");
    getLenis()?.stop();
    gsap.ticker.add(draw);
  };
  /** The page may start its own entrance. */
  const uncover = () => root().classList.remove("wm-covered");
  const end = () => {
    running?.kill();
    running = null;
    gsap.killTweensOf([state, ...stones]);
    gsap.ticker.remove(draw);
    uncover();
    delete stage.dataset.on;
    if (plate) {
      plate.el.style.translate = plate.el.style.scale = plate.el.style.transformOrigin = "";
      plate = null;
    }
    getLenis()?.start();
    busy = false;
  };

  const play = (tl: gsap.core.Timeline) =>
    new Promise<void>((done) => {
      running = tl;
      tl.eventCallback("onComplete", () => done()).play();
    });

  /** The stones slide on out of their pieces. */
  const letOut = (tl: gsap.core.Timeline, at: number, each: number, duration: number, ease = "power2.inOut") =>
    ORDER.forEach((i, n) => tl.to(stones[i], { q: 1, duration, ease }, at + n * each));

  /* ---------- Wait: each stone hangs in its piece until its thing has arrived ---------- */
  const wait = (since: number, things: Array<() => boolean>, isReady: () => boolean, quick: boolean) =>
    new Promise<void>((done) => {
      const start = performance.now() - since * 1000;
      const each = quick ? 0.02 : 0.045;
      const seated = stones.map(() => false);
      let free = 0;
      let last: gsap.core.Tween | null = null;
      const look = () => {
        if (dead) return gsap.ticker.remove(look);
        const t = (performance.now() - start) / 1000;
        const enough = t - since > PATIENCE;
        ORDER.forEach((i) => {
          if (seated[i]) return;
          if (t >= free && (enough || things[i]())) {
            seated[i] = true;
            free = t + each;
            last = gsap.to(stones[i], { p: 1, duration: quick ? 0.26 : 0.38, ease: "power2.inOut" });
          } else stones[i].p = hangAt(t);
        });
        // The pieces set off while the last stone is still settling.
        if (last && seated.every(Boolean) && last.duration() - last.time() < 0.06 && (enough || isReady())) {
          gsap.ticker.remove(look);
          done();
        }
      };
      gsap.ticker.add(look);
    });

  /* ---------- Open: the pieces take their place in the page, or become it ---------- */
  const open = (quick: boolean) => {
    const tl = gsap.timeline({ paused: true });
    const w = seat();
    if (w) {
      // The home page is the one page where the M stays open: the W is lowered into the hero, and the
      // hero's own photographs, travelling under the stones, are what they uncover.
      const box = boxOf(w);
      const rect = w.getBoundingClientRect();
      w.style.transformOrigin = "0 0";
      plate = { el: w, left: rect.left, top: rect.top, s: box.s };
      headFor(box);
      const entrance = getArrival()!.enter();
      const lift = quick ? 0.12 : 0.26;
      tl.to(state, { u: 1, duration: quick ? 0.6 : 0.72, ease: "wm.draw" }, 0);
      tl.set(state, { pale: false }, 0.07);
      letOut(tl, quick ? 0.08 : 0.2, 0.03, quick ? 0.4 : 0.44);
      tl.call(() => {
        state.sheet = false;
        uncover();
        entrance.play();
      }, undefined, lift);
    } else {
      headFor(fullBox(W, H).box);
      const d = quick ? 0.64 : 0.82;
      tl.to(state, { u: 1, duration: d, ease: "wm.open" }, 0.02);
      tl.to(state, { closed: 1, duration: d * 0.86, ease: "wm.open" }, d * 0.14 + 0.02);
      tl.set(state, { pale: false }, 0.07);
      letOut(tl, quick ? 0 : 0.08, 0, quick ? 0.27 : 0.34, "wm.leave");
      tl.call(uncover, undefined, 0.16);
    }
    return play(tl);
  };

  /* ---------- The first page ---------- */
  const load = async () => {
    // One frame late: in development React sets everything up twice, and only the second one stays.
    await frames(1);
    if (dead || !root().classList.contains("wm-load")) return;
    window.__wmPassage = true;
    const first = stage.querySelector<HTMLElement>("[data-first] svg")!;
    // The first frame has been running in CSS; go on from exactly there.
    const hanging = first.querySelector("[data-tip]")?.getAnimations?.()[0]?.currentTime;
    let again = false;
    try {
      again = sessionStorage.getItem("wm-seen") === "1";
      sessionStorage.setItem("wm-seen", "1");
    } catch {}
    begin();
    standAt(boxOf(first));
    const things = thingsToWaitFor();
    const home = window.location.pathname === "/";
    let type = false;
    document.fonts.ready.then(() => (type = true));
    draw();
    root().classList.remove("wm-load");
    await wait(typeof hanging === "number" ? hanging / 1000 : 0, things, () => type && (!home || !!getArrival()), again);
    if (dead) return;
    await open(again);
    if (!dead) end();
  };

  /* ---------- Another page ---------- */
  const travel = async (href: string) => {
    begin();
    clearStones();
    const { box } = fullBox(W, H);
    // From a page that shows only a part of the W, the pieces still draw together into the whole mark.
    const w = getArrival()?.cropped ? null : seat();
    standAt(box);
    to = w ? boxOf(w) : middleBox(W, H);
    Object.assign(state, { u: 0, closed: 1, sheet: true, pale: false });

    let here = false;
    committed = () => {
      committed = null;
      // PageSignals settles the scroll position one frame after the page is in place.
      frames(2).then(() => (here = true));
    };

    // The page parts into its five pieces, and they draw together.
    const tl = gsap.timeline({ paused: true });
    tl.to(state, { closed: 0, duration: 0.4, ease: "power1.out" }, 0);
    tl.to(state, { u: 1, duration: 0.44, ease: "wm.draw" }, 0);
    ORDER.forEach((i, n) => tl.to(stones[i], { p: 1, duration: 0.26, ease: "power2.inOut" }, 0.06 + n * 0.012));
    // The new page is put in place once the last stone covers the old one: the screen stands still meanwhile.
    tl.call(push, [href], 0.38);
    await play(tl);

    let things: Array<() => boolean> | null = null;
    const have = (i: number) => here && (things ??= thingsToWaitFor())[i]();
    const all = () => ORDER.every(have);
    const soon = await new Promise<boolean>((done) => {
      let stood = 0;
      let last = performance.now();
      const look = () => {
        const now = performance.now();
        // A long frame is the new page being put in place, and must not count as waiting.
        stood += Math.min(34, now - last);
        last = now;
        const ready = all();
        if (!dead && !ready && stood < GRACE) return;
        gsap.ticker.remove(look);
        done(ready);
      };
      gsap.ticker.add(look);
    });
    if (!soon && !dead) {
      // Not here yet: carry on drawing together, into the loader, and wait as it waits.
      const small = { cx: W / 2, cy: H / 2, s: Math.min(320, Math.max(208, 0.2 * W)) / 240 };
      headFor(small);
      const shrink = gsap.timeline({ paused: true });
      shrink.set(state, { pale: true }, 0);
      shrink.to(state, { u: 1, duration: 0.6, ease: "wm.open" }, 0);
      letOut(shrink, 0.06, 0.02, 0.36);
      await play(shrink);
      if (dead) return;
      clearStones();
      await wait(HANG_DELAY, stones.map((_, i) => () => have(i)), () => here, false);
      if (dead) return;
      await open(false);
    } else if (!dead) await open(true);
    if (!dead) end();
  };

  return {
    load,
    go(href: string) {
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return false;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
      if (!busy) void travel(url.pathname + url.search + url.hash);
      return true;
    },
    /** Another page is in place. */
    arrived: () => committed?.(),
    kill() {
      dead = true;
      if (busy) end();
    },
  };
}

declare global {
  interface Window {
    __wmPassage?: boolean;
  }
}
