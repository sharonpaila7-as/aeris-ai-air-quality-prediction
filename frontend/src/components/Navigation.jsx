import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Home, 
  Map,
  TrendingUp, 
  Sliders, 
  HeartPulse, 
  CheckCircle2, 
  Compass, 
  Info,
  Wind
} from 'lucide-react';

const navItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/map', label: 'Map', icon: Map },
  { path: '/forecast', label: 'Forecast', icon: TrendingUp },
  { path: '/simulator', label: 'Simulator', icon: Sliders },
  { path: '/health', label: 'Health', icon: HeartPulse },
  { path: '/action-center', label: 'Action Center', icon: CheckCircle2 },
  { path: '/explore', label: 'Explore', icon: Compass },
  { path: '/more', label: 'More', icon: Info },
];

export default function Navigation() {
  return (
    <>
      {/* Desktop Top Header / Navigation */}
      <header className="hidden md:flex items-center justify-between px-8 py-3.5 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 sticky top-0 z-50 shadow-xs">
        <div className="flex items-center gap-3">
          {/* Logo Badge: Vibrant Cyan/Sky Glow */}
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-600 via-sky-500 to-teal-400 flex items-center justify-center text-white shadow-md shadow-cyan-600/20">
            <Wind className="w-5 h-5 animate-pulse text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight text-slate-900">AERIS <span className="text-cyan-600">AI</span></span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200/60">India AQI</span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium leading-none mt-0.5">XKDR Deep Learning Intelligence</p>
          </div>
        </div>

        <nav className="flex items-center gap-1 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/70 backdrop-blur-md">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-white text-cyan-800 shadow-xs border border-slate-200 font-extrabold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-2xl border-t border-slate-200 px-2 py-2 flex justify-around items-center z-50 shadow-lg">
        {navItems.slice(0, 6).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-150 ${
                  isActive ? 'text-cyan-700 font-bold scale-105' : 'text-slate-400 hover:text-slate-600'
                }`
              }
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] tracking-tight">{item.label}</span>
            </NavLink>
          );
        })}
        {/* Mobile "More" Tab */}
        <NavLink
          to="/more"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-150 ${
              isActive ? 'text-cyan-700 font-bold scale-105' : 'text-slate-400 hover:text-slate-600'
            }`
          }
        >
          <Info className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight">More</span>
        </NavLink>
      </nav>
    </>
  );
}
