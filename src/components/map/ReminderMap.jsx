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

// Some browsers report a position with NaN coordinates; Leaflet throws on those.
const hasCoords = (lat, lng) => Number.isFinite(Number(lat)) && Number.isFinite(Number(lng));

// Leaflet's flyTo animation divides by the map size, so it produces NaN (and
// throws) when the map has not been laid out yet. Jump instead in that case.
function flyToSafe(map, lat, lng, zoom, options) {
  if (!hasCoords(lat, lng)) return;
  const size = map.getSize();
  if (!size || size.x < 1 || size.y < 1) {
    map.setView([Number(lat), Number(lng)], zoom || map.getZoom(), { animate: false });
    return;
  }
  map.flyTo([Number(lat), Number(lng)], zoom, options);
}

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
    if (userPosition && !hasFlewRef.current && hasCoords(userPosition.lat, userPosition.lng)) {
      flyToSafe(map, userPosition.lat, userPosition.lng, 15, { duration: 1.5 });
      hasFlewRef.current = true;
    }
  }, [userPosition, map]);
  return null;
}

function FlyToLocation({ flyTo }) {
  const map = useMap();
  const prevRef = useRef(null);
  useEffect(() => {
    if (flyTo && flyTo !== prevRef.current) {
      prevRef.current = flyTo;
      if (hasCoords(flyTo.lat, flyTo.lng)) {
        flyToSafe(map, flyTo.lat, flyTo.lng, flyTo.zoom || 16, { duration: 1.2 });
      }
    }
  }, [flyTo, map]);
  return null;
}

function PanToUser({ trigger, userPosition }) {
  const map = useMap();
  const prevTrigger = useRef(null);
  useEffect(() => {
    if (trigger && trigger !== prevTrigger.current && userPosition && hasCoords(userPosition.lat, userPosition.lng)) {
      prevTrigger.current = trigger;
      flyToSafe(map, userPosition.lat, userPosition.lng, 16, { duration: 1.2 });
    }
  }, [trigger, userPosition, map]);
  return null;
}

// Per-reminder popup state
function ReminderMarker({ r, onDelete, onEdit }) {
  const [mapsOpen, setMapsOpen] = useState(false);
  const [coversTrash, setCoversTrash] = useState(false);
  const trashRef = useRef(null);

  const handleMapsChange = (isOpen, covers) => {
    setMapsOpen(isOpen);
    setCoversTrash(covers);
  };

  return (
    <Marker position={[r.latitude, r.longitude]} icon={tealIcon}>
      <Popup>
        <div className="min-w-[160px]">
          <p className="font-semibold text-sm">{r.title}</p>
          {r.note && <p className="text-xs text-gray-500 mt-1">{r.note}</p>}
          {r.address && <p className="text-xs text-gray-400 mt-1">{r.address}</p>}
          <p className="text-xs text-gray-400 mt-1">Radius: {r.radius_meters || 200}m</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button onClick={() => onEdit && onEdit(r)} className="text-xs text-blue-500 hover:text-blue-700">Edit</button>
            {!coversTrash && (
              <button
                ref={trashRef}
                onClick={() => onDelete(r.id)}
                className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-3 h-3" /> Remove
              </button>
            )}
            {coversTrash && (
              <span ref={trashRef} className="inline-block w-0 h-0 overflow-hidden" />
            )}
          </div>
          <OpenInMapsButton
            lat={r.latitude}
            lng={r.longitude}
            label={r.title}
            onOpenChange={handleMapsChange}
            trashRef={trashRef}
          />
        </div>
      </Popup>
    </Marker>
  );
}

export default function ReminderMap({
  reminders, onMapClick, onDelete, onEdit,
  userPosition, selectedLocation,
  placingMode = false, onCenterChange,
  flyTo, panToUserTrigger,
}) {
  const defaultCenter = [51.505, -0.09];
  const hasUserPosition = userPosition && hasCoords(userPosition.lat, userPosition.lng);
  const center = hasUserPosition ? [Number(userPosition.lat), Number(userPosition.lng)] : defaultCenter;

  return (
    <div className="relative h-full" style={{ height: '99%' }}>
      <MapContainer center={center} zoom={13} className="h-full w-full rounded-lg z-0">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler onMapClick={onMapClick} active={!placingMode} />
        <MapCenterTracker onCenterChange={onCenterChange} active={placingMode} />
        <FlyToUser userPosition={userPosition} />
        <FlyToLocation flyTo={flyTo} />
        <PanToUser trigger={panToUserTrigger} userPosition={userPosition} />

        {hasUserPosition && (
          <Marker position={[Number(userPosition.lat), Number(userPosition.lng)]} icon={userIcon}>
            <Popup><span className="font-medium">You are here</span></Popup>
          </Marker>
        )}

        {!placingMode && selectedLocation && hasCoords(selectedLocation.lat, selectedLocation.lng) && (
          <Marker position={[Number(selectedLocation.lat), Number(selectedLocation.lng)]}>
            <Popup><span className="text-sm">New reminder location</span></Popup>
          </Marker>
        )}

        {reminders.filter(r => hasCoords(r.latitude, r.longitude)).map((r) => (
          <React.Fragment key={r.id}>
            <ReminderMarker r={r} onDelete={onDelete} onEdit={onEdit} />
            <Circle
              center={[r.latitude, r.longitude]}
              radius={r.radius_meters || 200}
              pathOptions={{ color: 'hsl(174, 62%, 40%)', fillColor: 'hsl(174, 62%, 40%)', fillOpacity: 0.1, weight: 1.5 }}
            />
          </React.Fragment>
        ))}
      </MapContainer>

      {/* Crosshair overlay for placing mode */}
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