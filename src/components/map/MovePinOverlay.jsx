import React from 'react';
import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Overlay shown when user is in "move mark" mode.
 * Hides the create-reminder sheet and top-right controls.
 * Shows confirm + cancel buttons.
 */
export default function MovePinOverlay({ onConfirm, onCancel, label = 'Drop mark here' }) {
  return (
    <>
      {/* Instruction banner */}
      <div
        className="absolute left-1/2 -translate-x-1/2 z-[600] pointer-events-none"
        style={{ top: 'calc(env(safe-area-inset-top) + 14px)' }}
      >
        <div className="bg-card/95 backdrop-blur-md rounded-xl shadow-lg px-5 py-2.5 border border-border/50">
          <p className="text-sm font-medium text-foreground text-center">Drag map to move mark</p>
        </div>
      </div>

      {/* Confirm / Cancel */}
      <div
        className="absolute left-1/2 -translate-x-1/2 z-[600] flex items-center gap-3"
        style={{ bottom: 'calc(56px + env(safe-area-inset-bottom) + 20px)' }}
      >
        <Button
          variant="outline"
          className="h-12 px-5 rounded-2xl shadow-xl bg-card/95 backdrop-blur-md border-destructive text-destructive hover:bg-destructive hover:text-white"
          onClick={onCancel}
        >
          <X className="w-4 h-4 mr-1.5" /> Cancel
        </Button>
        <Button
          className="h-12 px-5 rounded-2xl shadow-xl"
          onClick={onConfirm}
        >
          <Check className="w-4 h-4 mr-1.5" /> Confirm
        </Button>
      </div>
    </>
  );
}