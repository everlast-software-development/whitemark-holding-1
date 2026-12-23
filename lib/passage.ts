/** What a page brings to its own uncovering, after loading or coming from another page. */
export interface Arrival {
  /** The W standing in the page: the five pieces take their seat on it. */
  seat: HTMLElement;
  /** Only a part of that W is on the page, larger than life: the rest of its box may lie outside the window. */
  cropped?: boolean;
  /** Sets the page's entrance to its first frame and returns it, paused. */
  enter: () => gsap.core.Timeline;
}

let arrival: Arrival | null = null;

export const getArrival = () => arrival;

/** Returns the function that takes the offer back. */
export const offerArrival = (offer: Arrival) => {
  arrival = offer;
  return () => {
    if (arrival === offer) arrival = null;
  };
};

let through: ((href: string) => boolean) | null = null;

export const setPassage = (go: typeof through) => {
  through = go;
};

/** Goes to another page through the five pieces. False: nothing to do here, let the link work as usual. */
export const passTo = (href: string) => through?.(href) ?? false;
