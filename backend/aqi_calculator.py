"""
Indian National Air Quality Index (NAQI) Standard Calculator
Reference: Central Pollution Control Board (CPCB) India NAQI Breakpoint Guidelines.
"""

# Sub-index breakpoints [B_Lo, B_Hi, I_Lo, I_Hi] for 24-hr averages (or 8-hr for CO, O3)
# Concentrations in µg/m³ except CO which is in mg/m³
AQI_BREAKPOINTS = {
    "PM2.5": [
        (0, 30, 0, 50),
        (30, 60, 51, 100),
        (60, 90, 101, 200),
        (90, 120, 201, 300),
        (120, 250, 301, 400),
        (250, 500, 401, 500)
    ],
    "PM10": [
        (0, 50, 0, 50),
        (50, 100, 51, 100),
        (100, 250, 101, 200),
        (250, 350, 201, 300),
        (350, 430, 301, 400),
        (430, 600, 401, 500)
    ],
    "NO2": [
        (0, 40, 0, 50),
        (40, 80, 51, 100),
        (80, 180, 101, 200),
        (180, 280, 201, 300),
        (280, 400, 301, 400),
        (400, 600, 401, 500)
    ],
    "SO2": [
        (0, 40, 0, 50),
        (40, 80, 51, 100),
        (80, 380, 101, 200),
        (380, 800, 201, 300),
        (800, 1600, 301, 400),
        (1600, 2500, 401, 500)
    ],
    "CO": [
        (0, 1.0, 0, 50),
        (1.0, 2.0, 51, 100),
        (2.0, 10.0, 101, 200),
        (10.0, 17.0, 201, 300),
        (17.0, 34.0, 301, 400),
        (34.0, 50.0, 401, 500)
    ],
    "Ozone": [
        (0, 50, 0, 50),
        (50, 100, 51, 100),
        (100, 168, 101, 200),
        (168, 208, 201, 300),
        (208, 748, 301, 400),
        (748, 1000, 401, 500)
    ],
    "NH3": [
        (0, 200, 0, 50),
        (200, 400, 51, 100),
        (400, 800, 101, 200),
        (800, 1200, 201, 300),
        (1200, 1800, 301, 400),
        (1800, 2500, 401, 500)
    ]
}

def calculate_sub_index(pollutant: str, conc: float):
    if conc is None or conc < 0:
        return None
    
    # Handle CO mg/m³ conversion if conc given in µg/m³
    if pollutant == "CO" and conc > 50:
        conc = conc / 1000.0

    if pollutant not in AQI_BREAKPOINTS:
        return None

    breakpoints = AQI_BREAKPOINTS[pollutant]
    for b_lo, b_hi, i_lo, i_hi in breakpoints:
        if b_lo <= conc <= b_hi:
            # Linear interpolation formula:
            # I = I_Lo + [(I_Hi - I_Lo)/(B_Hi - B_Lo)] * (C - B_Lo)
            sub_index = i_lo + ((i_hi - i_lo) / (b_hi - b_lo)) * (conc - b_lo)
            return round(sub_index)

    # Beyond upper breakpoint
    if conc > breakpoints[-1][1]:
        return 500
    return 0

def get_aqi_category(aqi_val: int):
    if aqi_val <= 50:
        return {"category": "Good", "color": "#10b981", "desc": "Air quality is satisfactory and poses little or no risk."}
    elif aqi_val <= 100:
        return {"category": "Satisfactory", "color": "#84cc16", "desc": "Minor breathing discomfort to sensitive people."}
    elif aqi_val <= 200:
        return {"category": "Moderate", "color": "#eab308", "desc": "Breathing discomfort to the people with lungs, asthma and heart diseases."}
    elif aqi_val <= 300:
        return {"category": "Poor", "color": "#f97316", "desc": "Breathing discomfort to most people on prolonged exposure."}
    elif aqi_val <= 400:
        return {"category": "Very Poor", "color": "#ef4444", "desc": "Respiratory illness on prolonged exposure."}
    else:
        return {"category": "Severe", "color": "#881337", "desc": "Affects healthy people and seriously impacts those with existing diseases."}

def calculate_overall_aqi(pollutants_dict: dict):
    """
    CPCB Indian NAQI Standard:
    Overall AQI = Max of sub-indices, provided either PM2.5 or PM10 is among the measured pollutants
    and at least 3 pollutants are measured (or standard fallback if fewer available).
    """
    sub_indices = {}
    for pol, conc in pollutants_dict.items():
        if conc is not None:
            sub = calculate_sub_index(pol, float(conc))
            if sub is not None:
                sub_indices[pol] = sub

    if not sub_indices:
        return None, None, {}

    prominent_pollutant = max(sub_indices, key=sub_indices.get)
    overall_aqi = sub_indices[prominent_pollutant]
    cat_info = get_aqi_category(overall_aqi)

    return overall_aqi, prominent_pollutant, sub_indices
