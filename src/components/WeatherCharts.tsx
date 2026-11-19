import React, { useState } from 'react';
import { BarChart3, LineChart, Umbrella } from 'lucide-react';
import { DailyForecastItem, HourlyForecastItem, MonthlyForecastDay, TempUnit } from '../types/weather';
import {
  formatHour,
  formatShortDate,
  formatTemp,
  formatTempRaw,
  getWeatherCondition,
} from '../utils/weatherUtils';

interface WeatherChartsProps {
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  monthly: MonthlyForecastDay[];
  unit: TempUnit;
}

export const WeatherCharts: React.FC<WeatherChartsProps> = ({
  hourly,
  daily,
  monthly,
  unit,
}) => {
  const [chartMode, setChartMode] = useState<'24h' | '7days' | '30days'>('24h');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Chart Dimensions
  const width = 800;
  const height = 260;
  const paddingLeft = 45;
  const paddingRight = 25;
  const paddingTop = 30;
  const paddingBottom = 45;
  const chartW = width - paddingLeft - paddingRight;
  const chartH = height - paddingTop - paddingBottom;

  // ---------------- Render 24H Chart ----------------
  const render24HChart = () => {
    const data = hourly.slice(0, 24);
    if (!data.length) return null;

    const temps = data.map((d) => formatTempRaw(d.temperature, unit));
    const rains = data.map((d) => d.precipitation_probability);
    const minTemp = Math.min(...temps) - 2;
    const maxTemp = Math.max(...temps) + 2;
    const tempRange = maxTemp - minTemp || 1;

    const getX = (i: number) => paddingLeft + (i / (data.length - 1)) * chartW;
    const getY = (temp: number) =>
      paddingTop + chartH - ((temp - minTemp) / tempRange) * chartH;

    // Build bezier curve path
    const points = data.map((d, i) => ({
      x: getX(i),
      y: getY(formatTempRaw(d.temperature, unit)),
    }));

    let pathD = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cx = (p0.x + p1.x) / 2;
      pathD += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }

    const areaD = `${pathD} L ${points[points.length - 1].x} ${paddingTop + chartH} L ${
      points[0].x
    } ${paddingTop + chartH} Z`;

    const hovered = hoverIndex !== null && data[hoverIndex] ? data[hoverIndex] : null;

    return (
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible select-none"
          onMouseLeave={() => setHoverIndex(null)}
        >
          <defs>
            <linearGradient id="tempGradient24h" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="rainGradientBar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 0.33, 0.66, 1].map((ratio) => {
            const y = paddingTop + chartH * ratio;
            const tempVal = Math.round(maxTemp - ratio * tempRange);
            return (
              <g key={ratio}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={width - paddingRight}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity="0.08"
                  strokeDasharray="4 4"
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="text-[10px] fill-slate-400 font-mono tabular-nums"
                >
                  {tempVal}°
                </text>
              </g>
            );
          })}

          {/* Rain Probability Bars in Background */}
          {data.map((d, i) => {
            const x = getX(i);
            const barW = Math.max(chartW / data.length - 4, 6);
            const barH = (d.precipitation_probability / 100) * (chartH * 0.45);
            const barY = paddingTop + chartH - barH;
            return (
              <g key={`rain-${i}`}>
                <rect
                  x={x - barW / 2}
                  y={barY}
                  width={barW}
                  height={barH}
                  rx="2"
                  fill="url(#rainGradientBar)"
                />
              </g>
            );
          })}

          {/* Temperature Area & Line */}
          <path d={areaD} fill="url(#tempGradient24h)" />
          <path
            d={pathD}
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Interactive Pointer Circles and X-axis Labels */}
          {data.map((d, i) => {
            const pt = points[i];
            const isHovered = hoverIndex === i;
            const showLabel = i % 3 === 0 || i === data.length - 1;

            return (
              <g key={`point-${i}`}>
                {/* Invisible hover hotspot */}
                <rect
                  x={pt.x - chartW / (data.length * 2)}
                  y={paddingTop}
                  width={chartW / data.length}
                  height={chartH + paddingBottom}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoverIndex(i)}
                />

                {/* Point dot on curve */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 5 : 3}
                  className={`${
                    isHovered
                      ? 'fill-sky-500 stroke-white stroke-2'
                      : 'fill-sky-500'
                  } transition-all`}
                />

                {/* X Axis Time */}
                {showLabel && (
                  <text
                    x={pt.x}
                    y={paddingTop + chartH + 20}
                    textAnchor="middle"
                    className="text-[11px] fill-slate-400 font-mono tabular-nums"
                  >
                    {formatHour(d.time)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Active Hover Guideline */}
          {hoverIndex !== null && points[hoverIndex] && (
            <line
              x1={points[hoverIndex].x}
              y1={paddingTop}
              x2={points[hoverIndex].x}
              y2={paddingTop + chartH}
              stroke="#0ea5e9"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
          )}
        </svg>

        {/* Hover Tooltip Overlay */}
        {hovered && hoverIndex !== null && points[hoverIndex] && (
          <div
            className="absolute top-0 transform -translate-x-1/2 pointer-events-none rounded-xl bg-slate-900 text-white p-2.5 shadow-xl text-xs space-y-1 border border-slate-700/80 backdrop-blur-md z-20 whitespace-nowrap"
            style={{
              left: `${(points[hoverIndex].x / width) * 100}%`,
              top: '10px',
            }}
          >
            <div className="font-bold flex items-center justify-between gap-3 text-sky-300">
              <span>{formatHour(hovered.time)}</span>
              <span>{getWeatherCondition(hovered.weather_code, 1).label}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-300">
              <span>
                Nhiệt độ: <strong className="text-white font-mono">{formatTemp(hovered.temperature, unit)}</strong>
              </span>
              <span>
                Mưa: <strong className="text-sky-400 font-mono">{hovered.precipitation_probability}%</strong>
              </span>
            </div>
            {hovered.precipitation > 0 && (
              <div className="text-[11px] text-slate-400 font-mono">
                Lượng mưa: {hovered.precipitation} mm
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // ---------------- Render 7-Day Chart ----------------
  const render7DayChart = () => {
    const data = daily.slice(0, 7);
    if (!data.length) return null;

    const maxTemps = data.map((d) => formatTempRaw(d.temperature_max, unit));
    const minTemps = data.map((d) => formatTempRaw(d.temperature_min, unit));
    const minTemp = Math.min(...minTemps) - 2;
    const maxTemp = Math.max(...maxTemps) + 2;
    const tempRange = maxTemp - minTemp || 1;

    const getX = (i: number) => paddingLeft + (i / (data.length - 1)) * chartW;
    const getY = (temp: number) =>
      paddingTop + chartH - ((temp - minTemp) / tempRange) * chartH;

    const maxPoints = data.map((d, i) => ({
      x: getX(i),
      y: getY(formatTempRaw(d.temperature_max, unit)),
    }));
    const minPoints = data.map((d, i) => ({
      x: getX(i),
      y: getY(formatTempRaw(d.temperature_min, unit)),
    }));

    const maxPath = maxPoints.reduce(
      (acc, pt, i) => (i === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`),
      ''
    );
    const minPath = minPoints.reduce(
      (acc, pt, i) => (i === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`),
      ''
    );

    const hovered = hoverIndex !== null && data[hoverIndex] ? data[hoverIndex] : null;

    return (
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible select-none"
          onMouseLeave={() => setHoverIndex(null)}
        >
          {/* Grid lines */}
          {[0, 0.33, 0.66, 1].map((ratio) => {
            const y = paddingTop + chartH * ratio;
            const tempVal = Math.round(maxTemp - ratio * tempRange);
            return (
              <g key={ratio}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={width - paddingRight}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity="0.08"
                  strokeDasharray="4 4"
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="text-[10px] fill-slate-400 font-mono tabular-nums"
                >
                  {tempVal}°
                </text>
              </g>
            );
          })}

          {/* Daily Rain Bars */}
          {data.map((d, i) => {
            const x = getX(i);
            const barW = 20;
            const barH = (d.precipitation_probability_max / 100) * (chartH * 0.4);
            return (
              <rect
                key={`rain7-${i}`}
                x={x - barW / 2}
                y={paddingTop + chartH - barH}
                width={barW}
                height={barH}
                rx="3"
                className="fill-sky-500/30"
              />
            );
          })}

          {/* Temperature Lines */}
          <path d={maxPath} fill="none" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" />
          <path d={minPath} fill="none" stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round" />

          {/* Points & Hotspots */}
          {data.map((d, i) => {
            const ptMax = maxPoints[i];
            const ptMin = minPoints[i];
            const isHovered = hoverIndex === i;

            return (
              <g key={`daypt-${i}`}>
                <rect
                  x={ptMax.x - chartW / (data.length * 2)}
                  y={paddingTop}
                  width={chartW / data.length}
                  height={chartH + paddingBottom}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoverIndex(i)}
                />
                <circle cx={ptMax.x} cy={ptMax.y} r={isHovered ? 5 : 3.5} className="fill-rose-500" />
                <circle cx={ptMin.x} cy={ptMin.y} r={isHovered ? 5 : 3.5} className="fill-sky-500" />
                <text
                  x={ptMax.x}
                  y={paddingTop + chartH + 20}
                  textAnchor="middle"
                  className="text-[11px] fill-slate-400 font-mono tabular-nums"
                >
                  {formatShortDate(d.date)}
                </text>
              </g>
            );
          })}
        </svg>

        {hovered && hoverIndex !== null && maxPoints[hoverIndex] && (
          <div
            className="absolute top-0 transform -translate-x-1/2 pointer-events-none rounded-xl bg-slate-900 text-white p-2.5 shadow-xl text-xs space-y-1 border border-slate-700/80 z-20 whitespace-nowrap"
            style={{
              left: `${(maxPoints[hoverIndex].x / width) * 100}%`,
              top: '10px',
            }}
          >
            <div className="font-bold text-sky-300">
              {formatShortDate(hovered.date)} - {getWeatherCondition(hovered.weather_code, 1).label}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-rose-400">Cao nhất: {formatTemp(hovered.temperature_max, unit)}</span>
              <span className="text-sky-400">Thấp nhất: {formatTemp(hovered.temperature_min, unit)}</span>
            </div>
            <div className="text-slate-300 font-mono">
              Xác suất mưa: {hovered.precipitation_probability_max}% · {hovered.precipitation_sum} mm
            </div>
          </div>
        )}
      </div>
    );
  };

  // ---------------- Render 30-Day Trend Chart ----------------
  const render30DayChart = () => {
    const data = monthly;
    if (!data.length) return null;

    const maxTemps = data.map((d) => formatTempRaw(d.temperature_max, unit));
    const minTemps = data.map((d) => formatTempRaw(d.temperature_min, unit));
    const minTemp = Math.min(...minTemps) - 2;
    const maxTemp = Math.max(...maxTemps) + 2;
    const tempRange = maxTemp - minTemp || 1;

    const getX = (i: number) => paddingLeft + (i / (data.length - 1)) * chartW;
    const getY = (temp: number) =>
      paddingTop + chartH - ((temp - minTemp) / tempRange) * chartH;

    const maxPoints = data.map((d, i) => ({
      x: getX(i),
      y: getY(formatTempRaw(d.temperature_max, unit)),
    }));
    const minPoints = data.map((d, i) => ({
      x: getX(i),
      y: getY(formatTempRaw(d.temperature_min, unit)),
    }));

    const maxPath = maxPoints.reduce(
      (acc, pt, i) => (i === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`),
      ''
    );
    const minPath = minPoints.reduce(
      (acc, pt, i) => (i === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`),
      ''
    );

    const hovered = hoverIndex !== null && data[hoverIndex] ? data[hoverIndex] : null;

    return (
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible select-none"
          onMouseLeave={() => setHoverIndex(null)}
        >
          {/* Grid lines */}
          {[0, 0.33, 0.66, 1].map((ratio) => {
            const y = paddingTop + chartH * ratio;
            const tempVal = Math.round(maxTemp - ratio * tempRange);
            return (
              <g key={ratio}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={width - paddingRight}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity="0.08"
                  strokeDasharray="4 4"
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="text-[10px] fill-slate-400 font-mono tabular-nums"
                >
                  {tempVal}°
                </text>
              </g>
            );
          })}

          {/* 30-Day Rain Bars */}
          {data.map((d, i) => {
            const x = getX(i);
            const barW = Math.max(chartW / data.length - 2, 3);
            const barH = (d.precipitation_probability / 100) * (chartH * 0.35);
            return (
              <rect
                key={`rain30-${i}`}
                x={x - barW / 2}
                y={paddingTop + chartH - barH}
                width={barW}
                height={barH}
                rx="1"
                className="fill-sky-500/25"
              />
            );
          })}

          <path d={maxPath} fill="none" stroke="#f43f5e" strokeWidth="2" strokeLinecap="round" />
          <path d={minPath} fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" />

          {/* Points & Hotspots */}
          {data.map((d, i) => {
            const ptMax = maxPoints[i];
            const showLabel = i % 5 === 0 || i === data.length - 1;

            return (
              <g key={`mpt-${i}`}>
                <rect
                  x={ptMax.x - chartW / (data.length * 2)}
                  y={paddingTop}
                  width={chartW / data.length}
                  height={chartH + paddingBottom}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoverIndex(i)}
                />
                {showLabel && (
                  <text
                    x={ptMax.x}
                    y={paddingTop + chartH + 20}
                    textAnchor="middle"
                    className="text-[10px] fill-slate-400 font-mono tabular-nums"
                  >
                    {formatShortDate(d.date)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {hovered && hoverIndex !== null && maxPoints[hoverIndex] && (
          <div
            className="absolute top-0 transform -translate-x-1/2 pointer-events-none rounded-xl bg-slate-900 text-white p-2.5 shadow-xl text-xs space-y-1 border border-slate-700/80 z-20 whitespace-nowrap"
            style={{
              left: `${(maxPoints[hoverIndex].x / width) * 100}%`,
              top: '10px',
            }}
          >
            <div className="font-bold text-sky-300">
              {hovered.dayOfWeek}, {formatShortDate(hovered.date)} - {hovered.conditionName}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-rose-400">Tối đa: {formatTemp(hovered.temperature_max, unit)}</span>
              <span className="text-sky-400">Tối thiểu: {formatTemp(hovered.temperature_min, unit)}</span>
            </div>
            <div className="text-slate-300 font-mono">
              Xác suất mưa: {hovered.precipitation_probability}%
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div id="section-charts" className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-xs space-y-4 transition-colors">
      {/* Chart Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <LineChart className="w-5 h-5 text-sky-500" />
            Biểu đồ nhiệt độ & Lượng mưa
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Biểu diễn trực quan xu thế nhiệt và cột xác suất mưa
          </p>
        </div>

        {/* Chart View Filters */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => {
              setChartMode('24h');
              setHoverIndex(null);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              chartMode === '24h'
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            24 Giờ
          </button>
          <button
            onClick={() => {
              setChartMode('7days');
              setHoverIndex(null);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              chartMode === '7days'
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            7 Ngày
          </button>
          <button
            onClick={() => {
              setChartMode('30days');
              setHoverIndex(null);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              chartMode === '30days'
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            30 Ngày
          </button>
        </div>
      </div>

      {/* Legend Indicators */}
      <div className="flex flex-wrap items-center gap-5 text-xs text-slate-500 dark:text-slate-400 pt-1">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-1 bg-sky-500 rounded-full" />
          <span>{chartMode === '24h' ? 'Nhiệt độ (°C/°F)' : 'Nhiệt độ tối thiểu'}</span>
        </div>
        {chartMode !== '24h' && (
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-rose-500 rounded-full" />
            <span>Nhiệt độ tối đa</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 bg-sky-500/40 rounded-xs" />
          <span className="flex items-center gap-1">
            <Umbrella className="w-3 h-3 text-sky-500" />
            Cột xác suất mưa (%)
          </span>
        </div>
      </div>

      {/* Active Chart Viewport */}
      <div className="pt-2">
        {chartMode === '24h' && render24HChart()}
        {chartMode === '7days' && render7DayChart()}
        {chartMode === '30days' && render30DayChart()}
      </div>
    </div>
  );
};
