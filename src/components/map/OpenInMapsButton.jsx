import React, { useState, useRef, useEffect } from 'react';
import { Navigation } from 'lucide-react';

const MAP_OPTIONS = [
  {
    label: 'Google Maps',
    url: (lat, lng, label) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
  },
  {
    label: 'Apple Maps',
    url: (lat, lng, label) => `https://maps.apple.com/?q=${encodeURIComponent(label)}&ll=${lat},${lng}`,
  },
  {
    label: 'Waze',
    url: (lat, lng) => `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`,
  },
  {
    label: 'OpenStreetMap',
    url: (lat, lng) => `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}&zoom=16`,
  },
];

export default function OpenInMapsButton({ lat, lng, label = 'Location' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative mt-2">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium"
      >
        <Navigation className="w-3 h-3" /> Open in Maps
      </button>
      {open && (
        <div className="absolute bottom-full left-0 mb-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 w-40 py-1 text-xs">
          {MAP_OPTIONS.map(opt => (
            <a
              key={opt.label}
              href={opt.url(lat, lng, label)}
              target="_blank"
              rel="noopener noreferrer"
              className="block px-3 py-2 hover:bg-gray-50 text-gray-700"
              onClick={() => setOpen(false)}
            >
              {opt.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}