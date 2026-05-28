import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, X, GripVertical, CheckSquare } from 'lucide-react';

export default function SubItemsEditor({ items = [], onChange }) {
  const [newText, setNewText] = useState('');

  const add = () => {
    const text = newText.trim();
    if (!text) return;
    onChange([...items, { id: crypto.randomUUID(), text, done: false }]);
    setNewText('');
  };

  const remove = (id) => onChange(items.filter(i => i.id !== id));

  const toggle = (id) =>
    onChange(items.map(i => i.id === id ? { ...i, done: !i.done } : i));

  const updateText = (id, text) =>
    onChange(items.map(i => i.id === id ? { ...i, text } : i));

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); add(); }
  };

  return (
    <div className="space-y-2">
      {items.length > 0 && (
        <div className="space-y-1.5">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-2 group">
              <button
                type="button"
                onClick={() => toggle(item.id)}
                className={`w-4 h-4 rounded border-2 shrink-0 transition-colors ${item.done ? 'bg-primary border-primary' : 'border-muted-foreground/40'}`}
              >
                {item.done && (
                  <svg viewBox="0 0 12 12" fill="none" className="w-full h-full p-0.5">
                    <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
              <input
                type="text"
                value={item.text}
                onChange={e => updateText(item.id, e.target.value)}
                className={`flex-1 text-sm bg-transparent border-none outline-none focus:ring-0 ${item.done ? 'line-through text-muted-foreground' : 'text-foreground'}`}
                style={{ userSelect: 'text', WebkitUserSelect: 'text' }}
              />
              <button
                type="button"
                onClick={() => remove(item.id)}
                className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Input
          placeholder="Add item…"
          value={newText}
          onChange={e => setNewText(e.target.value)}
          onKeyDown={handleKeyDown}
          className="h-9 text-sm flex-1"
          style={{ userSelect: 'text', WebkitUserSelect: 'text' }}
        />
        <Button type="button" variant="outline" size="icon" className="h-9 w-9 shrink-0" onClick={add}>
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {items.length === 0 && (
        <p className="text-xs text-muted-foreground">
          <CheckSquare className="w-3 h-3 inline mr-1" />
          Add a checklist of items to this pin
        </p>
      )}
    </div>
  );
}