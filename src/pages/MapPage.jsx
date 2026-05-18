import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LogIn, MapPin, SlidersHorizontal, Plus } from 'lucide-react';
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

const BOTTOM_NAV_HEIGHT = 'calc(56px + env(safe-area-inset-bottom))';
const TOP_OFFSET = 'calc(env(safe-area-inset-top) + 64px)';

export default function MapPage() {
  const { user } = useAuth();
  const isGuest = !user;

  const local = useLocalReminders();
  const cloud = useCloudReminders();

  const { reminders, isLoading, createReminder, deleteReminder, updateReminder, archiveReminder, reviveReminder } = (() => {
    const src = isGuest ? local : cloud;
    return {
      reminders: src.reminders,
      isLoading: src.isLoading,
      createReminder: src.create,
      deleteReminder: src.remove,
      updateReminder: src.update,
      archiveReminder: src.archive,
      reviveReminder: src.revive,
    };
  })();

  const [activeTab, setActiveTab] = useState('map');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [placingMode, setPlacingMode] = useState(false);
  const [mapCenter, setMapCenter] = useState(null);
  const [editingReminder, setEditingReminder] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [notification, setNotification] = useState(null);
  const [activeTags, setActiveTags] = useState([...ALL_TAGS]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [powerSaving, setPowerSaving] = useState(
    () => localStorage.getItem('geopin_power_saving') === 'true'
  );

  const handleProximity = useCallback((reminder, distance) => {
    setNotification({ ...reminder, distance });
    setTimeout(() => setNotification(null), 8000);
  }, []);

  const userPosition = useProximityWatch(reminders, handleProximity, powerSaving);

  const handleMapClick = useCallback((latlng) => {
    if (!placingMode) {
      setSelectedLocation(latlng);
      setSheetOpen(true);
    }
  }, [placingMode]);

  const handleAddButton = useCallback(() => {
    setPlacingMode(true);
    setSheetOpen(true);
    // location will be the current map center, updated as user pans
  }, []);

  const handleCreate = useCallback(async (data) => {
    await createReminder(data);
    setSelectedLocation(null);
    setPlacingMode(false);
    setMapCenter(null);
  }, [createReminder]);

  const handleDelete = useCallback(async (id) => { await deleteReminder(id); }, [deleteReminder]);
  const handleEdit = useCallback((reminder) => { setEditingReminder(reminder); setEditOpen(true); }, []);
  const handleUpdate = useCallback(async (id, data) => { await updateReminder(id, data); }, [updateReminder]);
  const handleArchive = useCallback(async (id) => { await archiveReminder(id); }, [archiveReminder]);
  const handleRevive = useCallback(async (id) => { await reviveReminder(id); }, [reviveReminder]);

  const toggleTag = useCallback((tag) => {
    setActiveTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  }, []);

  const handleTogglePowerSaving = useCallback((val) => {
    setPowerSaving(val);
    localStorage.setItem('geopin_power_saving', String(val));
  }, []);

  const handleLogout = () => base44.auth.logout('/');

  // Only show non-archived reminders on the map
  const visibleReminders = reminders.filter(r => !r.archived && (!r.tag || activeTags.includes(r.tag)));

  return (
    <div className="h-screen w-screen relative flex flex-col overflow-hidden">

      {/* Top-right controls — only on Map tab */}
      {activeTab === 'map' && (
        <div
          className="absolute right-3 z-[400] flex flex-col items-end gap-2 pointer-events-auto"
          style={{ top: 'calc(env(safe-area-inset-top) + 12px)' }}
        >
          <div className="flex items-center gap-2">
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
                <Button variant="secondary" size="icon" className="h-11 w-11 rounded-xl shadow-lg bg-card/90 backdrop-blur-md border border-border/50">
                  <LogIn className="w-4 h-4" />
                </Button>
              </Link>
            )}
          </div>

          {/* Filter bar — under top-right buttons */}
          {filterOpen && (
            <div className="bg-card/95 backdrop-blur-md rounded-xl shadow-lg px-4 py-3 border border-border/50 w-72">
              <p className="text-xs font-medium text-muted-foreground mb-2">Filter by category</p>
              <TagFilterBar activeTags={activeTags} onToggle={toggleTag} />
            </div>
          )}
        </div>
      )}

      {/* GeoPin badge — bottom-left, above nav bar */}
      {activeTab === 'map' && (
        <div
          className="absolute left-3 z-[400] pointer-events-none"
          style={{ bottom: 'calc(56px + env(safe-area-inset-bottom) + 12px)' }}
        >
          <div className="bg-card/90 backdrop-blur-md rounded-xl shadow-lg px-4 py-2.5 flex items-center gap-2 border border-border/50 min-h-[44px]">
            <MapPin className="w-5 h-5 text-primary" />
            <span className="font-heading font-bold text-sm">GeoPin</span>
            {isGuest && <Badge variant="secondary" className="text-xs ml-1">Guest</Badge>}
          </div>
        </div>
      )}

      {/* Add button — bottom-right, above nav bar */}
      {activeTab === 'map' && !sheetOpen && (
        <div
          className="absolute right-4 z-[400] pointer-events-auto"
          style={{ bottom: 'calc(56px + env(safe-area-inset-bottom) + 12px)' }}
        >
          <Button
            onClick={handleAddButton}
            className="h-14 w-14 rounded-2xl shadow-xl text-lg"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </div>
      )}

      {/* Map view */}
      {activeTab === 'map' && (
        <>
          {reminders.filter(r => !r.archived).length === 0 && !isLoading && !filterOpen && (
            <div className="absolute left-1/2 -translate-x-1/2 z-[1000] pointer-events-none" style={{ bottom: `calc(56px + env(safe-area-inset-bottom) + 16px)` }}>
              <div className="bg-card/90 backdrop-blur-md rounded-xl shadow-lg px-5 py-3 border border-border/50 text-center">
                <p className="text-sm font-medium text-foreground">Tap anywhere on the map</p>
                <p className="text-xs text-muted-foreground mt-0.5">to drop a reminder pin</p>
              </div>
            </div>
          )}
          <div className="absolute inset-0" style={{ paddingBottom: BOTTOM_NAV_HEIGHT }}>
            <ReminderMap
              reminders={visibleReminders}
              onMapClick={handleMapClick}
              onDelete={handleDelete}
              onEdit={handleEdit}
              userPosition={userPosition}
              selectedLocation={selectedLocation}
              placingMode={placingMode}
              onCenterChange={(center) => setMapCenter({ lat: center.lat, lng: center.lng })}
            />
          </div>
        </>
      )}

      {/* Lists tab */}
      {activeTab === 'list' && (
        <div className="absolute inset-x-0 overflow-y-auto bg-background" style={{ top: 'env(safe-area-inset-top)', bottom: BOTTOM_NAV_HEIGHT }}>
          <ReminderListDrawer
            reminders={reminders}
            onDelete={handleDelete}
            onEdit={handleEdit}
            onArchive={handleArchive}
            onRevive={handleRevive}
          />
        </div>
      )}

      {/* Settings tab */}
      {activeTab === 'settings' && (
        <div className="absolute inset-x-0 overflow-y-auto bg-background" style={{ top: 'env(safe-area-inset-top)', bottom: BOTTOM_NAV_HEIGHT }}>
          <SettingsPanel
            user={user}
            onLogout={handleLogout}
            powerSaving={powerSaving}
            onTogglePowerSaving={handleTogglePowerSaving}
          />
        </div>
      )}

      {/* Bottom Navigation */}
      <BottomNavBar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Sheets */}
      <CreateReminderSheet
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) { setSelectedLocation(null); setPlacingMode(false); setMapCenter(null); }
        }}
        location={placingMode ? mapCenter : selectedLocation}
        onCreate={handleCreate}
        onLocationChange={(coords) => {
          setMapCenter(coords);
          setSelectedLocation(coords);
        }}
      />
      <EditReminderSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        reminder={editingReminder}
        onSave={handleUpdate}
      />

      <ProximityToast notification={notification} onDismiss={() => setNotification(null)} />
    </div>
  );
}