import React, { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Pencil, Save, MapPin } from 'lucide-react';
import { ALL_TAGS, getTagColor } from './TagFilterBar';
import SubItemsEditor from './SubItemsEditor';

export default function EditReminderSheet({ open, onOpenChange, reminder, onSave, onChangeLocation }) {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [address, setAddress] = useState('');
  const [radius, setRadius] = useState([200]);
  const [tag, setTag] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [subItems, setSubItems] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (reminder) {
      setTitle(reminder.title || '');
      setNote(reminder.note || '');
      setAddress(reminder.address || '');
      setRadius([reminder.radius_meters || 200]);
      setTag(reminder.tag || '');
      setScheduledTime(reminder.scheduled_time || '');
      setSubItems(reminder.sub_items || []);
    }
  }, [reminder]);

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);
    await onSave(reminder.id, {
      title: title.trim(),
      note: note.trim(),
      address: address.trim(),
      radius_meters: radius[0],
      tag: tag || undefined,
      scheduled_time: scheduledTime || undefined,
      sub_items: subItems.length > 0 ? subItems : undefined,
    });
    setSaving(false);
    onOpenChange(false);
  };

  const handleChangeLocation = () => {
    onOpenChange(false);
    onChangeLocation?.(reminder);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="w-full sm:max-w-md overflow-y-auto"
        style={{ zIndex: 1500 }}
      >
        <SheetHeader>
          <SheetTitle className="font-heading flex items-center gap-2">
            <Pencil className="w-5 h-5 text-primary" />
            Edit Reminder
          </SheetTitle>
          <SheetDescription>
            {reminder && `${reminder.latitude?.toFixed(5)}, ${reminder.longitude?.toFixed(5)}`}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-5 mt-6">
          <div className="space-y-2">
            <Label htmlFor="edit-title">Title *</Label>
            <Input id="edit-title" placeholder="e.g. Pick up groceries" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-note">Note</Label>
            <Textarea id="edit-note" placeholder="Any extra details..." value={note} onChange={(e) => setNote(e.target.value)} className="h-20 resize-none" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-address">Location name</Label>
            <Input id="edit-address" placeholder="e.g. Whole Foods on 5th Ave" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>

          {/* Change location on map */}
          {onChangeLocation && (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={handleChangeLocation}
            >
              <MapPin className="w-4 h-4 mr-2" />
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
            <Label htmlFor="edit-scheduled_time">Scheduled time (optional)</Label>
            <Input
              id="edit-scheduled_time"
              type="time"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              If set, reminder only triggers within that hour of day
            </p>
          </div>

          <div className="space-y-2">
            <Label>Checklist items</Label>
            <SubItemsEditor items={subItems} onChange={setSubItems} />
          </div>

          <div className="space-y-3">
            <Label>Proximity radius: {radius[0]}m</Label>
            <Slider value={radius} onValueChange={setRadius} min={50} max={1000} step={50} className="w-full" />
            <p className="text-xs text-muted-foreground">You'll be reminded when you're within {radius[0]} meters</p>
          </div>

          <Button onClick={handleSave} disabled={!title.trim() || saving} className="w-full">
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}