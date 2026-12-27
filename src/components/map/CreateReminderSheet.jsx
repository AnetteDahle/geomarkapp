import React, { useState, useEffect, useRef } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { MapPin, Save, Search, X, Move } from 'lucide-react';
import { ALL_TAGS, getTagColor } from './TagFilterBar';
import SubItemsEditor from './SubItemsEditor';

function AddressSearch({ value, onChange, onSelectCoords }) {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);

  useEffect(() => { setQuery(value || ''); }, [value]);

  const search = (q) => {
    setQuery(q);
    onChange(q);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (q.length < 3) { setSuggestions([]); return; }
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=5&addressdetails=1`,
          { headers: { 'Accept-Language': 'en' } }
        );
        const data = await res.json();
        setSuggestions(data);
      } catch { /* ignore */ }
      setLoading(false);
    }, 400);
  };

  const select = (item) => {
    setQuery(item.display_name);
    onChange(item.display_name);
    setSuggestions([]);
    if (onSelectCoords) onSelectCoords({ lat: parseFloat(item.lat), lng: parseFloat(item.lon) });
  };

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <input
          type="text"
          className="flex h-11 w-full rounded-md border border-input bg-transparent pl-9 pr-8 py-1 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          placeholder="Search address…"
          value={query}
          onChange={e => search(e.target.value)}
          style={{ userSelect: 'text', WebkitUserSelect: 'text' }}
        />
        {query && (
          <button className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => { setQuery(''); onChange(''); setSuggestions([]); }}>
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      {(suggestions.length > 0 || loading) && (
        <div className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg overflow-hidden">
          {loading && <div className="px-3 py-2 text-sm text-muted-foreground">Searching…</div>}
          {suggestions.map((s) => (
            <button
              key={s.place_id}
              className="w-full text-left px-3 py-2.5 text-sm hover:bg-muted/50 border-b border-border/50 last:border-0 transition-colors"
              onClick={() => select(s)}
            >
              <p className="font-medium text-foreground leading-snug line-clamp-1">
                {s.address?.road || s.address?.pedestrian || s.name || s.display_name.split(',')[0]}
              </p>
              <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{s.display_name}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CreateReminderSheet({ open, onOpenChange, location, onCreate, onLocationChange, placingMode, onMovePinStart }) {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [address, setAddress] = useState('');
  const [radius, setRadius] = useState([200]);
  const [tag, setTag] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [subItems, setSubItems] = useState([]);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim() || !location) return;
    setSaving(true);
    await onCreate({
      title: title.trim(),
      note: note.trim(),
      address: address.trim(),
      latitude: location.lat,
      longitude: location.lng,
      radius_meters: radius[0],
      is_active: true,
      tag: tag || undefined,
      scheduled_time: scheduledTime || undefined,
      sub_items: subItems.length > 0 ? subItems : undefined,
    });
    setSaving(false);
    setTitle(''); setNote(''); setAddress(''); setRadius([200]); setTag(''); setScheduledTime(''); setSubItems([]);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange} modal={!placingMode}>
      <SheetContent
        className="sm:max-w-md overflow-y-auto"
        style={{ zIndex: 1200 }}
        onInteractOutside={placingMode ? (e) => e.preventDefault() : undefined}
      >
        <SheetHeader>
          <SheetTitle className="font-heading flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            New Reminder
          </SheetTitle>
          <SheetDescription>
            {location
              ? `Pin: ${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`
              : 'Move the crosshair on the map to set a location'}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-5 mt-6">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input id="title" placeholder="e.g. Pick up groceries" value={title} onChange={(e) => setTitle(e.target.value)} className="h-11" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Note</Label>
            <Textarea id="note" placeholder="Any extra details..." value={note} onChange={(e) => setNote(e.target.value)} className="h-20 resize-none" />
          </div>

          <div className="space-y-2">
            <Label>Address / Location name</Label>
            <AddressSearch
              value={address}
              onChange={setAddress}
              onSelectCoords={onLocationChange}
            />
          </div>

          {/* Move mark on map button — only shown on mobile (touch devices) */}
          {onMovePinStart && (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={onMovePinStart}
            >
              <Move className="w-4 h-4 mr-2" />
              Move mark on map
            </Button>
          )}

          <div className="space-y-2">
            <Label>Category tag</Label>
            <div className="flex flex-wrap gap-1.5">
              {ALL_TAGS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTag(tag === t ? '' : t)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${getTagColor(t, tag === t)}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="scheduled_time">Scheduled time (optional)</Label>
            <Input
              id="scheduled_time"
              type="time"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              className="h-11"
            />
            <p className="text-xs text-muted-foreground">Reminder only triggers within that hour of day</p>
          </div>

          <div className="space-y-2">
            <Label>Checklist items</Label>
            <SubItemsEditor items={subItems} onChange={setSubItems} />
          </div>

          <div className="space-y-3">
            <Label>Proximity radius: {radius[0]}m</Label>
            <Slider value={radius} onValueChange={setRadius} min={50} max={1000} step={50} className="w-full" />
            <p className="text-xs text-muted-foreground">You'll be reminded when within {radius[0]} meters</p>
          </div>

          <Button onClick={handleSave} disabled={!title.trim() || !location || saving} className="w-full h-11">
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Save Reminder'}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}