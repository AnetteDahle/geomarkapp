import { useEffect, useRef, useCallback, useState } from 'react';

function getDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function useProximityWatch(reminders, onProximity) {
  const triggeredRef = useRef(new Set());
  const [userPosition, setUserPosition] = useState(null);

  const checkProximity = useCallback((pos) => {
    const { latitude, longitude } = pos.coords;
    setUserPosition({ lat: latitude, lng: longitude });

    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    reminders.forEach((reminder) => {
      if (!reminder.is_active) return;

      // Time-based check: if scheduled_time is set, only trigger within that hour
      if (reminder.scheduled_time) {
        const [schedHour, schedMinute] = reminder.scheduled_time.split(':').map(Number);
        if (currentHour !== schedHour) return;
        // Only trigger in the scheduled hour (minute doesn't matter — just the hour window)
      }

      const dist = getDistanceMeters(latitude, longitude, reminder.latitude, reminder.longitude);
      const radius = reminder.radius_meters || 200;
      const key = reminder.id;

      if (dist <= radius && !triggeredRef.current.has(key)) {
        triggeredRef.current.add(key);
        onProximity(reminder, dist);
      } else if (dist > radius * 1.5) {
        triggeredRef.current.delete(key);
      }
    });
  }, [reminders, onProximity]);

  useEffect(() => {
    if (!navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(checkProximity, () => {}, {
      enableHighAccuracy: true,
      maximumAge: 10000,
      timeout: 15000,
    });

    return () => navigator.geolocation.clearWatch(watchId);
  }, [checkProximity]);

  return userPosition;
}