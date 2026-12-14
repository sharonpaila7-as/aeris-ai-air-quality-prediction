import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from '../context/LocationContext';
import { searchStations } from '../services/api';
import { 
  Search, 
  MapPin, 
  ShieldCheck, 
  AlertTriangle, 
  TrendingUp, 
  Calendar, 
  CheckCircle, 
  ChevronRight, 
  Sparkles, 
  Droplets, 
  Activity, 
  Heart, 
  Wind, 
  Leaf, 
  Compass, 
  ArrowUpRight 
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
  const { selectedStation, selectStation, currentReading, forecastData, loading, error, toggleFavorite, isFavorite } = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length >= 1) {
      const timer = setTimeout(async () => {
        setIsSearching(true);
        try {
          const res = await searchStations(trimmed, '', '', 10);
          const stations = res.stations || [];
          setSearchResults(stations);
          setSelectedIndex(0);
          setIsDropdownOpen(stations.length > 0);
        } catch {
          setSearchResults([]);
          setIsDropdownOpen(false);
        } finally {
          setIsSearching(false);
        }
      }, 150);
      return () => clearTimeout(timer);
    } else {
      setSearchResults([]);
      setIsDropdownOpen(false);
    }
  }, [searchQuery]);

  const handleKeyDown = (e) => {
    if (!isDropdownOpen || searchResults.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % searchResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + searchResults.length) % searchResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (searchResults[selectedIndex]) {
        chooseStation(searchResults[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsDropdownOpen(false);
    }
  };

  const chooseStation = (st) => {
    selectStation(st);
    setSearchQuery('');
    setSearchResults([]);
    setIsDropdownOpen(false);
  };

  const aqi = currentReading?.aqi ?? 45;
  const category = currentReading?.category ?? 'Good';
  const color = currentReading?.color ?? '#10b981';
  const desc = currentReading?.category_desc ?? 'Air quality is satisfactory and poses little or no risk.';
  const pollutants = currentReading?.pollutants ?? {};
  const prominent = currentReading?.prominent_pollutant ?? 'PM2.5';

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Search & Location Clean White Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-cyan-50 text-cyan-700 border border-cyan-200/60">
              <Leaf className="w-4 h-4 animate-gentle-sway" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 tracking-wide">Live Atmospheric Intelligence</h2>
              <p className="text-[11px] text-slate-500">558 Ground Sensors Across India • CPCB & State PCBs Verified</p>
            </div>
          </div>
          <Link
            to="/map"
            className="self-start md:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-50 hover:bg-cyan-100/70 text-cyan-800 text-xs font-bold border border-cyan-200 transition shadow-xs"
          >
            <Compass className="w-3.5 h-3.5 text-cyan-600" />
            <span>Open Interactive Map</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="relative">
          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-4 py-3.5 rounded-2xl focus-within:ring-2 focus-within:ring-cyan-500 focus-within:border-cyan-500 focus-within:bg-white transition-all">
            <Search className="w-5 h-5 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => {
                if (searchResults.length > 0) setIsDropdownOpen(true);
              }}
              placeholder="Search across all 558 stations in India (type 'h' for Haryana, 'del' for Delhi, etc. and press Enter)..."
              className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
            />
            {isSearching && <div className="w-4 h-4 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />}
          </div>

          {/* Instant Dropdown Recommendations */}
          {isDropdownOpen && searchResults.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 overflow-hidden divide-y divide-slate-100 max-h-84 overflow-y-auto">
              <div className="px-3.5 py-1.5 bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider flex justify-between">
                <span>Recommendations ({searchResults.length} matching)</span>
                <span className="text-slate-400">Use ↑↓ and press Enter</span>
              </div>
              {searchResults.map((st, index) => {
                const isHighlighted = index === selectedIndex;
                return (
                  <button
                    key={st.station_id}
                    onClick={() => chooseStation(st)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={`w-full text-left p-3.5 transition flex items-center justify-between ${
                      isHighlighted ? 'bg-cyan-50/70 border-l-4 border-cyan-500' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold transition ${
                        isHighlighted ? 'bg-cyan-500 text-white font-black' : 'bg-slate-100 text-slate-600'
                      }`}>
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">{st.station_name}</div>
                        <div className="text-xs text-slate-500">
                          <span className="text-cyan-700 font-semibold">{st.city_name}</span>, {st.state_name} • <span className="text-slate-400 font-mono text-[11px]">{st.station_id}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {isHighlighted && <span className="text-[10px] text-cyan-700 font-bold bg-cyan-100/60 px-2 py-0.5 rounded">Enter</span>}
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Location Pill & Provenance */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-ping" />
            <span className="text-xs font-semibold text-slate-600">Active Station:</span>
            <span className="text-xs font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-xl border border-slate-200">
              {selectedStation?.station_name || 'NSIT Dwarka, Delhi'}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              ({selectedStation?.city_name}, {selectedStation?.state_name})
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>Observed: {currentReading?.latest_timestamp ? new Date(currentReading.latest_timestamp).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Recent'}</span>
            <span>•</span>
            <span className="text-cyan-700 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> XKDR Ground Telemetry
            </span>
            <button 
              onClick={() => toggleFavorite(selectedStation.station_id)}
              className={`p-1.5 rounded-xl border transition ${
                isFavorite(selectedStation.station_id) 
                  ? 'bg-rose-50 border-rose-200 text-rose-600' 
                  : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-rose-500'
              }`}
              title="Save to favorites"
            >
              <Heart className={`w-3.5 h-3.5 ${isFavorite(selectedStation.station_id) ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Air Quality Intelligence Overview: Clean White Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Prominent AQI Dial & Gauge */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-7 flex flex-col justify-between border border-slate-200 shadow-sm relative overflow-hidden">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">CPCB NAQI Standard</span>
              <span 
                className="text-xs font-black px-3.5 py-1 rounded-full text-white shadow-xs"
                style={{ backgroundColor: color }}
              >
                {category}
              </span>
            </div>

            {/* Huge AQI Number */}
            <div className="my-6 text-center">
              <div 
                className="text-8xl font-black tracking-tight"
                style={{ color: color }}
              >
                {aqi}
              </div>
              <div className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">
                Air Quality Index (AQI)
              </div>
              <div className="inline-flex items-center gap-1.5 mt-3 bg-slate-100 px-3.5 py-1 rounded-full text-xs font-semibold text-slate-700 border border-slate-200">
                <Activity className="w-3.5 h-3.5 text-cyan-600" />
                Dominant Pollutant: <span className="font-extrabold text-slate-900">{prominent}</span>
              </div>
            </div>

            {/* Indian NAQI Scale Visual Bar */}
            <div className="space-y-1.5 my-4">
              <div className="h-3 w-full rounded-full flex overflow-hidden p-0.5 bg-slate-200 gap-0.5">
                <div className="h-full flex-1 bg-[#10b981] rounded-l" title="Good (0-50)" />
                <div className="h-full flex-1 bg-[#84cc16]" title="Satisfactory (51-100)" />
                <div className="h-full flex-1 bg-[#eab308]" title="Moderate (101-200)" />
                <div className="h-full flex-1 bg-[#f97316]" title="Poor (201-300)" />
                <div className="h-full flex-1 bg-[#ef4444]" title="Very Poor (301-400)" />
                <div className="h-full flex-1 bg-[#881337] rounded-r" title="Severe (401-500)" />
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 font-medium px-1">
                <span>0</span>
                <span>50</span>
                <span>100</span>
                <span>200</span>
                <span>300</span>
                <span>400</span>
                <span>500+</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-600 leading-relaxed mt-2">
            <span className="font-bold text-slate-800">Health Outlook: </span>{desc}
          </div>
        </div>

        {/* Right: Breakdown of Core 8 Pollutants */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-7 flex flex-col justify-between border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Monitored Pollutants Breakdown</h3>
              <p className="text-xs text-slate-500">Official sensor readings with sub-index calculations</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-cyan-50 text-cyan-800 border border-cyan-200">
              {Object.keys(pollutants).length} Pollutants Available
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { key: 'PM2.5', label: 'PM2.5', unit: 'µg/m³', std: '60' },
              { key: 'PM10', label: 'PM10', unit: 'µg/m³', std: '100' },
              { key: 'NO2', label: 'NO₂', unit: 'µg/m³', std: '80' },
              { key: 'SO2', label: 'SO₂', unit: 'µg/m³', std: '80' },
              { key: 'CO', label: 'CO', unit: 'mg/m³', std: '2.0' },
              { key: 'Ozone', label: 'O₃', unit: 'µg/m³', std: '100' },
              { key: 'NH3', label: 'NH₃', unit: 'µg/m³', std: '400' },
              { key: 'NO', label: 'NO', unit: 'µg/m³', std: '-' }
            ].map((p) => {
              const val = pollutants[p.key];
              const subIdx = currentReading?.sub_indices?.[p.key];
              return (
                <div key={p.key} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col justify-between hover:bg-slate-100/70 transition">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-slate-800 text-xs">{p.label}</span>
                    {subIdx !== undefined && (
                      <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-white text-slate-600 border border-slate-200">
                        Sub: {subIdx}
                      </span>
                    )}
                  </div>
                  <div className="my-2">
                    <span className="text-xl font-black text-slate-900">
                      {val !== undefined ? val : 'N/A'}
                    </span>
                    <span className="text-[10px] text-slate-400 ml-1">{p.unit}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 flex justify-between">
                    <span>Safe: ≤{p.std}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Action Navigation Buttons */}
          <div className="mt-5 grid grid-cols-2 gap-3 pt-4 border-t border-slate-100">
            <Link
              to="/forecast"
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-700 hover:to-teal-600 text-white text-xs font-bold transition shadow-xs"
            >
              <TrendingUp className="w-4 h-4" />
              <span>Explore 24h TCN Forecast</span>
            </Link>
            <Link
              to="/simulator"
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition shadow-xs"
            >
              <Sparkles className="w-4 h-4 text-cyan-300" />
              <span>What If? Pollution Simulator</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Practical Daily Life Recommendations Clean White Card */}
      <div className="bg-white rounded-3xl p-7 border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <Leaf className="w-4 h-4 text-emerald-600" />
          <h3 className="font-extrabold text-slate-900 text-base">Ecological & Health Guidance for Today</h3>
        </div>
        <p className="text-xs text-slate-500 mb-5">Science-backed precautionary measures tailored to current air conditions</p>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-cyan-50/50 border border-cyan-100">
            <div className="text-xs font-bold text-cyan-900 uppercase tracking-wider mb-1">Outdoor Activities</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {aqi <= 100 
                ? 'Ideal conditions for walking, jogging, cycling, and children outdoor sports.' 
                : 'Sensitive individuals should limit strenuous outdoor workouts during morning peak smog.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100">
            <div className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-1">Mask & Protection</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {aqi <= 150 
                ? 'Masks not mandatory for general population. Sensitive groups may use N95 near busy traffic.' 
                : 'Use certified N95/N99 respirators outdoors. Cloth masks provide negligible particulate filtration.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-sky-50/50 border border-sky-100">
            <div className="text-xs font-bold text-sky-900 uppercase tracking-wider mb-1">Indoor Air Quality</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Keep windows ventilated during midday when vertical atmospheric mixing reduces ground pollution. Avoid burning incense or agarbatti indoors.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100">
            <div className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-1">Vulnerable Groups</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Elderly, infants, and individuals with respiratory conditions (asthma, COPD) or cardiovascular disorders should monitor symptoms closely.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
