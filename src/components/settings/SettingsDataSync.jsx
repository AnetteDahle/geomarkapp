import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

const STORAGE_KEY = 'geopin_local_reminders';

export default function SettingsDataSync({ reminders = [], isGuest }) {
  const [status, setStatus] = useState(null); // 'success' | 'error' | null

  const exportToLocal = () => {
    if (!reminders.length) {
      setStatus('empty');
      return;
    }
    // Strip cloud-only fields, keep core reminder data
    const exportable = reminders.map(r => ({
      ...r,
      id: r.id || crypto.randomUUID(),
      archived: r.archived ?? false,
      is_active: r.is_active ?? true,
      radius_meters: r.radius_meters ?? 200,
      created_date: r.created_date || new Date().toISOString(),
    }));

    // Merge with existing local pins (don't duplicate by id)
    const existing = (() => {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    })();
    const existingIds = new Set(existing.map(r => r.id));
    const merged = [...existing, ...exportable.filter(r => !existingIds.has(r.id))];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    setStatus('success');
    setTimeout(() => setStatus(null), 3000);
  };

  const clearLocal = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStatus('cleared');
    setTimeout(() => setStatus(null), 3000);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-foreground mb-1">Local Storage</h2>
        <p className="text-sm text-muted-foreground">
          Export a copy of your cloud pins to this device's local storage. Useful as a backup or when offline.
        </p>
      </div>

      {isGuest ? (
        <div className="p-4 bg-muted/40 rounded-xl border border-border text-sm text-muted-foreground">
          Sign in to access cloud pins. Guest mode already uses local storage.
        </div>
      ) : (
        <div className="space-y-3">
          <div className="p-4 bg-muted/30 rounded-xl border border-border">
            <p className="text-sm font-medium text-foreground mb-1">{reminders.length} cloud pin{reminders.length !== 1 ? 's' : ''}</p>
            <p className="text-xs text-muted-foreground">These will be copied to local storage on this device</p>
          </div>

          <Button
            variant="outline"
            className="w-full h-11"
            onClick={exportToLocal}
          >
            <Download className="w-4 h-4 mr-2" />
            Export pins to local storage
          </Button>

          {status === 'success' && (
            <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 dark:bg-green-950/20 p-3 rounded-lg border border-green-200 dark:border-green-800">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Pins exported to local storage
            </div>
          )}
          {status === 'empty' && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/40 p-3 rounded-lg border border-border">
              <AlertCircle className="w-4 h-4 shrink-0" />
              No pins to export
            </div>
          )}
        </div>
      )}

      <div className="border-t border-border pt-4">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">Danger Zone</h3>
        <Button
          variant="outline"
          className="w-full h-11 text-destructive border-destructive/30 hover:bg-destructive/5"
          onClick={clearLocal}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Clear local storage pins
        </Button>
        {status === 'cleared' && (
          <p className="text-xs text-muted-foreground mt-2 text-center">Local storage cleared</p>
        )}
      </div>
    </div>
  );
}