import type { FacetId } from "@/components/brand/geometry";

interface Point {
  title: string;
  text: string;
}

export interface Service {
  /** Its piece of the W. */
  id: FacetId;
  slug: string;
  title: string;
  /** Also introduces the service on the home page. */
  lead: string;
  /** Heads the statement. */
  welcome: string;
  /** Lead of the statement, and the rest of it. */
  statement: { demand: string; design: string };
  offers: readonly Point[];
  reasons: readonly Point[];
  invitation: string;
}

/** Copy is verbatim from whitemarktrading.com (/services and the three service pages). */
export const SERVICES: readonly Service[] = [
  {
    id: 1,
    slug: "business-consultancy",
    title: "Business Consultancy",
    lead: "Navigate growth with strategic business consulting. We analyze markets, plan strategically, and provide innovative solutions for your success.",
    welcome: "Your Gateway to Strategic Excellence",
    statement: {
      demand:
        "At White Mark, we understand that navigating the complexities of business requires more than knowledge: it demands strategic leadership, operational oversight, and innovative management solutions.",
      design:
        "Our Business Consultancy services are designed to guide organizations toward sustainable growth, operational excellence, and long-term profitability.",
    },
    offers: [
      {
        title: "Strategic Planning & Oversight",
        text: "We develop comprehensive roadmaps for growth while actively overseeing execution to ensure alignment with your organizational objectives.",
      },
      {
        title: "Market Analysis & Competitive Intelligence",
        text: "Gain a competitive edge through in-depth market research, trend analysis, and actionable insights that inform strategic decisions.",
      },
      {
        title: "Innovative Operational Solutions",
        text: "We tackle challenges with creative, tailored solutions that streamline processes, optimize performance, and drive measurable results.",
      },
    ],
    reasons: [
      {
        title: "Proven Expertise",
        text: "Our consultants and management teams bring years of experience, delivering consistent results and business transformation.",
      },
      {
        title: "Tailored & Integrated Approach",
        text: "Every organization is unique; our solutions are customized to your specific needs and integrated into your operational framework.",
      },
      {
        title: "End-to-End Strategic Support",
        text: "From planning to execution, we provide comprehensive guidance and management oversight at every stage, ensuring success is built into your operations.",
      },
    ],
    invitation:
      "Embark on a journey of growth and success with White Mark as your strategic partner in business consultancy.",
  },
  {
    id: 2,
    slug: "healthcare-management",
    title: "Healthcare Management",
    lead: "Optimize your healthcare operations with our dedicated management services. We ensure efficiency, compliance, and enhanced patient care.",
    welcome: "Elevating Healthcare Excellence",
    statement: {
      demand:
        "At White Mark, we understand that effective healthcare management goes beyond administration: it requires strategic oversight, operational control, and patient-focused execution.",
      design:
        "Our Healthcare Management services empower institutions to deliver exceptional care while ensuring compliance, efficiency, and long-term sustainability.",
    },
    offers: [
      {
        title: "Operational Streamlining",
        text: "Enhance efficiency by optimizing workflows, standardizing processes, and ensuring smooth day-to-day operations.",
      },
      {
        title: "Regulatory & Compliance Assurance",
        text: "Stay fully compliant with DOH and international healthcare standards through our expert oversight and risk management.",
      },
      {
        title: "Patient-Centric Solutions",
        text: "Prioritize patient care through innovative solutions, improved service delivery, and optimized institutional performance.",
      },
    ],
    reasons: [
      {
        title: "Expertise in Healthcare Operations",
        text: "Our team brings extensive experience in managing healthcare facilities, ensuring operational excellence and compliance.",
      },
      {
        title: "Tailored Management Solutions",
        text: "We provide customized strategies designed to meet the unique challenges of each healthcare institution.",
      },
      {
        title: "Commitment to Excellence",
        text: "We continuously elevate the standards of healthcare management, driving measurable improvements and sustainable success.",
      },
    ],
    invitation: "Partner with White Mark for healthcare management that sets you apart in a competitive landscape.",
  },
  {
    id: 3,
    slug: "general-trading",
    title: "General Trading",
    lead: "Unlock global opportunities with our trading expertise. From procurement to logistics, we offer tailored solutions for success in diverse markets.",
    welcome: "Your Gateway to Global Markets",
    statement: {
      demand:
        "At White Mark, we understand that success in international trade requires more than connections: it demands strategic management, operational oversight, and reliable execution.",
      design:
        "Our General Trading services empower businesses to enter, navigate, and succeed in diverse global markets with confidence.",
    },
    offers: [
      {
        title: "Procurement Solutions",
        text: "Source high-quality products efficiently with our end-to-end procurement management and quality control processes.",
      },
      {
        title: "Logistics & Supply Chain Optimization",
        text: "Ensure smooth, cost-effective, and compliant movement of goods with our comprehensive logistics and distribution strategies.",
      },
      {
        title: "Market Expansion & Strategic Guidance",
        text: "Navigate new markets confidently with insights, tailored strategies, and operational support that maximize growth potential.",
      },
    ],
    reasons: [
      {
        title: "Global Reach & Local Expertise",
        text: "Our extensive network spans international markets, allowing your business to operate seamlessly across borders.",
      },
      {
        title: "Tailored Trading Solutions",
        text: "We customize our services to match the unique needs of your organization and trading objectives.",
      },
      {
        title: "Reliability, Transparency & Trust",
        text: "Count on White Mark for dependable, ethical, and accountable partnerships at every step of the trading process.",
      },
    ],
    invitation:
      "Expand your horizons with White Mark as your partner in conquering the challenges of international trade.",
  },
];

export const serviceHref = (s: Service) => `/services/${s.slug}`;
