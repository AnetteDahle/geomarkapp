import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'geopin_local_reminders';

function loadFromStorage() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  return JSON.parse(raw);
}

function saveToStorage(reminders) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
}

export default function useLocalReminders() {
  const [reminders, setReminders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setReminders(loadFromStorage());
    setIsLoading(false);
  }, []);

  const create = useCallback((data) => {
    const newReminder = {
      ...data,
      id: crypto.randomUUID(),
      created_date: new Date().toISOString(),
      is_active: data.is_active ?? true,
      radius_meters: data.radius_meters ?? 200,
    };
    setReminders(prev => {
      const updated = [...prev, newReminder];
      saveToStorage(updated);
      return updated;
    });
    return newReminder;
  }, []);

  const remove = useCallback((id) => {
    setReminders(prev => {
      const updated = prev.filter(r => r.id !== id);
      saveToStorage(updated);
      return updated;
    });
  }, []);

  const update = useCallback((id, data) => {
    setReminders(prev => {
      const updated = prev.map(r => r.id === id ? { ...r, ...data } : r);
      saveToStorage(updated);
      return updated;
    });
  }, []);

  return { reminders, isLoading, create, remove, update };
}