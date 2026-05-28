import React, { useState, useRef } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trash2, MapPin, Navigation, Pencil, Clock, Archive, RotateCcw, RefreshCw, Share2, CheckSquare } from 'lucide-react';
import { getTagColor } from './TagFilterBar';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';

function ReminderItem({ r, onEdit, onDelete, onArchive, onRevive, onZoomTo, onShare, isArchived }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.18 }}
      className={`bg-card border border-border rounded-lg p-4 hover:shadow-sm transition-shadow ${isArchived ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Clickable area — zooms to location */}
        <button
          className="flex-1 min-w-0 text-left"
          onClick={() => onZoomTo && onZoomTo(r)}
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: r.color || 'hsl(174,62%,40%)' }} />
            <h3 className="font-medium text-sm truncate">{r.title}</h3>
          </div>
          {r.note && <p className="text-xs text-muted-foreground mt-1 ml-4 line-clamp-2">{r.note}</p>}
          {r.address && (
            <p className="text-xs text-muted-foreground mt-1 ml-4 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {r.address}
            </p>
          )}
          <div className="flex items-center gap-2 mt-1.5 ml-4 flex-wrap">
            <span className="text-xs text-muted-foreground">{r.radius_meters || 200}m</span>
            {r.tag && (
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getTagColor(r.tag, false)}`}>
                {r.tag}
              </span>
            )}
            {r.scheduled_time && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" /> {r.scheduled_time}
              </span>
            )}
            {r.sub_items?.length > 0 && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <CheckSquare className="w-3 h-3" />
                {r.sub_items.filter(i => i.done).length}/{r.sub_items.length}
              </span>
            )}
            {isArchived && r.archived_date && (
              <span className="text-xs text-muted-foreground italic">
                archived {formatDistanceToNow(new Date(r.archived_date), { addSuffix: true })}
              </span>
            )}
          </div>
        </button>

        <div className="flex gap-0.5 shrink-0">
          {isArchived ? (
            <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-primary" onClick={() => onRevive(r.id)} title="Revive">
              <RotateCcw className="w-4 h-4" />
            </Button>
          ) : (
            <>
              <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-primary" onClick={() => onEdit(r)}>
                <Pencil className="w-4 h-4" />
              </Button>
              {onShare && (
                <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-primary" onClick={() => onShare(r)} title="Share">
                  <Share2 className="w-4 h-4" />
                </Button>
              )}
              <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-amber-500" onClick={() => onArchive(r.id)} title="Archive">
                <Archive className="w-4 h-4" />
              </Button>
            </>
          )}
          <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-destructive" onClick={() => onDelete(r.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// Pull-to-refresh using touch events
function usePullToRefresh(onRefresh) {
  const startY = useRef(null);
  const [pulling, setPulling] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const containerRef = useRef(null);
  const THRESHOLD = 64;

  const onTouchStart = (e) => {
    const el = containerRef.current;
    if (el && el.scrollTop === 0) startY.current = e.touches[0].clientY;
  };
  const onTouchMove = (e) => {
    if (startY.current === null) return;
    const dy = e.touches[0].clientY - startY.current;
    if (dy > 10) setPulling(true);
  };
  const onTouchEnd = async (e) => {
    if (startY.current === null) return;
    const dy = (e.changedTouches[0]?.clientY || 0) - startY.current;
    startY.current = null;
    setPulling(false);
    if (dy >= THRESHOLD) {
      setRefreshing(true);
      await onRefresh();
      setRefreshing(false);
    }
  };

  return { containerRef, pulling, refreshing, onTouchStart, onTouchMove, onTouchEnd };
}

export default function ReminderListDrawer({ reminders, onDelete, onEdit, onArchive, onRevive, onRefresh, onZoomTo, onShare }) {
  const [tab, setTab] = useState('active');

  const active = reminders.filter(r => !r.archived);
  const archived = reminders.filter(r => r.archived);

  const { containerRef, pulling, refreshing, onTouchStart, onTouchMove, onTouchEnd } = usePullToRefresh(
    onRefresh || (() => Promise.resolve())
  );

  const list = tab === 'active' ? active : archived;

  return (
    <div
      ref={containerRef}
      className="px-4 pt-4 pb-4 h-full overflow-y-auto"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Pull-to-refresh indicator */}
      <AnimatePresence>
        {(pulling || refreshing) && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 40, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="flex items-center justify-center overflow-hidden mb-2"
          >
            <RefreshCw className={`w-5 h-5 text-primary ${refreshing ? 'animate-spin' : ''}`} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <Navigation className="w-5 h-5 text-primary" />
        <h2 className="font-heading font-bold text-base">My Reminders</h2>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-1 mb-4 p-1 bg-muted/50 rounded-lg">
        <button
          onClick={() => setTab('active')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-medium transition-colors ${tab === 'active' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}
        >
          Active <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{active.length}</Badge>
        </button>
        <button
          onClick={() => setTab('archived')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-medium transition-colors ${tab === 'archived' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}
        >
          <Archive className="w-3 h-3" /> Archived <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{archived.length}</Badge>
        </button>
      </div>

      {/* Empty states rendered outside AnimatePresence to avoid layout jump */}
      {tab === 'active' && active.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <MapPin className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No active reminders</p>
          <p className="text-xs mt-1">Tap the map to drop a pin</p>
        </div>
      )}
      {tab === 'archived' && archived.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Archive className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No archived reminders</p>
        </div>
      )}

      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {list.map((r) => (
            <ReminderItem
              key={r.id}
              r={r}
              onEdit={onEdit}
              onDelete={onDelete}
              onArchive={onArchive}
              onRevive={onRevive}
              onZoomTo={onZoomTo}
              onShare={onShare}
              isArchived={tab === 'archived'}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}