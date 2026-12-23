import type { Metadata } from "next";
import { NewsPage } from "@/components/news/NewsPage";
import { PageSignals } from "@/components/site-header/PageSignals";

export const metadata: Metadata = {
  title: "News",
  description: "Articles by White Mark on business growth, healthcare management and international trade.",
};

export default function News() {
  return (
    <div>
      <NewsPage />
      <PageSignals />
    </div>
  );
}
