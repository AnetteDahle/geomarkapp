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

// Normal: high-accuracy, poll every ~10s
// Power saving: low-accuracy, poll every ~60s
const NORMAL_OPTIONS = { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 };
const POWER_SAVE_OPTIONS = { enableHighAccuracy: false, maximumAge: 60000, timeout: 30000 };

export default function useProximityWatch(reminders, onProximity, powerSaving = false) {
  const triggeredRef = useRef(new Set());
  const [userPosition, setUserPosition] = useState(null);
  const lastPositionRef = useRef(null);
  const intervalRef = useRef(null);

  const checkProximity = useCallback((pos) => {
    const { latitude, longitude } = pos.coords;
    // Some browsers report a fix with NaN coordinates; ignore those.
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
    setUserPosition({ lat: latitude, lng: longitude });
    lastPositionRef.current = { lat: latitude, lng: longitude };

    const now = new Date();
    const currentHour = now.getHours();

    reminders.forEach((reminder) => {
      if (!reminder.is_active || reminder.archived) return;

      if (reminder.scheduled_time) {
        const [schedHour] = reminder.scheduled_time.split(':').map(Number);
        if (currentHour !== schedHour) return;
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

    const options = powerSaving ? POWER_SAVE_OPTIONS : NORMAL_OPTIONS;

    if (powerSaving) {
      // In power saving mode use one-shot getCurrentPosition on a longer interval
      const poll = () => navigator.geolocation.getCurrentPosition(checkProximity, () => {}, options);
      poll();
      intervalRef.current = setInterval(poll, 60000);
      return () => clearInterval(intervalRef.current);
    } else {
      const watchId = navigator.geolocation.watchPosition(checkProximity, () => {}, options);
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [checkProximity, powerSaving]);

  return userPosition;
}