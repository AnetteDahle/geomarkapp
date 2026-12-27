import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { MapPin, Clock, Tag, CheckSquare, Check, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function SharedPinView() {
  const urlParams = new URLSearchParams(window.location.search);
  // Support both /shared/:token route and ?token= query param
  const pathToken = window.location.pathname.split('/shared/')[1];
  const token = pathToken || urlParams.get('token');

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [checkedItems, setCheckedItems] = useState({});

  useEffect(() => {
    if (!token) { setError(true); setLoading(false); return; }
    base44.entities.SharedPin.filter({ share_token: token, share_type: 'public_link' })
      .then(results => {
        if (!results.length) { setError(true); }
        else { setData(results[0]); }
        setLoading(false);
      })
      .catch(() => { setError(true); setLoading(false); });
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6 text-center">
        <MapPin className="w-12 h-12 text-muted-foreground opacity-30 mb-4" />
        <h1 className="text-xl font-bold text-foreground mb-2">Mark not found</h1>
        <p className="text-sm text-muted-foreground mb-6">This link may have expired or been revoked.</p>
        <Link to="/"><Button variant="outline">Go to GeoMark</Button></Link>
      </div>
    );
  }

  const pin = data.reminder_snapshot || {};
  const subItems = pin.sub_items || [];

  const toggleItem = (id) => setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          <span className="font-heading font-bold text-base">GeoMark</span>
        </div>
        <Link to="/">
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1">
            <ExternalLink className="w-3 h-3" />
            Get the app
          </Button>
        </Link>
      </div>

      {/* Map */}
      {pin.latitude && pin.longitude && (
        <div className="h-56 sm:h-72 w-full">
          <MapContainer
            center={[pin.latitude, pin.longitude]}
            zoom={15}
            scrollWheelZoom={false}
            className="h-full w-full"
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
            />
            <Marker position={[pin.latitude, pin.longitude]} />
            {pin.radius_meters && (
              <Circle
                center={[pin.latitude, pin.longitude]}
                radius={pin.radius_meters}
                pathOptions={{ color: 'hsl(174,62%,40%)', fillOpacity: 0.1, weight: 2 }}
              />
            )}
          </MapContainer>
        </div>
      )}

      {/* Details */}
      <div className="flex-1 max-w-lg mx-auto w-full px-4 py-6 space-y-4">
        <div>
          <h1 className="font-heading font-bold text-2xl text-foreground">{pin.title || 'Shared Mark'}</h1>
          {pin.address && (
            <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 shrink-0" /> {pin.address}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {pin.tag && (
            <Badge variant="secondary">{pin.tag}</Badge>
          )}
          {pin.radius_meters && (
            <Badge variant="outline" className="text-xs">{pin.radius_meters}m radius</Badge>
          )}
          {pin.scheduled_time && (
            <Badge variant="outline" className="text-xs flex items-center gap-1">
              <Clock className="w-3 h-3" /> {pin.scheduled_time}
            </Badge>
          )}
        </div>

        {pin.note && (
          <div className="bg-muted/40 rounded-xl p-4 border border-border">
            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{pin.note}</p>
          </div>
        )}

        {subItems.length > 0 && (
          <div className="bg-card rounded-xl border border-border p-4 space-y-3">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-semibold">Checklist ({subItems.length} items)</h2>
            </div>
            <div className="space-y-2">
              {subItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 cursor-pointer group"
                  onClick={() => toggleItem(item.id)}
                >
                  <div className={`w-4 h-4 rounded border-2 shrink-0 flex items-center justify-center transition-colors ${(checkedItems[item.id] || item.done) ? 'bg-primary border-primary' : 'border-muted-foreground/40'}`}>
                    {(checkedItems[item.id] || item.done) && <Check className="w-2.5 h-2.5 text-white" />}
                  </div>
                  <span className={`text-sm transition-colors ${(checkedItems[item.id] || item.done) ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                    {item.text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="text-center pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground mb-3">Want to create your own location reminders?</p>
          <Link to="/">
            <Button className="gap-2">
              <MapPin className="w-4 h-4" />
              Try GeoMark for free
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}