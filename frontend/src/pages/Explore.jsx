import React, { useState, useEffect } from 'react';
import { useLocation } from '../context/LocationContext';
import { searchStations, fetchStatesCities } from '../services/api';
import { 
  Compass, 
  Search, 
  MapPin, 
  Heart, 
  Layers, 
  ChevronRight, 
  Filter, 
  ShieldCheck,
  Check
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Explore() {
  const { selectStation, selectedStation, favorites, toggleFavorite, isFavorite } = useLocation();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [stateCityMap, setStateCityMap] = useState({});
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'favorites'

  useEffect(() => {
    fetchStatesCities().then(setStateCityMap).catch(console.error);
  }, []);

  const loadStationsList = async () => {
    setLoading(true);
    try {
      const res = await searchStations(searchQuery, selectedState, selectedCity, 150);
      setStations(res.stations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delay = setTimeout(loadStationsList, 200);
    return () => clearTimeout(delay);
  }, [searchQuery, selectedState, selectedCity]);

  const displayedStations = activeTab === 'favorites'
    ? stations.filter(s => isFavorite(s.station_id))
    : stations;

  const statesList = Object.keys(stateCityMap);
  const citiesList = selectedState && stateCityMap[selectedState] ? stateCityMap[selectedState] : [];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="w-6 h-6 text-teal-600" />
            <h1 className="text-xl font-extrabold text-slate-900">Explore India Monitoring Network</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Browse and filter through all 558 official CPCB/SPCB ground observation stations in the XKDR repository.
          </p>
        </div>

        {/* Favorites View Toggle */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'all' ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Stations ({stations.length})
          </button>
          <button
            onClick={() => setActiveTab('favorites')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'favorites' ? 'bg-rose-600 text-white shadow-xs' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
            }`}
          >
            <Heart className="w-3.5 h-3.5 fill-current" />
            Favorites ({favorites.length})
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search station, city or locality..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-500"
          />
        </div>

        {/* State Select */}
        <div>
          <select
            value={selectedState}
            onChange={(e) => {
              setSelectedState(e.target.value);
              setSelectedCity('');
            }}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-teal-500"
          >
            <option value="">All States & Union Territories</option>
            {statesList.map(st => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>

        {/* City Select */}
        <div>
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            disabled={!selectedState}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-teal-500 disabled:opacity-50"
          >
            <option value="">All Cities in {selectedState || 'State'}</option>
            {citiesList.map(ct => (
              <option key={ct} value={ct}>{ct}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Stations Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-3">
          <div className="w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-500">Querying nationwide stations registry...</p>
        </div>
      ) : displayedStations.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
          <Compass className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-700">No monitoring stations match your search</h3>
          <p className="text-xs text-slate-400 mt-1">Try clearing state/city filters or searching a different term.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedStations.map((st) => {
            const isSelected = selectedStation?.station_id === st.station_id;
            const fav = isFavorite(st.station_id);

            return (
              <div
                key={st.station_id}
                className={`p-5 rounded-3xl border transition-all duration-150 flex flex-col justify-between ${
                  isSelected 
                    ? 'bg-teal-50/50 border-teal-400 shadow-xs' 
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">
                      {st.station_id}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(st.station_id);
                      }}
                      className={`p-1.5 rounded-lg border transition ${
                        fav 
                          ? 'bg-rose-50 border-rose-200 text-rose-600' 
                          : 'bg-slate-50 border-slate-200 text-slate-300 hover:text-rose-500'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${fav ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-sm leading-snug mb-1">
                    {st.station_name}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
                    <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span>{st.city_name}, {st.state_name}</span>
                  </div>

                  {/* Monitored Parameters Badge List */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {(st.parameters || []).slice(0, 5).map((p) => (
                      <span key={p} className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                        {p}
                      </span>
                    ))}
                    {(st.parameters?.length || 0) > 5 && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-400">
                        +{st.parameters.length - 5} more
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-[10px] text-slate-400">
                    Source: <span className="font-bold text-slate-600">{st.source || 'cpcb_caaqm'}</span>
                  </div>
                  <button
                    onClick={() => {
                      selectStation(st);
                      navigate('/');
                    }}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      isSelected 
                        ? 'bg-teal-700 text-white' 
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    <span>{isSelected ? 'Active' : 'Select'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
