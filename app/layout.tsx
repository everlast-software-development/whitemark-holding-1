import type { Metadata, Viewport } from "next";
import { Geologica, Martian_Mono } from "next/font/google";
import { Passage } from "@/components/passage/Passage";
import { SiteFooter } from "@/components/site-footer/SiteFooter";
import { PageStart } from "@/components/site-header/PageSignals";
import { SiteHeader } from "@/components/site-header/SiteHeader";
import { SmoothScroll } from "@/components/smooth-scroll";
import "lenis/dist/lenis.css";
import "./globals.css";

// Geologica's SHRP axis chamfers letter corners, echoing the facets of the W.
const geologica = Geologica({
  subsets: ["latin"],
  axes: ["SHRP"],
  variable: "--font-geologica",
  display: "swap",
});

const martian = Martian_Mono({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-martian",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "White Mark – Business Consultancy, Healthcare Management, General Trading",
    template: "%s – White Mark",
  },
  description:
    "White Mark is a UAE-based parent company specializing in the management, operation, and financial structuring of healthcare institutions and corporate entities. We build, control, and scale organizations for long-term success.",
};

export const viewport: Viewport = {
  themeColor: "#f4f6f5",
};

// Shows the loader before first paint (motion allowed, JS on), and takes it away again if the app
// never gets to run it.
const loadScript = `(function(){try{if(matchMedia('(prefers-reduced-motion: no-preference)').matches){var c=document.documentElement.classList;c.add('wm-load','wm-covered');setTimeout(function(){if(!window.__wmPassage)c.remove('wm-load','wm-covered')},8000)}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geologica.variable} ${martian.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: loadScript }} />
      </head>
      <body>
        <PageStart />
        <SiteHeader />
        {/* Next keeps the previous page in the document, hidden. What every page shares is
            rendered once, here, so that #main and the header are never doubled. */}
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
        <SmoothScroll />
        <Passage />
      </body>
    </html>
  );
}
