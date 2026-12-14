import React, { useState, useEffect } from 'react';
import { 
  MapContainer, 
  TileLayer, 
  Marker, 
  Popup, 
  useMapEvents, 
  CircleMarker 
} from 'react-leaflet';
import L from 'leaflet';
import { useLocation } from '../context/LocationContext';
import { lookupLocationCoords, searchStations } from '../services/api';
import { 
  MapPin, 
  Activity, 
  Layers, 
  Compass, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  TrendingUp, 
  X,
  Crosshair,
  Info
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Fix standard Leaflet default marker icons in bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom click listener on the map
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function AirQualityMap() {
  const { selectStation, selectedStation } = useLocation();
  const navigate = useNavigate();

  const [clickedLocation, setClickedLocation] = useState(null);
  const [spatialResult, setSpatialResult] = useState(null);
  const [loadingAqi, setLoadingAqi] = useState(false);
  const [allStationsList, setAllStationsList] = useState([]);

  // Default center: India center (approx Nagpur / Central India)
  const defaultCenter = [21.5, 78.9];

  useEffect(() => {
    // Load nationwide stations for overlay dots
    searchStations('', '', '', 558).then((res) => {
      setAllStationsList(res.stations || []);
    }).catch(console.error);
  }, []);

  const handleMapClick = async (lat, lon) => {
    setClickedLocation({ lat, lon });
    setLoadingAqi(true);
    setSpatialResult(null);

    try {
      const res = await lookupLocationCoords(lat, lon);
      setSpatialResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAqi(false);
    }
  };

  const aqiColor = spatialResult?.reading?.color || '#10b981';
  const aqiVal = spatialResult?.reading?.aqi ?? 45;
  const aqiCat = spatialResult?.reading?.category || 'Good';

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="w-6 h-6 text-teal-600" />
            <h1 className="text-xl font-extrabold text-slate-900">Interactive India Air Quality Map</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-50 text-teal-700 border border-teal-200">
              Live Click-to-Inspect
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Click anywhere on the map of India to calculate real-time ground AQI, nearest monitoring stations, and spatial estimates.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-slate-100 px-3.5 py-2 rounded-2xl border border-slate-200">
          <Crosshair className="w-4 h-4 text-teal-600" />
          <span>Click any state, city or highway</span>
        </div>
      </div>

      {/* Map + Side Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Map Container */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-3 border border-slate-200 shadow-sm relative overflow-hidden min-h-[520px] flex flex-col">
          <div className="flex items-center justify-between px-3 py-2 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
              <span>Showing 558 Ground Stations Across India</span>
            </div>
            <span className="text-[11px] text-slate-400">Powered by OpenStreetMap & XKDR Telemetry</span>
          </div>

          <div className="flex-1 rounded-2xl overflow-hidden border border-slate-200 z-10 relative">
            <MapContainer
              center={defaultCenter}
              zoom={5}
              scrollWheelZoom={true}
              style={{ height: '520px', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapClickHandler onMapClick={handleMapClick} />

              {/* Station markers as colored circles */}
              {allStationsList.map((st) => {
                if (!st.latitude || !st.longitude) return null;
                return (
                  <CircleMarker
                    key={st.station_id}
                    center={[parseFloat(st.latitude), parseFloat(st.longitude)]}
                    radius={4}
                    pathOptions={{
                      color: '#0f766e',
                      fillColor: '#14b8a6',
                      fillOpacity: 0.7,
                      weight: 1
                    }}
                    eventHandlers={{
                      click: () => {
                        handleMapClick(parseFloat(st.latitude), parseFloat(st.longitude));
                      }
                    }}
                  >
                    <Popup>
                      <div className="p-1 text-xs">
                        <div className="font-bold text-slate-900">{st.station_name}</div>
                        <div className="text-slate-500">{st.city_name}, {st.state_name}</div>
                      </div>
                    </Popup>
                  </CircleMarker>
                );
              })}

              {/* Pin marker where user clicked */}
              {clickedLocation && (
                <Marker position={[clickedLocation.lat, clickedLocation.lon]}>
                  <Popup>
                    <div className="text-xs font-bold text-slate-800">
                      Clicked Coordinates:<br />
                      {clickedLocation.lat.toFixed(4)}, {clickedLocation.lon.toFixed(4)}
                    </div>
                  </Popup>
                </Marker>
              )}
            </MapContainer>
          </div>
        </div>

        {/* Right: Inspection & AQI Result Panel */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {loadingAqi ? (
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col items-center justify-center min-h-[350px] space-y-4">
              <div className="w-10 h-10 border-3 border-teal-600 border-t-transparent rounded-full animate-spin" />
              <div className="text-center">
                <div className="text-sm font-bold text-slate-800">Locating Nearest Sensor Cluster...</div>
                <div className="text-xs text-slate-400 mt-1">Calculating spatial Haversine distance & NAQI</div>
              </div>
            </div>
          ) : spatialResult ? (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {spatialResult.is_direct_station ? 'Direct Station Match' : 'Spatial Air Estimate'}
                </span>
                <span 
                  className="text-xs font-bold px-3 py-1 rounded-full text-white"
                  style={{ backgroundColor: aqiColor }}
                >
                  {aqiCat}
                </span>
              </div>

              {/* Main AQI Output */}
              <div className="text-center py-2">
                <div 
                  className="text-6xl font-black tracking-tight"
                  style={{ color: aqiColor }}
                >
                  {aqiVal}
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                  Air Quality Index (AQI)
                </div>
                <div className="text-xs text-slate-600 mt-2 font-medium">
                  Dominant: <b className="text-slate-900">{spatialResult.reading?.prominent_pollutant || 'PM2.5'}</b>
                </div>
              </div>

              {/* Nearest Monitoring Station Details */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                  <span>Nearest Official Station</span>
                  <span className="text-teal-700 font-bold">{spatialResult.station_distance_km} km away</span>
                </div>
                <div className="text-sm font-extrabold text-slate-900 leading-snug">
                  {spatialResult.nearest_station?.station_name}
                </div>
                <div className="text-xs text-slate-500">
                  {spatialResult.nearest_station?.city_name}, {spatialResult.nearest_station?.state_name}
                </div>
              </div>

              {/* Pollutants Breakdown */}
              <div>
                <span className="text-xs font-bold text-slate-800 mb-2 block">Key Monitored Pollutants</span>
                <div className="grid grid-cols-3 gap-2">
                  {['PM2.5', 'PM10', 'NO2'].map((pol) => {
                    const val = spatialResult.reading?.pollutants?.[pol];
                    return (
                      <div key={pol} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-center">
                        <div className="text-[10px] font-bold text-slate-500">{pol}</div>
                        <div className="text-sm font-black text-slate-900 mt-0.5">{val ?? '-'}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Select Station & Forecast Buttons */}
              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={() => {
                    selectStation(spatialResult.nearest_station);
                    navigate('/');
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs flex items-center justify-center gap-2"
                >
                  <span>Set as Active Location</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    selectStation(spatialResult.nearest_station);
                    navigate('/forecast');
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition flex items-center justify-center gap-2"
                >
                  <TrendingUp className="w-4 h-4 text-teal-600" />
                  <span>View 24h TCN Forecast</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col items-center justify-center min-h-[350px] text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
                <Crosshair className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 text-sm">Click Any Location on the Map</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  Tap or click on any spot in India (cities, districts, rural towns) to reveal its nearest ground sensor telemetry and official CPCB AQI.
                </p>
              </div>
            </div>
          )}

          {/* Quick Info Box */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-500 leading-relaxed flex items-start gap-2.5">
            <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-700">Transparency Note: </span>
              Readings reflect verified telemetry from continuous ambient air monitoring stations (CAAQM) operated under CPCB/State PCBs.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
