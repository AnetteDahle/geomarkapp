import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LogIn, MapPin, SlidersHorizontal } from 'lucide-react';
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
import TagFilterBar, { ALL_TAGS } from '@/components/map/TagFilterBar';
import BottomNavBar from '@/components/map/BottomNavBar';
import SettingsPanel from '@/components/map/SettingsPanel';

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

  const [activeTab, setActiveTab] = useState('map');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [notification, setNotification] = useState(null);
  const [activeTags, setActiveTags] = useState([...ALL_TAGS]);
  const [filterOpen, setFilterOpen] = useState(false);

  const handleProximity = useCallback((reminder, distance) => {
    setNotification({ ...reminder, distance });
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

  const toggleTag = useCallback((tag) => {
    setActiveTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  }, []);

  const handleLogout = () => {
    base44.auth.logout('/');
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'list') {
      // handled via the list drawer open below
    }
  };

  // Reminders visible on map: those matching active tags (untagged always shown)
  const visibleReminders = reminders.filter(r => !r.tag || activeTags.includes(r.tag));

  // Bottom nav height offset for map content
  const bottomNavHeight = 'calc(56px + env(safe-area-inset-bottom))';

  return (
    <div className="h-screen w-screen relative flex flex-col overflow-hidden">
      {/* Top bar */}
      <div
        className="absolute left-0 right-0 z-[1000] p-3 flex items-center justify-between pointer-events-none"
        style={{ top: 'env(safe-area-inset-top)' }}
      >
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="bg-card/90 backdrop-blur-md rounded-xl shadow-lg px-4 py-2.5 flex items-center gap-2 border border-border/50 min-h-[44px]">
            <MapPin className="w-5 h-5 text-primary" />
            <span className="font-heading font-bold text-sm">GeoPin</span>
            {isGuest && (
              <Badge variant="secondary" className="text-xs ml-1">Guest</Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <Button
            variant={filterOpen ? 'default' : 'secondary'}
            size="icon"
            className="h-11 w-11 rounded-xl shadow-lg bg-card/90 backdrop-blur-md border border-border/50"
            onClick={() => setFilterOpen(o => !o)}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </Button>

          {isGuest && (
            <Link to="/login">
              <Button
                variant="secondary"
                size="icon"
                className="h-11 w-11 rounded-xl shadow-lg bg-card/90 backdrop-blur-md border border-border/50"
              >
                <LogIn className="w-4 h-4" />
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Filter bar */}
      {filterOpen && activeTab === 'map' && (
        <div
          className="absolute left-3 right-3 z-[1000] pointer-events-auto"
          style={{ top: 'calc(env(safe-area-inset-top) + 64px)' }}
        >
          <div className="bg-card/95 backdrop-blur-md rounded-xl shadow-lg px-4 py-3 border border-border/50">
            <p className="text-xs font-medium text-muted-foreground mb-2">Filter by category</p>
            <TagFilterBar activeTags={activeTags} onToggle={toggleTag} />
          </div>
        </div>
      )}

      {/* Map view */}
      {activeTab === 'map' && (
        <>
          {reminders.length === 0 && !isLoading && !filterOpen && (
            <div
              className="absolute left-1/2 -translate-x-1/2 z-[1000] pointer-events-none"
              style={{ bottom: `calc(${bottomNavHeight} + 16px)` }}
            >
              <div className="bg-card/90 backdrop-blur-md rounded-xl shadow-lg px-5 py-3 border border-border/50 text-center">
                <p className="text-sm font-medium text-foreground">Tap anywhere on the map</p>
                <p className="text-xs text-muted-foreground mt-0.5">to drop a reminder pin</p>
              </div>
            </div>
          )}

          <div className="absolute inset-0" style={{ paddingBottom: bottomNavHeight }}>
            <ReminderMap
              reminders={visibleReminders}
              onMapClick={handleMapClick}
              onDelete={handleDelete}
              onEdit={handleEdit}
              userPosition={userPosition}
              selectedLocation={selectedLocation}
            />
          </div>
        </>
      )}

      {/* List tab — opens the drawer */}
      {activeTab === 'list' && (
        <div
          className="absolute inset-x-0 z-[500] bg-background overflow-y-auto"
          style={{
            top: 'calc(env(safe-area-inset-top) + 64px)',
            bottom: bottomNavHeight,
          }}
        >
          <ReminderListDrawer
            inline
            reminders={reminders}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        </div>
      )}

      {/* Settings tab */}
      {activeTab === 'settings' && (
        <div
          className="absolute inset-x-0 z-[500] bg-background overflow-y-auto"
          style={{
            top: 'calc(env(safe-area-inset-top) + 64px)',
            bottom: bottomNavHeight,
          }}
        >
          <SettingsPanel user={user} onLogout={handleLogout} />
        </div>
      )}

      {/* Bottom Navigation */}
      <BottomNavBar activeTab={activeTab} onTabChange={handleTabChange} />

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