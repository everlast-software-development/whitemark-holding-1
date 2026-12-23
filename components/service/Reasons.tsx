import { Rise } from "./Rise";
import type { Service } from "./services";

/** The quiet half: one running text on the ground the scene ends on, each reason led in by its own name. */
export function Reasons({ service }: { service: Service }) {
  return (
    <section className="wm-sec wm-sv-why" aria-labelledby={`wm-sv-why-${service.id}`} data-tone={service.id === 2 ? undefined : "teal"}>
      <div className="wm-in wm-sv-why__in">
        <Rise id={`wm-sv-why-${service.id}`}>Why Choose Us</Rise>
        <ul className="wm-sv-why__run">
          {service.reasons.map((r) => (
            <li key={r.title}>
              <h3>{r.title}</h3> <p>{r.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
