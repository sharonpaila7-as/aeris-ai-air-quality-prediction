import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  User, 
  Users, 
  Building, 
  ChevronRight, 
  Sparkles, 
  Award, 
  Info,
  Filter
} from 'lucide-react';

const actionsData = [
  {
    id: 'act_1',
    category: 'individual',
    title: 'Switch Commute to Metro or Electric Bus',
    scope: 'Daily Commute',
    pollutants: ['PM2.5', 'NO2', 'CO'],
    impact: 'High personal exposure reduction; lowers aggregate tailpipe emissions.',
    limitations: 'Depends on route transit connectivity and last-mile accessibility.'
  },
  {
    id: 'act_2',
    category: 'individual',
    title: 'Ensure Regular PUC Certification & Engine Tuning',
    scope: 'Vehicle Care',
    pollutants: ['CO', 'NOx', 'Unburnt Hydrocarbons'],
    impact: 'Prevents incomplete combustion spikes from deteriorated catalytic converters.',
    limitations: 'Applies only to private fossil-fuel vehicle owners.'
  },
  {
    id: 'act_3',
    category: 'individual',
    title: 'Install Energy-Efficient Induction Cooking',
    scope: 'Indoor Living',
    pollutants: ['NO2', 'CO', 'PM2.5'],
    impact: 'Eliminates open flame combustion byproducts inside living quarters.',
    limitations: 'Requires compatible cookware and stable electrical supply.'
  },
  {
    id: 'act_4',
    category: 'community',
    title: 'Enforce Neighborhood Zero Waste Burning Vigilance',
    scope: 'Residential Societies',
    pollutants: ['PM2.5', 'PM10', 'Dioxins', 'CO'],
    impact: 'Directly halts toxic smoldering surface smoke in localized residential colonies.',
    limitations: 'Requires coordination with municipal sanitation collection workers.'
  },
  {
    id: 'act_5',
    category: 'community',
    title: 'Plant Native Dense Canopy Green Buffers',
    scope: 'Urban Planning',
    pollutants: ['PM10', 'PM2.5'],
    impact: 'Foliage acts as physical settling surface for coarse road dust and absorbs gaseous trace compounds.',
    limitations: 'Requires multi-year growth and ongoing watering during dry seasons.'
  },
  {
    id: 'act_6',
    category: 'community',
    title: 'Pave or Vegetate Exposed Road Shoulders',
    scope: 'Ward Level',
    pollutants: ['PM10'],
    impact: 'Prevents massive vehicular resuspension of loose silt on unpaved berms.',
    limitations: 'Requires municipal civil works budget allocation.'
  },
  {
    id: 'act_7',
    category: 'industrial',
    title: 'Deploy Continuous Emission Monitoring Systems (CEMS)',
    scope: 'Industrial Plants',
    pollutants: ['SO2', 'NOx', 'PM10'],
    impact: 'Real-time telemetry prevents midnight flue-gas bypasses and ensures compliance.',
    limitations: 'Requires regular sensor calibration and strict regulatory audit enforcement.'
  },
  {
    id: 'act_8',
    category: 'industrial',
    title: 'Transition from Furnace Oil to Piped Natural Gas (PNG)',
    scope: 'Boilers & Furnaces',
    pollutants: ['SO2', 'PM2.5'],
    impact: 'Virtually eliminates sulfur dioxide emissions and black carbon particulate soot.',
    limitations: 'Fuel cost differential and regional PNG pipeline network availability.'
  },
  {
    id: 'act_9',
    category: 'industrial',
    title: 'Mandatory Construction Site Anti-Smog Misting & Tarpaulins',
    scope: 'Infrastructure Sites',
    pollutants: ['PM10', 'PM2.5'],
    impact: 'High-pressure atomized mist droplets knock fugitive dust out of ambient air.',
    limitations: 'Water supply availability and power consumption.'
  }
];

export default function ActionCenter() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [completedActions, setCompletedActions] = useState(() => {
    try {
      const saved = localStorage.getItem('aeris_actions_done');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toggleAction = (id) => {
    setCompletedActions(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      try {
        localStorage.setItem('aeris_actions_done', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const filtered = activeCategory === 'all' 
    ? actionsData 
    : actionsData.filter(a => a.category === activeCategory);

  const completionPct = Math.round((completedActions.length / actionsData.length) * 100);

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-teal-600" />
            <h1 className="text-xl font-extrabold text-slate-900">Pollution-Reduction Action Center</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Measurable, verifiable intervention measures for individuals, housing societies, and industrial operators.
          </p>
        </div>

        {/* Progress Tracker Pill */}
        <div className="p-3 rounded-2xl bg-teal-50 border border-teal-200 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center font-black text-sm">
            {completionPct}%
          </div>
          <div>
            <div className="text-xs font-bold text-teal-900">Personal Commitment</div>
            <div className="text-[10px] text-teal-700">{completedActions.length} of {actionsData.length} actions adopted</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'all', label: 'All Measures', icon: Sparkles },
          { id: 'individual', label: 'Individual / Personal', icon: User },
          { id: 'community', label: 'Community / Resident Welfare', icon: Users },
          { id: 'industrial', label: 'Industry & Commercial', icon: Building }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveCategory(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                activeCategory === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Action Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => {
          const isDone = completedActions.includes(item.id);
          return (
            <div
              key={item.id}
              className={`p-5 rounded-3xl border transition-all duration-200 flex flex-col justify-between ${
                isDone 
                  ? 'bg-teal-50/40 border-teal-200 shadow-xs' 
                  : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {item.scope}
                  </span>
                  <button
                    onClick={() => toggleAction(item.id)}
                    className={`p-1 rounded-lg transition ${
                      isDone ? 'text-teal-600' : 'text-slate-300 hover:text-slate-500'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5 fill-teal-600 text-white" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>
                </div>

                <h3 className={`text-sm font-extrabold mb-2 ${isDone ? 'text-teal-900 line-through' : 'text-slate-900'}`}>
                  {item.title}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  {item.impact}
                </p>

                {/* Targeted Pollutants Tag */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {item.pollutants.map((pol) => (
                    <span key={pol} className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      Reduces {pol}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-[10px] text-slate-400">
                <span className="font-bold text-slate-500">Constraint: </span>{item.limitations}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
