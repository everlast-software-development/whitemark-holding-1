"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef } from "react";
import { falcon, glassRoof, mangroves, robotArm, rowingCrew, watchMovement } from "@/components/home/photos";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

type Value = {
  id: string;
  name: string;
  em: number;
  ls: number;
  text: string;
  photo: StaticImageData;
  position: string;
  /** Brightness, so that six very different photographs read as one set under white words. */
  light: number;
  /**
   * Sky and water have no upright: laid on its side, the photograph fills the wide slice. `width` is
   * how wide the file is then shown and `shift` how far it moves right between two slopes, in keystones.
   */
  turn?: { deg: number; width: number; shift: number };
};

/*
 * Widest word first, so that together they narrow like the closed W. `em` is the
 * measured width of the capitals (Geologica, weight 300, SHRP 100) at tracking
 * `ls`, without the tracking after the last letter. Copy is verbatim from
 * whitemarktrading.com; if a word changes, measure it again.
 */
const VALUES: Value[] = [
  { id: "empowerment", name: "Empowerment", em: 7.821, ls: -0.02, photo: falcon, position: "25% 50%", light: 0.94, turn: { deg: -90, width: 1.5, shift: 0 }, text: "We enable organizations to achieve their full potential by providing the structure, knowledge, and leadership needed to grow with confidence. We support sustainable growth." },
  { id: "responsibility", name: "Responsibility", em: 7.62, ls: -0.02, photo: mangroves, position: "50% 50%", light: 0.96, text: "We take full ownership of our decisions and their impact. Our commitment extends beyond business performance to ethical practices, regulatory compliance, and contributing positively to society." },
  { id: "innovation", name: "Innovation", em: 6.261, ls: 0, photo: robotArm, position: "50% 24%", light: 0.9, text: "We continuously evolve to stay ahead of industry demands. By integrating advanced technologies, we create solutions that position our clients for future success." },
  { id: "excellence", name: "Excellence", em: 6.039, ls: -0.02, photo: watchMovement, position: "50% 40%", light: 1.1, text: "We are committed to delivering the highest standards in every aspect of our work, from operational management to strategic execution, and exceptional results at every level." },
  { id: "inclusivity", name: "Inclusivity", em: 5.595, ls: -0.035, photo: rowingCrew, position: "50% 50%", light: 1.35, turn: { deg: 90, width: 0.67, shift: 0.09 }, text: "We value diverse perspectives and believe in strong partnerships. By fostering an inclusive and collaborative environment, we drive innovation and achieve better outcomes." },
  { id: "integrity", name: "Integrity", em: 4.869, ls: -0.02, photo: glassRoof, position: "50% 20%", light: 0.86, text: "We operate with transparency, honesty, and accountability. Trust is at the core of everything we do, guiding our relationships with partners, clients, and stakeholders." },
];

/*
 * The keystone is six slices between five shared edges. An edge is a number from
 * 0 to 1: how much of the open slice's extra height lies above it. The CSS builds
 * everything from these five, so any blend of two states still tiles the keystone
 * and still fits every word between the slopes. All closed slices are equally
 * high, which keeps a slice under the pointer that opened it.
 */
type Edges = Record<string, number>;
const edges = (at: (e: number) => number): Edges => Object.fromEntries([1, 2, 3, 4, 5].map((e) => [`--e${e}`, at(e)]));
const opened = (i: number) => edges((e) => (e > i ? 1 : 0));
const EVEN = edges((e) => e / 6);

/** How far each slice comes in from the side, in percent of the keystone's width. */
const SLIDE = [-20, 26, -30, 18, -24, 32];
/** The pointer has to rest on a slice this long before it opens, or stay on it that long while still moving. */
const REST = 90;
const LINGER = 260;

