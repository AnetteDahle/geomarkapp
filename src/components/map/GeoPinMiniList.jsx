import React, { useState } from 'react';
import { MapPin, X, Navigation, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTagColor } from './TagFilterBar';

function MiniReminderItem({ r, onSelect }) {
  return (
    <button
      className="w-full text-left flex items-start gap-3 p-3 rounded-lg hover:bg-muted/60 transition-colors border border-transparent hover:border-border/50"
      onClick={() => onSelect(r)}
    >
      <div className="w-2 h-2 rounded-full shrink-0 mt-1.5" style={{ backgroundColor: r.color || 'hsl(174,62%,40%)' }} />
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{r.title}</p>
        {r.address && <p className="text-xs text-muted-foreground mt-0.5 truncate">{r.address}</p>}
        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
          <span className="text-xs text-muted-foreground">{r.radius_meters || 200}m</span>
          {r.tag && (
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium border ${getTagColor(r.tag, false)}`}>
              {r.tag}
            </span>
          )}
        </div>
      </div>
      <Navigation className="w-4 h-4 text-primary shrink-0 mt-0.5" />
    </button>
  );
}

export default function GeoPinMiniList({ reminders, onZoomTo }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const active = reminders.filter((r) => !r.archived);
  const filtered = query
    ? active.filter((r) => r.title.toLowerCase().includes(query.toLowerCase()) || (r.address || '').toLowerCase().includes(query.toLowerCase()))
    : active;

  const handleSelect = (r) => {
    setOpen(false);
    setQuery('');
    onZoomTo(r);
  };

  return (
    <>
      {/* GeoMark badge trigger */}
      <button
        onClick={() => setOpen(true)}
        className="bg-card/90 backdrop-blur-md rounded-xl shadow-lg px-4 py-2.5 flex items-center gap-2 border border-border/50 min-h-[44px] hover:bg-card transition-colors pointer-events-auto"
      >
        <MapPin className="w-5 h-5 text-primary" />
        <span className="font-heading font-bold text-sm">GeoMark</span>
        {active.length > 0 && (
          <span className="text-xs bg-primary text-primary-foreground rounded-full px-1.5 py-0.5 font-medium">
            {active.length}
          </span>
        )}
      </button>

      {/* Mini modal */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[800] bg-black/30 backdrop-blur-sm"
              onClick={() => { setOpen(false); setQuery(''); }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.18 }}
              className="fixed z-[900] bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
              style={{
                bottom: 'calc(56px + env(safe-area-inset-bottom) + 68px)',
                left: '12px',
                width: 'min(320px, calc(100vw - 24px))',
                maxHeight: '60vh',
              }}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span className="font-heading font-semibold text-sm">Marks</span>
                  <span className="text-xs text-muted-foreground">({active.length})</span>
                </div>
                <button
                  onClick={() => { setOpen(false); setQuery(''); }}
                  className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted/60 text-muted-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {active.length > 4 && (
                <div className="px-3 pt-2 pb-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search pins…"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      className="w-full pl-8 pr-3 h-8 text-xs rounded-lg border border-input bg-muted/40 focus:outline-none focus:ring-1 focus:ring-ring"
                      style={{ userSelect: 'text', WebkitUserSelect: 'text' }}
                    />
                  </div>
                </div>
              )}

              <div className="overflow-y-auto p-2" style={{ maxHeight: 'calc(60vh - 80px)' }}>
                {filtered.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <MapPin className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-xs">No marks added yet</p>
                    <p className="text-xs">Use the + symbol to add a mark</p>
                  </div>
                ) : (
                  filtered.map((r) => (
                    <MiniReminderItem key={r.id} r={r} onSelect={handleSelect} />
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}