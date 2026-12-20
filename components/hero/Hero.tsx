"use client";

import Image from "next/image";
import { useRef } from "react";
import burj from "@/public/DUBAI-Burj-Khalifa.jpg";
import { FacetGlyph, WMark } from "@/components/brand/WMark";
import {
  FACETS,
  FACET_ORDER,
  SERVICE_FACETS,
  VIEWBOX,
  facetBox,
  facetFramePath,
  toClip,
  type FacetId,
} from "@/components/brand/geometry";
import type { StaticImageData } from "next/image";
import { gsap, MQ, ScrollTrigger, SplitText, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { getLenis, headerOffset } from "@/lib/lenis-store";
import { useMagnetic } from "@/lib/use-magnetic";

const LEAD =
  "White Mark is a UAE-based parent company specializing in the management, operation, and financial structuring of healthcare institutions and corporate entities. We build, control, and scale organizations for long-term success.";

/** One photograph per pillar, chosen for what that facet stands for. */
const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=80`;
const PILLAR_IMAGES: Record<FacetId, { src: string | StaticImageData; position: string }> = {
  1: { src: burj, position: "53% 50%" }, // Business Consultancy: the Burj Khalifa
  2: { src: unsplash("1770836037330-9184ab261ed0"), position: "62% 45%" }, // Healthcare: surgeon at work
  3: { src: unsplash("1561702469-c4239ced3f47"), position: "78% 55%" }, // General Trading: container port
  4: { src: unsplash("1734009775179-07f428483783"), position: "50% 40%" }, // HQ: Etihad Towers, Abu Dhabi
  5: { src: unsplash("1542753151-ce9f8deca38d"), position: "45% 50%" }, // International: wing over city lights
};
const PLATE_LABEL =
  "The White Mark W. Its five facets show the Burj Khalifa, a surgeon at work, a container port, the Etihad Towers in Abu Dhabi, and an aircraft wing over city lights.";

const INK = "#0E1716";
const TEAL_DEEP = "#007873";

declare global {
  interface Window {
    __wmIntro?: boolean;
  }
}

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
const byOrder = <T extends Element>(els: T[]) =>
  FACET_ORDER.map((id) => els.find((el) => el.getAttribute("data-f") === String(id))).filter(Boolean) as T[];

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const pinRef = useRef<ScrollTrigger | null>(null);

  useMagnetic(ctaRef);

  /* ------------------------------------------------------------------ *
   * 1. Intro — runs once per load, only when the head script armed it.
   * ------------------------------------------------------------------ */
  useGSAP(
    (_ctx, contextSafe) => {
      const root = document.documentElement;
      if (!root.classList.contains("wm-intro") || prefersReducedMotion()) {
        root.classList.remove("wm-intro", "wm-intro-fast");
        return;
      }
      window.__wmIntro = true;
      const mountedAt = performance.now();
      let cancelled = false;
      let built = false;

      const release = () => {
        root.classList.remove("wm-intro", "wm-intro-fast");
        window.dispatchEvent(new Event("wm:intro-done"));
      };
      const fallback = window.setTimeout(() => !built && release(), 2000);

      const build = contextSafe!(() => {
        if (cancelled) return;
        built = true;
        const hero = heroRef.current!;
        const header = document.querySelector<HTMLElement>(".wm-header");
        const q = gsap.utils.selector(hero);
        const hq = <T extends Element = HTMLElement>(sel: string) =>
          header ? Array.from(header.querySelectorAll<T & Element>(sel)) : [];

        const h1 = q(".wm-h1")[0] as HTMLElement;
        const lead = q(".wm-lead")[0] as HTMLElement;
        const wordmark = hq(".wm-logo__word")[0];
        const frames = byOrder(q(".wm-facet__frame path") as Element[]);
        const ticks = q(".wm-tick");
        const clips = byOrder(q(".wm-facet__clip") as HTMLElement[]);
        const teal = q(".wm-facet__teal");
        const imgs = q(".wm-facet__img");
        const heroCta = q(".wm-tb-a .wm-btn")[0];
        const hdrCta = hq(".wm-btn--hdr")[0];

        const h1Split = SplitText.create(h1, { type: "lines", mask: "lines", linesClass: "wm-line" });
        const leadSplit = SplitText.create(lead, { type: "lines", linesClass: "wm-lead-line" });
        const wordSplit = wordmark ? SplitText.create(wordmark, { type: "chars", mask: "chars" }) : null;

        const f2Img = hero.querySelector<HTMLImageElement>('.wm-facet[data-f="2"] img');
        let ready = false;
        const readyP = Promise.race([
          (f2Img?.decode?.() ?? Promise.resolve()).catch(() => undefined),
          wait(Math.max(0, 1800 - (performance.now() - mountedAt))),
        ]).then(() => {
          ready = true;
        });

        const complete = () => {
          h1Split.revert();
          leadSplit.revert();
          wordSplit?.revert();
          gsap.set([...clips, ...teal, heroCta, hdrCta, q(".wm-eyebrow__text")[0]].filter(Boolean), {
            clearProps: "clipPath,visibility,opacity",
          });
          gsap.set(frames, { clearProps: "strokeDasharray,strokeDashoffset" });
          gsap.set([hero, header].filter(Boolean), { clearProps: "visibility" });
          try {
            sessionStorage.setItem("wm-intro-seen", "1");
          } catch {}
          release();
          ScrollTrigger.refresh();
        };

        const tl = gsap.timeline({ paused: true, defaults: { ease: "wm.out" }, onComplete: complete });

        // The plotter: datum, then the five pillar frames traced one by one.
        tl.fromTo(".wm-datum", { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "wm.inOut", transformOrigin: "0% 50%" }, 0);
        frames.forEach((frame, i) =>
          tl.fromTo(frame, { drawSVG: "0% 0%" }, { drawSVG: "0% 100%", duration: 0.9, ease: "power2.inOut" }, 0.1 + i * 0.12),
        );

        // Header.
        tl.fromTo(byOrder(hq<SVGPolygonElement>('[data-hi="logo-f"]')), { autoAlpha: 0, y: -6 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06 }, 0.2);
        tl.fromTo(ticks, { autoAlpha: 0, y: -5 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.025 }, 0.3);
        if (wordSplit) tl.fromTo(wordSplit.chars, { yPercent: 100 }, { yPercent: 0, duration: 0.7, stagger: 0.018 }, 0.35);
        tl.fromTo(hq('[data-hi="nav"]'), { yPercent: 110 }, { yPercent: 0, duration: 0.8, stagger: 0.05 }, 0.4);
        tl.fromTo(h1Split.lines, { yPercent: 105 }, { yPercent: 0, duration: 1.1, stagger: 0.1 }, 0.45);
        tl.fromTo(hq('[data-hi="top"]'), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.05, ease: "power2.out" }, 0.5);
        tl.fromTo(hq('[data-hi="tagline"]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: "power2.out" }, 0.6);
        if (hdrCta)
          tl.fromTo(hdrCta, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "wm.inOut" }, 0.6);

        // The W unfolds in solid teal inside its frames.
        clips.forEach((clip, i) => {
          const at = 0.6 + i * 0.08;
          tl.set(clip, { autoAlpha: 1 }, at);
          tl.fromTo(
            clip,
            { clipPath: clip.style.getPropertyValue("--seed") },
            { clipPath: clip.style.getPropertyValue("--clip"), duration: 0.9, ease: "power4.inOut" },
            at,
          );
        });

        // Letters sharpen into chamfers; copy arrives.
        tl.fromTo(h1, { "--shrp": 0 }, { "--shrp": 100, duration: 1.4, ease: "power2.inOut" }, 0.8);
        tl.fromTo(q(".wm-eyebrow svg"), { scale: 0 }, { scale: 1, duration: 0.4, transformOrigin: "50% 50%" }, 1.0);
        tl.fromTo(q(".wm-eyebrow__text"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "power3.out" }, 1.05);
        tl.fromTo(leadSplit.lines, { autoAlpha: 0, yPercent: 40 }, { autoAlpha: 1, yPercent: 0, duration: 0.9, stagger: 0.045, ease: "power3.out" }, 1.1);

        // Exposure: the teal lifts like light climbing the tower.
        tl.fromTo(imgs, { scale: 1.14 }, { scale: 1, duration: 2.2, ease: "expo.out" }, 1.4);
        tl.add(() => {
          if (!ready) {
            tl.pause();
            readyP.then(() => tl.play());
          }
        }, 1.55);
        tl.fromTo(teal, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.2, ease: "power3.inOut" }, 1.6);

        // Settle the drawing, lay the ground, open the title block.
        tl.to(ticks, { opacity: 0.5, duration: 0.8, ease: "power2.out" }, 2.2);
        tl.fromTo(".wm-ground", { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "wm.inOut", transformOrigin: "0% 50%" }, 2.25);
        if (heroCta) {
          tl.fromTo(heroCta, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "wm.inOut" }, 2.4);
          tl.fromTo(q(".wm-tb-a .wm-clip__in"), { yPercent: 100 }, { yPercent: 0, duration: 0.6 }, 2.6);
        }
        tl.fromTo(".wm-tb-divider", { scaleY: 0 }, { scaleY: 1, duration: 0.6, stagger: 0.06, transformOrigin: "50% 0%" }, 2.45);
        tl.fromTo(".wm-svc .wm-label, .wm-svc li, .wm-hq", { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.07, ease: "power3.out" }, 2.55);
        tl.fromTo(".wm-cue", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "power2.out" }, 2.85);

        // Initial states are set; reveal the stage and run.
        gsap.set([hero, header].filter(Boolean), { visibility: "visible" });
        const fast = root.classList.contains("wm-intro-fast");
        tl.timeScale(fast ? 1.6 : window.innerWidth < 640 ? 1.25 : 1).play();

        // Any intent to move on speeds the intro up; scrolling is never locked.
        const hurry = () => {
          gsap.to(tl, { timeScale: 4, duration: 0.3 });
          stopHurry();
        };
        const evts = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
        const stopHurry = () => evts.forEach((e) => window.removeEventListener(e, hurry));
        evts.forEach((e) => window.addEventListener(e, hurry, { passive: true }));
        return stopHurry;
      });

      let stopHurry: (() => void) | undefined;
      Promise.race([document.fonts?.ready ?? Promise.resolve(), wait(600)]).then(() => {
        if (!cancelled) stopHurry = build() as (() => void) | undefined;
      });

      return () => {
        cancelled = true;
        window.clearTimeout(fallback);
        stopHurry?.();
      };
    },
    { scope: heroRef },
  );

  /* ------------------------------------------------------------------ *
   * 2. Scroll choreography + pointer, per breakpoint / preference.
   * ------------------------------------------------------------------ */
  useGSAP(
    () => {
      const hero = heroRef.current!;
      const q = gsap.utils.selector(hero);
      const mm = gsap.matchMedia();

      mm.add({ desk: MQ.desk, motion: MQ.motion, fine: MQ.fine }, (ctx) => {
        const { desk, motion, fine } = ctx.conditions as Record<string, boolean>;
        if (!motion) return;

        const plateBox = q(".wm-plate")[0] as HTMLElement;
        const facetEls = FACETS.map((f) => q(`.wm-facet[data-f="${f.id}"]`)[0] as HTMLElement);
        const moves = facetEls.map((el) => el.querySelector<HTMLElement>(".wm-facet__move")!);
        const plates = facetEls.map((el) => el.querySelector<HTMLElement>(".wm-facet__plate")!);
        const imgs = facetEls.map((el) => el.querySelector<HTMLElement>(".wm-facet__img")!);
        const svcLinks = new Map<FacetId, HTMLElement>(
          (q(".wm-svc a[data-f]") as HTMLElement[]).map((a) => [Number(a.dataset.f) as FacetId, a]),
        );

        // Scroll cue: the five facets breathe along their normals.
        const cuePolys = q(".wm-cue polygon") as unknown as SVGPolygonElement[];
        const cueLoop = gsap.timeline({ repeat: -1, paused: true });
        cuePolys.forEach((p) => {
          const f = FACETS.find((x) => String(x.id) === p.getAttribute("data-f"))!;
          cueLoop.to(p, { x: f.normal[0] * 12, y: f.normal[1] * 12, duration: 1.2, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0);
        });
        ScrollTrigger.create({
          trigger: hero,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => (self.isActive ? cueLoop.play() : cueLoop.pause()),
        });

        if (!desk) {
          // Tablet / mobile: a gentle scrubbed drift, no pin.
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: plateBox, start: "top 20%", end: "bottom top", scrub: 0.5, invalidateOnRefresh: true },
          });
          FACETS.forEach((f, i) => {
            tl.to(moves[i], { xPercent: f.vector[0] * 0.6, yPercent: f.vector[1] * 0.6 }, 0);
            tl.to(plates[i], {
              x: () => (-0.6 * f.vector[0] * plateBox.offsetWidth) / 100,
              y: () => (-0.6 * f.vector[1] * plateBox.offsetHeight) / 100,
            }, 0);
          });
          tl.to(".wm-h1", { y: -24 }, 0);
          return;
        }

        /* ---- Desktop: the exploded drawing (pinned) ---- */
        const tags = facetEls.map((el) => el.querySelector<HTMLElement>(".wm-tag")!);
        const clampTags = () => {
          const vw = document.documentElement.clientWidth;
          const m = parseFloat(getComputedStyle(hero.querySelector(".wm-hero__inner")!).paddingLeft) || 48;
          const pr = plateBox.getBoundingClientRect();
          tags.forEach((tag, i) => {
            const v = FACETS[i].vector;
            const left = pr.left + tag.offsetLeft - tag.offsetWidth / 2 + (1.1 * v[0] * pr.width) / 100;
            const right = left + tag.offsetWidth;
            const margin = Math.max(m, 24);
            let shift = 0;
            if (right > vw - margin) shift = vw - margin - right;
            if (left + shift < margin) shift = margin - left;
            gsap.set(tag, { x: shift });
          });
        };
        clampTags();
        ScrollTrigger.addEventListener("refresh", clampTags);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "+=120%",
            pin: true,
            pinSpacing: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        pinRef.current = tl.scrollTrigger ?? null;

        const T0 = 0.001; // keep progress-0 renders from touching intro-owned targets
        tl.fromTo(".wm-cue", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.1, immediateRender: false }, T0);
        tl.fromTo(".wm-intro-block > *", { y: 0, autoAlpha: 1 }, { y: -40, autoAlpha: 0, duration: 0.3, stagger: 0.04, ease: "power1.in", immediateRender: false }, T0);
        tl.fromTo(".wm-tick", { opacity: 0.5 }, { opacity: 0.2, duration: 0.2, immediateRender: false }, T0);

        FACETS.forEach((f, i) => {
          const [vx, vy] = f.vector;
          tl.to(moves[i], { xPercent: vx, yPercent: vy, duration: 0.5, ease: "power2.inOut" }, 0.05);
          tl.to(plates[i], {
            x: () => (-0.7 * vx * plateBox.offsetWidth) / 100,
            y: () => (-0.7 * vy * plateBox.offsetHeight) / 100,
            scale: 1.06,
            duration: 0.5,
            ease: "power2.inOut",
          }, 0.05);
          // Keep drifting so the scene never freezes inside the pin.
          tl.to(moves[i], { xPercent: vx * 1.1, yPercent: vy * 1.1, duration: 0.35 }, 0.65);
          tl.to(plates[i], {
            x: () => (-0.77 * vx * plateBox.offsetWidth) / 100,
            y: () => (-0.77 * vy * plateBox.offsetHeight) / 100,
            duration: 0.35,
          }, 0.65);
        });

        // The teal M holds still while the W comes apart around it.

        // Annotate the drawing.
        FACET_ORDER.forEach((id, i) => {
          const idx = FACETS.findIndex((f) => f.id === id);
          const tag = tags[idx];
          const at = 0.35 + i * 0.05;
          tl.fromTo(tag, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.12, ease: "power2.out", immediateRender: false }, at);
          tl.fromTo(tag.querySelector(".wm-tag__in"), { y: 6, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.08, immediateRender: false }, at + 0.06);
          const link = svcLinks.get(id);
          if (link) {
            tl.fromTo(link, { color: INK }, { color: TEAL_DEEP, duration: 0.12, immediateRender: false }, at);
            tl.fromTo(link.querySelector(".wm-svc__u"), { scaleX: 0 }, { scaleX: 1, duration: 0.12, immediateRender: false }, at);
          }
        });

        if (!fine) {
          return () => ScrollTrigger.removeEventListener("refresh", clampTags);
        }

        /* ---- Pointer: depth parallax + facet/service cross-highlight ---- */
        let enabled = !document.documentElement.classList.contains("wm-intro");
        const onIntroDone = () => (enabled = true);
        window.addEventListener("wm:intro-done", onIntroDone);

        const fx = facetEls.map((el) => gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }));
        const fy = facetEls.map((el) => gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }));
        const ix = imgs.map((el) => gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }));
        const iy = imgs.map((el) => gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }));
        let parallaxActive = false;
        const settle = () => {
          if (!parallaxActive) return;
          parallaxActive = false;
          FACETS.forEach((_, i) => {
            fx[i](0); fy[i](0); ix[i](0); iy[i](0);
          });
        };
        const live = () => enabled && (pinRef.current?.progress ?? 0) < 0.05;

        const onMove = (e: PointerEvent) => {
          if (!live()) {
            settle();
            highlight(null);
            return;
          }
          parallaxActive = true;
          const r = plateBox.getBoundingClientRect();
          const nx = gsap.utils.clamp(-1, 1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2));
          const ny = gsap.utils.clamp(-1, 1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2));
          FACETS.forEach((f, i) => {
            fx[i](nx * 10 * f.depth);
            fy[i](ny * 10 * f.depth);
            ix[i](-nx * 5 * f.depth);
            iy[i](-ny * 5 * f.depth);
          });
        };

        const frameSvgs = facetEls.map((el) => el.querySelector<SVGSVGElement>(".wm-facet__frame")!);
        const dims = facetEls.map((el) => el.querySelector<HTMLElement>(".wm-facet__dim")!);

        let lit: FacetId | null = null;
        const highlight = (id: FacetId | null) => {
          if (id !== null && !live()) return;
          if (id === lit) return;
          lit = id;
          FACETS.forEach((f, i) => {
            // The lit pillar keeps its frame; the others' frames recede with their photos.
            gsap.to(frameSvgs[i], { opacity: id !== null && f.id !== id ? 0.3 : 1, duration: 0.45, ease: "power2.out", overwrite: true });
            gsap.to(dims[i], { opacity: id !== null && f.id !== id ? 0.38 : 0, duration: id === null ? 0.6 : 0.45, ease: "power2.out", overwrite: true });
          });
          svcLinks.forEach((a, fid) => a.classList.toggle("is-lit", fid === id));
        };

        const listeners: Array<[EventTarget, string, EventListener]> = [];
        const on = (t: EventTarget, type: string, fn: EventListener) => {
          t.addEventListener(type, fn);
          listeners.push([t, type, fn]);
        };
        on(hero, "pointermove", onMove as EventListener);
        on(hero, "pointerleave", () => {
          settle();
          highlight(null);
        });
        facetEls.forEach((el, i) => {
          const clip = el.querySelector(".wm-facet__clip")!;
          on(clip, "pointerenter", () => highlight(FACETS[i].id));
          on(clip, "pointerleave", () => highlight(null));
        });
        svcLinks.forEach((a, id) => {
          on(a, "pointerenter", () => highlight(id));
          on(a, "pointerleave", () => highlight(null));
          on(a, "focus", () => highlight(id));
          on(a, "blur", () => highlight(null));
        });
        on(window, "wm:facet", ((e: CustomEvent<FacetId | null>) => highlight(e.detail)) as EventListener);

        return () => {
          listeners.forEach(([t, type, fn]) => t.removeEventListener(type, fn));
          window.removeEventListener("wm:intro-done", onIntroDone);
          ScrollTrigger.removeEventListener("refresh", clampTags);
          svcLinks.forEach((a) => a.classList.remove("is-lit"));
          pinRef.current = null;
        };
      });

      return () => mm.revert();
    },
    { scope: heroRef },
  );

  const onCue = () => {
    const st = pinRef.current;
    const lenis = getLenis();
    if (st) {
      // Land where every tag has finished revealing.
      const y = st.start + 0.72 * (st.end - st.start);
      if (lenis) lenis.scrollTo(y, { duration: 1.6 });
      else window.scrollTo({ top: y });
      return;
    }
    const target = document.getElementById("services");
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { offset: -headerOffset() });
    else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - headerOffset() });
  };

  return (
    <section ref={heroRef} className="wm-hero" aria-labelledby="wm-h1">
      <div className="wm-hero__inner">
        <h1 id="wm-h1" className="wm-h1">
          Take Full Control <br />
          of Your Operations
        </h1>

        <div className="wm-intro-block">
          <p className="wm-eyebrow">
            <FacetGlyph f={2} width={7} height={10.5} />
            <span className="wm-eyebrow__text">Parent company · Abu Dhabi, UAE</span>
          </p>
          <p className="wm-lead">{LEAD}</p>
        </div>

        <div className="wm-datum" aria-hidden="true" />
        <div className="wm-ticks" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} className="wm-tick" />
          ))}
        </div>

        <div className="wm-plate" role="img" aria-label={PLATE_LABEL}>
          {FACETS.map((f) => {
            const img = PILLAR_IMAGES[f.id];
            return (
            <div key={f.id} className="wm-facet" data-f={f.id} aria-hidden="true">
              <div className="wm-facet__move">
                <div
                  className="wm-facet__clip"
                  data-f={f.id}
                  style={{ "--clip": toClip(f.points), "--seed": toClip(f.seed) } as React.CSSProperties}
                >
                  <div className="wm-facet__plate" style={facetBox(f)}>
                    <div className="wm-facet__img">
                      <Image
                        src={img.src}
                        alt=""
                        fill
                        quality={80}
                        placeholder={typeof img.src === "string" ? "empty" : "blur"}
                        sizes="(min-width: 1024px) 60vw, 90vw"
                        className="object-cover"
                        style={{ objectPosition: img.position }}
                        {...(f.id === 2 ? { preload: true, fetchPriority: "high" as const } : { loading: "eager" as const })}
                      />
                    </div>
                  </div>
                  <div className="wm-facet__shade" />
                  <div className="wm-facet__dim" />
                  <div className="wm-facet__teal" />
                </div>
                {/* Teal frame around the photograph, a small white gap away. */}
                <svg className="wm-facet__frame" viewBox={VIEWBOX} preserveAspectRatio="none">
                  <path data-f={f.id} d={facetFramePath(f)} />
                </svg>
                <div className="wm-tag" data-row={f.row}>
                  <span className="wm-tag__in">
                    <span className="wm-tag__k">{f.kicker}</span>
                    <span className="wm-tag__n">{f.label}</span>
                  </span>
                </div>
              </div>
            </div>
            );
          })}
        </div>

        <div className="wm-ground" aria-hidden="true" />

        <div className="wm-title-block">
          <div className="wm-tb-cell wm-tb-a">
            <a ref={ctaRef} href="#services" className="wm-btn wm-btn--lg">
              <span className="wm-clip">
                <span className="wm-clip__in wm-btn__label">
                  Explore Our Services
                  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" className="wm-btn__arrow">
                    <path d="M6 1 V10.5 M1.5 6.5 L6 11 L10.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </span>
              </span>
            </a>
          </div>
          <div className="wm-tb-cell wm-tb-b">
            <i className="wm-tb-divider" aria-hidden="true" />
            <nav className="wm-svc" aria-label="Services">
              <span className="wm-label">Services</span>
              <ul>
                {SERVICE_FACETS.map((s) => (
                  <li key={s.id}>
                    <a href={s.href} data-f={s.id}>
                      <FacetGlyph f={s.id} className="wm-svc__glyph" />
                      <span className="wm-svc__t">
                        {s.label}
                        <span className="wm-svc__u" aria-hidden="true" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="wm-tb-cell wm-tb-c">
            <i className="wm-tb-divider" aria-hidden="true" />
            <button type="button" className="wm-cue" aria-label="Scroll to explore the mark" onClick={onCue}>
              <WMark className="wm-cue__mark" />
              <span className="wm-label wm-cue__t">Scroll</span>
            </button>
          </div>
          <p className="wm-hq">Headquartered in Abu Dhabi with networks spanning international markets.</p>
        </div>
      </div>
    </section>
  );
}
