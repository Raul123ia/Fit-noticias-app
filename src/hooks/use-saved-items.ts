"use client";

import { useState, useEffect, useCallback } from 'react';

const SAVED_ITEMS_KEY = 'fit-noticias-saved-items';

export function useSavedItems() {
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(SAVED_ITEMS_KEY);
      if (item) {
        setSavedIds(new Set(JSON.parse(item)));
      }
    } catch (error) {
      console.error("Failed to load saved items from localStorage", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const updateLocalStorage = (ids: Set<string>) => {
    try {
      window.localStorage.setItem(SAVED_ITEMS_KEY, JSON.stringify(Array.from(ids)));
    } catch (error) {
      console.error("Failed to save items to localStorage", error);
    }
  };

  const toggleSaved = useCallback((id: string) => {
    setSavedIds(prevIds => {
      const newIds = new Set(prevIds);
      if (newIds.has(id)) {
        newIds.delete(id);
      } else {
        newIds.add(id);
      }
      updateLocalStorage(newIds);
      return newIds;
    });
  }, []);

  const isSaved = useCallback((id: string) => savedIds.has(id), [savedIds]);

  return { savedIds: Array.from(savedIds), toggleSaved, isSaved, isLoaded };
}
