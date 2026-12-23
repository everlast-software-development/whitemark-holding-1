import { SERVICE_FACETS } from "@/components/brand/geometry";
import { SiteLink } from "@/components/site-link";

const LINKS = [
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "News", href: "/news" },
  { label: "Contact", href: "/contact" },
];

/** The lower of the two bronze slabs that part above it (see Closing). */
export function SiteFooter() {
  return (
    <footer className="wm-sec wm-foot" data-tone="bronze">
      <div className="wm-in wm-foot__in">
        <div className="wm-foot__who">
          <p className="wm-foot__name">WHITE MARK</p>
          <p className="wm-foot__tag">Embrace the future</p>
        </div>
        <nav className="wm-foot__links" aria-labelledby="wm-foot-l">
          <h2 id="wm-foot-l" className="wm-kicker">
            Useful Links
          </h2>
          <ul>
            {LINKS.map((l) => (
              <li key={l.label}>
                <SiteLink href={l.href} className="wm-foot__link wm-uline">
                  {l.label}
                </SiteLink>
              </li>
            ))}
          </ul>
        </nav>
        <nav className="wm-foot__svcs" aria-labelledby="wm-foot-s">
          <h2 id="wm-foot-s" className="wm-kicker">
            Services
          </h2>
          <ul>
            {SERVICE_FACETS.map((s) => (
              <li key={s.id}>
                <SiteLink href={s.href!} className="wm-foot__link wm-uline">
                  {s.label}
                </SiteLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="wm-foot__place">
          <h2 className="wm-kicker">Find Our Location</h2>
          <p>Abu Dhabi – UAE</p>
          <a href="mailto:info@whitemarktrading.com" className="wm-foot__link wm-uline">
            info@whitemarktrading.com
          </a>
        </div>
        <div className="wm-foot__base">
          <p>Copyright ©2026 White Mark.</p>
          <a href="#main" data-scroll-duration="2.2" className="wm-foot__link wm-uline">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
