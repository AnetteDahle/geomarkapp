import React from 'react';
import { Map, List, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { id: 'map', label: 'Map', icon: Map },
  { id: 'list', label: 'Lists', icon: List },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function BottomNavBar({ activeTab, onTabChange }) {
  return (
    <div
      className="absolute bottom-0 left-0 right-0 z-[1000] bg-card/95 backdrop-blur-md border-t border-border/50 flex"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {TABS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onTabChange(id)}
          className={cn(
            'flex-1 flex flex-col items-center justify-center gap-1 py-3 min-h-[56px] transition-colors',
            activeTab === id
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Icon className="w-5 h-5" />
          <span className="text-[10px] font-medium">{label}</span>
        </button>
      ))}
    </div>
  );
}