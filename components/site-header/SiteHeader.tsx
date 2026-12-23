"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { FacetGlyph, WMark } from "@/components/brand/WMark";
import { SERVICE_FACETS, type FacetId } from "@/components/brand/geometry";
import { SiteLink } from "@/components/site-link";
import { gsap, ScrollTrigger, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis-store";

const NAV = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services", children: SERVICE_FACETS },
  { label: "News", href: "/news" },
  { label: "Contact", href: "/contact" },
] as const;

/** Tell the hero which facet to light up (null clears). */
export const signalFacet = (f: FacetId | null) =>
  window.dispatchEvent(new CustomEvent<FacetId | null>("wm:facet", { detail: f }));

function animatePanel(panel: HTMLElement, open: boolean) {
  const rows = panel.querySelectorAll(".wm-dd__row");
  gsap.killTweensOf([panel, rows]);
  if (prefersReducedMotion()) {
    gsap.to(panel, { autoAlpha: open ? 1 : 0, duration: 0.15 });
    return;
  }
  if (open) {
    gsap.set(panel, { autoAlpha: 1 });
    gsap.fromTo(
      panel,
      { clipPath: "inset(0% 0% 100% 0%)" },
      // Clear the clip afterwards so the hover bridge above the panel stays reachable.
      { clipPath: "inset(0% 0% 0% 0%)", duration: 0.45, ease: "power3.out", onComplete: () => gsap.set(panel, { clearProps: "clipPath" }) },
    );
    gsap.fromTo(rows, { y: 8, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, stagger: 0.04, ease: "power3.out", delay: 0.06 });
  } else {
    gsap.fromTo(
      panel,
      { clipPath: "inset(0% 0% 0% 0%)" },
      { clipPath: "inset(0% 0% 100% 0%)", duration: 0.3, ease: "power2.in", onComplete: () => gsap.set(panel, { autoAlpha: 0 }) },
    );
  }
}

/** Opens the menu as a ▼ facet growing from the toggle (the mark's own shape). */
function animateMenu(menu: HTMLElement, toggle: HTMLElement, open: boolean) {
  const items = menu.querySelectorAll(".wm-mm__item, .wm-mm__foot");
  gsap.killTweensOf([menu, items]);
  if (prefersReducedMotion()) {
    gsap.to(menu, { autoAlpha: open ? 1 : 0, duration: 0.15 });
    return;
  }
  if (!open) {
    // On the way to another page it stays until the passage has covered it.
    if (document.documentElement.classList.contains("wm-covered")) gsap.set(menu, { autoAlpha: 0, delay: 0.42 });
    else gsap.to(menu, { autoAlpha: 0, duration: 0.3, ease: "power2.out" });
    return;
  }
  const r = toggle.getBoundingClientRect();
  const tx = r.left + r.width / 2;
  const ty = r.top + r.height / 2;
  const W = window.innerWidth;
  const H = window.innerHeight;
  gsap.set(menu, { autoAlpha: 1 });
  gsap.fromTo(
    menu,
    { clipPath: `polygon(${tx - 8}px ${ty - 8}px, ${tx + 8}px ${ty - 8}px, ${tx}px ${ty + 8}px)` },
    {
      clipPath: `polygon(${-2 * W}px 0px, ${3 * W}px 0px, ${0.5 * W}px ${4.5 * H}px)`,
      duration: 0.75,
      ease: "expo.inOut",
      onComplete: () => gsap.set(menu, { clearProps: "clipPath" }),
    },
  );
  gsap.fromTo(items, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.05, ease: "power3.out", delay: 0.35 });
}

