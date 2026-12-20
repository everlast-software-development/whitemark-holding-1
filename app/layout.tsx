import type { Metadata } from "next";
import { Geologica, Martian_Mono } from "next/font/google";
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
  title: "White Mark – Business Consultancy, Healthcare Management, General Trading",
  description:
    "White Mark is a UAE-based parent company specializing in the management, operation, and financial structuring of healthcare institutions and corporate entities. We build, control, and scale organizations for long-term success.",
};

// Arms the intro before first paint (motion allowed, JS on). Falls back to the
// final state if the intro never starts.
const introScript = `(function(){try{var d=document.documentElement;if(matchMedia('(prefers-reduced-motion: no-preference)').matches){d.classList.add('wm-intro');try{if(sessionStorage.getItem('wm-intro-seen'))d.classList.add('wm-intro-fast')}catch(e){}setTimeout(function(){if(!window.__wmIntro)d.classList.remove('wm-intro','wm-intro-fast')},4000)}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geologica.variable} ${martian.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
