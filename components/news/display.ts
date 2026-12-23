/** The article photographs as the News pages show them: what is to be seen, and the crops that differ from the band on the home page. */
interface Shot {
  alt: string;
  /** Lying, on the cut. */
  wide?: string;
  /** Standing beside the text. */
  tall: string;
}

export const SHOTS: Record<string, Shot> = {
  "the-future-of-healthcare-management": { alt: "A round operating theatre lamp being adjusted in a dim room.", tall: "2% 50%" },
  "the-crucial-role-of-market-insight": { alt: "Four people in a meeting behind a glass wall.", tall: "58% 50%" },
  "smart-trading-strategies": { alt: "A cargo ship on dark green water, seen from straight above.", tall: "46% 50%" },
  "strategic-business-growth": { alt: "A white panelled building rising in sharp folds against a pale sky.", wide: "50% 11%", tall: "50% 22%" },
};

/** Keeps a short last word off a line of its own. CSS cannot: text-wrap gives up beside the slanted floats. */
export const noWidow = (text: string) => text.replace(/ (\S{1,11})$/, "\u00a0$1");
