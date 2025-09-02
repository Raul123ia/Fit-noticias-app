"use client";

import { useState, useEffect, useCallback } from 'react';

const ATTENDING_EVENTS_KEY = 'fit-noticias-attending-events';

export function useEventAttendance(eventId?: string, initialAttendees?: number) {
  const [attendingIds, setAttendingIds] = useState<Set<string>>(new Set());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(ATTENDING_EVENTS_KEY);
      if (item) {
        setAttendingIds(new Set(JSON.parse(item)));
      }
    } catch (error) {
      console.error("Failed to load attending events from localStorage", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const updateLocalStorage = (ids: Set<string>) => {
    try {
      window.localStorage.setItem(ATTENDING_EVENTS_KEY, JSON.stringify(Array.from(ids)));
    } catch (error) {
      console.error("Failed to save attending events to localStorage", error);
    }
  };

  const toggleAttendance = useCallback(() => {
    if (!eventId) return;
    setAttendingIds(prevIds => {
      const newIds = new Set(prevIds);
      if (newIds.has(eventId)) {
        newIds.delete(eventId);
      } else {
        newIds.add(eventId);
      }
      updateLocalStorage(newIds);
      return newIds;
    });
  }, [eventId]);

  const isAttending = eventId ? attendingIds.has(eventId) : false;

  const attendeeCount = (initialAttendees !== undefined && isAttending) ? initialAttendees + 1 : initialAttendees;

  return { isAttending, toggleAttendance, attendeeCount, isLoaded, attendingIds };
}
