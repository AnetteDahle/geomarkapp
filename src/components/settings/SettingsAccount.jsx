import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Trash2, LogOut, Link as LinkIcon, KeyRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';

export default function SettingsAccount({ user, onLogout }) {
  const [deleting, setDeleting] = useState(false);
  const [name, setName] = useState(user?.full_name || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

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
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Session</h3>
        <Button variant="outline" className="w-full h-11" onClick={onLogout}>
          <LogOut className="w-4 h-4 mr-2" />
          Log out
        </Button>
      </div>

      <div className="border-t border-border pt-4 space-y-3">
        <h3 className="text-sm font-medium text-destructive uppercase tracking-wide">Danger zone</h3>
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