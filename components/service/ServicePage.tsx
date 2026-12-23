import { Alignment } from "./Alignment";
import { Arrival } from "./Arrival";
import { Crossing } from "./Crossing";
import { Daylight } from "./Daylight";
import { Onward } from "./Onward";
import { Reasons } from "./Reasons";
import { SERVICES } from "./services";
import { Statement } from "./Statement";

/** What is not shared: the scene that carries the three offers, and leaves the ground the reasons stand on. */
const SCENES: Record<string, typeof Alignment> = {
  "business-consultancy": Alignment,
  "healthcare-management": Daylight,
  "general-trading": Crossing,
};

/**
 * One skeleton for the three services. The page opens on its own piece of the W and ends on the other two.
 * Every id ends in the number of the piece: Next keeps the page you came from in the document, hidden, and
 * that can be another service.
 */
export function ServicePage({ slug }: { slug: string }) {
  const service = SERVICES.find((s) => s.slug === slug);
  if (!service) return null;
  const Scene = SCENES[slug];
  return (
    <div className="wm-sv" data-piece={service.id}>
      <Arrival service={service} />
      <Statement service={service} />
      <Scene service={service} />
      <Reasons service={service} />
      <Onward service={service} />
    </div>
  );
}
