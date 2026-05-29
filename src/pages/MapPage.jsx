import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LogIn, SlidersHorizontal, Plus, Crosshair } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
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
import GeoPinMiniList from '@/components/map/GeoPinMiniList';
import OnboardingModal from '@/components/onboarding/OnboardingModal';
import TransferLocalPinsDialog from '@/components/transfer/TransferLocalPinsDialog';
import SharePinSheet from '@/components/sharing/SharePinSheet';

const BOTTOM_NAV_HEIGHT = 'calc(56px + env(safe-area-inset-bottom))';
const TAB_ORDER = ['map', 'list', 'settings'];

const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? '-100%' : '100%', opacity: 0 }),
};

export default function MapPage() {
  const { user } = useAuth();
  const isGuest = !user;

  const local = useLocalReminders();
  const cloud = useCloudReminders();

  const { reminders, isLoading, createReminder, deleteReminder, updateReminder, archiveReminder, reviveReminder, deleteAll } = (() => {
    const src = isGuest ? local : cloud;
    return {
      reminders: src.reminders,
      isLoading: src.isLoading,
      createReminder: src.create,
      deleteReminder: src.remove,
      updateReminder: src.update,
      archiveReminder: src.archive,
      reviveReminder: src.revive,
      deleteAll: src.deleteAll,
    };
  })();

  const [activeTab, setActiveTab] = useState('map');
  const [tabDir, setTabDir] = useState(1);
  const prevTabRef = useRef('map');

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
  // flyTo: { lat, lng, zoom } — triggers ReminderMap to fly there
  const [flyTo, setFlyTo] = useState(null);
  const [panToUserTrigger, setPanToUserTrigger] = useState(0);

  // Onboarding
  const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem('geopin_onboarded'));
  const dismissOnboarding = useCallback(() => {
    localStorage.setItem('geopin_onboarded', '1');
    setShowOnboarding(false);
  }, []);

  // Transfer local→cloud dialog
  const [showTransfer, setShowTransfer] = useState(false);
  const transferShownRef = useRef(false);
  useEffect(() => {
    if (user && !isGuest && !transferShownRef.current) {
      const raw = localStorage.getItem('geopin_local_reminders');
      const localPins = raw ? JSON.parse(raw) : [];
      if (localPins.length > 0) {
        transferShownRef.current = true;
        setShowTransfer(true);
      }
    }
  }, [user, isGuest]);

  const handleTransfer = useCallback(async () => {
    const raw = localStorage.getItem('geopin_local_reminders');
    const localPins = raw ? JSON.parse(raw) : [];
    await Promise.all(localPins.map(p => cloud.create({
      title: p.title, note: p.note, address: p.address,
      latitude: p.latitude, longitude: p.longitude,
      radius_meters: p.radius_meters, is_active: p.is_active ?? true,
      tag: p.tag, scheduled_time: p.scheduled_time,
      sub_items: p.sub_items, archived: p.archived,
    })));
    localStorage.removeItem('geopin_local_reminders');
    setShowTransfer(false);
  }, [cloud]);

  // Share pin
  const [sharingReminder, setSharingReminder] = useState(null);
  const [shareOpen, setShareOpen] = useState(false);
  const handleShare = useCallback((reminder) => {
    setSharingReminder(reminder);
    setShareOpen(true);
  }, []);

  const handleProximity = useCallback((reminder, distance) => {
    setNotification({ ...reminder, distance });
    setTimeout(() => setNotification(null), 8000);
  }, []);

  const userPosition = useProximityWatch(reminders, handleProximity, powerSaving);

  const handleTabChange = useCallback((tab) => {
    const prevIdx = TAB_ORDER.indexOf(prevTabRef.current);
    const nextIdx = TAB_ORDER.indexOf(tab);
    setTabDir(nextIdx >= prevIdx ? 1 : -1);
    prevTabRef.current = tab;
    setActiveTab(tab);
  }, []);

  const handleMapClick = useCallback((_latlng) => {
    // Map clicks no longer open the create sheet — use the + button
  }, []);

  const handleAddButton = useCallback(() => {
    setPlacingMode(true);
    setSheetOpen(true);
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

  // Zoom to a reminder from the list — switch to map tab and fly there
  const handleZoomToReminder = useCallback((reminder) => {
    handleTabChange('map');
    setFlyTo({ lat: reminder.latitude, lng: reminder.longitude, zoom: 16, _id: reminder.id + Date.now() });
  }, [handleTabChange]);

  // Refresh for pull-to-refresh
  const handleRefresh = useCallback(async () => {
    // For cloud, invalidation happens via query; just await a short tick
    await new Promise(r => setTimeout(r, 600));
  }, []);

  const handleDeleteAll = useCallback(async () => {
    await deleteAll?.();
  }, [deleteAll]);

  const visibleReminders = reminders.filter(r => !r.archived && (!r.tag || activeTags.includes(r.tag)));

  const tabContent = {
    map: (
      <>
        {/* Empty state hint */}
        {reminders.filter(r => !r.archived).length === 0 && !isLoading && !filterOpen && (
          <div
            className="absolute left-1/2 -translate-x-1/2 z-[400] pointer-events-none"
            style={{ bottom: 'calc(56px + env(safe-area-inset-bottom) + 16px)' }}
          >
            <div className="bg-card/90 backdrop-blur-md rounded-xl shadow-lg px-5 py-3 border border-border/50 text-center">
              <p className="text-sm font-medium text-foreground">No reminders yet</p>
              <p className="text-xs text-muted-foreground mt-0.5">Press + to drop a reminder pin</p>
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
            flyTo={flyTo}
            panToUserTrigger={panToUserTrigger}
          />
        </div>
      </>
    ),
    list: (
      <div className="absolute inset-x-0 overflow-hidden bg-background" style={{ top: 'env(safe-area-inset-top)', bottom: BOTTOM_NAV_HEIGHT }}>
        <ReminderListDrawer
          reminders={reminders}
          onDelete={handleDelete}
          onEdit={handleEdit}
          onArchive={handleArchive}
          onRevive={handleRevive}
          onRefresh={handleRefresh}
          onZoomTo={handleZoomToReminder}
          onShare={handleShare}
        />
      </div>
    ),
    settings: (
      <div className="absolute inset-x-0 overflow-y-auto bg-background" style={{ top: 'env(safe-area-inset-top)', bottom: BOTTOM_NAV_HEIGHT }}>
        <SettingsPanel
          user={user}
          onLogout={handleLogout}
          powerSaving={powerSaving}
          onTogglePowerSaving={handleTogglePowerSaving}
          onDeleteAllData={handleDeleteAll}
        />
      </div>
    ),
  };

  return (
    <div className="h-screen w-screen relative flex flex-col overflow-hidden">

      {/* Top-right controls — only on Map tab */}
      {activeTab === 'map' && (
        <div
          className="absolute right-3 z-[400] flex flex-col items-end gap-2 pointer-events-auto"
          style={{ top: 'calc(env(safe-area-inset-top) + 12px)' }}
        >
          <div className="flex items-center gap-2">
            {/* Locate me button */}
            {userPosition && (
              <Button
                variant="secondary"
                size="icon"
                className="h-11 w-11 rounded-xl shadow-lg bg-card/90 backdrop-blur-md border border-border/50"
                onClick={() => setPanToUserTrigger(t => t + 1)}
                title="Pan to my location"
              >
                <Crosshair className="w-4 h-4" />
              </Button>
            )}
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

          {filterOpen && (
            <div className="bg-card/95 backdrop-blur-md rounded-xl shadow-lg px-4 py-3 border border-border/50 w-72">
              <p className="text-xs font-medium text-muted-foreground mb-2">Filter by category</p>
              <TagFilterBar activeTags={activeTags} onToggle={toggleTag} />
            </div>
          )}
        </div>
      )}

      {/* GeoPin mini-list badge — bottom-left, above nav bar */}
      {activeTab === 'map' && (
        <div
          className="absolute left-3 z-[400]"
          style={{ bottom: 'calc(56px + env(safe-area-inset-bottom) + 12px)' }}
        >
          <GeoPinMiniList
            reminders={reminders}
            onZoomTo={handleZoomToReminder}
          />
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
            className="h-14 w-14 rounded-2xl shadow-xl"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </div>
      )}

      {/* Animated tab content */}
      <AnimatePresence mode="wait" custom={tabDir}>
        <motion.div
          key={activeTab}
          custom={tabDir}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.22, ease: 'easeInOut' }}
          className="absolute inset-0"
          style={{ zIndex: 1 }}
        >
          {tabContent[activeTab]}
        </motion.div>
      </AnimatePresence>

      {/* Bottom Navigation — always on top */}
      <BottomNavBar activeTab={activeTab} onTabChange={handleTabChange} />

      {/* Sheets — outside animation wrapper so they don't slide */}
      <CreateReminderSheet
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) { setSelectedLocation(null); setPlacingMode(false); setMapCenter(null); }
        }}
        location={placingMode ? mapCenter : selectedLocation}
        onCreate={handleCreate}
        placingMode={placingMode}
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

      {/* Onboarding */}
      {showOnboarding && <OnboardingModal open={showOnboarding} onDismiss={dismissOnboarding} />}

      {/* Transfer local pins to cloud */}
      <TransferLocalPinsDialog
        open={showTransfer}
        onTransfer={handleTransfer}
        onSkip={() => setShowTransfer(false)}
      />

      {/* Share pin sheet */}
      <SharePinSheet
        open={shareOpen}
        onOpenChange={setShareOpen}
        reminder={sharingReminder}
        user={user}
      />
    </div>
  );
}