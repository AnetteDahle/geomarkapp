import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { Navigation } from 'lucide-react';

const MAP_OPTIONS = [
  { label: 'Google Maps', url: (lat, lng) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}` },
  { label: 'Apple Maps', url: (lat, lng, label) => `https://maps.apple.com/?q=${encodeURIComponent(label)}&ll=${lat},${lng}` },
  { label: 'Waze', url: (lat, lng) => `https://waze.com/ul?ll=${lat},${lng}&navigate=yes` },
  { label: 'OpenStreetMap', url: (lat, lng) => `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}&zoom=16` },
];

function rectsOverlap(a, b) {
  return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
}

/**
 * onOpenChange(isOpen, coversTrashButton)
 * trashRef: ref to the trash <button> element so we can detect overlap
 */
export default function OpenInMapsButton({ lat, lng, label = 'Location', onOpenChange, trashRef }) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const dropdownRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        onOpenChange?.(false, false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onOpenChange]);

  // After dropdown renders, check overlap with trash button
  useLayoutEffect(() => {
    if (!open || !dropdownRef.current) return;
    let covers = false;
    if (trashRef?.current) {
      const dropRect = dropdownRef.current.getBoundingClientRect();
      const trashRect = trashRef.current.getBoundingClientRect();
      covers = rectsOverlap(dropRect, trashRect);
    }
    onOpenChange?.(true, covers);
  }, [open, openUpward]); // re-check when direction changes

  const handleToggle = () => {
    const next = !open;
    if (next && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setOpenUpward(window.innerHeight - rect.bottom < 140);
    }
    setOpen(next);
    if (!next) onOpenChange?.(false, false);
  };

  return (
    <div ref={containerRef} className="relative mt-2">
      <button
        ref={buttonRef}
        onClick={handleToggle}
        className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium"
      >
        <Navigation className="w-3 h-3" /> Open in Maps
      </button>
      {open && (
        <div
          ref={dropdownRef}
          className={`absolute ${openUpward ? 'bottom-full mb-1' : 'top-full mt-1'} left-0 bg-white border border-gray-200 rounded-lg shadow-lg z-[9999] w-40 py-1 text-xs`}
        >
          {MAP_OPTIONS.map(opt => (
            <a
              key={opt.label}
              href={opt.url(lat, lng, label)}
              target="_blank"
              rel="noopener noreferrer"
              className="block px-3 py-2 hover:bg-gray-50 text-gray-700"
              onClick={() => { setOpen(false); onOpenChange?.(false, false); }}
            >
              {opt.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}