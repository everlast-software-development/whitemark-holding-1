"use client";

import Image from "next/image";
import { useId, useRef } from "react";
import type { FacetId } from "@/components/brand/geometry";
import { PIECE_DETAILS, PILLAR_IMAGES } from "@/components/brand/pillars";
import { SLICE, SLICE_ORDER, copyColumn, joinedState, openState, sliceClip, slicePhoto } from "@/components/brand/slices";
import { signalFacet } from "@/components/site-header/SiteHeader";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

/** How long the pointer has to stay on a piece before it opens, so crossing one on the way to another does nothing. */
const DWELL = 120;
/** How long the pointer may slip off the image before it closes. */
const GRACE = 140;
/** Below this width there is no room for slices and text side by side: the photograph opens full size instead. */
const MIN_FOR_SLICES = 540;
/** Where the text stands, and how far up it may reach, in viewBox units. */
const FOOT = 150;
const HEAD = 76;
/** How dark a slice is, and how dark once the pointer is on it and it is about to open. */
const DIM = 0.4;
const DIM_NEXT = 0.15;

const JOINED = joinedState();

/**
 * Details for the joined image. Pointing at a piece opens its photograph and
 * says what it stands for, while the other four stay in view as slices beside
 * it. What can be opened is always what can be seen: the pieces themselves are
 * the hit areas, and a piece always opens around the point it was entered at, so
 * nothing changes under a resting pointer. A tap opens a photograph full size,
 * and the next one closes it.
 *
 * Fills its positioned parent, which must be the 240:168 box of the W and show
 * the same joined image. A `wm:apart` event on window closes it: the hero sends
 * one when the pieces are about to separate again.
 */
