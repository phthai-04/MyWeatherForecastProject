import React from 'react';
import { ArrowDown, ArrowUp, Calendar, Clock, MapPin, Sparkles } from 'lucide-react';
import { CurrentWeather, DailyForecastItem, GeoLocation, TempUnit } from '../types/weather';
import { formatShortDate, formatTemp, formatVietnameseDay, getWeatherCondition } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherHeroProps {
  current: CurrentWeather;
  todayDaily?: DailyForecastItem;
  location: GeoLocation;
  unit: TempUnit;
  lastUpdated: string;
}

export const CurrentWeatherHero: React.FC<CurrentWeatherHeroProps> = ({
  current,
  todayDaily,
  location,
  unit,
  lastUpdated,
}) => {
  const cond = getWeatherCondition(current.weather_code, current.is_day);
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const dayName = formatVietnameseDay(dateStr);
  const formattedDate = formatShortDate(dateStr);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-sm p-6 sm:p-8 transition-colors">
      {/* Ambient background glow based on weather condition */}
      <div
        className={`absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-40 dark:opacity-25 ${
          current.is_day ? cond.bgGradientDay : cond.bgGradientNight
        }`}
      />

      <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        {/* Left Column: Location & Main Temp */}
        <div className="space-y-4 max-w-xl">
          {/* Location & Time Metadata (Unboxed text with dots) */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
              <MapPin className="w-3.5 h-3.5 text-sky-500" />
              {location.name}
              {location.admin1 && location.admin1 !== location.name && `, ${location.admin1}`}
            </span>
            <span aria-hidden="true">·</span>
            <span>{location.country || 'Việt Nam'}</span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-slate-400" />
              {dayName}, {formattedDate}
            </span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1 font-mono tabular-nums">
              <Clock className="w-3 h-3 text-slate-400" />
              Cập nhật {lastUpdated}
            </span>
          </div>

          {/* Temperature & Weather Condition */}
          <div className="flex items-baseline gap-4 sm:gap-6">
            <div className="text-6xl sm:text-7xl lg:text-8xl font-black tracking-tighter text-slate-900 dark:text-white font-mono tabular-nums">
              {formatTemp(current.temperature, unit)}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                <WeatherIcon code={current.weather_code} isDay={current.is_day} className="w-6 h-6 shrink-0" />
                <span>{cond.label}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {cond.description}
              </p>
            </div>
          </div>

          {/* High / Low & Apparent Temp */}
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium pt-1">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Cảm giác như:</span>
              <span className="font-semibold text-slate-900 dark:text-white font-mono tabular-nums">
                {formatTemp(current.apparent_temperature, unit)}
              </span>
            </div>

            {todayDaily && (
              <>
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">|</span>
                <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <ArrowDown className="w-3.5 h-3.5" />
                  <span className="text-xs text-slate-400">Thấp nhất:</span>
                  <span className="font-semibold font-mono tabular-nums">
                    {formatTemp(todayDaily.temperature_min, unit)}
                  </span>
                </div>

                <div className="flex items-center gap-1 text-rose-500 dark:text-rose-400">
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span className="text-xs text-slate-400">Cao nhất:</span>
                  <span className="font-semibold font-mono tabular-nums">
                    {formatTemp(todayDaily.temperature_max, unit)}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Column: Quick Weather Summary Banner */}
        <div className="w-full lg:w-auto min-w-[280px] p-4 sm:p-5 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950/60 backdrop-blur-xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-600 dark:text-sky-400 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Đánh giá thời tiết hiện tại
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-600 dark:text-slate-300">Khả năng mưa:</span>
              <p className="font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums text-sm">
                {todayDaily ? `${todayDaily.precipitation_probability_max}%` : `${Math.round(current.precipitation * 100)}%`}
              </p>
            </div>
            <div>
              <span className="text-slate-600 dark:text-slate-300">Lượng mưa hôm nay:</span>
              <p className="font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums text-sm">
                {todayDaily ? `${todayDaily.precipitation_sum} mm` : `${current.rain} mm`}
              </p>
            </div>
            <div>
              <span className="text-slate-600 dark:text-slate-300">Tốc độ gió:</span>
              <p className="font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums text-sm">
                {current.wind_speed} km/h
              </p>
            </div>
            <div>
              <span className="text-slate-600 dark:text-slate-300">Độ ẩm:</span>
              <p className="font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums text-sm">
                {current.relative_humidity}%
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {current.relative_humidity > 80 && current.precipitation > 0
              ? 'Thời tiết ẩm ướt kèm mưa. Khuyến cáo mang theo ô dù hoặc áo mưa khi ra ngoài.'
              : current.uv_index && current.uv_index >= 6
              ? 'Chỉ số tia cực tím cao. Nên che chắn và bôi kem chống nắng khi di chuyển ngoài trời.'
              : 'Thời tiết thuận lợi cho các hoạt động thể thao ngoài trời và làm việc.'}
          </div>
        </div>
      </div>
    </div>
  );
};
