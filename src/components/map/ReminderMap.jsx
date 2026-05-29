import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMapEvents, useMap } from 'react-leaflet';
import { Trash2 } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import OpenInMapsButton from '@/components/map/OpenInMapsButton';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const tealIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

const userIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

function MapCenterTracker({ onCenterChange, active }) {
  const map = useMapEvents({
    move() { if (active) onCenterChange(map.getCenter()); },
    moveend() { if (active) onCenterChange(map.getCenter()); },
  });
  return null;
}

function MapClickHandler({ onMapClick, active }) {
  useMapEvents({
    click(e) { if (active) onMapClick(e.latlng); },
  });
  return null;
}

function FlyToUser({ userPosition }) {
  const map = useMap();
  const hasFlewRef = useRef(false);
  useEffect(() => {
    if (userPosition && !hasFlewRef.current) {
      map.flyTo([userPosition.lat, userPosition.lng], 15, { duration: 1.5 });
      hasFlewRef.current = true;
    }
  }, [userPosition, map]);
  return null;
}

// Imperatively fly to a location when flyTo prop changes
function FlyToLocation({ flyTo }) {
  const map = useMap();
  const prevRef = useRef(null);
  useEffect(() => {
    if (flyTo && flyTo !== prevRef.current) {
      prevRef.current = flyTo;
      if (isFinite(flyTo.lat) && isFinite(flyTo.lng)) {
        map.flyTo([flyTo.lat, flyTo.lng], flyTo.zoom || 16, { duration: 1.2 });
      }
    }
  }, [flyTo, map]);
  return null;
}

// Pan back to user
function PanToUser({ trigger, userPosition }) {
  const map = useMap();
  const prevTrigger = useRef(null);
  useEffect(() => {
    if (trigger && trigger !== prevTrigger.current && userPosition) {
      prevTrigger.current = trigger;
      map.flyTo([userPosition.lat, userPosition.lng], 16, { duration: 1.2 });
    }
  }, [trigger, userPosition, map]);
  return null;
}

export default function ReminderMap({
  reminders, onMapClick, onDelete, onEdit,
  userPosition, selectedLocation,
  placingMode = false, onCenterChange,
  flyTo, panToUserTrigger,
}) {
  const [mapsOpenId, setMapsOpenId] = useState(null);
  const defaultCenter = [51.505, -0.09];
  const center = userPosition ? [userPosition.lat, userPosition.lng] : defaultCenter;

  return (
    <div className="relative h-full w-full">
      <MapContainer center={center} zoom={13} className="h-full w-full rounded-lg z-0">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {/* Only handle map clicks when NOT in placing mode */}
        <MapClickHandler onMapClick={onMapClick} active={!placingMode} />
        <MapCenterTracker onCenterChange={onCenterChange} active={placingMode} />
        <FlyToUser userPosition={userPosition} />
        <FlyToLocation flyTo={flyTo} />
        <PanToUser trigger={panToUserTrigger} userPosition={userPosition} />

        {userPosition && (
          <Marker position={[userPosition.lat, userPosition.lng]} icon={userIcon}>
            <Popup><span className="font-medium">You are here</span></Popup>
          </Marker>
        )}

        {!placingMode && selectedLocation && (
          <Marker position={[selectedLocation.lat, selectedLocation.lng]}>
            <Popup><span className="text-sm">New reminder location</span></Popup>
          </Marker>
        )}

        {reminders.filter(r => isFinite(r.latitude) && isFinite(r.longitude)).map((r) => (
          <React.Fragment key={r.id}>
            <Marker position={[r.latitude, r.longitude]} icon={tealIcon}>
              <Popup>
                <div className="min-w-[160px]">
                  <p className="font-semibold text-sm">{r.title}</p>
                  {r.note && <p className="text-xs text-gray-500 mt-1">{r.note}</p>}
                  {r.address && <p className="text-xs text-gray-400 mt-1">{r.address}</p>}
                  <p className="text-xs text-gray-400 mt-1">Radius: {r.radius_meters || 200}m</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                   <button onClick={() => onEdit && onEdit(r)} className="text-xs text-blue-500 hover:text-blue-700">Edit</button>
                   {mapsOpenId !== r.id && (
                     <button onClick={() => onDelete(r.id)} className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700">
                       <Trash2 className="w-3 h-3" /> Remove
                     </button>
                   )}
                  </div>
                  <OpenInMapsButton
                   lat={r.latitude}
                   lng={r.longitude}
                   label={r.title}
                   onOpenChange={(isOpen) => setMapsOpenId(isOpen ? r.id : null)}
                  />
                </div>
              </Popup>
            </Marker>
            <Circle
              center={[r.latitude, r.longitude]}
              radius={r.radius_meters || 200}
              pathOptions={{ color: 'hsl(174, 62%, 40%)', fillColor: 'hsl(174, 62%, 40%)', fillOpacity: 0.1, weight: 1.5 }}
            />
          </React.Fragment>
        ))}
      </MapContainer>

      {/* Crosshair overlay — pointer-events-none so map stays draggable */}
      {placingMode && (
        <div className="absolute inset-0 pointer-events-none z-[500] flex items-center justify-center">
          <div className="relative flex items-center justify-center">
            <div className="absolute w-10 h-10 rounded-full border-2 border-primary animate-ping opacity-40" />
            <div className="absolute w-8 h-px bg-primary" />
            <div className="absolute w-px h-8 bg-primary" />
            <div className="w-3 h-3 rounded-full bg-primary border-2 border-white shadow-lg" />
          </div>
        </div>
      )}
    </div>
  );
}