import React, { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { List, LogIn, LogOut, MapPin, Plus } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import useLocalReminders from '@/hooks/useLocalReminders';
import useCloudReminders from '@/hooks/useCloudReminders';
import useProximityWatch from '@/hooks/useProximityWatch';
import ReminderMap from '@/components/map/ReminderMap';
import CreateReminderSheet from '@/components/map/CreateReminderSheet';
import EditReminderSheet from '@/components/map/EditReminderSheet';
import ReminderListDrawer from '@/components/map/ReminderListDrawer';
import ProximityToast from '@/components/map/ProximityToast';

export default function MapPage() {
  const { user } = useAuth();
  const isGuest = !user;

  const local = useLocalReminders();
  const cloud = useCloudReminders();

  const reminders = isGuest ? local.reminders : cloud.reminders;
  const isLoading = isGuest ? local.isLoading : cloud.isLoading;
  const createReminder = isGuest ? local.create : cloud.create;
  const deleteReminder = isGuest ? local.remove : cloud.remove;
  const updateReminder = isGuest ? local.update : cloud.update;

  const [selectedLocation, setSelectedLocation] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [notification, setNotification] = useState(null);

  const handleProximity = useCallback((reminder, distance) => {
    setNotification({ ...reminder, distance });
    // Auto-dismiss after 8 seconds
    setTimeout(() => setNotification(null), 8000);
  }, []);

  const userPosition = useProximityWatch(reminders, handleProximity);

  const handleMapClick = useCallback((latlng) => {
    setSelectedLocation(latlng);
    setSheetOpen(true);
  }, []);

  const handleCreate = useCallback(async (data) => {
    await createReminder(data);
    setSelectedLocation(null);
  }, [createReminder]);

  const handleDelete = useCallback(async (id) => {
    await deleteReminder(id);
  }, [deleteReminder]);

  const handleEdit = useCallback((reminder) => {
    setEditingReminder(reminder);
    setEditOpen(true);
  }, []);

  const handleUpdate = useCallback(async (id, data) => {
    await updateReminder(id, data);
  }, [updateReminder]);

  const handleLogout = () => {
    base44.auth.logout('/');
  };

  return (
    <div className="h-screen w-screen relative flex flex-col">
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-[1000] p-3 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="bg-card/90 backdrop-blur-md rounded-xl shadow-lg px-4 py-2.5 flex items-center gap-2 border border-border/50">
            <MapPin className="w-5 h-5 text-primary" />
            <span className="font-heading font-bold text-sm">GeoPin</span>
            {isGuest && (
              <Badge variant="secondary" className="text-xs ml-1">Guest</Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <Button
            variant="secondary"
            size="icon"
            className="h-10 w-10 rounded-xl shadow-lg bg-card/90 backdrop-blur-md border border-border/50"
            onClick={() => setListOpen(true)}
          >
            <List className="w-4 h-4" />
          </Button>

          {isGuest ? (
            <Link to="/login">
              <Button
                variant="secondary"
                size="icon"
                className="h-10 w-10 rounded-xl shadow-lg bg-card/90 backdrop-blur-md border border-border/50"
              >
                <LogIn className="w-4 h-4" />
              </Button>
            </Link>
          ) : (
            <Button
              variant="secondary"
              size="icon"
              className="h-10 w-10 rounded-xl shadow-lg bg-card/90 backdrop-blur-md border border-border/50"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Instruction hint */}
      {reminders.length === 0 && !isLoading && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
          <div className="bg-card/90 backdrop-blur-md rounded-xl shadow-lg px-5 py-3 border border-border/50 text-center">
            <p className="text-sm font-medium text-foreground">Tap anywhere on the map</p>
            <p className="text-xs text-muted-foreground mt-0.5">to drop a reminder pin</p>
          </div>
        </div>
      )}

      {/* Map */}
      <div className="flex-1">
        <ReminderMap
          reminders={reminders}
          onMapClick={handleMapClick}
          onDelete={handleDelete}
          onEdit={handleEdit}
          userPosition={userPosition}
          selectedLocation={selectedLocation}
        />
      </div>

      {/* Sheets */}
      <CreateReminderSheet
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) setSelectedLocation(null);
        }}
        location={selectedLocation}
        onCreate={handleCreate}
      />

      <ReminderListDrawer
        open={listOpen}
        onOpenChange={setListOpen}
        reminders={reminders}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />

      <EditReminderSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        reminder={editingReminder}
        onSave={handleUpdate}
      />

      {/* Proximity notification */}
      <ProximityToast
        notification={notification}
        onDismiss={() => setNotification(null)}
      />
    </div>
  );
}