import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trash2, MapPin, Navigation, Pencil, Clock } from 'lucide-react';
import { getTagColor } from './TagFilterBar';
import { motion, AnimatePresence } from 'framer-motion';

function ReminderItem({ r, onEdit, onDelete }) {
  return (
    <motion.div
      key={r.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="group relative bg-card border border-border rounded-lg p-4 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
            <h3 className="font-medium text-sm truncate">{r.title}</h3>
          </div>
          {r.note && (
            <p className="text-xs text-muted-foreground mt-1 ml-4 line-clamp-2">{r.note}</p>
          )}
          {r.address && (
            <p className="text-xs text-muted-foreground mt-1 ml-4 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {r.address}
            </p>
          )}
          <div className="flex items-center gap-2 mt-1.5 ml-4 flex-wrap">
            <span className="text-xs text-muted-foreground">{r.radius_meters || 200}m radius</span>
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
          </div>
        </div>
        <div className="flex gap-1 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-primary h-11 w-11"
            onClick={() => onEdit(r)}
          >
            <Pencil className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-destructive h-11 w-11"
            onClick={() => onDelete(r.id)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function ReminderListContent({ reminders, onEdit, onDelete }) {
  return (
    <div className="space-y-3">
      {reminders.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <MapPin className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No reminders yet</p>
          <p className="text-xs mt-1">Tap on the map to create one</p>
        </div>
      )}
      <AnimatePresence>
        {reminders.map((r) => (
          <ReminderItem key={r.id} r={r} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </AnimatePresence>
    </div>
  );
}

export default function ReminderListDrawer({ open, onOpenChange, reminders, onDelete, onEdit, inline }) {
  // Inline mode: rendered directly inside the List tab panel
  if (inline) {
    return (
      <div className="px-4 pt-4 pb-4">
        <div className="flex items-center gap-2 mb-4">
          <Navigation className="w-5 h-5 text-primary" />
          <h2 className="font-heading font-bold text-base">My Reminders</h2>
          <Badge variant="secondary" className="ml-1">{reminders.length}</Badge>
        </div>
        <ReminderListContent reminders={reminders} onEdit={onEdit} onDelete={onDelete} />
      </div>
    );
  }

  // Sheet mode: slide-in from the side (used on web / when triggered programmatically)
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="font-heading flex items-center gap-2">
            <Navigation className="w-5 h-5 text-primary" />
            My Reminders
            <Badge variant="secondary" className="ml-2">{reminders.length}</Badge>
          </SheetTitle>
        </SheetHeader>
        <div className="mt-6">
          <ReminderListContent reminders={reminders} onEdit={onEdit} onDelete={onDelete} />
        </div>
      </SheetContent>
    </Sheet>
  );
}