function Chevron({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 4 6" width="6" height="8" aria-hidden="true" focusable="false">
      <path d="M0 0.5 L2 5.5 L4 0.5" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const navListRef = useRef<HTMLUListElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const servicesLiRef = useRef<HTMLLIElement>(null);
  const servicesBtnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);

  const [servicesOpen, setServicesOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);

  const pathname = usePathname();
  /* -1 where the menu has no entry: an address that does not exist. */
  const activeIndex = NAV.findIndex((n) => (n.href === "/" ? pathname === "/" : pathname.startsWith(n.href)));

  /* On the contact page itself the button goes to the form. */
  const contactHref = pathname === "/contact" ? "#wm-ct-name" : "/contact";

  /* On the home page the marker follows the section in view (PageSignals). */
  const home = pathname === "/";
  const [section, setSection] = useState(0);
  const marked = home ? section : activeIndex;
  const markedRef = useRef(marked);
  useEffect(() => {
    const onSection = (e: Event) => setSection(NAV.findIndex((n) => n.href === (e as CustomEvent<string>).detail));
    window.addEventListener("wm:section", onSection);
    return () => window.removeEventListener("wm:section", onSection);
  }, []);

  const panelId = useId();
  const menuId = "wm-menu";

  /* ---------- A ground of its own once the page has moved ---------- */
  // Not in useGSAP: a page that re-measures from inside its own GSAP context adopts every context
  // whose callbacks fire meanwhile, and would take the shared header's trigger down with it.
  useLayoutEffect(() => {
    const stick = (self: ScrollTrigger) => headerRef.current?.classList.toggle("is-stuck", !!self.isActive);
    const trigger = ScrollTrigger.create({
      start: 24,
      // Past any page length: "max" would switch the bar off again on the very last pixel.
      end: 1e7,
      onToggle: stick,
      // A new page starts at the top without a toggle, because it is measured on arrival.
      onRefresh: stick,
    });
    return () => trigger.kill();
  }, []);

  /* ---------- Active-link indicator ---------- */
  const indicatorTo = useRef<((x: number) => void) | null>(null);
  const centreOf = useCallback((i: number) => {
    const list = navListRef.current;
    const item = list?.children[i] as HTMLElement | undefined;
    const target = item?.querySelector<HTMLElement>(".wm-navlink");
    if (!target || !list) return 0;
    // Measured, not summed from offsetLeft: only one of the items is a positioned ancestor of its link.
    const box = target.getBoundingClientRect();
    return box.left - list.getBoundingClientRect().left + box.width / 2 - 3;
  }, []);

  useGSAP(() => {
    const ind = indicatorRef.current;
    if (!ind) return;
    const place = () => {
      gsap.killTweensOf(ind);
      gsap.set(ind, { x: centreOf(markedRef.current) });
      indicatorTo.current = prefersReducedMotion()
        ? (x: number) => gsap.set(ind, { x })
        : gsap.quickTo(ind, "x", { duration: 0.6, ease: "expo.out" });
    };
    place();
    window.addEventListener("resize", place);
    document.fonts?.ready.then(place);
    return () => window.removeEventListener("resize", place);
  }, { scope: headerRef });

  useEffect(() => {
    markedRef.current = marked;
    indicatorTo.current?.(centreOf(marked));
  }, [marked, centreOf]);

  const glideTo = (i: number) => indicatorTo.current?.(centreOf(i));
  const glideHome = () => indicatorTo.current?.(centreOf(marked));

  /* ---------- Services dropdown ---------- */
  const panelMounted = useRef(false);
  useEffect(() => {
    if (!panelMounted.current) {
      panelMounted.current = true;
      return;
    }
    if (panelRef.current) animatePanel(panelRef.current, servicesOpen);
  }, [servicesOpen]);

  const openServicesDelayed = () => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setServicesOpen(true), 120);
  };
  const closeServicesDelayed = () => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setServicesOpen(false), 160);
  };

  const rowLinks = () => Array.from(panelRef.current?.querySelectorAll<HTMLAnchorElement>("a") ?? []);

  const onServicesKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setServicesOpen(true);
      requestAnimationFrame(() => rowLinks()[0]?.focus());
    } else if (e.key === "Escape") {
      setServicesOpen(false);
    }
  };

  const onPanelKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const links = rowLinks();
    const i = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      links[(i + 1) % links.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (i <= 0) servicesBtnRef.current?.focus();
      else links[i - 1]?.focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setServicesOpen(false);
      servicesBtnRef.current?.focus();
    }
  };

  const onServicesBlur = (e: React.FocusEvent<HTMLLIElement>) => {
    if (!servicesLiRef.current?.contains(e.relatedTarget as Node)) setServicesOpen(false);
  };

  /* ---------- Mobile menu ---------- */
  const menuMounted = useRef(false);
  useEffect(() => {
    if (!menuMounted.current) {
      menuMounted.current = true;
      return;
    }
    if (menuRef.current && toggleRef.current) animateMenu(menuRef.current, toggleRef.current, menuOpen);
    const lenis = getLenis();
    if (menuOpen) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
      requestAnimationFrame(() => menuRef.current?.querySelector<HTMLElement>("a, button")?.focus());
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
    }
  }, [menuOpen]);

  // Close the mobile menu if the viewport grows into the desktop layout.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setMenuOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const onMenuKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      setMenuOpen(false);
      toggleRef.current?.focus();
      return;
    }
    if (e.key !== "Tab") return;
    const focusables = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [],
    ).filter((el) => el.offsetParent !== null);
    focusables.unshift(toggleRef.current!);
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <a className="wm-skip" href="#main">
        Skip to content
      </a>
      <header ref={headerRef} className="wm-header" data-menu-open={menuOpen || undefined}>
        <div className="wm-navrow">
          <SiteLink href="/" className="wm-logo" aria-label="White Mark – home">
            <WMark className="wm-logo__mark" mClass="wm-logo__m" />
            <span className="wm-logo__lockup" aria-hidden="true">
              <span className="wm-logo__word">
                WHITE MARK
              </span>
              <span className="wm-logo__tag">
                Embrace the future
              </span>
            </span>
          </SiteLink>

          <nav className="wm-nav" aria-label="Main" onPointerLeave={glideHome} onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) glideHome();
          }}>
            <ul ref={navListRef} className="wm-nav__list">
              {NAV.map((item, i) =>
                "children" in item ? (
                  <li
                    key={item.label}
                    ref={servicesLiRef}
                    className="wm-nav__item wm-nav__item--dd"
                    onPointerEnter={() => {
                      glideTo(i);
                      openServicesDelayed();
                    }}
                    onPointerLeave={closeServicesDelayed}
                    onBlur={onServicesBlur}
                  >
                    <button
                      ref={servicesBtnRef}
                      type="button"
                      className="wm-navlink"
                      aria-expanded={servicesOpen}
                      aria-controls={panelId}
                      onClick={() => setServicesOpen((o) => !o)}
                      onKeyDown={onServicesKey}
                      onFocus={() => glideTo(i)}
                    >
                      <span className="wm-clip">
                        <span className="wm-clip__in">
                          {item.label}
                          <Chevron className="wm-chev" />
                        </span>
                      </span>
                    </button>
                    <div id={panelId} ref={panelRef} className="wm-dd" onKeyDown={onPanelKey}>
                      <ul>
                        {item.children.map((s) => (
                          <li key={s.id}>
                            <SiteLink
                              href={s.href!}
                              className="wm-dd__row"
                              onPointerEnter={() => signalFacet(s.id)}
                              onPointerLeave={() => signalFacet(null)}
                              onFocus={() => signalFacet(s.id)}
                              onBlur={() => signalFacet(null)}
                              onClick={() => setServicesOpen(false)}
                            >
                              <FacetGlyph f={s.id} outline className="wm-dd__glyph" />
                              <span>{s.label}</span>
                            </SiteLink>
                          </li>
                        ))}
                        <li>
                          <SiteLink href={item.href} className="wm-dd__row wm-dd__row--all" onClick={() => setServicesOpen(false)}>
                            <span>All services</span>
                          </SiteLink>
                        </li>
                      </ul>
                    </div>
                  </li>
                ) : (
                  <li key={item.label} className="wm-nav__item" onPointerEnter={() => glideTo(i)}>
                    <SiteLink
                      href={item.href}
                      className="wm-navlink"
                      aria-current={i === activeIndex ? "page" : undefined}
                      onFocus={() => glideTo(i)}
                    >
                      <span className="wm-clip">
                        <span className="wm-clip__in">
                          {item.label}
                        </span>
                      </span>
                    </SiteLink>
                  </li>
                ),
              )}
            </ul>
            <span ref={indicatorRef} className="wm-nav__ind" hidden={marked < 0} aria-hidden="true">
              <FacetGlyph f={2} width={6} height={9} />
            </span>
          </nav>

          <div className="wm-navrow__end">
            <SiteLink href={contactHref} className="wm-btn wm-btn--hdr">
              <span className="wm-btn__label">Get in Touch</span>
            </SiteLink>
            <button
              ref={toggleRef}
              type="button"
              className="wm-toggle"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span className="wm-toggle__text">{menuOpen ? "Close" : "Menu"}</span>
              <span className="wm-toggle__glyph" aria-hidden="true">
                {menuOpen ? (
                  <svg viewBox="0 0 14 14" width="14" height="14">
                    <path d="M1 1 L13 13 M13 1 L1 13" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                ) : (
                  <WMark facets={[1, 2, 3]} viewBox="0 0 240 96" width="22" height="9" />
                )}
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        id={menuId}
        ref={menuRef}
        className="wm-mm"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        onKeyDown={onMenuKey}
      >
        <ul className="wm-mm__list">
          {NAV.map((item) =>
            "children" in item ? (
              <li key={item.label} className="wm-mm__item">
                <button
                  type="button"
                  className="wm-mm__link"
                  aria-expanded={mobileServicesOpen}
                  aria-controls="wm-mm-services"
                  onClick={() => setMobileServicesOpen((o) => !o)}
                >
                  {item.label}
                  <Chevron className="wm-chev wm-chev--lg" />
                </button>
                <ul id="wm-mm-services" className="wm-mm__sub" hidden={!mobileServicesOpen}>
                  {item.children.map((s) => (
                    <li key={s.id}>
                      <SiteLink href={s.href!} className="wm-mm__sublink" onClick={closeMenu}>
                        <FacetGlyph f={s.id} width={10} height={16} />
                        {s.label}
                      </SiteLink>
                    </li>
                  ))}
                  <li>
                    <SiteLink href={item.href} className="wm-mm__sublink wm-mm__sublink--all" onClick={closeMenu}>
                      All services
                    </SiteLink>
                  </li>
                </ul>
              </li>
            ) : (
              <li key={item.label} className="wm-mm__item">
                <SiteLink href={item.href} className="wm-mm__link" onClick={closeMenu}>
                  {item.label}
                </SiteLink>
              </li>
            ),
          )}
        </ul>
        <div className="wm-mm__foot">
          <p>
            <span className="wm-label">Mail</span>
            <a href="mailto:info@whitemarktrading.com">info@whitemarktrading.com</a>
          </p>
          <p>
            <span className="wm-label">Find us</span>
            <span>Abu Dhabi – UAE</span>
          </p>
          <SiteLink href={contactHref} className="wm-btn wm-btn--block" onClick={closeMenu}>
            <span className="wm-btn__label">Get in Touch</span>
          </SiteLink>
        </div>
      </div>
    </>
  );
}