export function Values() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const key = q(".wm-vals__key")[0] as HTMLElement;
      const items = q(".wm-value") as HTMLElement[];
      const slices = q(".wm-value__slice") as HTMLElement[];

      let on = 0;
      const open = (i: number, duration = 0.75) => {
        on = i;
        items.forEach((el, n) => el.classList.toggle("is-on", n === i));
        gsap.to(key, { ...opened(i), duration: prefersReducedMotion() ? 0 : duration, ease: "power2.out", overwrite: true });
      };

      const itemOf = (e: Event) => items.indexOf((e.target as Element).closest<HTMLElement>(".wm-value__slice")?.parentElement as HTMLElement);
      let timer = 0;
      let aim = -1;
      let since = 0;
      let x = -1;
      let y = -1;
      const onMove = (e: PointerEvent) => {
        // The page moving under a still pointer is not a wish to open anything.
        if (e.pointerType !== "mouse" || (e.clientX === x && e.clientY === y)) return;
        x = e.clientX;
        y = e.clientY;
        const i = itemOf(e);
        if (i !== aim) {
          aim = i;
          since = e.timeStamp;
        } else if (e.timeStamp - since > LINGER - REST) return;
        window.clearTimeout(timer);
        if (i !== -1 && i !== on) timer = window.setTimeout(() => open(i), REST);
      };
      const onLeave = () => {
        window.clearTimeout(timer);
        aim = -1;
      };
      const onChoose = (e: Event) => {
        const i = itemOf(e);
        window.clearTimeout(timer);
        if (i !== -1 && i !== on) open(i);
      };
      const onFocus = (e: FocusEvent) => {
        if ((e.target as Element).matches(":focus-visible")) onChoose(e);
      };
      key.addEventListener("pointermove", onMove);
      key.addEventListener("pointerleave", onLeave);
      key.addEventListener("click", onChoose);
      key.addEventListener("focusin", onFocus);

      // Like courses of stone: six even slices slide home along their own line, then the first one opens.
      if (!prefersReducedMotion()) {
        items[0].classList.remove("is-on");
        gsap.set(key, EVEN);
        gsap
          .timeline({ scrollTrigger: { trigger: key, start: "top 62%", once: true } })
          .fromTo(
            slices,
            { xPercent: (i) => SLIDE[i] },
            { xPercent: 0, duration: 1.05, stagger: 0.045, ease: "wm.out", clearProps: "transform" },
          )
          .call(() => open(on, 0.95), undefined, 0.62);
      }

      return () => {
        window.clearTimeout(timer);
        key.removeEventListener("pointermove", onMove);
        key.removeEventListener("pointerleave", onLeave);
        key.removeEventListener("click", onChoose);
        key.removeEventListener("focusin", onFocus);
      };
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="values" className="wm-vals" aria-labelledby="wm-vals-h" data-tone="teal" data-nav="/about">
      <div className="wm-in wm-vals__in">
        <div className="wm-vals__h wm-display">
          <p className="wm-kicker">Our</p>
          <h2 id="wm-vals-h">Core Values</h2>
        </div>
        <ul className="wm-vals__key" style={opened(0) as React.CSSProperties}>
          {VALUES.map((v, i) => {
            const width = v.turn?.width ?? 1;
            const photo = (
              <Image
                src={v.photo}
                alt=""
                fill
                quality={80}
                sizes={`(min-width: 1024px) ${Math.round(65 * width)}vw, ${Math.round(100 * width)}vw`}
                className="object-cover wm-value__img"
                style={{ "--at": v.position, "--light": v.light } as React.CSSProperties}
              />
            );
            return (
              <li
                key={v.id}
                className={i ? "wm-value" : "wm-value is-on"}
                style={
                  {
                    "--i": i,
                    "--above": i ? `var(--e${i})` : 0,
                    "--below": i < 5 ? `var(--e${i + 1})` : 1,
                    "--em": v.em,
                    "--ls": `${v.ls}em`,
                  } as React.CSSProperties
                }
              >
                <h3 className="wm-value__slice">
                  <button type="button" className="wm-value__open" aria-describedby={`wm-v-${v.id}`}>
                    <span className="wm-value__pic">
                      {v.turn ? (
                        <span
                          className="wm-value__turned"
                          style={{ "--deg": `${v.turn.deg}deg`, "--shift": v.turn.shift } as React.CSSProperties}
                        >
                          {photo}
                        </span>
                      ) : (
                        photo
                      )}
                    </span>
                    <span className="wm-word">{v.name}</span>
                  </button>
                </h3>
                <p id={`wm-v-${v.id}`} className="wm-value__text">
                  {/* The last word never stands on a line of its own. */}
                  {v.text.replace(/ (\S+)$/, "\u00a0$1")}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
