import React from 'react';
import { CloudSun, Layers, Moon, Navigation, RefreshCw, Sun } from 'lucide-react';
import { TempUnit } from '../types/weather';

interface NavbarProps {
  currentPage: 'forecast' | 'map';
  onSelectPage: (page: 'forecast' | 'map') => void;
  unit: TempUnit;
  onToggleUnit: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onSelectPage,
  unit,
  onToggleUnit,
  isDark,
  onToggleTheme,
  onRefresh,
  isRefreshing,
  activeSection,
  onNavigate,
}) => {
  const forecastNavItems = [
    { id: 'section-overview', label: 'Hiện tại' },
    { id: 'section-hourly', label: 'Dự báo 24h' },
    { id: 'section-daily', label: '7 & 30 Ngày' },
    { id: 'section-charts', label: 'Biểu đồ' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-1 sm:gap-8 h-14 sm:h-16">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div className="w-6 h-6 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-gradient-to-tr from-sky-500 to-cyan-400 flex items-center justify-center text-white shadow-sm shadow-sky-500/20">
              <CloudSun className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </div>
            <button
              onClick={() => {
                onSelectPage('forecast');
                onNavigate('section-overview');
              }}
              className="text-[13px] sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap cursor-pointer text-left"
            >
              Thajs<span className="text-sky-500 font-extrabold">Weather</span>
            </button>
          </div>

          {/* Zone 2: Primary Page Switcher Tabs */}
          <div className="flex items-center gap-0.5 sm:gap-2 p-0.5 sm:p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shrink-0">
            <button
              onClick={() => onSelectPage('forecast')}
              title="Dự báo thời tiết"
              aria-label="Dự báo thời tiết"
              className={`px-2 sm:px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                currentPage === 'forecast'
                  ? 'bg-white dark:bg-slate-800 text-sky-600 dark:text-sky-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <CloudSun className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Dự báo thời tiết</span>
            </button>

            <button
              onClick={() => onSelectPage('map')}
              title="Bản đồ & Radar"
              aria-label="Bản đồ & Radar"
              className={`px-2 sm:px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 relative ${
                currentPage === 'map'
                  ? 'bg-white dark:bg-slate-800 text-sky-600 dark:text-sky-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="hidden sm:inline">Bản đồ & Radar</span>
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-emerald-500 text-white">
                Live
              </span>
            </button>
          </div>

          {/* Secondary Sub-navigation for Forecast Sections (Desktop) */}
          {currentPage === 'forecast' && (
            <nav className="hidden xl:flex items-center gap-5 text-xs font-medium text-slate-600 dark:text-slate-400">
              {forecastNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`whitespace-nowrap transition-colors py-1 cursor-pointer ${
                    activeSection === item.id
                      ? 'text-sky-500 font-semibold border-b-2 border-sky-500'
                      : 'hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          )}

          {/* Zone 3: Primary Controls */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            {/* Unit Toggle Button */}
            <button
              onClick={onToggleUnit}
              title={`Đổi sang °${unit === 'C' ? 'F' : 'C'}`}
              className="px-2 sm:px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors tabular-nums cursor-pointer"
            >
              °{unit === 'C' ? 'F' : 'C'}
            </button>

            {/* Refresh Button */}
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              title="Làm mới dữ liệu thời tiết"
              className="p-1.5 sm:p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-sky-500' : ''}`} />
            </button>

            {/* Theme Toggle Button */}
            <button
              onClick={onToggleTheme}
              title={isDark ? 'Chuyển giao diện sáng' : 'Chuyển giao diện tối'}
              className="p-1.5 sm:p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

