import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticlePage } from "@/components/news/ArticlePage";
import { ARTICLES } from "@/components/news/articles";
import { PageSignals } from "@/components/site-header/PageSignals";

type Props = PageProps<"/news/[slug]">;

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return ARTICLES.find((a) => a.slug === slug) ?? notFound();
};

/** The change of page may wait for the text, which is prerendered: the passage covers it. */
export const instant = false;

export const generateStaticParams = () => ARTICLES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, excerpt } = await find(params);
  return { title, description: excerpt };
}

export default async function Page({ params }: Props) {
  const { slug } = await find(params);
  return (
    <div>
      <ArticlePage slug={slug} />
      <PageSignals />
    </div>
  );
}
