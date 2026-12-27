import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Share2, Link2, Users, Copy, CheckCircle2, Mail, Loader2, Trash2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

function useFriends(user) {
  const [friends, setFriends] = useState([]);
  useEffect(() => {
    if (!user) return;
    base44.entities.Friend.filter({ owner_id: user.id, status: 'accepted' })
      .then(setFriends);
  }, [user]);
  return friends;
}

export default function SharePinSheet({ open, onOpenChange, reminder, user }) {
  const { toast } = useToast();
  const friends = useFriends(user);
  const [shares, setShares] = useState([]);
  const [loadingShares, setLoadingShares] = useState(false);
  const [creatingLink, setCreatingLink] = useState(false);
  const [sharingWith, setSharingWith] = useState(null);
  const [copiedToken, setCopiedToken] = useState(null);

  useEffect(() => {
    if (!open || !reminder || !user) return;
    setLoadingShares(true);
    base44.entities.SharedPin.filter({ reminder_id: reminder.id, owner_id: user.id })
      .then(setShares)
      .finally(() => setLoadingShares(false));
  }, [open, reminder, user]);

  const createPublicLink = async () => {
    setCreatingLink(true);
    const token = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const record = await base44.entities.SharedPin.create({
      reminder_id: reminder.id,
      owner_id: user.id,
      share_type: 'public_link',
      share_token: token,
      reminder_snapshot: {
        title: reminder.title,
        note: reminder.note,
        address: reminder.address,
        latitude: reminder.latitude,
        longitude: reminder.longitude,
        radius_meters: reminder.radius_meters,
        tag: reminder.tag,
        sub_items: reminder.sub_items,
      },
    });
    setShares(prev => [...prev, record]);
    setCreatingLink(false);
    copyToken(token);
  };

  const shareWithFriend = async (friend) => {
    setSharingWith(friend.id);
    // Check if already shared
    const existing = shares.find(s => s.shared_with_user_id === friend.friend_user_id && s.share_type === 'friend');
    if (existing) { setSharingWith(null); return; }
    const record = await base44.entities.SharedPin.create({
      reminder_id: reminder.id,
      owner_id: user.id,
      share_type: 'friend',
      shared_with_user_id: friend.friend_user_id || friend.friend_email,
      reminder_snapshot: {
        title: reminder.title,
        note: reminder.note,
        address: reminder.address,
        latitude: reminder.latitude,
        longitude: reminder.longitude,
        radius_meters: reminder.radius_meters,
        tag: reminder.tag,
        sub_items: reminder.sub_items,
      },
    });
    setShares(prev => [...prev, record]);
    setSharingWith(null);
    toast({ title: 'Shared!', description: `Mark shared with ${friend.friend_name || friend.friend_email}` });
  };

  const revokeShare = async (id) => {
    await base44.entities.SharedPin.delete(id);
    setShares(prev => prev.filter(s => s.id !== id));
  };

  const copyToken = (token) => {
    const url = `${window.location.origin}/shared/${token}`;
    navigator.clipboard.writeText(url).catch(() => {});
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2500);
    toast({ title: 'Link copied!', description: 'Share this link with anyone.' });
  };

  const publicLinks = shares.filter(s => s.share_type === 'public_link');
  const friendShares = shares.filter(s => s.share_type === 'friend');

  if (!reminder) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md overflow-y-auto" style={{ zIndex: 1300 }}>
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 font-heading">
            <Share2 className="w-5 h-5 text-primary" />
            Share Mark
          </SheetTitle>
          <SheetDescription>{reminder.title}</SheetDescription>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Public link section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Link2 className="w-4 h-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold text-foreground">Public link</h3>
            </div>
            <p className="text-xs text-muted-foreground">Anyone with the link can view this mark — no sign-in needed.</p>

            {publicLinks.length > 0 ? (
              <div className="space-y-2">
                {publicLinks.map(s => (
                  <div key={s.id} className="flex items-center gap-2 p-3 bg-muted/30 rounded-xl border border-border">
                    <Link2 className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="text-xs text-muted-foreground flex-1 truncate font-mono">
                      /shared/{s.share_token}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0"
                      onClick={() => copyToken(s.share_token)}
                    >
                      {copiedToken === s.share_token
                        ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                        : <Copy className="w-3.5 h-3.5" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => revokeShare(s.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <Button
                variant="outline"
                className="w-full h-11"
                onClick={createPublicLink}
                disabled={creatingLink}
              >
                {creatingLink ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Link2 className="w-4 h-4 mr-2" />}
                {creatingLink ? 'Creating link…' : 'Create shareable link'}
              </Button>
            )}
          </div>

          {/* Share with friends */}
          {friends.length > 0 && (
            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-muted-foreground" />
                <h3 className="text-sm font-semibold text-foreground">Share with friends</h3>
              </div>
              <div className="space-y-2">
                {friends.map(f => {
                  const alreadyShared = friendShares.some(s => s.shared_with_user_id === (f.friend_user_id || f.friend_email));
                  return (
                    <div key={f.id} className="flex items-center justify-between gap-3 p-3 bg-muted/30 rounded-xl border border-border">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <Mail className="w-3.5 h-3.5 text-primary" />
                        </div>
                        <span className="text-sm truncate">{f.friend_name || f.friend_email}</span>
                      </div>
                      {alreadyShared ? (
                        <Badge className="bg-green-100 text-green-700 border-green-200 shrink-0">Shared</Badge>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 shrink-0"
                          onClick={() => shareWithFriend(f)}
                          disabled={sharingWith === f.id}
                        >
                          {sharingWith === f.id ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Share'}
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {friends.length === 0 && !loadingShares && (
            <div className="border-t border-border pt-4">
              <p className="text-xs text-muted-foreground text-center">
                Add friends in Settings → Friends to share pins with them.
              </p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}