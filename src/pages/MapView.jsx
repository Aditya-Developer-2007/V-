import React, { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Search, MapPin, Clock, Star, Package, Navigation } from 'lucide-react';
import toast from 'react-hot-toast';
import { searchPharmaciesNearby } from '../services/api';
import 'leaflet/dist/leaflet.css';
import './MapView.css';

// Fix Leaflet default icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const createPharmacyIcon = (isOpen) => L.divIcon({
  className: '',
  html: `<div style="
    width:36px;height:36px;border-radius:50% 50% 50% 0;
    background:${isOpen ? '#10B981' : '#94A3B8'};
    border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);
    display:flex;align-items:center;justify-content:center;
    transform:rotate(-45deg);
  "><span style="transform:rotate(45deg);font-size:14px;">💊</span></div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

const userIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:20px;height:20px;border-radius:50%;
    background:#0EA5E9;border:3px solid white;
    box-shadow:0 0 0 6px rgba(14,165,233,0.2);
  "></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

function FlyToCenter({ center }) {
  const map = useMap();
  useEffect(() => { if (center) map.flyTo(center, 14, { duration: 1.2 }); }, [center, map]);
  return null;
}

// Default Delhi center
const DEFAULT_CENTER = [28.5651, 77.2373];

export default function MapView() {
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [medicine, setMedicine] = useState('');
  const [userPos, setUserPos] = useState(DEFAULT_CENTER);
  const [selectedPharmacy, setSelectedPharmacy] = useState(null);
  const [radius, setRadius] = useState(1000);

  const fetchPharmacies = useCallback(async (lat, lng, med) => {
    setLoading(true);
    try {
      const data = await searchPharmaciesNearby(lat, lng, radius, med);
      setPharmacies(data);
      if (data.length === 0) toast('No pharmacies found in this area.', { icon: '📍' });
      else toast.success(`Found ${data.length} pharmacies nearby`);
    } catch (e) {
      toast.error('Could not fetch pharmacies');
    } finally {
      setLoading(false);
    }
  }, [radius]);

  useEffect(() => {
    fetchPharmacies(DEFAULT_CENTER[0], DEFAULT_CENTER[1], '');
  }, []);

  const handleLocate = () => {
    if (!navigator.geolocation) return toast.error('Geolocation not supported');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const pos = [coords.latitude, coords.longitude];
        setUserPos(pos);
        fetchPharmacies(pos[0], pos[1], medicine);
        toast.success('Located you! Searching nearby…');
      },
      () => toast.error('Could not access location. Using Delhi default.')
    );
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPharmacies(userPos[0], userPos[1], medicine);
  };

  return (
    <div className="mapview">
      {/* Sidebar */}
      <aside className="map-sidebar">
        <div className="sidebar-header">
          <h2><MapPin size={20} /> Nearby Pharmacies</h2>
          <p>Find medicine prices within {radius}m</p>
        </div>

        {/* Search */}
        <form className="map-search-form" onSubmit={handleSearch}>
          <div className="search-input-wrap">
            <Search size={16} className="search-icon" />
            <input
              className="input"
              placeholder="Search medicine (e.g. Paracetamol)…"
              value={medicine}
              onChange={e => setMedicine(e.target.value)}
              style={{ paddingLeft: 38 }}
            />
          </div>
          <div className="radius-control">
            <label>Radius: <strong>{radius}m</strong></label>
            <input type="range" min={250} max={2000} step={250} value={radius}
              onChange={e => setRadius(Number(e.target.value))} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            <Search size={15} /> Search
          </button>
          <button type="button" className="btn btn-ghost" style={{ width: '100%' }} onClick={handleLocate}>
            <Navigation size={15} /> Use My Location
          </button>
        </form>

        {/* List */}
        <div className="pharmacy-list">
          {loading && (
            <div className="loading-center">
              <div className="spinner" />
              <span>Scanning nearby pharmacies…</span>
            </div>
          )}
          {!loading && pharmacies.map(p => (
            <div
              key={p._id}
              className={`pharmacy-item ${selectedPharmacy?._id === p._id ? 'selected' : ''}`}
              onClick={() => setSelectedPharmacy(p)}
            >
              <div className="pharmacy-item-header">
                <div className="pharmacy-name">{p.name}</div>
                <span className={`status-pill ${p.isOpen ? 'open' : 'closed'}`}>
                  {p.isOpen ? 'Open' : 'Closed'}
                </span>
              </div>
              <div className="pharmacy-meta">
                <span><MapPin size={12} /> {p.distanceMeters}m away</span>
                <span><Star size={12} /> {p.rating}</span>
                <span><Clock size={12} /> {p.openHours}</span>
              </div>
              {p.inventory.length > 0 && (
                <div className="pharmacy-stock">
                  {p.inventory.slice(0, 2).map((item, i) => (
                    <div key={i} className="stock-item">
                      <span><Package size={11} /> {item.medicineName}</span>
                      <span className="cash-price">₹{item.cashPrice}</span>
                      <span className="mrp-price">MRP ₹{item.mrp}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </aside>

      {/* Map */}
      <div className="map-area">
        <MapContainer
          center={userPos}
          zoom={14}
          style={{ height: '100%', width: '100%' }}
          zoomControl={true}
        >
          <TileLayer
            attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FlyToCenter center={userPos} />

          {/* User marker */}
          <Marker position={userPos} icon={userIcon}>
            <Popup><strong>📍 Your Location</strong></Popup>
          </Marker>

          {/* Radius circle */}
          <Circle
            center={userPos}
            radius={radius}
            pathOptions={{ color: '#0EA5E9', fillColor: '#0EA5E9', fillOpacity: 0.05, weight: 1.5, dashArray: '6' }}
          />

          {/* Pharmacy markers */}
          {pharmacies.map(p => (
            <Marker
              key={p._id}
              position={[p.location.coordinates[1], p.location.coordinates[0]]}
              icon={createPharmacyIcon(p.isOpen)}
              eventHandlers={{ click: () => setSelectedPharmacy(p) }}
            >
              <Popup>
                <div className="map-popup">
                  <strong>{p.name}</strong>
                  <span className={p.isOpen ? 'popup-open' : 'popup-closed'}>
                    {p.isOpen ? '🟢 Open' : '🔴 Closed'}
                  </span>
                  <p>{p.address}</p>
                  <p>⭐ {p.rating} · 📞 {p.phone}</p>
                  {p.inventory.slice(0, 2).map((item, i) => (
                    <div key={i} className="popup-stock">
                      💊 {item.medicineName} — <strong>₹{item.cashPrice}</strong>
                    </div>
                  ))}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
