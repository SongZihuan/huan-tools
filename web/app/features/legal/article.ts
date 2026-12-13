export interface LegalSection {
  heading: string;
  paragraphs: readonly string[];
}

export interface LegalArticle {
  updated: string;
  sections: readonly LegalSection[];
}
