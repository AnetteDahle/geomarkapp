import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Trash2, LogOut, LogIn, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';

export default function SettingsPanel({ user, onLogout }) {
  const [deleting, setDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await base44.entities.User.delete(user.id);
      base44.auth.logout('/');
    } catch {
      setDeleting(false);
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-6 px-6 pb-16 pt-8">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
          <User className="w-8 h-8 text-primary" />
        </div>
        <div className="text-center">
          <h2 className="font-heading font-bold text-xl text-foreground">Guest Mode</h2>
          <p className="text-sm text-muted-foreground mt-2">
            Sign in to sync your reminders across devices and unlock more features.
          </p>
        </div>
        <Link to="/login" className="w-full max-w-xs">
          <Button className="w-full h-12 font-medium">
            <LogIn className="w-4 h-4 mr-2" />
            Sign in
          </Button>
        </Link>
        <Link to="/register" className="w-full max-w-xs">
          <Button variant="outline" className="w-full h-12 font-medium">
            Create account
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full px-5 pt-8 pb-4 gap-4">
      {/* Account info */}
      <div className="bg-secondary/50 rounded-xl p-4">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">Signed in as</p>
        <p className="font-medium text-foreground truncate">{user.full_name || user.email}</p>
        <p className="text-sm text-muted-foreground truncate">{user.email}</p>
      </div>

      <div className="flex-1" />

      {/* Actions */}
      <div className="space-y-3">
        <Button
          variant="outline"
          className="w-full h-12 font-medium"
          onClick={onLogout}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Log out
        </Button>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="destructive"
              className="w-full h-12 font-medium"
              disabled={deleting}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              {deleting ? 'Deleting...' : 'Delete Account'}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete account?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete your account and all your reminders. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="h-11">Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="h-11 bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={handleDeleteAccount}
              >
                Delete permanently
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}