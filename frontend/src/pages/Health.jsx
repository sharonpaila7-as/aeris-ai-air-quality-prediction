import React, { useState } from 'react';
import { 
  HeartPulse, 
  AlertOctagon, 
  ShieldCheck, 
  Info, 
  Activity, 
  HelpCircle,
  AlertTriangle,
  Flame,
  Wind
} from 'lucide-react';

const pollutantHealthData = [
  {
    pollutant: 'PM2.5 (Fine Particulate Matter)',
    standard: '60 µg/m³ (24-hr CPCB NAQI)',
    sources: 'Vehicular exhaust, biomass burning, coal-fired power plants, stubble burning.',
    effects: 'Penetrates deep into alveolar gas-exchange regions and enters arterial bloodstreams. Linked to ischemic heart disease, chronic obstructive pulmonary disease (COPD), lung carcinoma, and acute lower respiratory infections.',
    vulnerable: 'Infants, elderly (>65 yrs), asthmatics, pregnant women, cardiac patients.',
    precautions: 'Use tight-fitting N95/FFP2 respirators. Run True-HEPA air purifiers indoors. Avoid outdoor aerobic exertion during morning smog inversions.'
  },
  {
    pollutant: 'PM10 (Coarse Inhalable Particles)',
    standard: '100 µg/m³ (24-hr CPCB NAQI)',
    sources: 'Road dust resuspension, construction and demolition sites, windblown unpaved soil, industrial grinding.',
    effects: 'Deposits primarily in upper extrathoracic airways and bronchi. Triggers acute airway irritation, persistent coughing, aggravated asthma attacks, and chronic bronchitis.',
    vulnerable: 'Outdoor laborers, construction workers, traffic police, schoolchildren.',
    precautions: 'Wet sweeping, road misting, eye wash after outdoor transit, wearing dust masks.'
  },
  {
    pollutant: 'NO₂ (Nitrogen Dioxide) & NO (Nitric Oxide)',
    standard: '80 µg/m³ (24-hr CPCB NAQI)',
    sources: 'High-temperature vehicular combustion (diesel heavy-duty engines), industrial boilers, gas cooking stoves.',
    effects: 'Strong airway irritant causing bronchial hyper-responsiveness. Elevated levels inflame lining of lungs, reducing immunity to bacterial lung infections and worsening asthma. Important: Mask filters alone do not adsorb NO2 unless equipped with activated carbon layers.',
    vulnerable: 'Commuters in dense traffic, traffic police, children with hyperreactive airways.',
    precautions: 'Use recirculate mode in vehicle AC during traffic jams. Ensure kitchen ventilation with exhaust hoods.'
  },
  {
    pollutant: 'CO (Carbon Monoxide)',
    standard: '2.0 mg/m³ (8-hr CPCB NAQI) / 4.0 mg/m³ (1-hr)',
    sources: 'Incomplete combustion in poorly tuned internal combustion engines, kerosene heaters, unventilated wood fires, enclosed generator exhaust.',
    effects: 'High affinity for hemoglobin (200x greater than oxygen), forming carboxyhemoglobin (COHb) and starving heart/brain of oxygen. Causes headaches, dizziness, impaired reflexes, and at high doses, asphyxiation.',
    vulnerable: 'Patients with coronary artery disease, fetuses, individuals in enclosed basements.',
    precautions: 'CRITICAL WARNING: Particulate N95 masks do NOT protect against CO gas! Install electrochemical CO detectors in closed rooms with fuel appliances. Seek immediate open fresh air if dizzy.'
  },
  {
    pollutant: 'SO₂ (Sulfur Dioxide)',
    standard: '80 µg/m³ (24-hr CPCB NAQI)',
    sources: 'Coal combustion in thermal power stations, heavy industrial fuel oil boilers, diesel refining without desulfurization.',
    effects: 'Highly soluble gas that constricts bronchial airways within minutes of inhalation. Triggers severe reflex bronchospasms, burning sensations in eyes and mucous membranes.',
    vulnerable: 'Asthmatics (even at low concentrations), individuals with allergic rhinitis.',
    precautions: 'Limit outdoor activities downwind of industrial clusters. Use activated carbon combined gas-particulate filters.'
  },
  {
    pollutant: 'Ozone (O₃ — Ground Level)',
    standard: '100 µg/m³ (8-hr CPCB NAQI)',
    sources: 'Secondary pollutant formed photochemically by reactions of NOx and VOCs under intense solar UV radiation.',
    effects: 'Powerful oxidant that chemically burns deep lung tissue. Reduces vital lung capacity, induces chest tightness during deep breaths, and damages plant foliage.',
    vulnerable: 'Athletes, outdoor workers during sunny afternoons (1 PM – 4 PM).',
    precautions: 'Schedule outdoor sports in early mornings before sunlight drives photochemical ozone generation.'
  },
  {
    pollutant: 'NH₃ (Ammonia)',
    standard: '400 µg/m³ (24-hr CPCB NAQI)',
    sources: 'Untreated livestock manure, fertilizer application, open decomposing sewage dumps, chemical synthesis.',
    effects: 'Alkaline pungent gas causing mucosal burning in upper respiratory tract and eyes. Precursor to secondary PM2.5 ammonium nitrate/sulfate aerosol formation.',
    vulnerable: 'Residents living near open garbage dumps or intensive agricultural belts.',
    precautions: 'Proper municipal sewage disposal, avoiding burning of livestock litter.'
  }
];

