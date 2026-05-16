import React from 'react';
import { Badge } from '@/components/ui/badge';

export const ALL_TAGS = ['Work', 'Home', 'Shopping', 'Health', 'Travel', 'Other'];

const TAG_COLORS = {
  Work: 'bg-blue-100 text-blue-700 border-blue-200',
  Home: 'bg-green-100 text-green-700 border-green-200',
  Shopping: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  Health: 'bg-red-100 text-red-700 border-red-200',
  Travel: 'bg-purple-100 text-purple-700 border-purple-200',
  Other: 'bg-gray-100 text-gray-700 border-gray-200',
};

const TAG_COLORS_ACTIVE = {
  Work: 'bg-blue-500 text-white border-blue-500',
  Home: 'bg-green-500 text-white border-green-500',
  Shopping: 'bg-yellow-500 text-white border-yellow-500',
  Health: 'bg-red-500 text-white border-red-500',
  Travel: 'bg-purple-500 text-white border-purple-500',
  Other: 'bg-gray-500 text-white border-gray-500',
};

export function getTagColor(tag, active = false) {
  const map = active ? TAG_COLORS_ACTIVE : TAG_COLORS;
  return map[tag] || (active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground');
}

export default function TagFilterBar({ activeTags, onToggle }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {ALL_TAGS.map((tag) => {
        const isActive = activeTags.includes(tag);
        return (
          <button
            key={tag}
            onClick={() => onToggle(tag)}
            className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${getTagColor(tag, isActive)}`}
          >
            {tag}
          </button>
        );
      })}
    </div>
  );
}