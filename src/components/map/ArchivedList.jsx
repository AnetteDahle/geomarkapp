import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Archive, RotateCcw, Trash2, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTagColor } from './TagFilterBar';
import { formatDistanceToNow } from 'date-fns';

export default function ArchivedList({ reminders, onRevive, onDelete }) {
  const archived = reminders.filter(r => r.archived);

  return (
    <div className="px-4 pt-4 pb-4">
      <div className="flex items-center gap-2 mb-4">
        <Archive className="w-5 h-5 text-muted-foreground" />
        <h2 className="font-heading font-bold text-base">Archived</h2>
        <Badge variant="secondary" className="ml-1">{archived.length}</Badge>
      </div>

      {archived.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Archive className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No archived reminders</p>
          <p className="text-xs mt-1">Archive marks to clean up your map view</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {archived.map((r) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="bg-card border border-border rounded-lg p-4 opacity-75"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <h3 className="font-medium text-sm truncate text-muted-foreground">{r.title}</h3>
                    </div>
                    {r.note && <p className="text-xs text-muted-foreground mt-1 ml-5 line-clamp-1">{r.note}</p>}
                    <div className="flex items-center gap-2 mt-1.5 ml-5 flex-wrap">
                      {r.tag && (
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getTagColor(r.tag, false)}`}>
                          {r.tag}
                        </span>
                      )}
                      {r.archived_date && (
                        <span className="text-xs text-muted-foreground">
                          Archived {formatDistanceToNow(new Date(r.archived_date), { addSuffix: true })}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-primary h-11 w-11"
                      title="Revive"
                      onClick={() => onRevive(r.id)}
                    >
                      <RotateCcw className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive h-11 w-11"
                      title="Delete permanently"
                      onClick={() => onDelete(r.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}