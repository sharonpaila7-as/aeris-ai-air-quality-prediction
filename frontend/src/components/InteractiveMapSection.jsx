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
  Compass, 
  ArrowRight, 
  Crosshair, 
  Info,
  TrendingUp,
  Activity
} from 'lucide-react';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function InteractiveMapSection() {
  const { selectStation } = useLocation();
  const [clickedLocation, setClickedLocation] = useState(null);
  const [spatialResult, setSpatialResult] = useState(null);
  const [loadingAqi, setLoadingAqi] = useState(false);
  const [allStationsList, setAllStationsList] = useState([]);

  const defaultCenter = [21.5, 78.9];

  useEffect(() => {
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
    <div id="map-section" className="scroll-mt-24 space-y-4">
      {/* Section Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="w-6 h-6 text-cyan-600" />
            <h2 className="text-xl font-extrabold text-slate-900">Interactive India Air Quality Map</h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-cyan-50 text-cyan-700 border border-cyan-200">
              Click-to-Inspect Any Region
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Click directly on any town, city or highway across India to inspect real-time CPCB ground telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-slate-50 px-3.5 py-2 rounded-2xl border border-slate-200">
          <Crosshair className="w-4 h-4 text-cyan-600" />
          <span>Click any of the 558 ground stations</span>
        </div>
      </div>

      {/* Map + Inspector Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Map */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-3 border border-slate-200 shadow-sm relative overflow-hidden min-h-[480px] flex flex-col">
          <div className="flex items-center justify-between px-3 py-2 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse" />
              <span>558 Nationwide Ground Stations Active</span>
            </div>
            <span className="text-[11px] text-slate-400">OpenStreetMap & XKDR CAAQM</span>
          </div>

          <div className="flex-1 rounded-2xl overflow-hidden border border-slate-200 relative z-10">
            <MapContainer
              center={defaultCenter}
              zoom={5}
              scrollWheelZoom={true}
              style={{ height: '480px', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapClickHandler onMapClick={handleMapClick} />

              {allStationsList.map((st) => {
                if (!st.latitude || !st.longitude) return null;
                return (
                  <CircleMarker
                    key={st.station_id}
                    center={[parseFloat(st.latitude), parseFloat(st.longitude)]}
                    radius={4}
                    pathOptions={{
                      color: '#0891b2',
                      fillColor: '#06b6d4',
                      fillOpacity: 0.75,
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

        {/* Right: Inspection Output */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {loadingAqi ? (
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col items-center justify-center min-h-[350px] space-y-4">
              <div className="w-10 h-10 border-3 border-cyan-600 border-t-transparent rounded-full animate-spin" />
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

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                  <span>Nearest Official Station</span>
                  <span className="text-cyan-700 font-bold">{spatialResult.station_distance_km} km away</span>
                </div>
                <div className="text-sm font-extrabold text-slate-900 leading-snug">
                  {spatialResult.nearest_station?.station_name}
                </div>
                <div className="text-xs text-slate-500">
                  {spatialResult.nearest_station?.city_name}, {spatialResult.nearest_station?.state_name}
                </div>
              </div>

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

              <button
                onClick={() => {
                  selectStation(spatialResult.nearest_station);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-700 hover:to-teal-600 text-white text-xs font-bold transition shadow-xs flex items-center justify-center gap-2"
              >
                <span>Set as Active Station & View Forecast</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col items-center justify-center min-h-[350px] text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
                <Crosshair className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 text-sm">Click Any Location on the Map</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  Tap or click anywhere across India on the map to reveal its nearest ground sensor telemetry and official CPCB AQI.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
