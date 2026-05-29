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

export default function OpenInMapsButton({ lat, lng, label = 'Location', onOpenChange }) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const ref = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
        onOpenChange?.(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onOpenChange]);

  const handleToggle = () => {
    const next = !open;
    if (next && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      // Dropdown is ~130px tall (4 items × ~32px)
      setOpenUpward(spaceBelow < 140);
    }
    setOpen(next);
    onOpenChange?.(next);
  };

  return (
    <div ref={ref} className="relative mt-2">
      <button
        ref={buttonRef}
        onClick={handleToggle}
        className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium"
      >
        <Navigation className="w-3 h-3" /> Open in Maps
      </button>
      {open && (
        <div
          className={`absolute ${openUpward ? 'bottom-full mb-1' : 'top-full mt-1'} left-0 bg-white border border-gray-200 rounded-lg shadow-lg z-[9999] w-40 py-1 text-xs`}
        >
          {MAP_OPTIONS.map(opt => (
            <a
              key={opt.label}
              href={opt.url(lat, lng, label)}
              target="_blank"
              rel="noopener noreferrer"
              className="block px-3 py-2 hover:bg-gray-50 text-gray-700"
              onClick={() => { setOpen(false); onOpenChange?.(false); }}
            >
              {opt.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}