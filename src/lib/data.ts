
// This file is now a fallback and will be phased out as we move to Firestore.
// The data here is kept for reference and to prevent breaking components that haven't been migrated yet.
import type { NewsArticle, Event, ImportantDate } from './types';

// News data is now fetched from Firestore. This array is empty.
export const news: NewsArticle[] = [];

// Events data is fetched from Firestore. This array is empty.
export const events: Event[] = [];

// Important Dates data is fetched from Firestore. This array is empty.
export const importantDates: ImportantDate[] = [];
