import React, { useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Droplets,
  Sun,
  Sunset,
  Umbrella,
  Wind,
} from 'lucide-react';
import { DailyForecastItem, MonthlyForecastDay, TempUnit } from '../types/weather';
import {
  formatShortDate,
  formatTemp,
  formatVietnameseDay,
  getUVLevel,
  getWeatherCondition,
} from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastTabsProps {
  daily: DailyForecastItem[];
  monthly: MonthlyForecastDay[];
  unit: TempUnit;
}

export const DailyForecastTabs: React.FC<DailyForecastTabsProps> = ({
  daily,
  monthly,
  unit,
}) => {
  const [activeTab, setActiveTab] = useState<'7days' | '30days'>('7days');
  const [expandedDay, setExpandedDay] = useState<string | null>(null);
  const [selectedMonthDay, setSelectedMonthDay] = useState<MonthlyForecastDay | null>(null);

  // Calculate 30-day overview metrics
  const monthlyAvgMax = Math.round(
    monthly.reduce((sum, d) => sum + d.temperature_max, 0) / (monthly.length || 1)
  );
  const monthlyAvgMin = Math.round(
    monthly.reduce((sum, d) => sum + d.temperature_min, 0) / (monthly.length || 1)
  );
  const rainyDaysCount = monthly.filter((d) => d.precipitation_probability > 40).length;
  const sunnyDaysCount = monthly.filter((d) => d.weather_code <= 2).length;

  // Min and max bounds for visual temperature bar in 7 days
  const allMins = daily.slice(0, 7).map((d) => d.temperature_min);
  const allMaxs = daily.slice(0, 7).map((d) => d.temperature_max);
  const globalMin = Math.min(...allMins, 15);
  const globalMax = Math.max(...allMaxs, 35);
  const tempRange = Math.max(globalMax - globalMin, 1);

  return (
    <div id="section-daily" className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-xs space-y-5 transition-colors">
      {/* Header & Segmented Tab Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-sky-500" />
            Dự báo dài hạn (7 ngày & 30 ngày)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Mô hình dự báo số trị và xu hướng khí hậu chu kỳ tháng
          </p>
        </div>

        {/* Functional Segmented Button Filter Controls */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('7days')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === '7days'
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Dự báo 7 ngày
          </button>
          <button
            onClick={() => setActiveTab('30days')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeTab === '30days'
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Xu hướng 30 ngày
          </button>
        </div>
      </div>

      {/* Tab 1: 7-Day Forecast */}
      {activeTab === '7days' && (
        <div className="space-y-2.5">
          {daily.slice(0, 7).map((day, idx) => {
            const isToday = idx === 0;
            const isTomorrow = idx === 1;
            const dayLabel = isToday
              ? 'Hôm nay'
              : isTomorrow
              ? 'Ngày mai'
              : formatVietnameseDay(day.date);
            const dateStr = formatShortDate(day.date);
            const cond = getWeatherCondition(day.weather_code, 1);
            const isExpanded = expandedDay === day.date;
            const uvInfo = getUVLevel(day.uv_index_max);

            // Calculate percentage position for temperature bar
            const leftPct = ((day.temperature_min - globalMin) / tempRange) * 100;
            const widthPct = Math.max(
              ((day.temperature_max - day.temperature_min) / tempRange) * 100,
              12
            );

            return (
              <div
                key={day.date}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/40 overflow-hidden transition-all"
              >
                {/* Main Row */}
                <div
                  onClick={() => setExpandedDay(isExpanded ? null : day.date)}
                  className="px-2.5 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-1 sm:gap-6 cursor-pointer hover:bg-slate-100/60 dark:hover:bg-slate-800/50 transition-colors"
                >
                  {/* Day Name & Date */}
                  <div className="w-[72px] sm:w-36 shrink-0">
                    <div className="text-[13px] sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                      {dayLabel}
                    </div>
                    <div className="text-[11px] sm:text-xs text-slate-400 font-mono tabular-nums">
                      {dateStr}
                    </div>
                  </div>

                  {/* Weather Icon & Condition */}
                  <div className="flex items-center gap-1.5 sm:gap-2.5 sm:w-44 shrink-0">
                    <WeatherIcon code={day.weather_code} isDay={1} className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
                    <span className="hidden sm:inline text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                      {cond.label}
                    </span>
                  </div>

                  {/* Rain Probability */}
                  <div className="flex items-center gap-1 sm:gap-1.5 sm:w-20 text-xs font-medium text-sky-600 dark:text-sky-400 font-mono tabular-nums shrink-0">
                    <Umbrella className="w-3.5 h-3.5 shrink-0" />
                    <span>{day.precipitation_probability_max}%</span>
                  </div>

                  {/* Visual Temperature Bar */}
                  <div className="flex-1 hidden md:flex items-center gap-3">
                    <span className="text-xs font-semibold text-slate-500 font-mono tabular-nums w-8 text-right">
                      {formatTemp(day.temperature_min, unit)}
                    </span>
                    <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-800 rounded-full relative overflow-hidden">
                      <div
                        className="absolute h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-400"
                        style={{
                          left: `${Math.max(0, leftPct)}%`,
                          width: `${Math.min(100 - leftPct, widthPct)}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-900 dark:text-white font-mono tabular-nums w-8">
                      {formatTemp(day.temperature_max, unit)}
                    </span>
                  </div>

                  {/* Compact Mobile Temp */}
                  <div className="flex md:hidden items-center gap-1 font-mono tabular-nums text-xs shrink-0 whitespace-nowrap">
                    <span className="text-slate-400">{formatTemp(day.temperature_min, unit)}</span>
                    <span className="text-slate-300">/</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatTemp(day.temperature_max, unit)}
                    </span>
                  </div>

                  {/* Expand Chevron */}
                  <div className="text-slate-400 sm:pl-1 shrink-0">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>

                {/* Expanded Details Drawer */}
                {isExpanded && (
                  <div className="px-4 py-3 bg-white dark:bg-slate-900/90 border-t border-slate-200/80 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-300 grid grid-cols-2 sm:grid-cols-4 gap-3 animate-in fade-in duration-150">
                    <div>
                      <span className="text-slate-400 block">Lượng mưa dự kiến:</span>
                      <strong className="text-slate-900 dark:text-white font-mono tabular-nums text-sm">
                        {day.precipitation_sum} mm
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Gió tối đa:</span>
                      <strong className="text-slate-900 dark:text-white font-mono tabular-nums text-sm">
                        {day.wind_speed_max} km/h (giật {day.wind_gusts_max} km/h)
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Chỉ số UV cực đại:</span>
                      <strong className={`font-mono tabular-nums text-sm ${uvInfo.color}`}>
                        {day.uv_index_max} ({uvInfo.level})
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Cảm giác nhiệt:</span>
                      <strong className="text-slate-900 dark:text-white font-mono tabular-nums text-sm">
                        {formatTemp(day.apparent_temperature_min, unit)} - {formatTemp(day.apparent_temperature_max, unit)}
                      </strong>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: 30-Day Monthly Forecast & Trend */}
      {activeTab === '30days' && (
        <div className="space-y-4">
          {/* 30-Day Climate Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800/80 text-xs">
            <div>
              <span className="text-slate-400 block">Nhiệt độ TB cao nhất:</span>
              <span className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                {formatTemp(monthlyAvgMax, unit)}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Nhiệt độ TB thấp nhất:</span>
              <span className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                {formatTemp(monthlyAvgMin, unit)}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Số ngày có mưa:</span>
              <span className="text-lg font-bold text-sky-500 font-mono tabular-nums">
                {rainyDaysCount} ngày
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Số ngày nắng đẹp:</span>
              <span className="text-lg font-bold text-amber-500 font-mono tabular-nums">
                {sunnyDaysCount} ngày
              </span>
            </div>
          </div>

          {/* 30-Day Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-2.5">
            {monthly.map((mDay) => {
              return (
                <span
                  key={mDay.date}
                  className="p-3 rounded-xl border border-slate-200/60 dark:border-slate-800/60 text-left transition-all flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                      {formatShortDate(mDay.date)}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate ml-1">
                      {mDay.dayOfWeek}
                    </span>
                  </div>

                  <div className="flex items-center justify-between my-1">
                    <WeatherIcon code={mDay.weather_code} isDay={1} className="w-5 h-5 shrink-0" />
                    <div className="text-xs font-semibold font-mono tabular-nums text-right">
                      <span className="text-rose-500 dark:text-rose-400">{formatTemp(mDay.temperature_max, unit)}</span>
                      <span className="text-slate-300 dark:text-slate-700 mx-1">/</span>
                      <span className="text-slate-500">{formatTemp(mDay.temperature_min, unit)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1 pt-1 border-t border-slate-200/50 dark:border-slate-800/50">
                    <span className="truncate">{mDay.conditionName}</span>
                    <span className="text-sky-500 font-mono tabular-nums shrink-0 ml-1">
                      {mDay.precipitation_probability}%
                    </span>
                  </div>
                </span>
              );
            })}
          </div>

          
        </div>
      )}
    </div>
  );
};
