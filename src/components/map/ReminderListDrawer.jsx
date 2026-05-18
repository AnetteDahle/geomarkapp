import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trash2, MapPin, Navigation, Pencil, Clock, Archive, RotateCcw } from 'lucide-react';
import { getTagColor } from './TagFilterBar';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';

function ReminderItem({ r, onEdit, onDelete, onArchive, onRevive, isArchived }) {
  return (
    <motion.div
      key={r.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className={`bg-card border border-border rounded-lg p-4 hover:shadow-sm transition-shadow ${isArchived ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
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
            {isArchived && r.archived_date && (
              <span className="text-xs text-muted-foreground italic">
                archived {formatDistanceToNow(new Date(r.archived_date), { addSuffix: true })}
              </span>
            )}
          </div>
        </div>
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

export default function ReminderListDrawer({ reminders, onDelete, onEdit, onArchive, onRevive }) {
  const [tab, setTab] = useState('active');

  const active = reminders.filter(r => !r.archived);
  const archived = reminders.filter(r => r.archived);

  return (
    <div className="px-4 pt-4 pb-4">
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

      {/* List */}
      <div className="space-y-3">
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
        <AnimatePresence>
          {(tab === 'active' ? active : archived).map((r) => (
            <ReminderItem
              key={r.id}
              r={r}
              onEdit={onEdit}
              onDelete={onDelete}
              onArchive={onArchive}
              onRevive={onRevive}
              isArchived={tab === 'archived'}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}