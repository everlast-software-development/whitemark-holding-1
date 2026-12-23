import type { Metadata } from "next";
import { NotFound } from "@/components/not-found/NotFound";
import { PageSignals } from "@/components/site-header/PageSignals";

export const metadata: Metadata = { title: "Page not found" };

export default function Missing() {
  return (
    <div>
      <NotFound />
      <PageSignals />
    </div>
  );
}
