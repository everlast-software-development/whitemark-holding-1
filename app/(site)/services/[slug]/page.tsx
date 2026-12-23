import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServicePage } from "@/components/service/ServicePage";
import { SERVICES } from "@/components/service/services";
import { PageSignals } from "@/components/site-header/PageSignals";

type Props = PageProps<"/services/[slug]">;

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return SERVICES.find((s) => s.slug === slug) ?? notFound();
};

/** The change of page may wait for the text, which is prerendered: the passage covers it. */
export const instant = false;

export const generateStaticParams = () => SERVICES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, lead } = await find(params);
  return { title, description: lead };
}

export default async function Page({ params }: Props) {
  const { slug } = await find(params);
  return (
    <div>
      <ServicePage slug={slug} />
      <PageSignals />
    </div>
  );
}
