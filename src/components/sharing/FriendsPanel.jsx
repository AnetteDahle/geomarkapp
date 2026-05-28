import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { UserPlus, Users, Trash2, Clock, CheckCircle2, XCircle, Mail } from 'lucide-react';

export default function FriendsPanel({ user }) {
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState('');

  useEffect(() => {
    if (!user) return;
    base44.entities.Friend.filter({ owner_id: user.id })
      .then(setFriends)
      .finally(() => setLoading(false));
  }, [user]);

  const addFriend = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) { setAddError('Enter a valid email'); return; }
    if (friends.some(f => f.friend_email === trimmed)) { setAddError('Already in your list'); return; }
    setAdding(true);
    setAddError('');
    const record = await base44.entities.Friend.create({
      owner_id: user.id,
      friend_email: trimmed,
      status: 'pending',
    });
    setFriends(prev => [...prev, record]);
    setEmail('');
    setAdding(false);
  };

  const removeFriend = async (id) => {
    await base44.entities.Friend.delete(id);
    setFriends(prev => prev.filter(f => f.id !== id));
  };

  const statusBadge = (status) => {
    if (status === 'accepted') return <Badge className="bg-green-100 text-green-700 border-green-200">Accepted</Badge>;
    if (status === 'declined') return <Badge className="bg-red-100 text-red-700 border-red-200">Declined</Badge>;
    return <Badge variant="secondary" className="text-xs"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-foreground mb-1">Friends & Sharing</h2>
        <p className="text-sm text-muted-foreground">Add friends to share pins with them.</p>
      </div>

      <div className="space-y-2">
        <Label>Add a friend by email</Label>
        <div className="flex gap-2">
          <Input
            placeholder="friend@email.com"
            type="email"
            value={email}
            onChange={e => { setEmail(e.target.value); setAddError(''); }}
            onKeyDown={e => e.key === 'Enter' && addFriend()}
            className="h-11 flex-1"
            style={{ userSelect: 'text', WebkitUserSelect: 'text' }}
          />
          <Button className="h-11 px-4 shrink-0" onClick={addFriend} disabled={adding}>
            <UserPlus className="w-4 h-4" />
          </Button>
        </div>
        {addError && <p className="text-xs text-destructive">{addError}</p>}
      </div>

      <div className="space-y-2">
        {loading ? (
          <div className="text-sm text-muted-foreground py-4 text-center">Loading…</div>
        ) : friends.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No friends yet</p>
            <p className="text-xs mt-1">Add a friend to start sharing pins</p>
          </div>
        ) : (
          friends.map(f => (
            <div key={f.id} className="flex items-center justify-between gap-3 p-3 bg-muted/30 rounded-xl border border-border">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{f.friend_name || f.friend_email}</p>
                  {f.friend_name && <p className="text-xs text-muted-foreground truncate">{f.friend_email}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {statusBadge(f.status)}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => removeFriend(f.id)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}