export function PieceDetails() {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId();

  useGSAP(
    () => {
      const root = ref.current!;
      const all = <T extends HTMLElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));
      const pieces = all(".wm-peek__piece");
      const photos = all(".wm-peek__photo");
      const dims = all(".wm-peek__dim");
      const scrims = all(".wm-peek__scrim");
      const copies = all(".wm-peek__copy");
      const k = prefersReducedMotion() ? 0 : 1;

      /* ---- Moving the shared edges ---- */
      let now = JOINED.slice();
      let move: gsap.core.Tween | undefined;
      const paint = () => {
        pieces.forEach((el, i) => {
          el.style.clipPath = sliceClip(now, i);
          Object.assign(photos[i].style, slicePhoto(now, i));
        });
      };
      const moveTo = (to: number[], duration: number, done?: () => void) => {
        const from = now;
        const p = { t: 0 };
        move?.kill();
        move = gsap.to(p, {
          t: 1,
          duration: duration * k,
          ease: "power2.out",
          onUpdate: () => {
            now = from.map((v, i) => v + (to[i] - v) * p.t);
            paint();
          },
          onComplete: done,
        });
      };

      /* ---- Open, switch, close ---- */
      let current = -1;

      const show = (i: number, full = false) => {
        window.clearTimeout(timer);
        wanted = i;
        if (i === current) return;
        const slice = full || root.offsetWidth < MIN_FOR_SLICES ? 0 : SLICE;
        const first = current === -1;
        current = i;
        root.dataset.open = "";
        signalFacet(SLICE_ORDER[i]);
        moveTo(openState(i, slice), first ? 0.65 : 0.7);
        pieces.forEach((_, n) => {
          const on = n === i;
          gsap.to(dims[n], { opacity: on ? 0 : DIM, duration: 0.45 * k, ease: "power2.out", overwrite: true });
          gsap.to(scrims[n], { opacity: on ? 1 : 0, duration: 0.5 * k, ease: "power2.out", overwrite: true });
          if (!on) gsap.to(copies[n], { opacity: 0, duration: 0.12 * k, ease: "power1.out", overwrite: true });
        });
        Object.assign(copies[i].style, copyColumn(i, slice, FOOT, HEAD, 4));
        gsap.fromTo(copies[i], { opacity: 0 }, { opacity: 1, duration: 0.32 * k, delay: 0.26 * k, ease: "power1.out", overwrite: true });
      };

      const hide = (duration = 0.55) => {
        window.clearTimeout(timer);
        wanted = -1;
        if (current === -1) return;
        current = -1;
        signalFacet(null);
        gsap.to(copies, { opacity: 0, duration: 0.12 * k, ease: "power1.out", overwrite: true });
        gsap.to([...dims, ...scrims], { opacity: 0, duration: duration * 0.8 * k, ease: "power2.out", overwrite: true });
        moveTo(JOINED, duration, () => {
          delete root.dataset.open;
        });
      };

      /* ---- Pointer ---- */
      let timer = 0;
      /** The piece the pointer is on, open or about to be; -1 when it is off the image. */
      let wanted = -1;
      let touch = false;
      const pieceOf = (e: Event) => pieces.indexOf((e.target as Element).closest<HTMLElement>(".wm-peek__piece")!);

      const onMove = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        const i = pieceOf(e);
        if (i === wanted) return;
        wanted = i;
        window.clearTimeout(timer);
        hint(i);
        if (i !== -1 && i !== current) timer = window.setTimeout(() => show(i), DWELL);
      };
      /** Answers at once: the slice under the pointer lights up before it opens. */
      const hint = (i: number) => {
        if (current === -1) return;
        dims.forEach((el, n) => {
          if (n !== current) gsap.to(el, { opacity: n === i ? DIM_NEXT : DIM, duration: 0.15 * k, ease: "power1.out", overwrite: true });
        });
      };
      const onLeave = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        window.clearTimeout(timer);
        wanted = -1;
        hint(-1);
        timer = window.setTimeout(() => hide(), GRACE);
      };
      const onDown = (e: PointerEvent) => {
        touch = e.pointerType === "touch";
        // A tap anywhere else puts the image back together.
        if (touch && !root.contains(e.target as Node)) hide();
      };
      const onClick = (e: MouseEvent) => {
        const keyboard = e.detail === 0;
        if (current !== -1 && (keyboard || touch)) hide();
        else show(pieceOf(e), touch && !keyboard);
      };

      /* ---- Keyboard ---- */
      const onFocus = (e: FocusEvent) => {
        if ((e.target as Element).matches(":focus-visible")) show(pieceOf(e));
      };
      const onBlur = (e: FocusEvent) => {
        if (!root.contains(e.relatedTarget as Node | null)) hide();
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") hide();
      };
      const onApart = () => hide(0.25);

      root.addEventListener("pointermove", onMove);
      root.addEventListener("pointerleave", onLeave);
      root.addEventListener("click", onClick);
      root.addEventListener("focusin", onFocus);
      root.addEventListener("focusout", onBlur);
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("keydown", onKey);
      window.addEventListener("wm:apart", onApart);
      return () => {
        window.clearTimeout(timer);
        move?.kill();
        root.removeEventListener("pointermove", onMove);
        root.removeEventListener("pointerleave", onLeave);
        root.removeEventListener("click", onClick);
        root.removeEventListener("focusin", onFocus);
        root.removeEventListener("focusout", onBlur);
        window.removeEventListener("pointerdown", onDown);
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("wm:apart", onApart);
      };
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="wm-peek">
      {SLICE_ORDER.map((id: FacetId, i) => {
        const img = PILLAR_IMAGES[id];
        const d = PIECE_DETAILS[id];
        return (
          <div key={id} className="wm-peek__piece" data-f={id} style={{ clipPath: sliceClip(JOINED, i) }}>
            <div className="wm-peek__photo" style={slicePhoto(JOINED, i)}>
              <Image
                src={img.src}
                alt=""
                fill
                quality={80}
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-cover wm-facet__grade"
                style={{ objectPosition: img.position }}
              />
            </div>
            <div className="wm-peek__dim" />
            <div className="wm-peek__scrim" />
            <div className="wm-peek__copy" id={`${uid}-${id}`}>
              <p className="wm-peek__title">{d.title}</p>
              <p className="wm-peek__text">
                {/* Hyphenated words stay on one line. */}
                {d.text.split(/(\S+-\S+)/).map((part, n) =>
                  n % 2 ? (
                    <span key={n} className="whitespace-nowrap">
                      {part}
                    </span>
                  ) : (
                    part
                  ),
                )}
              </p>
            </div>
            <button type="button" className="wm-peek__hit" aria-label={d.title} aria-describedby={`${uid}-${id}`} />
          </div>
        );
      })}
    </div>
  );
}
