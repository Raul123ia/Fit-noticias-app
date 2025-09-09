// This file is now a fallback and will be phased out as we move to Firestore.
// The data here is kept for reference and to prevent breaking components that haven't been migrated yet.
import type { NewsArticle, Event, ImportantDate } from './types';
import { Timestamp } from "firebase/firestore";

export const news: NewsArticle[] = [];

export const events: Event[] = [];

export const importantDates: ImportantDate[] = [];
