
import { Timestamp } from "firebase/firestore";

export type UserRole = 'admin' | 'collaborator' | 'user';

export type Career = 'sistemas' | 'negocios' | 'industrial' | 'civil';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  career: Career;
  role: UserRole;
  createdAt: Timestamp;
}
export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  imageUrl: string;
  category: string;
  date: string; // This will be formatted from createdAt
  createdAt: Timestamp;
  status: 'pending' | 'approved' | 'rejected';
  createdBy: string; // UID of the user who created it
}

export interface Event {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  time: string;
  location: string;
  attendees?: number;
  // This will be generated dynamically
  date?: string; 
  status: 'pending' | 'approved' | 'rejected';
  createdBy: string; // UID of the user who created it
  createdAt: Timestamp;
}

export interface ImportantDate {
  id: string;
  title: string;
  date: string; // formatted date
  description: string;
  startDate: string; // YYYY-MM-DD
}

export type SavedItem = (NewsArticle & { type: 'news' }) | (Event & { type: 'event' }) | (ImportantDate & { type: 'date' });
