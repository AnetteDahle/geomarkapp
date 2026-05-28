import React, { useState } from 'react';
import { User, Image, Palette, Zap, Info, LogIn, Globe, AlertTriangle, CreditCard, Users, HardDrive, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import SettingsAccount from '@/components/settings/SettingsAccount';
import SettingsProfile from '@/components/settings/SettingsProfile';
import SettingsTheme from '@/components/settings/SettingsTheme';
import SettingsPowerSaving from '@/components/settings/SettingsPowerSaving';
import SettingsAbout from '@/components/settings/SettingsAbout';
import SettingsBilling from '@/components/settings/SettingsBilling';
import SettingsReportError from '@/components/settings/SettingsReportError';
import SettingsLanguage from '@/components/settings/SettingsLanguage';
import SettingsDataSync from '@/components/settings/SettingsDataSync';
import FriendsPanel from '@/components/sharing/FriendsPanel';

const NAV_ITEMS = [
  { id: 'account', label: 'Account', icon: User },
  { id: 'profile', label: 'Profile', icon: Image },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'friends', label: 'Friends', icon: Users },
  { id: 'datasync', label: 'Local data', icon: HardDrive },
  { id: 'theme', label: 'Theme', icon: Palette },
  { id: 'power', label: 'Power', icon: Zap },
  { id: 'language', label: 'Language', icon: Globe },
  { id: 'report', label: 'Report', icon: AlertTriangle },
  { id: 'about', label: 'About', icon: Info },
];

export default function SettingsPanel({ user, onLogout, powerSaving, onTogglePowerSaving, onDeleteAllData, reminders, onShowOnboarding }) {
  const [section, setSection] = useState('account');

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center gap-5 px-6 pb-16 pt-8">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
          <User className="w-8 h-8 text-primary" />
        </div>
        <div className="text-center">
          <h2 className="font-heading font-bold text-xl text-foreground">Guest Mode</h2>
          <p className="text-sm text-muted-foreground mt-2">
            Sign in to sync reminders and access all settings.
          </p>
        </div>
        <Link to="/login" className="w-full max-w-xs">
          <Button className="w-full h-12 font-medium">
            <LogIn className="w-4 h-4 mr-2" />
            Sign in
          </Button>
        </Link>
        <Link to="/register" className="w-full max-w-xs">
          <Button variant="outline" className="w-full h-12 font-medium">Create account</Button>
        </Link>
        <div className="w-full max-w-xs space-y-2 border-t border-border pt-4">
          {[
            { id: 'datasync', label: 'Local data', icon: HardDrive },
            { id: 'theme', label: 'Theme', icon: Palette },
            { id: 'power', label: 'Power Saving', icon: Zap },
            { id: 'language', label: 'Language', icon: Globe },
            { id: 'report', label: 'Report an Error', icon: AlertTriangle },
            { id: 'about', label: 'About', icon: Info },
          ].map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              variant="ghost"
              className="w-full h-11 justify-start"
              onClick={() => setSection(section === id ? '' : id)}
            >
              <Icon className="w-4 h-4 mr-2" /> {label}
            </Button>
          ))}
        </div>
        {section === 'datasync' && <div className="w-full max-w-xs"><SettingsDataSync reminders={[]} isGuest /></div>}
        {section === 'theme' && <div className="w-full max-w-xs"><SettingsTheme /></div>}
        {section === 'power' && <div className="w-full max-w-xs"><SettingsPowerSaving enabled={powerSaving} onToggle={onTogglePowerSaving} /></div>}
        {section === 'language' && <div className="w-full max-w-xs"><SettingsLanguage /></div>}
        {section === 'report' && <div className="w-full max-w-xs"><SettingsReportError user={null} /></div>}
        {section === 'about' && <div className="w-full max-w-xs"><SettingsAbout onShowOnboarding={onShowOnboarding} /></div>}
        {onShowOnboarding && (
          <Button variant="ghost" className="w-full max-w-xs h-11 justify-start" onClick={onShowOnboarding}>
            <BookOpen className="w-4 h-4 mr-2" /> How it works
          </Button>
        )}
      </div>
    );
  }

  const renderSection = () => {
    switch (section) {
      case 'account': return <SettingsAccount user={user} onLogout={onLogout} onDeleteAllData={onDeleteAllData} />;
      case 'profile': return <SettingsProfile user={user} />;
      case 'billing': return <SettingsBilling user={user} />;
      case 'friends': return <FriendsPanel user={user} />;
      case 'datasync': return <SettingsDataSync reminders={reminders} isGuest={!user} />;
      case 'theme': return <SettingsTheme />;
      case 'power': return <SettingsPowerSaving enabled={powerSaving} onToggle={onTogglePowerSaving} />;
      case 'language': return <SettingsLanguage />;
      case 'report': return <SettingsReportError user={user} />;
      case 'about': return <SettingsAbout onShowOnboarding={onShowOnboarding} />;
      default: return null;
    }
  };

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="w-20 sm:w-48 border-r border-border bg-muted/20 flex flex-col py-4 gap-0.5 shrink-0 overflow-y-auto">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setSection(id)}
            className={cn(
              'flex flex-col sm:flex-row items-center sm:items-center gap-1 sm:gap-3 px-2 sm:px-4 py-3 text-xs sm:text-sm font-medium transition-colors rounded-lg mx-1 sm:mx-2 text-center sm:text-left',
              section === id
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="hidden sm:block">{label}</span>
            <span className="block sm:hidden text-[9px] leading-tight">{label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5">
        {renderSection()}
      </div>
    </div>
  );
}