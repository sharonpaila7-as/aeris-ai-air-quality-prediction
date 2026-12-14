import React, { useState, useEffect } from 'react';
import { fetchHealth, fetchEvaluation } from '../services/api';
import { 
  Info, 
  BrainCircuit, 
  Database, 
  ShieldCheck, 
  FileText, 
  Sliders, 
  HelpCircle,
  ExternalLink,
  Cpu,
  Layers,
  Sparkles
} from 'lucide-react';

export default function More() {
  const [healthInfo, setHealthInfo] = useState(null);
  const [evalData, setEvalData] = useState(null);

  useEffect(() => {
    fetchHealth().then(setHealthInfo).catch(console.error);
    fetchEvaluation().then(setEvalData).catch(console.error);
  }, []);

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <Info className="w-6 h-6 text-teal-600" />
          <h1 className="text-xl font-extrabold text-slate-900">Technical Intelligence & Transparency</h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Detailed data provenance, model architecture schemas, evaluation benchmarks, and system limitations.
        </p>
      </div>

      {/* Model Architecture & Training Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* TCN Architecture Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <BrainCircuit className="w-5 h-5 text-teal-600" />
              <h3 className="font-extrabold text-slate-900 text-base">Temporal Convolutional Network (TCN)</h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Designed for sequence modeling with dilated causal convolutions and exponential receptive fields.
            </p>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="font-bold text-slate-900">Causality & Zero Leakage: </span>
                Custom <code>Chomp1d</code> layers strip trailing padded elements, strictly ensuring outputs at time <code>t</code> depend exclusively on past observations <code>≤ t</code>.
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="font-bold text-slate-900">Dilated Convolutions: </span>
                Stack with dilation factors <code>d ∈ [1, 2, 4]</code> covers a 24-hour receptive field without vanishing/exploding gradient bottlenecks common to standard RNNs.
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="font-bold text-slate-900">Residual Stabilization: </span>
                1D residual skip connections with weight normalization enable smooth backpropagation during autoregressive training.
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Trained Sequence Window: <b>24 Hours</b></span>
            <span>Target: <b>Hourly PM2.5 & Pollutants</b></span>
          </div>
        </div>

        {/* BNN Uncertainty Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              <h3 className="font-extrabold text-slate-900 text-base">Bayesian Neural Network (BNN)</h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Monte Carlo Dropout network producing rigorous predictive intervals across epistemic & aleatoric channels.
            </p>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="font-bold text-slate-900">Epistemic Uncertainty: </span>
                Captured via 30 Monte Carlo dropout passes at inference time, measuring the model's confidence in unseen atmospheric conditions.
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="font-bold text-slate-900">Aleatoric Uncertainty: </span>
                Predicted directly via heteroscedastic log-variance head trained with Gaussian Negative Log-Likelihood (NLL) loss.
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="font-bold text-slate-900">Confidence Intervals: </span>
                Reported as combined 95% confidence bands (±1.96σ) for full consumer transparency.
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>MC Sampling Passes: <b>30 Forward Passes</b></span>
            <span>Uncertainty: <b>Heteroscedastic Gaussian</b></span>
          </div>
        </div>
      </div>

      {/* Actual Training & Validation Benchmarks */}
      {evalData && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Verified Model Evaluation Report</h3>
              <p className="text-xs text-slate-500">Honest performance metrics computed on genuine XKDR holdout test data</p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Holdout Test Set Evaluated
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Mean Absolute Error (MAE)</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{evalData.evaluation_metrics?.MAE}</div>
              <span className="text-[10px] text-slate-500">{evalData.evaluation_metrics?.unit}</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Root Mean Squared Error (RMSE)</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{evalData.evaluation_metrics?.RMSE}</div>
              <span className="text-[10px] text-slate-500">{evalData.evaluation_metrics?.unit}</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">R² Coefficient of Determination</span>
              <div className="text-2xl font-black text-emerald-700 mt-1">{evalData.evaluation_metrics?.R2_Score}</div>
              <span className="text-[10px] text-slate-500">Correlation goodness of fit</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Input Feature Dimensions</span>
              <div className="text-2xl font-black text-teal-700 mt-1">{evalData.input_features_count}</div>
              <span className="text-[10px] text-slate-500">Engineered temporal features</span>
            </div>
          </div>
        </div>
      )}

      {/* Data Quality & System Limitations Notice */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-extrabold text-slate-900 text-base">Data Provenance, Quality & Limitations</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="font-bold text-slate-800 text-sm block mb-1">XKDR Open Repository</span>
            Primary data is pulled via the official XKDR air quality platform, indexing continuous ambient air quality monitoring stations (CAAQM) operated under CPCB and State Pollution Control Boards.
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="font-bold text-slate-800 text-sm block mb-1">Missing Sensor Handling</span>
            Real-world sensors encounter calibration maintenance, zero-drift, and power outages. Missing values are filled strictly using medians derived exclusively from training sets to ensure zero test contamination.
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="font-bold text-slate-800 text-sm block mb-1">Geographic Generalization</span>
            For regions without continuous ground stations, spatial estimates rely on inverse distance weighting of nearest sensors. AERIS AI never invents sensor coordinates or falsifies live telemetry.
          </div>
        </div>
      </div>
    </div>
  );
}
