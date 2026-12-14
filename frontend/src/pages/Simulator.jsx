import React, { useState } from 'react';
import { useLocation } from '../context/LocationContext';
import { runSimulation } from '../services/api';
import { 
  Sliders, 
  RotateCcw, 
  Sparkles, 
  TrendingDown, 
  BarChart3, 
  CheckCircle2, 
  Bookmark, 
  Info,
  Car,
  Factory,
  Building2,
  Flame,
  Bus
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const pollutantConfig = [
  { key: 'PM2.5', label: 'PM2.5', unit: 'µg/m³', desc: 'Fine respirable combustion particles' },
  { key: 'PM10', label: 'PM10', unit: 'µg/m³', desc: 'Coarse dust, construction and road particles' },
  { key: 'NO2', label: 'NO₂', unit: 'µg/m³', desc: 'Nitrogen dioxide from vehicular emissions' },
  { key: 'NO', label: 'NO', unit: 'µg/m³', desc: 'Nitric oxide from rapid combustion' },
  { key: 'NOx', label: 'NOx', unit: 'µg/m³', desc: 'Total reactive nitrogen oxides' },
  { key: 'SO2', label: 'SO₂', unit: 'µg/m³', desc: 'Sulfur dioxide from thermal power & industries' },
  { key: 'CO', label: 'CO', unit: 'mg/m³', desc: 'Carbon monoxide from incomplete combustion' },
  { key: 'Ozone', label: 'O₃', unit: 'µg/m³', desc: 'Secondary photochemical smog' },
  { key: 'NH3', label: 'NH₃', unit: 'µg/m³', desc: 'Ammonia from agricultural & waste processes' },
];

const presets = [
  {
    name: 'Electric Public Transit (50% EV Fleet)',
    icon: Bus,
    desc: 'Electrification of city buses and auto-rickshaws',
    reductions: { 'PM2.5': 25, 'PM10': 15, 'NO2': 45, 'NO': 50, 'NOx': 45, 'CO': 40, 'SO2': 10, 'Ozone': 20, 'NH3': 5 }
  },
  {
    name: 'Heavy Industrial Emission Scrubbers',
    icon: Factory,
    desc: 'Mandatory Flue-Gas Desulfurization & precipitators',
    reductions: { 'PM2.5': 35, 'PM10': 30, 'NO2': 20, 'NO': 15, 'NOx': 20, 'CO': 15, 'SO2': 70, 'Ozone': 10, 'NH3': 20 }
  },
  {
    name: 'Construction Dust Enclosures & Misting',
    icon: Building2,
    desc: 'Anti-smog guns and enclosed building sites',
    reductions: { 'PM2.5': 15, 'PM10': 60, 'NO2': 5, 'NO': 0, 'NOx': 5, 'CO': 0, 'SO2': 0, 'Ozone': 0, 'NH3': 0 }
  },
  {
    name: 'Zero Agricultural / Waste Burning',
    icon: Flame,
    desc: 'Strict ban on open stubble and landfill fires',
    reductions: { 'PM2.5': 45, 'PM10': 40, 'NO2': 25, 'NO': 20, 'NOx': 25, 'CO': 55, 'SO2': 20, 'Ozone': 15, 'NH3': 50 }
  },
  {
    name: 'Green City Clean Fuel Transition',
    icon: Car,
    desc: 'Conversion of small commercial vehicles to CNG/EV',
    reductions: { 'PM2.5': 30, 'PM10': 20, 'NO2': 35, 'NO': 40, 'NOx': 35, 'CO': 35, 'SO2': 15, 'Ozone': 15, 'NH3': 10 }
  }
];

export default function Simulator() {
  const { selectedStation, currentReading } = useLocation();

  const baselinePollutants = currentReading?.pollutants || {
    'PM2.5': 55, 'PM10': 110, 'NO2': 42, 'NO': 18, 'NOx': 60, 'CO': 1.2, 'SO2': 14, 'Ozone': 35, 'NH3': 22
  };

  const [reductions, setReductions] = useState({
    'PM2.5': 0, 'PM10': 0, 'NO2': 0, 'NO': 0, 'NOx': 0, 'SO2': 0, 'CO': 0, 'Ozone': 0, 'NH3': 0
  });

  const [simResult, setSimResult] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [savedScenarios, setSavedScenarios] = useState([]);

  const handleSliderChange = (polKey, val) => {
    const updated = { ...reductions, [polKey]: Number(val) };
    setReductions(updated);
    triggerSimulation(updated);
  };

  const applyPreset = (preset) => {
    setReductions(preset.reductions);
    triggerSimulation(preset.reductions);
  };

  const resetAll = () => {
    const zeros = Object.keys(reductions).reduce((acc, k) => ({ ...acc, [k]: 0 }), {});
    setReductions(zeros);
    triggerSimulation(zeros);
  };

  const triggerSimulation = async (reds) => {
    setIsSimulating(true);
    try {
      const res = await runSimulation(selectedStation?.station_id || 'site_115', reds, baselinePollutants);
      setSimResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSimulating(false);
    }
  };

  // Run on mount
  React.useEffect(() => {
    triggerSimulation(reductions);
  }, [currentReading]);

  const saveCurrentScenario = () => {
    if (!simResult) return;
    const name = `Scenario #${savedScenarios.length + 1} (${simResult.scenario_aqi} AQI)`;
    setSavedScenarios(prev => [...prev, { name, reductions: { ...reductions }, result: simResult }]);
  };

  // Prepare comparison chart data
  const chartData = [
    {
      name: 'Baseline (Ground)',
      AQI: simResult?.baseline_aqi ?? currentReading?.aqi ?? 50,
      fill: simResult?.baseline_category?.color || '#10b981'
    },
    {
      name: 'Simulated Scenario',
      AQI: simResult?.scenario_aqi ?? currentReading?.aqi ?? 50,
      fill: simResult?.scenario_category?.color || '#10b981'
    }
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Title & Methodology Notice */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900">“What If?” — Pollution Reduction Simulator</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-50 text-teal-700 border border-teal-200">
              Interactive CPCB Model
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Simulate hypothetical emission reductions on genuine station observations: <span className="font-bold text-slate-700">{selectedStation?.station_name}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={resetAll}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset All
          </button>
          <button
            onClick={saveCurrentScenario}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 transition shadow-xs"
          >
            <Bookmark className="w-3.5 h-3.5" />
            Save Scenario
          </button>
        </div>
      </div>

      {/* Preset Action Scenarios */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Quick Policy & Action Presets</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {presets.map((p, idx) => {
            const Icon = p.icon;
            return (
              <button
                key={idx}
                onClick={() => applyPreset(p)}
                className="text-left p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:bg-teal-50/70 hover:border-teal-300 transition group flex flex-col justify-between"
              >
                <div>
                  <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-teal-700 mb-2 group-hover:bg-teal-600 group-hover:text-white transition">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-extrabold text-slate-900 leading-snug">{p.name}</div>
                </div>
                <div className="text-[10px] text-slate-500 mt-2 leading-tight">{p.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Before / After Impact Results Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Comparison Overview */}
        <div className="lg:col-span-5 bg-gradient-to-br from-white to-slate-50 rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Recalculated Impact</span>
            
            <div className="grid grid-cols-2 gap-4 my-6">
              {/* Baseline */}
              <div className="p-4 rounded-2xl bg-slate-100/80 border border-slate-200 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Baseline AQI</span>
                <div 
                  className="text-4xl font-black mt-1"
                  style={{ color: simResult?.baseline_category?.color || '#10b981' }}
                >
                  {simResult?.baseline_aqi ?? 45}
                </div>
                <span className="text-[11px] font-bold text-slate-700 mt-1 block">
                  {simResult?.baseline_category?.category || 'Good'}
                </span>
              </div>

              {/* Simulated */}
              <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-200 text-center relative overflow-hidden">
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">Simulated AQI</span>
                <div 
                  className="text-4xl font-black mt-1"
                  style={{ color: simResult?.scenario_category?.color || '#10b981' }}
                >
                  {simResult?.scenario_aqi ?? 30}
                </div>
                <span className="text-[11px] font-bold text-teal-900 mt-1 block">
                  {simResult?.scenario_category?.category || 'Good'}
                </span>
              </div>
            </div>

            {/* Impact Metric */}
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-emerald-900">Total AQI Reduction</div>
                <div className="text-[11px] text-emerald-700">Calculated from piecewise breakpoints</div>
              </div>
              <div className="text-right">
                <span className="text-xl font-black text-emerald-700">-{simResult?.aqi_reduction ?? 0}</span>
                <span className="text-xs font-bold text-emerald-600 ml-1.5">(-{simResult?.aqi_reduction_pct ?? 0}%)</span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3.5 rounded-xl bg-slate-100/60 border border-slate-200 text-[11px] text-slate-500 leading-relaxed">
            <span className="font-bold text-slate-700">Methodology: </span>
            Hypothetical linear arithmetic reduction: <code>C_new = C_base × (1 - % / 100)</code> with genuine CPCB sub-index recomputation. Does not claim complex non-linear atmospheric dispersion.
          </div>
        </div>

        {/* Comparison Bar Visual */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base mb-1">AQI Shift Comparison</h3>
            <p className="text-xs text-slate-500 mb-4">Visualizing change across Indian NAQI danger categories</p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569', fontWeight: 600 }} tickLine={false} />
                  <YAxis domain={[0, 500]} tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-slate-900 text-white p-2.5 rounded-xl text-xs">
                            <span className="font-bold">{payload[0].payload.name}: </span>
                            <span className="font-extrabold text-teal-400">{payload[0].value} AQI</span>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="AQI" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Saved Scenarios Strip */}
          {savedScenarios.length > 0 && (
            <div className="pt-4 border-t border-slate-100">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Saved Comparisons</div>
              <div className="flex flex-wrap gap-2">
                {savedScenarios.map((sc, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setReductions(sc.reductions);
                      triggerSimulation(sc.reductions);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition"
                  >
                    {sc.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Individual Pollutant Sliders (0 - 100%) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Individual Pollutant Reduction Sliders</h3>
            <p className="text-xs text-slate-500">Tune percentage reductions (0% to 100%) to observe specific pollutant sensitivity</p>
          </div>
          <span className="text-xs font-bold text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            9 Controllable Pollutants
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pollutantConfig.map((p) => {
            const currentPct = reductions[p.key] || 0;
            const baseVal = baselinePollutants[p.key];
            const simVal = baseVal !== undefined ? (baseVal * (1 - currentPct / 100)).toFixed(1) : 'N/A';

            return (
              <div key={p.key} className="p-4 rounded-2xl bg-slate-50/80 border border-slate-100 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-extrabold text-slate-800 text-sm">{p.label}</span>
                    <span className="text-xs font-black text-teal-700 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                      -{currentPct}%
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mb-3">{p.desc}</p>
                </div>

                <div className="space-y-2">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={currentPct}
                    onChange={(e) => handleSliderChange(p.key, e.target.value)}
                    className="w-full accent-teal-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-medium text-slate-500 pt-1">
                    <span>Base: <b className="text-slate-800">{baseVal ?? '-'}</b> {p.unit}</span>
                    <span>After: <b className="text-teal-700">{simVal}</b> {p.unit}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
