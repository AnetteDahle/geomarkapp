import React, { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { MapPin, Save } from 'lucide-react';

export default function CreateReminderSheet({ open, onOpenChange, location, onCreate }) {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [address, setAddress] = useState('');
  const [radius, setRadius] = useState([200]);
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
    });
    setSaving(false);
    setTitle('');
    setNote('');
    setAddress('');
    setRadius([200]);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="font-heading flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            New Reminder
          </SheetTitle>
          <SheetDescription>
            {location
              ? `Location: ${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`
              : 'Tap on the map to select a location'}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-5 mt-6">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              placeholder="e.g. Pick up groceries"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Note</Label>
            <Textarea
              id="note"
              placeholder="Any extra details..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="h-20 resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Location name</Label>
            <Input
              id="address"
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
            disabled={!title.trim() || !location || saving}
            className="w-full"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Save Reminder'}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}