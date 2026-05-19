import React, { useState } from 'react';
import { Check, Globe } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'no', label: 'Norwegian', native: 'Norsk' },
];

const STORAGE_KEY = 'geopin_language';

export function getLanguage() {
  return localStorage.getItem(STORAGE_KEY) || 'en';
}

export default function SettingsLanguage() {
  const [selected, setSelected] = useState(getLanguage);

  const handleSelect = (code) => {
    setSelected(code);
    localStorage.setItem(STORAGE_KEY, code);
    // Reload to apply language changes
    setTimeout(() => window.location.reload(), 300);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-foreground mb-1">Language</h2>
        <p className="text-sm text-muted-foreground">Choose your preferred language.</p>
      </div>

      <div className="space-y-2">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            onClick={() => handleSelect(lang.code)}
            className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
              selected === lang.code
                ? 'border-primary bg-primary/5'
                : 'border-border bg-card hover:border-primary/30'
            }`}
          >
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-muted-foreground" />
              <div className="text-left">
                <p className="font-medium text-sm">{lang.native}</p>
                <p className="text-xs text-muted-foreground">{lang.label}</p>
              </div>
            </div>
            {selected === lang.code && <Check className="w-5 h-5 text-primary" />}
          </button>
        ))}
      </div>

      <p className="text-xs text-muted-foreground text-center">
        The app will reload when you change language.
      </p>
    </div>
  );
}