import React, { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Pencil, Save } from 'lucide-react';

export default function EditReminderSheet({ open, onOpenChange, reminder, onSave }) {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [address, setAddress] = useState('');
  const [radius, setRadius] = useState([200]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (reminder) {
      setTitle(reminder.title || '');
      setNote(reminder.note || '');
      setAddress(reminder.address || '');
      setRadius([reminder.radius_meters || 200]);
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
    });
    setSaving(false);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md">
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
            <Input
              id="edit-title"
              placeholder="e.g. Pick up groceries"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-note">Note</Label>
            <Textarea
              id="edit-note"
              placeholder="Any extra details..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="h-20 resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-address">Location name</Label>
            <Input
              id="edit-address"
              placeholder="e.g. Whole Foods on 5th Ave"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <Label>Proximity radius: {radius[0]}m</Label>
            <Slider
              value={radius}
              onValueChange={setRadius}
              min={50}
              max={1000}
              step={50}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              You'll be reminded when you're within {radius[0]} meters
            </p>
          </div>

          <Button
            onClick={handleSave}
            disabled={!title.trim() || saving}
            className="w-full"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}