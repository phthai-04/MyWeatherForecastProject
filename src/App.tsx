import React, { useEffect, useState } from 'react';
import { AlertCircle, CloudRain, Loader2, RefreshCw } from 'lucide-react';
import { CurrentWeatherHero } from './components/CurrentWeatherHero';
import { DailyForecastTabs } from './components/DailyForecastTabs';
import { ForecastDetails } from './components/ForecastDetails';
import { HourlyForecast24H } from './components/HourlyForecast24H';
import { LocationSearch } from './components/LocationSearch';
import { Navbar } from './components/Navbar';
import { QuickStatsGrid } from './components/QuickStatsGrid';
import { WeatherCharts } from './components/WeatherCharts';
import { WeatherMapPage } from './components/WeatherMapPage';
import { POPULAR_CITIES } from './data/vietnamCities';
import { fetchWeatherData } from './services/weatherApi';
import { GeoLocation, TempUnit, WeatherData } from './types/weather';

export default function App() {
  const [currentPage, setCurrentPage] = useState<'forecast' | 'map'>('forecast');
  const [location, setLocation] = useState<GeoLocation>(() => {
    try {
      const saved = localStorage.getItem('weather_saved_location');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return POPULAR_CITIES[0]; // Default to Hà Nội
  });

  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Unit State: °C vs °F
  const [unit, setUnit] = useState<TempUnit>(() => {
    try {
      return (localStorage.getItem('weather_temp_unit') as TempUnit) || 'C';
    } catch {
      return 'C';
    }
  });

  // Dark / Light Theme (default: light mode)
  const [isDark, setIsDark] = useState<boolean>(false);

  const [activeSection, setActiveSection] = useState<string>('section-overview');

  // Toggle unit
  const handleToggleUnit = () => {
    setUnit((prev) => {
      const next = prev === 'C' ? 'F' : 'C';
      try {
        localStorage.setItem('weather_temp_unit', next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Toggle Theme
  const handleToggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
  };

  // Sync initial theme
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Load weather data
  const loadWeather = async (targetLoc: GeoLocation, isManualRefresh = false) => {
    if (isManualRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setErrorMessage(null);

    const startTime = Date.now();
    try {
      const data = await fetchWeatherData(targetLoc);
      // Ensure smooth perceived transition so user clearly notices the location update
      const elapsed = Date.now() - startTime;
      if (elapsed < 350) {
        await new Promise((resolve) => setTimeout(resolve, 350 - elapsed));
      }
      setWeatherData(data);
      try {
        localStorage.setItem('weather_saved_location', JSON.stringify(targetLoc));
      } catch {
        // ignore
      }
    } catch (err: any) {
      console.error('Weather load error:', err);
      setErrorMessage(
        err?.message || 'Không thể tải dữ liệu thời tiết. Vui lòng kiểm tra lại kết nối mạng.'
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // Load weather forecast ONLY when on the forecast page AND data is not yet loaded for `location`
  useEffect(() => {
    if (currentPage !== 'forecast') return;

    const isAlreadyLoaded =
      weatherData &&
      (weatherData.location.id === location.id ||
        (Math.abs(weatherData.location.latitude - location.latitude) < 0.001 &&
          Math.abs(weatherData.location.longitude - location.longitude) < 0.001));

    if (!isAlreadyLoaded) {
      loadWeather(location);
    }
  }, [currentPage, location]);

  // Smooth scroll to sections
  const handleNavigate = (sectionId: string) => {
    setActiveSection(sectionId);
    if (currentPage !== 'forecast') {
      setCurrentPage('forecast');
      setTimeout(() => {
        if (sectionId === 'section-overview') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          const elem = document.getElementById(sectionId);
          if (elem) elem.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 50);
      return;
    }
    if (sectionId === 'section-overview') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const elem = document.getElementById(sectionId);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectLocation = (loc: GeoLocation) => {
    setLocation(loc);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {/* Top Bar Navigation */}
      <Navbar
        currentPage={currentPage}
        onSelectPage={setCurrentPage}
        unit={unit}
        onToggleUnit={handleToggleUnit}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        onRefresh={() => loadWeather(location, true)}
        isRefreshing={isRefreshing}
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      {/* Top indeterminate loading indicator bar */}
      {isLoading && (
        <div className="fixed top-14 sm:top-16 left-0 right-0 z-50 h-1 bg-sky-950/10 dark:bg-sky-950/40 overflow-hidden pointer-events-none">
          <div className="w-1/2 h-full bg-gradient-to-r from-sky-400 via-cyan-400 to-sky-500 animate-loading-bar shadow-sm shadow-sky-500/50" />
        </div>
      )}

      {/* Floating loading toast badge when switching locations on forecast page */}
      {currentPage === 'forecast' && isLoading && weatherData && (
        <div className="fixed top-[68px] sm:top-20 left-1/2 -translate-x-1/2 z-40 pointer-events-none transition-all">
          <div className="px-4 py-2 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-sky-500/40 flex items-center gap-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 backdrop-blur-md animate-in fade-in zoom-in-95">
            <Loader2 className="w-4 h-4 animate-spin text-sky-500 shrink-0" />
            <span>
              Đang cập nhật thời tiết cho <strong className="text-sky-600 dark:text-sky-400 font-bold">{location.name}</strong> ...
            </span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {currentPage === 'map' ? (
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-6">
          <WeatherMapPage
            currentLocation={location}
            currentTemp={
              weatherData &&
              (weatherData.location.id === location.id ||
                Math.abs(weatherData.location.latitude - location.latitude) < 0.01)
                ? weatherData.current.temperature
                : undefined
            }
            unit={unit}
            onSelectCity={handleSelectLocation}
            onBackToForecast={() => setCurrentPage('forecast')}
            isDark={isDark}
            isLoading={false}
          />
        </main>
      ) : (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* Location Search Bar & Quick Vietnam city chips */}
          <LocationSearch
            currentLocation={location}
            onSelectLocation={handleSelectLocation}
            isLoading={isLoading}
          />

          {/* Error Notification */}
          {errorMessage && (
            <div className="p-4 rounded-xl border border-rose-300 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 text-sm flex items-center justify-between gap-3 animate-in fade-in">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
                <span>{errorMessage}</span>
              </div>
              <button
                onClick={() => loadWeather(location)}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
              >
                Thử lại
              </button>
            </div>
          )}

          {/* Loading State Skeleton (Initial visit only) */}
          {isLoading && !weatherData && (
            <div className="py-24 flex flex-col items-center justify-center space-y-4">
              <Loader2 className="w-10 h-10 text-sky-500 animate-spin" />
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Đang cập nhật số liệu khí tượng cho {location.name}...
              </p>
            </div>
          )}

          {/* Populated Weather Views */}
          {weatherData && (
            <div
              className={`space-y-6 transition-all duration-300 ${
                isLoading ? 'opacity-40 grayscale-[20%] pointer-events-none' : 'opacity-100'
              }`}
              id="section-overview"
            >
              {/* 1. Trang chủ: Thời tiết hiện tại */}
              <CurrentWeatherHero
                current={weatherData.current}
                todayDaily={weatherData.daily[0]}
                location={weatherData.location}
                unit={unit}
                lastUpdated={weatherData.lastUpdated}
              />

              {/* 2. Chỉ số chi tiết tức thời (8 chỉ số đo lường) */}
              <QuickStatsGrid
                current={weatherData.current}
                todayDaily={weatherData.daily[0]}
                airQuality={weatherData.airQuality}
              />

              {/* 3. Dự báo 24 giờ */}
              <HourlyForecast24H
                hourly={weatherData.hourly}
                unit={unit}
              />

              {/* 4. Dự báo 7 ngày & 30 ngày */}
              <DailyForecastTabs
                daily={weatherData.daily}
                monthly={weatherData.monthly}
                unit={unit}
              />

              {/* 5. Chi tiết dự báo (Chất lượng không khí, Chu kỳ ánh sáng & Khuyên dùng) */}
              <ForecastDetails
                current={weatherData.current}
                todayDaily={weatherData.daily[0]}
                airQuality={weatherData.airQuality}
                unit={unit}
              />

              {/* 6. Biểu đồ nhiệt độ và lượng mưa */}
              <WeatherCharts
                hourly={weatherData.hourly}
                daily={weatherData.daily}
                monthly={weatherData.monthly}
                unit={unit}
              />
            </div>
          )}
        </main>
      )}

      {/* Clean Unboxed Footer */}
      <footer className="mt-3 border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-950 py-5 sm:py-6 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-4 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
            <span className="whitespace-nowrap">Dữ liệu khí tượng Open-Meteo WMO</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="flex items-center gap-2 whitespace-nowrap">
              <span>Radar RainViewer Live</span>
              <span aria-hidden="true">·</span>
              <span>Bản đồ OpenStreetMap</span>
            </span>
          </div>
          <div className="text-slate-400 dark:text-slate-500 whitespace-nowrap">
            <span>{new Date().getFullYear()} Dự Báo Thời Tiết.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
