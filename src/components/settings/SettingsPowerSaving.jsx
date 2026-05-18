import React from 'react';
import { Zap, ZapOff } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

export default function SettingsPowerSaving({ enabled, onToggle }) {
  return (
    <div className="space-y-6">
      <h2 className="text-base font-semibold text-foreground">Power Saving</h2>

      <div className="flex items-start gap-4 p-4 bg-secondary/50 rounded-xl">
        <div className="mt-0.5">
          {enabled ? (
            <ZapOff className="w-5 h-5 text-muted-foreground" />
          ) : (
            <Zap className="w-5 h-5 text-primary" />
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <Label htmlFor="power-save" className="text-sm font-medium cursor-pointer">
              Power saving mode
            </Label>
            <Switch id="power-save" checked={enabled} onCheckedChange={onToggle} />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Reduces GPS polling from continuous to once per minute. Useful when battery is low or you're stationary.
          </p>
        </div>
      </div>

      <div className="space-y-3 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500" />
          <span><strong className="text-foreground">Normal:</strong> High-accuracy GPS, updates every ~10 seconds</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-yellow-500" />
          <span><strong className="text-foreground">Power saving:</strong> Low-accuracy, updates every 60 seconds</span>
        </div>
      </div>
    </div>
  );
}