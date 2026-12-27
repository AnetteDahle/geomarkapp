import React, { useState } from 'react';
import { MapPin, ChevronDown, ChevronUp, PlayCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const APP_VERSION = '1.0.0';

const LEGAL_SECTIONS = [
  {
    title: 'Terms of Service',
    content: `By using GeoMark you agree to these terms. GeoMark is provided "as is" without warranty. You must not misuse the service. We reserve the right to suspend accounts that violate our policies. Location data is stored on your device or our secure servers and is never sold to third parties.`,
  },
  {
    title: 'Privacy Policy',
    content: `GeoMark collects your location only while the app is active in order to trigger reminders. We do not share your location data with any third parties. Reminder content is stored securely. You may delete your account and all associated data at any time from the Account settings.`,
  },
  {
    title: 'Licenses',
    content: `GeoMark uses OpenStreetMap data © OpenStreetMap contributors (ODbL). Map tiles © OpenStreetMap contributors. React, Leaflet, and other open-source libraries are used under their respective licenses.`,
  },
];

function Collapsible({ title, content }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-foreground hover:bg-muted/30 transition-colors"
        onClick={() => setOpen(o => !o)}
      >
        {title}
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      {open && (
        <div className="px-4 pb-4 pt-1 text-xs text-muted-foreground leading-relaxed border-t border-border">
          {content}
        </div>
      )}
    </div>
  );
}

export default function SettingsAbout({ onShowOnboarding }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
          <MapPin className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-foreground">GeoMark</h2>
          <p className="text-xs text-muted-foreground">Version {APP_VERSION}</p>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        Drop marks on the map and get reminded when you're nearby. Built for Android and iOS.
      </p>

      {onShowOnboarding && (
        <Button variant="outline" className="w-full justify-start gap-2" onClick={onShowOnboarding}>
          <PlayCircle className="w-4 h-4 text-primary" />
          Re-watch intro
        </Button>
      )}

      <div className="space-y-2">
        <h3 className="text-sm font-medium text-foreground">Legal</h3>
        {LEGAL_SECTIONS.map(s => (
          <Collapsible key={s.title} title={s.title} content={s.content} />
        ))}
      </div>
    </div>
  );
}