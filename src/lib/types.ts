export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  imageUrl: string;
  category: string;
  date: string;
  startDate: string; // YYYY-MM-DD
}

export interface Event {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  date: string;
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  time: string;
  location: string;
  attendees?: number;
}

export interface ImportantDate {
  id: string;
  title: string;
  date: string;
  description: string;
  startDate: string; // YYYY-MM-DD
}

export type SavedItem = (NewsArticle & { type: 'news' }) | (Event & { type: 'event' }) | (ImportantDate & { type: 'date' });
