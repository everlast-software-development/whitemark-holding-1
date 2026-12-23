import { Rise } from "./Rise";
import type { Service } from "./services";

/** The tip of the piece still hangs into this section; the words keep to its sides. */
export function Statement({ service }: { service: Service }) {
  return (
    <section className="wm-sec wm-sv-say" aria-labelledby={`wm-sv-say-${service.id}`}>
      <div className="wm-in wm-sv-say__in">
        <Rise id={`wm-sv-say-${service.id}`} className="wm-sv-say__h">
          {service.welcome}
        </Rise>
        <div className="wm-sv-say__text">
          <p className="wm-sv-say__first">{service.statement.demand}</p>
          <p className="wm-text">{service.statement.design}</p>
        </div>
      </div>
    </section>
  );
}
