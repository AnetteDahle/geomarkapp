import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Trash2, LogOut, KeyRound, Monitor, Smartphone, Globe, X, MailX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { formatDistanceToNow } from 'date-fns';

// Mock sessions — in a real app this would come from the backend
function useSessions() {
  const [sessions] = useState(() => {
    const ua = navigator.userAgent;
    const isMobile = /Mobile|Android|iPhone/.test(ua);
    return [
      {
        id: 'current',
        label: 'Current session',
        device: isMobile ? 'Mobile' : 'Desktop',
        browser: ua.includes('Chrome') ? 'Chrome' : ua.includes('Firefox') ? 'Firefox' : ua.includes('Safari') ? 'Safari' : 'Browser',
        lastSeen: new Date(),
        current: true,
      },
    ];
  });
  return sessions;
}

function SessionIcon({ device }) {
  return device === 'Mobile' ? <Smartphone className="w-4 h-4" /> : <Monitor className="w-4 h-4" />;
}

export default function SettingsAccount({ user, onLogout, onDeleteAllData }) {
  const [deleting, setDeleting] = useState(false);
  const [name, setName] = useState(user?.full_name || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const sessions = useSessions();

  const handleSaveName = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({ full_name: name });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await base44.entities.User.delete(user.id);
      base44.auth.logout('/');
    } catch {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-foreground mb-4">Account</h2>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Display name</Label>
            <div className="flex gap-2">
              <Input value={name} onChange={e => setName(e.target.value)} className="h-11" />
              <Button onClick={handleSaveName} disabled={saving} className="h-11 shrink-0">
                {saved ? 'Saved!' : saving ? 'Saving…' : 'Save'}
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={user?.email || ''} disabled className="h-11 bg-muted/50" />
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-4 space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Security</h3>
        <Link to="/forgot-password">
          <Button variant="outline" className="w-full h-11">
            <KeyRound className="w-4 h-4 mr-2" />
            Change / reset password
          </Button>
        </Link>
      </div>

      <div className="border-t border-border pt-4 space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Emails</h3>
        <Link to="/unsubscribe">
          <Button variant="outline" className="w-full h-11">
            <MailX className="w-4 h-4 mr-2" />
            Unsubscribe from marketing emails
          </Button>
        </Link>
        <p className="text-xs text-muted-foreground">
          Receipts, password resets and other account emails are always sent.
        </p>
      </div>

      {/* Active Sessions */}
      <div className="border-t border-border pt-4 space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Active Sessions</h3>
        <div className="space-y-2">
          {sessions.map(session => (
            <div key={session.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/40 border border-border">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <SessionIcon device={session.device} />
                </div>
                <div>
                  <p className="text-sm font-medium">
                    {session.device} · {session.browser}
                    {session.current && <span className="ml-2 text-xs text-primary font-normal">Current</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Active {formatDistanceToNow(session.lastSeen, { addSuffix: true })}
                  </p>
                </div>
              </div>
              {!session.current && (
                <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-destructive">
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
          ))}
        </div>
        <Button variant="outline" className="w-full h-11 text-destructive hover:text-destructive border-destructive/30 hover:bg-destructive/5" onClick={onLogout}>
          <Globe className="w-4 h-4 mr-2" />
          Sign out of all sessions
        </Button>
      </div>

      <div className="border-t border-border pt-4 space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Session</h3>
        <Button variant="outline" className="w-full h-11" onClick={onLogout}>
          <LogOut className="w-4 h-4 mr-2" />
          Log out
        </Button>
      </div>

      <div className="border-t border-border pt-4 space-y-3">
        <h3 className="text-sm font-medium text-destructive uppercase tracking-wide">Danger zone</h3>

        {/* Delete all data */}
        {onDeleteAllData && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="w-full h-11 border-destructive/30 text-destructive hover:bg-destructive/5">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete all reminder data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete all reminder data?</AlertDialogTitle>
                <AlertDialogDescription>
                  This permanently deletes all your pins and reminders. Your account is kept. This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="h-11">Cancel</AlertDialogCancel>
                <AlertDialogAction className="h-11 bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={onDeleteAllData}>
                  Delete all data
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}

        {/* Delete account */}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" className="w-full h-11" disabled={deleting}>
              <Trash2 className="w-4 h-4 mr-2" />
              {deleting ? 'Deleting…' : 'Delete Account'}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete account?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently deletes your account and all reminders. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="h-11">Cancel</AlertDialogCancel>
              <AlertDialogAction className="h-11 bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={handleDeleteAccount}>
                Delete permanently
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}