export default function Health() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <HeartPulse className="w-6 h-6 text-rose-600" />
          <h1 className="text-xl font-extrabold text-slate-900">Health & Exposure Risk Intelligence</h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Evidence-based health effects, clinical exposure risks, and protective precautions based on CPCB & WHO guidelines.
        </p>

        {/* Disclaimer Banner */}
        <div className="mt-4 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-900">
          <AlertOctagon className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <span className="font-extrabold">Medical Disclaimer: </span>
            AERIS AI provides environmental health educational information, not medical diagnoses or prescription treatments. Sensor readings do not confirm individual disease pathology. If experiencing acute chest distress or shortness of breath, consult a certified physician immediately.
          </div>
        </div>
      </div>

      {/* Critical Safety Notice: Mask Limitations & CO Dangers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-3xl bg-rose-50/80 border border-rose-200">
          <div className="flex items-center gap-2 text-rose-900 font-extrabold text-sm mb-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            Crucial: Respirator Mask Limitations
          </div>
          <p className="text-xs text-rose-800 leading-relaxed">
            Standard N95, KN95, and surgical masks filter <b>solid and liquid particulates (PM2.5, PM10)</b>. They provide <b>ZERO protection</b> against toxic gaseous pollutants such as Carbon Monoxide (CO), Sulfur Dioxide (SO2), or Ozone (O3). Only gas-adsorption respirators with certified activated carbon/chemical sorbents can reduce gaseous exposure.
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-amber-50/80 border border-amber-200">
          <div className="flex items-center gap-2 text-amber-900 font-extrabold text-sm mb-2">
            <Flame className="w-4 h-4 text-amber-600" />
            Emergency Protocol: Carbon Monoxide (CO)
          </div>
          <p className="text-xs text-amber-800 leading-relaxed">
            Carbon Monoxide is an odorless, colorless, lethal gas. If you experience sudden unexplained dizziness, nausea, throbbing temporal headaches, or confusion near generators, heaters, or indoor fires, immediately evacuate all occupants to open outdoor air and call emergency medical services.
          </p>
        </div>
      </div>

      {/* Pollutant Tabs and Deep Explanations */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
        <h2 className="text-base font-extrabold text-slate-900 mb-4">Detailed Pollutant Health Dossiers</h2>

        {/* Horizontal Navigation Pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 border-b border-slate-100">
          {pollutantHealthData.map((item, idx) => (
            <button
              key={idx}
              onClick={() => setActiveTab(idx)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                activeTab === idx
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {item.pollutant.split(' ')[0]}
            </button>
          ))}
        </div>

        {/* Active Pollutant Dossier Content */}
        {pollutantHealthData[activeTab] && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-slate-900">{pollutantHealthData[activeTab].pollutant}</h3>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 self-start">
                Safe Guideline: {pollutantHealthData[activeTab].standard}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Major Environmental Sources</span>
                <p className="text-xs text-slate-700 font-medium leading-relaxed mt-1">
                  {pollutantHealthData[activeTab].sources}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700">Established Physiological Health Effects</span>
                <p className="text-xs text-slate-700 font-medium leading-relaxed mt-1">
                  {pollutantHealthData[activeTab].effects}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">High-Risk Vulnerable Demographics</span>
                <p className="text-xs text-slate-700 font-medium leading-relaxed mt-1">
                  {pollutantHealthData[activeTab].vulnerable}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-teal-50/50 border border-teal-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800">Actionable Protective Measures</span>
                <p className="text-xs text-slate-700 font-medium leading-relaxed mt-1">
                  {pollutantHealthData[activeTab].precautions}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
