"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { passTo } from "@/lib/passage";

/**
 * Every link of the site. To another page it goes through the passage (components/passage); a
 * target on this page is a plain anchor, and SmoothScroll glides to it.
 */
export function SiteLink({ href, ...rest }: Omit<React.ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string }) {
  const pathname = usePathname();
  const [path, hash] = href.split("#");
  if (hash && (!path || path === pathname)) return <a href={`#${hash}`} {...rest} />;
  return <Link href={href} onNavigate={(e) => passTo(href) && e.preventDefault()} {...rest} />;
}
