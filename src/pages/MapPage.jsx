import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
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
import MovePinOverlay from '@/components/map/MovePinOverlay';

// Height reserved for the bottom nav bar. The root "app-shell" already adds
// the bottom safe-area padding, so the in-flow content only needs the 56px bar
// itself — adding env(safe-area-inset-bottom) here as well would double it.
const BOTTOM_NAV_HEIGHT = '56px';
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
  // placingMode = crosshair is active; movingPin = user tapped "Move mark" → sheet hidden, full map shown
  const [placingMode, setPlacingMode] = useState(false);
  const [movingPin, setMovingPin] = useState(false); // for NEW pin: hide sheet temporarily
  const [mapCenter, setMapCenter] = useState(null);

  const [editingReminder, setEditingReminder] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  // relocatingReminder: editing existing mark's location via crosshair mode
  const [relocatingReminder, setRelocatingReminder] = useState(null);
  const [relocating, setRelocating] = useState(false);

  const [notification, setNotification] = useState(null);
  const [activeTags, setActiveTags] = useState([...ALL_TAGS]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [powerSaving, setPowerSaving] = useState(
    () => localStorage.getItem('geomark_power_saving') === 'true'
  );
  const [flyTo, setFlyTo] = useState(null);
  const [panToUserTrigger, setPanToUserTrigger] = useState(0);

  // Onboarding
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try {
      return !localStorage.getItem('geomark_onboarded');
    } catch {
      return true;
    }
  });
  const dismissOnboarding = useCallback(() => {
    // Close the modal first — never let a storage failure block dismissing it.
    setShowOnboarding(false);
    try {
      localStorage.setItem('geomark_onboarded', '1');
    } catch {
      // Storage unavailable (private mode / quota) — dismissal still works for this session.
    }
  }, []);

  // Transfer local→cloud dialog
  const [showTransfer, setShowTransfer] = useState(false);
  const transferShownRef = useRef(false);
  useEffect(() => {
    if (user && !isGuest && !transferShownRef.current) {
      const raw = localStorage.getItem('geomark_local_reminders');
      const localPins = raw ? JSON.parse(raw) : [];
      if (localPins.length > 0) {
        transferShownRef.current = true;
        setShowTransfer(true);
      }
    }
  }, [user, isGuest]);

  const handleTransfer = useCallback(async () => {
    const raw = localStorage.getItem('geomark_local_reminders');
    const localPins = raw ? JSON.parse(raw) : [];
    await Promise.all(localPins.map(p => cloud.create({
      title: p.title, note: p.note, address: p.address,
      latitude: p.latitude, longitude: p.longitude,
      radius_meters: p.radius_meters, is_active: p.is_active ?? true,
      tag: p.tag, scheduled_time: p.scheduled_time,
      sub_items: p.sub_items, archived: p.archived,
    })));
    localStorage.removeItem('geomark_local_reminders');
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
    setMovingPin(false);
  }, []);

  // "Move mark" button inside CreateReminderSheet — hide sheet, show full map with overlay
  const handleMovePinStart = useCallback(() => {
    setMovingPin(true);
    setSheetOpen(false);
  }, []);

  const handleMovePinConfirm = useCallback(() => {
    setMovingPin(false);
    setSheetOpen(true);
  }, []);

  const handleMovePinCancel = useCallback(() => {
    setMovingPin(false);
    setPlacingMode(false);
    setMapCenter(null);
    setSelectedLocation(null);
  }, []);

  const handleCreate = useCallback(async (data) => {
    await createReminder(data);
    setSelectedLocation(null);
    setPlacingMode(false);
    setMapCenter(null);
    setMovingPin(false);
  }, [createReminder]);

  const handleDelete = useCallback(async (id) => { await deleteReminder(id); }, [deleteReminder]);
  const handleEdit = useCallback((reminder) => { setEditingReminder(reminder); setEditOpen(true); }, []);
  const handleUpdate = useCallback(async (id, data) => { await updateReminder(id, data); }, [updateReminder]);
  const handleArchive = useCallback(async (id) => { await archiveReminder(id); }, [archiveReminder]);
  const handleRevive = useCallback(async (id) => { await reviveReminder(id); }, [reviveReminder]);

  // "Move mark on map" from EditReminderSheet
  const handleChangeLocation = useCallback((reminder) => {
    setRelocatingReminder(reminder);
    setRelocating(true);
    setEditOpen(false);
    // Fly to the reminder's current location so user sees it centred
    setFlyTo({ lat: reminder.latitude, lng: reminder.longitude, zoom: 16, _id: reminder.id + '-relocate' });
    setMapCenter({ lat: reminder.latitude, lng: reminder.longitude });
  }, []);

  const handleRelocateConfirm = useCallback(async () => {
    if (relocatingReminder && mapCenter) {
      await updateReminder(relocatingReminder.id, {
        latitude: mapCenter.lat,
        longitude: mapCenter.lng,
      });
    }
    setRelocating(false);
    setRelocatingReminder(null);
    setMapCenter(null);
  }, [relocatingReminder, mapCenter, updateReminder]);

  const handleRelocateCancel = useCallback(() => {
    setRelocating(false);
    setRelocatingReminder(null);
    setMapCenter(null);
    // Re-open edit sheet
    if (relocatingReminder) {
      setEditingReminder(relocatingReminder);
      setEditOpen(true);
    }
  }, [relocatingReminder]);

  const toggleTag = useCallback((tag) => {
    setActiveTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  }, []);

  const handleTogglePowerSaving = useCallback((val) => {
    setPowerSaving(val);
    localStorage.setItem('GeoMark_power_saving', String(val));
  }, []);

  const handleLogout = () => base44.auth.logout('/');

  const handleZoomToReminder = useCallback((reminder) => {
    handleTabChange('map');
    setFlyTo({ lat: reminder.latitude, lng: reminder.longitude, zoom: 16, _id: reminder.id + Date.now() });
  }, [handleTabChange]);

  const handleRefresh = useCallback(async () => {
    await new Promise(r => setTimeout(r, 600));
  }, []);

  const handleDeleteAll = useCallback(async () => {
    await deleteAll?.();
  }, [deleteAll]);

  const visibleReminders = reminders.filter(r => !r.archived && (!r.tag || activeTags.includes(r.tag)));

  // Any crosshair-placing mode active
  const crosshairActive = placingMode || relocating;
  // Hide normal map UI overlays in these modes
  const hideMapUI = movingPin || relocating;

  const tabContent = {
    map: (
      <>
        {/* Empty state hint */}
        {reminders.filter(r => !r.archived).length === 0 && !isLoading && !filterOpen && !hideMapUI && (
          <div
            className="absolute left-1/2 -translate-x-1/2 z-[400] pointer-events-none"
            style={{ bottom: 'calc(56px + env(safe-area-inset-bottom) + 16px)' }}
          >
            {/* <div className="bg-card/90 backdrop-blur-md rounded-xl shadow-lg px-5 py-3 border border-border/50 text-center">
              <p className="text-sm font-medium text-foreground">No reminders yet</p>
              <p className="text-xs text-muted-foreground mt-0.5">Press + to drop a reminder pin</p>
            </div> */}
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
            placingMode={crosshairActive}
            onCenterChange={(center) => setMapCenter({ lat: center.lat, lng: center.lng })}
            flyTo={flyTo}
            panToUserTrigger={panToUserTrigger}
          />
        </div>

        {/* Move-mark overlay for new mark (sheet hidden, full map) */}
        {movingPin && (
          <MovePinOverlay
            onConfirm={handleMovePinConfirm}
            onCancel={handleMovePinCancel}
          />
        )}

        {/* Relocate overlay for existing mark */}
        {relocating && (
          <MovePinOverlay
            onConfirm={handleRelocateConfirm}
            onCancel={handleRelocateCancel}
          />
        )}
      </>
    ),
    list: (
      <div className="absolute inset-x-0 overflow-hidden bg-background" style={{ top: 'env(safe-area-inset-top)', bottom: `calc(${BOTTOM_NAV_HEIGHT} + env(safe-area-inset-bottom))` }}>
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
      <div className="absolute inset-x-0 overflow-y-auto bg-background" style={{ top: 'env(safe-area-inset-top)', bottom: `calc(${BOTTOM_NAV_HEIGHT} + env(safe-area-inset-bottom))` }}>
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
    <div
      className="app-shell safe-area w-full relative flex flex-col overflow-hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >

      {/* Top-right controls — only on Map tab, hidden in move/relocate mode */}
      {activeTab === 'map' && !hideMapUI && (
        <div
          className="absolute right-3 z-[400] flex flex-col items-end gap-2 pointer-events-auto"
          style={{ top: 'calc(env(safe-area-inset-top) + 12px)' }}
        >
          <div className="flex items-center gap-2">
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

      {/* GeoMark mini-list — hidden in move/relocate mode */}
      {activeTab === 'map' && !hideMapUI && (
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

      {/* Add button — hidden when sheet is open OR in move/relocate mode */}
      {activeTab === 'map' && !sheetOpen && !hideMapUI && (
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

      {/* Sheets — outside animation wrapper */}
      <CreateReminderSheet
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) { setSelectedLocation(null); setPlacingMode(false); setMapCenter(null); setMovingPin(false); }
        }}
        location={placingMode ? mapCenter : selectedLocation}
        onCreate={handleCreate}
        placingMode={placingMode}
        onLocationChange={(coords) => {
          setMapCenter(coords);
          setSelectedLocation(coords);
        }}
        onMovePinStart={handleMovePinStart}
      />
      <EditReminderSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        reminder={editingReminder}
        onSave={handleUpdate}
        onChangeLocation={handleChangeLocation}
      />

      <ProximityToast notification={notification} onDismiss={() => setNotification(null)} />

      {showOnboarding && <OnboardingModal open={showOnboarding} onDismiss={dismissOnboarding} />}

      <TransferLocalPinsDialog
        open={showTransfer}
        onTransfer={handleTransfer}
        onSkip={() => setShowTransfer(false)}
      />

      <SharePinSheet
        open={shareOpen}
        onOpenChange={setShareOpen}
        reminder={sharingReminder}
        user={user}
      />
    </div>
  );
}