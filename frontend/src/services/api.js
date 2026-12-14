/**
 * AERIS AI API Client Service
 */

export async function fetchHealth() {
  const res = await fetch('/api/health');
  return res.json();
}

export async function fetchEvaluation() {
  const res = await fetch('/api/evaluation');
  return res.json();
}

export async function searchStations(query = '', state = '', city = '', limit = 100) {
  const params = new URLSearchParams();
  if (query) params.append('query', query);
  if (state) params.append('state', state);
  if (city) params.append('city', city);
  params.append('limit', limit);

  const res = await fetch(`/api/stations?${params.toString()}`);
  return res.json();
}

export async function fetchStatesCities() {
  const res = await fetch('/api/states-cities');
  return res.json();
}

export async function fetchStationLatest(stationId) {
  const res = await fetch(`/api/station/${stationId}/latest`);
  if (!res.ok) throw new Error('Station data unavailable');
  return res.json();
}

export async function fetchStationForecast(stationId) {
  const res = await fetch(`/api/forecast/${stationId}`);
  if (!res.ok) throw new Error('Forecast calculation unavailable');
  return res.json();
}

export async function lookupLocationCoords(lat, lon) {
  const res = await fetch(`/api/location/lookup?lat=${lat}&lon=${lon}`);
  if (!res.ok) throw new Error('Location spatial lookup failed');
  return res.json();
}

export async function runSimulation(stationId, reductions, baselinePollutants = null) {
  const res = await fetch('/api/simulator/simulate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      station_id: stationId,
      reductions,
      baseline_pollutants: baselinePollutants
    })
  });
  if (!res.ok) throw new Error('Simulation failed');
  return res.json();
}
