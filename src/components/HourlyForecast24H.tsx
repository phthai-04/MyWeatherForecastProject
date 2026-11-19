import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, Droplets, Umbrella, Wind } from 'lucide-react';
import { HourlyForecastItem, TempUnit } from '../types/weather';
import { formatHour, formatTemp, getWeatherCondition } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecast24HProps {
  hourly: HourlyForecastItem[];
  unit: TempUnit;
}

export const HourlyForecast24H: React.FC<HourlyForecast24HProps> = ({ hourly, unit }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selectedHour, setSelectedHour] = useState<HourlyForecastItem | null>(null);

  const activeHour = selectedHour || hourly[0];

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const offset = direction === 'left' ? -280 : 280;
      scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  if (!hourly || hourly.length === 0) return null;

  return (
    <div id="section-hourly" className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-xs space-y-4 transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-sky-500" />
            Dự báo thời tiết 24 giờ
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Diễn biến nhiệt độ, khả năng mưa và sức gió chi tiết từng giờ
          </p>
        </div>

        {/* Scroll Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => scroll('left')}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            title="Cuộn sang trái"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            title="Cuộn sang phải"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Hourly Cards Container */}
      <div
        ref={scrollRef}
        className="flex items-stretch gap-2.5 overflow-x-auto pb-2.5 pt-1 scroll-smooth snap-x select-none"
      >
        {hourly.map((item, idx) => {
          const isSelected = activeHour && activeHour.time === item.time;
          const isNow = idx === 0;
          const isDay = item.uv_index > 0 || (new Date(item.time).getHours() >= 6 && new Date(item.time).getHours() < 18) ? 1 : 0;
          const cond = getWeatherCondition(item.weather_code, isDay);

          return (
            <button
              key={item.time}
              onClick={() => setSelectedHour(item)}
              className={`flex-none w-24 sm:w-28 p-3 rounded-xl border text-center transition-all cursor-pointer snap-start flex flex-col justify-between ${
                isSelected
                  ? 'border-sky-500 bg-sky-500/10 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/40 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              {/* Hour Label */}
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 font-mono tabular-nums">
                {isNow ? 'Bây giờ' : formatHour(item.time)}
              </div>

              {/* Weather Icon */}
              <div className="my-2 flex justify-center">
                <WeatherIcon code={item.weather_code} isDay={isDay} className="w-7 h-7" />
              </div>

              {/* Temperature */}
              <div className="text-base sm:text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {formatTemp(item.temperature, unit)}
              </div>

              {/* Rain Probability */}
              <div className="mt-2 pt-2 border-t border-slate-200/50 dark:border-slate-800/50 flex flex-col items-center gap-0.5">
                <div className="flex items-center gap-1 text-[11px] font-medium text-sky-600 dark:text-sky-400 font-mono tabular-nums">
                  <Umbrella className="w-3 h-3" />
                  {item.precipitation_probability}%
                </div>
                {item.precipitation > 0 && (
                  <span className="text-[10px] text-slate-400 font-mono tabular-nums">
                    {item.precipitation} mm
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Hour Detailed Inspector */}
      {activeHour && (
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800/70 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="font-semibold text-slate-900 dark:text-white font-mono tabular-nums text-sm">
              Khung giờ {formatHour(activeHour.time)}
            </div>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span className="text-slate-600 dark:text-slate-300">
              {getWeatherCondition(activeHour.weather_code, 1).label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-slate-600 dark:text-slate-300 font-medium">
            <span className="flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 text-cyan-500" />
              Độ ẩm: <strong className="text-slate-900 dark:text-white font-mono tabular-nums">{activeHour.relative_humidity}%</strong>
            </span>
            <span className="flex items-center gap-1">
              <Wind className="w-3.5 h-3.5 text-sky-500" />
              Gió: <strong className="text-slate-900 dark:text-white font-mono tabular-nums">{activeHour.wind_speed} km/h</strong>
            </span>
            <span className="flex items-center gap-1">
              <Umbrella className="w-3.5 h-3.5 text-blue-500" />
              Xác suất mưa: <strong className="text-slate-900 dark:text-white font-mono tabular-nums">{activeHour.precipitation_probability}%</strong>
            </span>
            <span>
              Áp suất: <strong className="text-slate-900 dark:text-white font-mono tabular-nums">{activeHour.pressure} hPa</strong>
            </span>
            <span>
              Chỉ số UV: <strong className="text-slate-900 dark:text-white font-mono tabular-nums">{activeHour.uv_index}</strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
