export type DeckSummary = {
  id: string;
  slideCount: number;
  title?: string;
};

export type DeckContent = {
  id: string;
  css: string;
  slides: { id: string; html: string }[];
};
