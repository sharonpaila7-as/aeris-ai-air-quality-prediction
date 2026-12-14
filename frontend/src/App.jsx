import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LocationProvider } from './context/LocationContext';
import Navigation from './components/Navigation';
import NatureBackground from './components/NatureBackground';

import Home from './pages/Home';
import MapPage from './pages/MapPage';
import Forecast from './pages/Forecast';
import Simulator from './pages/Simulator';
import Health from './pages/Health';
import ActionCenter from './pages/ActionCenter';
import Explore from './pages/Explore';
import More from './pages/More';

export default function App() {
  return (
    <LocationProvider>
      <BrowserRouter>
        <div className="min-h-screen text-slate-100 flex flex-col font-sans selection:bg-teal-400 selection:text-slate-900 relative">
          {/* Animated Floating Nature Backdrop */}
          <NatureBackground />

          <Navigation />
          <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full pb-24 md:pb-12 relative z-10">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/forecast" element={<Forecast />} />
              <Route path="/simulator" element={<Simulator />} />
              <Route path="/health" element={<Health />} />
              <Route path="/action-center" element={<ActionCenter />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/more" element={<More />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </LocationProvider>
  );
}
