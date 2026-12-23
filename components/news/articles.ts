import type { StaticImageData } from "next/image";
import type { FacetId } from "@/components/brand/geometry";
import { cargoShip, foldedFacade, meetingRoom, operatingLamp } from "@/components/home/photos";

export interface Article {
  slug: string;
  /** The service it belongs to (1, 2 or 3), whose name is also its topic. */
  service: FacetId;
  title: string;
  /** For the lists. */
  excerpt: string;
  photo: { src: StaticImageData; position: string };
  /** Paragraphs before the list; the last one introduces it. */
  before: readonly string[];
  points: readonly { title: string; text: string }[];
  after: readonly string[];
}

/** Verbatim from the articles on whitemarktrading.com. Their dates there are demo dates, so none are shown. */
export const ARTICLES: readonly Article[] = [
  {
    slug: "the-future-of-healthcare-management",
    service: 2,
    title: "The Future of Healthcare Management: Efficiency Meets Quality Care",
    excerpt:
      "Healthcare institutions today operate in a complex environment, balancing patient care, regulatory compliance, and operational efficiency.",
    photo: { src: operatingLamp, position: "50% 46%" },
    before: [
      "Healthcare institutions today operate in a complex environment, balancing patient care, regulatory compliance, and operational efficiency. Delivering high-quality healthcare requires not only skilled medical professionals but also expert management that ensures every process is streamlined and effective.",
      "White Mark’s Healthcare Management services are designed to optimize the entire operational ecosystem of healthcare facilities. Our team works closely with hospitals and clinics to:",
    ],
    points: [
      {
        title: "Streamline Operations",
        text: "Simplify workflows, reduce administrative burdens, and enhance efficiency across departments.",
      },
      {
        title: "Ensure Regulatory Compliance",
        text: "Keep facilities aligned with DOH and international healthcare standards.",
      },
      {
        title: "Elevate Patient-Centric Care",
        text: "Implement innovative processes that improve patient experiences and clinical outcomes.",
      },
    ],
    after: [
      "Our approach emphasizes data-driven decision-making, continuous improvement, and integrated management, allowing healthcare institutions to operate at peak efficiency without compromising on quality. By partnering with White Mark, hospitals and clinics can focus on what matters most: delivering exceptional patient care while achieving operational excellence.",
      "Healthcare management is no longer just about administration – it’s about creating systems that support sustainable, high-performing care.",
    ],
  },
  {
    slug: "the-crucial-role-of-market-insight",
    service: 1,
    title: "The Crucial Role of Market Insight in Business Expansion",
    excerpt: "Understanding your market is foundational to successful business growth.",
    photo: { src: meetingRoom, position: "52% 78%" },
    before: [
      "Understanding your market is foundational to successful business growth. Market analysis goes beyond surface-level research – it reveals customer behavior, competitor strategies, emerging trends, and potential risks. Without these insights, businesses risk making decisions based on assumptions rather than data.",
      "At White Mark, we provide comprehensive market intelligence services that enable organizations to make informed, strategic decisions. Our approach includes:",
    ],
    points: [
      {
        title: "In-depth Market Research",
        text: "Identifying trends, opportunities, and threats in your industry.",
      },
      {
        title: "Competitive Benchmarking",
        text: "Understanding how competitors operate and finding your unique advantage.",
      },
      {
        title: "Actionable Insights",
        text: "Translating data into clear strategies that support growth, innovation, and sustainability.",
      },
    ],
    after: [
      "With these insights, organizations can expand confidently, minimize risks, and optimize resource allocation. Whether entering new markets or strengthening existing operations, White Mark ensures that every decision is data-driven, strategic, and future-focused.",
      "Businesses that leverage market intelligence effectively can transform challenges into opportunities and secure lasting success.",
    ],
  },
  {
    slug: "smart-trading-strategies",
    service: 3,
    title: "Unlocking Global Opportunities Through Smart Trading Strategies",
    excerpt:
      "General trading is not just about buying and selling – it requires strategic planning, risk management, and operational control to achieve consistent success.",
    photo: { src: cargoShip, position: "58% 60%" },
    before: [
      "In an era of globalization, businesses that want to succeed must navigate complex international markets, supply chains, and logistics networks. General trading is not just about buying and selling – it requires strategic planning, risk management, and operational control to achieve consistent success.",
      "White Mark’s General Trading services empower organizations to access diverse global markets efficiently and reliably. Our services include:",
    ],
    points: [
      {
        title: "Procurement Solutions",
        text: "Secure high-quality products through structured sourcing strategies.",
      },
      {
        title: "Logistics & Supply Chain Management",
        text: "Optimize transportation, reduce costs, and maintain compliance across borders.",
      },
      {
        title: "Market Expansion Strategies",
        text: "Identify and enter new markets with minimal risk and maximum opportunity.",
      },
    ],
    after: [
      "By managing the full spectrum of trading operations, White Mark allows businesses to focus on growth and expansion rather than operational headaches. Our clients benefit from a strong global presence, reduced logistical risks, and reliable trading partnerships.",
      "In today’s competitive landscape, strategic trading is essential for businesses that want to thrive internationally.",
    ],
  },
  {
    slug: "strategic-business-growth",
    service: 1,
    title: "Strategic Business Growth in a Changing Market",
    excerpt:
      "Achieving sustainable growth requires more than traditional management; it demands strategic insight, operational foresight, and a structured approach to business expansion.",
    photo: { src: foldedFacade, position: "60% 40%" },
    before: [
      "In today’s rapidly evolving global economy, businesses face unprecedented challenges from shifting market demands to technological disruption. Achieving sustainable growth requires more than traditional management; it demands strategic insight, operational foresight, and a structured approach to business expansion.",
      "At White Mark, our Business Consultancy services help organizations navigate complex business landscapes with precision. We begin by understanding your organizational objectives, analyzing market trends, and identifying competitive gaps. Our team develops customized strategic plans that align with your business goals and ensure measurable results.",
      "Key components of our approach include:",
    ],
    points: [
      {
        title: "Corporate Strategic Planning",
        text: "Establishing a clear roadmap for long-term growth.",
      },
      {
        title: "Market Analysis & Competitive Intelligence",
        text: "Identifying opportunities and risks in your industry.",
      },
      {
        title: "Financial Advisory & Operational Oversight",
        text: "Optimizing resources and managing budgets efficiently.",
      },
    ],
    after: [
      "By combining strategic guidance with hands-on operational management, White Mark ensures that your business not only survives market shifts but thrives in them. Our clients benefit from enhanced resilience, increased profitability, and a stronger competitive edge.",
      "For businesses seeking to navigate uncertainty and drive growth, partnering with a strategic management expert is no longer optional – it’s essential.",
    ],
  },
];

export const articleHref = (a: Article) => `/news/${a.slug}`;
