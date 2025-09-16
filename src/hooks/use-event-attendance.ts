'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './use-auth';
import { doc, getDoc, setDoc, deleteDoc, collection, onSnapshot, getDocs } from 'firebase/firestore';

export function useEventAttendance(eventId?: string, initialAttendees?: number) {
  const { db, user } = useAuth();
  const [attendingIds, setAttendingIds] = useState<Set<string>>(new Set());
  const [attendeeCount, setAttendeeCount] = useState(initialAttendees || 0);
  const [isLoaded, setIsLoaded] = useState(false);

  // Effect to get the initial attendee count
  useEffect(() => {
    if (!db || !eventId) return;

    const attendeesCol = collection(db, 'events', eventId, 'attendees');
    const unsubscribe = onSnapshot(attendeesCol, (snapshot) => {
        setAttendeeCount(snapshot.size);
    }, (error) => {
        console.error("Error fetching attendee count:", error);
        // Fallback to initial if snapshot fails
        setAttendeeCount(initialAttendees || 0);
    });

    return () => unsubscribe();
  }, [db, eventId, initialAttendees]);

  // Effect to check if current user is attending
  useEffect(() => {
    setIsLoaded(false);
    if (db && user && eventId) {
      const attendDocRef = doc(db, 'events', eventId, 'attendees', user.uid);
      getDoc(attendDocRef).then((docSnap) => {
        if (docSnap.exists()) {
          setAttendingIds(prev => new Set(prev).add(eventId));
        } else {
            setAttendingIds(prev => {
                const newSet = new Set(prev);
                newSet.delete(eventId);
                return newSet;
            });
        }
      }).finally(() => setIsLoaded(true));
    } else {
      setIsLoaded(true);
    }
  }, [db, user, eventId]);

  const toggleAttendance = useCallback(async () => {
    if (!db || !user || !eventId) return;

    const attendDocRef = doc(db, 'events', eventId, 'attendees', user.uid);
    const currentlyAttending = attendingIds.has(eventId);

    setIsLoaded(false);
    try {
      if (currentlyAttending) {
        await deleteDoc(attendDocRef);
        setAttendingIds(prev => {
            const newSet = new Set(prev);
            newSet.delete(eventId);
            return newSet;
        });
      } else {
        await setDoc(attendDocRef, {
          displayName: user.displayName,
          uid: user.uid,
          photoURL: user.photoURL || null,
        });
        setAttendingIds(prev => new Set(prev).add(eventId));
      }
    } catch (error) {
      console.error("Error toggling attendance", error);
    } finally {
        setIsLoaded(true);
    }
  }, [db, user, eventId, attendingIds]);

  const isAttending = useMemo(() => eventId ? attendingIds.has(eventId) : false, [attendingIds, eventId]);
  
  return { isAttending, toggleAttendance, attendeeCount, isLoaded, attendingIds };
}


export function useEventAttendees(eventId: string) {
    const { db, userProfile } = useAuth();
    const [attendees, setAttendees] = useState<{uid: string; displayName: string; photoURL?: string}[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (db && eventId && userProfile?.role === 'admin') {
            setLoading(true);
            const attendeesCol = collection(db, 'events', eventId, 'attendees');
            getDocs(attendeesCol).then(snapshot => {
                const attendeesList = snapshot.docs.map(doc => doc.data() as {uid: string; displayName: string; photoURL?: string});
                setAttendees(attendeesList);
            }).finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [db, eventId, userProfile]);

    return { attendees, loading };
}
