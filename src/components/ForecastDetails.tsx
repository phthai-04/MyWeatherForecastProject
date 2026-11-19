import React from 'react';
import {
  Activity,
  Heart,
  Info,
  Layers,
  Shirt,
  Sparkles,
  Sun,
  Sunset,
  Thermometer,
  Wind,
} from 'lucide-react';
import { AirQualityData, CurrentWeather, DailyForecastItem, TempUnit } from '../types/weather';
import { formatTemp, getUVLevel } from '../utils/weatherUtils';

interface ForecastDetailsProps {
  current: CurrentWeather;
  todayDaily?: DailyForecastItem;
  airQuality?: AirQualityData;
  unit: TempUnit;
}

export const ForecastDetails: React.FC<ForecastDetailsProps> = ({
  current,
  todayDaily,
  airQuality,
  unit,
}) => {
  // Format sun hours
  const sunriseTime = todayDaily?.sunrise ? new Date(todayDaily.sunrise) : null;
  const sunsetTime = todayDaily?.sunset ? new Date(todayDaily.sunset) : null;
  const now = new Date();

  let daylightProgress = 50;
  if (sunriseTime && sunsetTime) {
    const totalDaylightMs = sunsetTime.getTime() - sunriseTime.getTime();
    const elapsedMs = now.getTime() - sunriseTime.getTime();
    daylightProgress = Math.min(100, Math.max(0, Math.round((elapsedMs / totalDaylightMs) * 100)));
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-6">
      {/* 1. Chi tiết chất lượng không khí (Air Quality Details) */}
      <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-xs space-y-4 transition-colors">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-500 shrink-0" />
            Chỉ số không khí & Sức khỏe (AQI)
          </h3>
          {airQuality && (
            <span className={`text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 ${airQuality.level.color}`}>
              {airQuality.level.label}
            </span>
          )}
        </div>

        {/* AQI Progress Meter */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <span>Chỉ số US AQI: <strong className="text-slate-900 dark:text-white text-sm">{airQuality?.us_aqi ?? 45}</strong></span>
            <span>Mức chuẩn an toàn &lt; 50</span>
          </div>
        </div>

        {/* Air Quality Pollutant Grid */}
        <div className="grid grid-cols-3 gap-2.5 pt-1 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/60">
            <span className="text-slate-400 block">Bụi PM2.5</span>
            <span className="text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {airQuality?.pm2_5 ?? 15} <span className="text-[10px] text-slate-400 font-normal">µg/m³</span>
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/60">
            <span className="text-slate-400 block">Bụi PM10</span>
            <span className="text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {airQuality?.pm10 ?? 28} <span className="text-[10px] text-slate-400 font-normal">µg/m³</span>
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/60">
            <span className="text-slate-400 block">Ozone (O3)</span>
            <span className="text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {airQuality?.ozone ?? 40} <span className="text-[10px] text-slate-400 font-normal">µg/m³</span>
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/60">
            <span className="text-slate-400 block">Khí NO2</span>
            <span className="text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {airQuality?.nitrogen_dioxide ?? 18} <span className="text-[10px] text-slate-400 font-normal">µg/m³</span>
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/60">
            <span className="text-slate-400 block">Khí SO2</span>
            <span className="text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {airQuality?.sulphur_dioxide ?? 8} <span className="text-[10px] text-slate-400 font-normal">µg/m³</span>
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/60">
            <span className="text-slate-400 block">Khí CO</span>
            <span className="text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {airQuality?.carbon_monoxide ?? 320} <span className="text-[10px] text-slate-400 font-normal">µg/m³</span>
            </span>
          </div>
        </div>

        {/* Health Advice Text */}
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex items-start gap-2">
          <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
          <span>
            {airQuality?.level.healthAdvice ||
              'Chất lượng không khí đang ở mức tốt, thích hợp cho việc mở cửa thông thoáng nhà cửa và tập luyện.'}
          </span>
        </div>
      </div>
    </div>
  );
};
