
'use client';

import { useState, useEffect, useCallback } from 'react';
import { collection, getDocs, orderBy, query, doc, getDoc, where } from 'firebase/firestore';
import { useAuth } from './use-auth';
import type { Event, NewsArticle, ImportantDate } from '@/lib/types';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

function formatEventDate(startDate: string, endDate?: string): string {
    if (!startDate) return 'Fecha no especificada';
    try {
        const start = parseISO(startDate);
        if (endDate) {
            const end = parseISO(endDate);
            if (format(start, 'MM') === format(end, 'MM')) {
                return `${format(start, 'dd')} - ${format(end, 'dd \'de\' MMMM, yyyy', { locale: es })}`;
            } else {
                return `${format(start, 'd \'de\' MMMM')} - ${format(end, 'd \'de\' MMMM, yyyy', { locale: es })}`;
            }
        }
        return format(start, 'd \'de\' MMMM, yyyy', { locale: es });
    } catch (error) {
        console.error("Error formatting date:", startDate, endDate, error);
        return 'Fecha inválida';
    }
}


export function useEvents() {
  const { db } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!db) return;

    const fetchEvents = async () => {
      try {
        const eventsCollection = collection(db, 'events');
        // Only fetch approved events for the public view
        const q = query(eventsCollection, where('status', '==', 'approved'), orderBy('startDate', 'asc'));
        const eventSnapshot = await getDocs(q);
        const eventList = eventSnapshot.docs.map(doc => {
            const data = doc.data() as Event;
            return { 
                ...data, 
                id: doc.id,
                date: formatEventDate(data.startDate, data.endDate),
            };
        });
        setEvents(eventList);
      } catch (err: any) {
        setError(err);
        console.error("Error fetching events:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [db]);

  return { events, loading, error };
}

export function useAllEvents() {
  const { db, userProfile } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAllEvents = useCallback(async () => {
    if (!db || userProfile?.role !== 'admin') {
        setLoading(false);
        return;
    };
    
    setLoading(true);
    try {
      const eventsCollection = collection(db, 'events');
      const q = query(eventsCollection, orderBy('startDate', 'desc'));
      const eventSnapshot = await getDocs(q);
      const eventList = eventSnapshot.docs.map(doc => {
          const data = doc.data() as Event;
          return { 
              ...data, 
              id: doc.id,
              date: formatEventDate(data.startDate, data.endDate),
          };
      });
      setEvents(eventList);
    } catch (err: any) {
      setError(err);
      console.error("Error fetching all events:", err);
    } finally {
      setLoading(false);
    }
  }, [db, userProfile]);

  useEffect(() => {
    fetchAllEvents();
  }, [fetchAllEvents]);

  return { allEvents: events, loading, error, refetch: fetchAllEvents };
}


export function useEvent(id: string) {
    const { db } = useAuth();
    const [event, setEvent] = useState<Event | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!db || !id) return;

        const fetchEvent = async () => {
            try {
                const docRef = doc(db, 'events', id);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data() as Event;
                    // Only show the event if it's approved
                    if (data.status === 'approved') {
                        setEvent({ 
                            ...data, 
                            id: docSnap.id,
                            date: formatEventDate(data.startDate, data.endDate) 
                        });
                    } else {
                         setError(new Error("Event not found or not approved"));
                    }
                } else {
                    setError(new Error("Event not found"));
                }
            } catch (err: any) {
                setError(err);
                console.error("Error fetching event:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchEvent();
    }, [db, id]);

    return { event, loading, error };
}


// Similar hooks for News and Important Dates can be created.
// For now, we will create them to complete the data migration.

export function useNews() {
  const { db } = useAuth();
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!db) return;
    const fetchNews = async () => {
      try {
        const newsCollection = collection(db, 'news');
        const q = query(newsCollection, orderBy('createdAt', 'desc'));
        const newsSnapshot = await getDocs(q);
        const newsList = newsSnapshot.docs.map(doc => {
            const data = doc.data() as Omit<NewsArticle, 'id' | 'date'>;
            return {
                ...data,
                id: doc.id,
                date: format(data.createdAt.toDate(), "d 'de' MMMM, yyyy", { locale: es }),
            } as NewsArticle;
        });
        setNews(newsList);
      } catch (err: any) {
        setError(err);
        console.error("Error fetching news:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, [db]);
  return { news, loading, error };
}


export function useImportantDates() {
    const { db } = useAuth();
    const [dates, setDates] = useState<ImportantDate[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
  
    useEffect(() => {
      if (!db) return;
      const fetchDates = async () => {
        try {
          const datesCollection = collection(db, 'importantDates');
          const q = query(datesCollection, orderBy('startDate', 'asc'));
          const datesSnapshot = await getDocs(q);
          const datesList = datesSnapshot.docs.map(doc => {
              const data = doc.data() as ImportantDate;
              return { 
                  ...data, 
                  id: doc.id,
                  date: formatEventDate(data.startDate), // Reuse event date formatter
              };
          });
          setDates(datesList);
        } catch (err: any) {
          setError(err);
          console.error("Error fetching important dates:", err);
        } finally {
          setLoading(false);
        }
      };
      fetchDates();
    }, [db]);
    return { importantDates: dates, loading, error };
}

    