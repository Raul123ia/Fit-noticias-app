export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  imageUrl: string;
  category: string;
  date: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  date: string;
  time: string;
  location: string;
}

export interface ImportantDate {
  id: string;
  title: string;
  date: string;
  description: string;
}

export type SavedItem = (NewsArticle & { type: 'news' }) | (Event & { type: 'event' }) | (ImportantDate & { type: 'date' });
