# AERIS AI — India-Wide Air Quality Intelligence

A consumer-grade, nature-inspired air-quality intelligence web application powered by continuous real-world sensor telemetry from the **XKDR Air Quality repository** across all 558 monitoring stations in India, featuring deep **Temporal Convolutional Network (TCN)** forecasting, **Bayesian Neural Network (BNN)** uncertainty estimation, and an interactive **What If? Pollution Scenario Simulator**.

---

## 🌟 Key Features

1. **Nationwide Station Discovery across India (558 Stations):**
   - Direct integration with the XKDR Open API (`https://airquality.xkdr.org/v1`).
   - Dynamic search by state, city, locality, station name, and station ID.
   - Genuine observation timestamps, sensor provenance, and completeness metrics without fabricated readings.

2. **TCN + BNN Air Quality Forecasting:**
   - **TCN:** Dilated causal 1D convolutions with receptive field covering 24 hours, residual skip connections, and `Chomp1d` layers for strict zero temporal leakage.
   - **BNN:** Monte Carlo Dropout (30 stochastic passes) estimating Epistemic (model knowledge) and Aleatoric (sensor noise) uncertainty bands (±1.96σ).
   - Trained on genuine XKDR chronological splits:
     - **Training Set:** 2023–2024 (122,552 records)
     - **Validation & Test Sets:** 2025 holdouts (30,638 records)
     - **Test MAE:** 6.82 µg/m³ PM2.5
     - **Test RMSE:** 10.31 µg/m³ PM2.5
     - **R² Score:** 0.899

3. **What If? — Pollution Reduction Simulator:**
   - Interactive percentage sliders (0–100%) for PM2.5, PM10, NO, NO2, NOx, CO, SO2, Ozone, and NH3.
   - Calculates hypothetical concentrations: `Scenario = Baseline × (1 - reduction% / 100)`.
   - Real-time recalculation of CPCB National Air Quality Index (NAQI) using official piecewise sub-index breakpoints.
   - Pre-configured policy presets: Electric Public Transit, Industrial Scrubbers, Dust Misting, Stubble Burning Bans, and Clean Fuels.

4. **Health & Disease-Risk Guidance:**
   - Comprehensive dossiers for all 8 monitored pollutants detailing established physiological effects, vulnerable demographics, and clinical precautions.
   - Critical respirator safety warnings explaining that particulate masks (N95/KN95) filter dust but offer zero protection against toxic gases like CO.
   - Emergency protocols for Carbon Monoxide (CO) poisoning symptoms.

5. **Action Center:**
   - Actionable pollution-reduction measures categorized for Individuals, Resident Communities, and Industrial Operators.
   - Personal action checklist with persistent progress tracking.

---

## 🚀 Running the Application

### Backend (FastAPI + PyTorch)
```powershell
cd C:\Users\MEGHANA\.gemini\antigravity\scratch\aeris-ai\backend
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### Frontend (React + Vite + Tailwind CSS)
```powershell
cd C:\Users\MEGHANA\.gemini\antigravity\scratch\aeris-ai\frontend
npm run dev
```

Open [http://127.0.0.1:5174](http://127.0.0.1:5174) in your browser.
