import React from 'react';
import {
  Compass,
  Droplets,
  Eye,
  Gauge,
  ShieldAlert,
  Sun,
  Wind,
} from 'lucide-react';
import { AirQualityData, CurrentWeather, DailyForecastItem } from '../types/weather';
import { getUVLevel, getWindDirection } from '../utils/weatherUtils';

interface QuickStatsGridProps {
  current: CurrentWeather;
  todayDaily?: DailyForecastItem;
  airQuality?: AirQualityData;
}

export const QuickStatsGrid: React.FC<QuickStatsGridProps> = ({
  current,
  todayDaily,
  airQuality,
}) => {
  const uvInfo = getUVLevel(current.uv_index ?? 3);
  const windDir = getWindDirection(current.wind_direction);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
      {/* 1. Chỉ số UV */}
      <div className="p-3 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 transition-colors flex flex-col justify-between gap-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 truncate">
            <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 shrink-0" />
            <span className="truncate">Chỉ số tia UV</span>
          </span>
          <span className={`font-semibold shrink-0 ${uvInfo.color}`}>
            {uvInfo.level}
          </span>
        </div>
        <div className="flex items-baseline gap-1.5 sm:gap-2">
          <span className="text-xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {current.uv_index ?? 3}
          </span>
          <span className="text-[11px] sm:text-xs text-slate-400">/ 11+</span>
        </div>
        <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-snug line-clamp-2">
          {current.is_day === 0
            ? `Hiện tại là ban đêm (UV = 0). Cực đại ban ngày đạt mức ${todayDaily?.uv_index_max ?? 6} (${getUVLevel(todayDaily?.uv_index_max ?? 6).level}).`
            : uvInfo.advice}
        </p>
      </div>

      {/* 2. Gió & Hướng gió */}
      <div className="p-3 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 transition-colors flex flex-col justify-between gap-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 truncate">
            <Wind className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-500 shrink-0" />
            <span className="truncate">Gió & Hướng</span>
          </span>
          <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
            {windDir.short} ({current.wind_direction}°)
          </span>
        </div>
        <div className="flex items-baseline gap-1.5 sm:gap-2">
          <span className="text-xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {current.wind_speed}
          </span>
          <span className="text-[11px] sm:text-xs text-slate-400">km/h</span>
        </div>
        <div className="flex items-center justify-between gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-snug">
          <span>Gió giật: <strong className="text-slate-700 dark:text-slate-200 font-mono tabular-nums">{current.wind_gusts} km/h</strong></span>
          <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 shrink-0" style={{ transform: `rotate(${current.wind_direction}deg)` }} />
        </div>
      </div>

      {/* 3. Độ ẩm & Điểm sương */}
      <div className="p-3 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 transition-colors flex flex-col justify-between gap-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 truncate">
            <Droplets className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-500 shrink-0" />
            <span className="truncate">Độ ẩm không khí</span>
          </span>
          <span className="text-slate-400 shrink-0">
            Điểm sương {current.dew_point ?? 21}°C
          </span>
        </div>
        <div className="flex items-baseline gap-1.5 sm:gap-2">
          <span className="text-xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {current.relative_humidity}%
          </span>
        </div>
        <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-snug">
          {current.relative_humidity > 70
            ? 'Độ ẩm cao, có cảm giác nồm ẩm dính'
            : current.relative_humidity < 40
            ? 'Không khí khô hanh'
            : 'Độ ẩm cân bằng, dễ chịu'}
        </p>
      </div>

      {/* 4. Chất lượng không khí AQI */}
      <div className="p-3 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 transition-colors flex flex-col justify-between gap-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 truncate">
            <ShieldAlert className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
            <span className="truncate">Chất lượng khí AQI</span>
          </span>
          {airQuality && (
            <span className={`font-semibold shrink-0 ${airQuality.level.color}`}>
              {airQuality.level.label}
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-1.5 sm:gap-2">
          <span className="text-xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {airQuality?.us_aqi ?? 48}
          </span>
          <span className="text-[11px] sm:text-xs text-slate-400">AQI (US)</span>
        </div>
        <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-snug line-clamp-2 sm:truncate">
          PM2.5: <strong className="text-slate-700 dark:text-slate-200 font-mono tabular-nums">{airQuality?.pm2_5 ?? 15} µg/m³</strong>
          {airQuality ? ` · ${airQuality.level.description.slice(0, 32)}...` : ' · Mức an toàn'}
        </p>
      </div>

      {/* 5. Áp suất khí quyển */}
      <div className="p-3 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 transition-colors flex flex-col justify-between gap-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 truncate">
            <Gauge className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-500 shrink-0" />
            <span className="truncate">Áp suất khí quyển</span>
          </span>
          <span className="text-slate-400 shrink-0">Chuẩn 1013</span>
        </div>
        <div className="flex items-baseline gap-1.5 sm:gap-2">
          <span className="text-xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {current.pressure}
          </span>
          <span className="text-[11px] sm:text-xs text-slate-400">hPa</span>
        </div>
        <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-snug">
          {current.pressure >= 1013 ? 'Áp cao, thời tiết ổn định' : 'Áp thấp, dễ chuyển mây mưa'}
        </p>
      </div>

      {/* 6. Tầm nhìn xa */}
      <div className="p-3 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 transition-colors flex flex-col justify-between gap-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 truncate">
            <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teal-500 shrink-0" />
            <span className="truncate">Tầm nhìn xa</span>
          </span>
          <span className="text-slate-400 shrink-0">Độ mây: {current.cloud_cover}%</span>
        </div>
        <div className="flex items-baseline gap-1.5 sm:gap-2">
          <span className="text-xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {current.visibility ?? 10}
          </span>
          <span className="text-[11px] sm:text-xs text-slate-400">km</span>
        </div>
        <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-snug">
          {(current.visibility ?? 10) >= 10 ? 'Rõ ràng, tầm nhìn thông thoáng' : 'Có sương mù nhẹ hoặc mờ sương'}
        </p>
      </div>
    </div>
  );
};
