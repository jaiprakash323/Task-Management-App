import React from 'react';
import { Sun, Cloud, CloudRain, CloudSun, CloudSnow, Zap, Wind, Droplets, MapPin } from 'lucide-react';

export const WeatherBadge = ({ weather, location, compact = false }) => {
  if (!weather && !location) return null;

  const getWeatherIcon = (main, description) => {
    const desc = (description || '').toLowerCase();
    const m = (main || '').toLowerCase();

    if (desc.includes('rain') || m.includes('rain')) {
      return <CloudRain className="w-4 h-4 text-blue-400" />;
    }
    if (desc.includes('thunder') || m.includes('thunder')) {
      return <Zap className="w-4 h-4 text-amber-400" />;
    }
    if (desc.includes('snow') || m.includes('snow')) {
      return <CloudSnow className="w-4 h-4 text-sky-200" />;
    }
    if (desc.includes('few clouds') || desc.includes('partly')) {
      return <CloudSun className="w-4 h-4 text-amber-300" />;
    }
    if (desc.includes('cloud') || m.includes('clouds')) {
      return <Cloud className="w-4 h-4 text-slate-300" />;
    }
    return <Sun className="w-4 h-4 text-amber-400" />;
  };

  if (!weather) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-slate-400">
        <MapPin className="w-3.5 h-3.5 text-indigo-400" />
        <span>{location}</span>
      </div>
    );
  }

  if (compact) {
    return (
      <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-gradient-to-r from-sky-950/60 to-indigo-950/60 border border-sky-500/20 text-xs text-sky-200 shadow-sm">
        {getWeatherIcon(weather.main, weather.description)}
        <span className="font-semibold text-slate-100">{weather.temp}°C</span>
        <span className="text-sky-300/80 text-[11px] capitalize truncate max-w-[110px]">
          {weather.description}
        </span>
      </div>
    );
  }

  return (
    <div className="p-3 rounded-xl bg-gradient-to-br from-slate-900/90 via-sky-950/30 to-indigo-950/40 border border-sky-500/20 shadow-md">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
          <MapPin className="w-3.5 h-3.5 text-indigo-400" />
          <span>{weather.city || location}</span>
          {weather.country && <span className="text-slate-500 text-[10px]">({weather.country})</span>}
        </div>
        <div className="flex items-center gap-1">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-[10px] text-slate-400 font-medium">Live</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {getWeatherIcon(weather.main, weather.description)}
          <span className="text-xl font-extrabold text-white tracking-tight">{weather.temp}°C</span>
        </div>
        <span className="text-xs text-sky-200 capitalize font-medium">{weather.description}</span>
      </div>

      {(weather.humidity || weather.windSpeed) && (
        <div className="mt-2 pt-2 border-t border-slate-800/60 flex items-center gap-3 text-[11px] text-slate-400">
          {weather.humidity !== undefined && (
            <div className="flex items-center gap-1">
              <Droplets className="w-3 h-3 text-sky-400" />
              <span>{weather.humidity}% Humidity</span>
            </div>
          )}
          {weather.windSpeed !== undefined && (
            <div className="flex items-center gap-1">
              <Wind className="w-3 h-3 text-indigo-400" />
              <span>{weather.windSpeed} m/s</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
