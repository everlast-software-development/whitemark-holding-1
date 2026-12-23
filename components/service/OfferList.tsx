import type { CSSProperties } from "react";
import type { Service } from "./services";

/** The three offers. Where they stand is the scene's business. */
export function OfferList({ service }: { service: Service }) {
  return (
    <ul className="wm-sv-offers">
      {service.offers.map((o, i) => (
        <li key={o.title} className="wm-sv-offer" style={{ "--n": i } as CSSProperties}>
          <h3 className="wm-h3">{o.title}</h3>
          <p className="wm-text">{o.text}</p>
        </li>
      ))}
    </ul>
  );
}
