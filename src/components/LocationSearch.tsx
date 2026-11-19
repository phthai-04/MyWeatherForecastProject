import React, { useEffect, useRef, useState } from 'react';
import { Clock, Compass, Loader2, MapPin, Search, X } from 'lucide-react';
import { POPULAR_CITIES } from '../data/vietnamCities';
import { reverseGeocode, searchCities } from '../services/weatherApi';
import { GeoLocation } from '../types/weather';

interface LocationSearchProps {
  currentLocation: GeoLocation;
  onSelectLocation: (loc: GeoLocation) => void;
  isLoading: boolean;
}

export const LocationSearch: React.FC<LocationSearchProps> = ({
  currentLocation,
  onSelectLocation,
  isLoading,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoLocation[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [history, setHistory] = useState<GeoLocation[]>(() => {
    try {
      const saved = localStorage.getItem('weather_recent_locations');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults(POPULAR_CITIES.slice(0, 8));
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const found = await searchCities(query);
        setResults(found);
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (loc: GeoLocation) => {
    onSelectLocation(loc);
    setIsOpen(false);
    setQuery('');

    // Update history
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.id !== loc.id);
      const next = [loc, ...filtered].slice(0, 5);
      try {
        localStorage.setItem('weather_recent_locations', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      alert('Trình duyệt của bạn không hỗ trợ định vị GPS.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const loc = await reverseGeocode(lat, lon);
          handleSelect(loc);
        } catch {
          alert('Không thể xác định địa điểm từ tọa độ của bạn.');
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setIsLocating(false);
        console.warn('Geolocation error:', err.message);
        alert('Không thể truy cập vị trí hiện tại. Vui lòng cho phép quyền truy cập vị trí hoặc chọn tỉnh thành từ danh sách.');
      },
      { timeout: 10000, enableHighAccuracy: false }
    );
  };

  return (
    <div className="w-full space-y-3" ref={wrapperRef}>
      {/* Search Bar Row */}
      <div className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder="Tìm kiếm tỉnh, thành phố hoặc địa danh (vd: Hà Nội, Đà Nẵng, Sa Pa, Tokyo)..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all shadow-xs"
          />
          {query && (
            <button
              onClick={() => {
                setQuery('');
                setResults(POPULAR_CITIES.slice(0, 8));
              }}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* GPS Location Button */}
        <button
          onClick={handleGeolocation}
          disabled={isLocating || isLoading}
          title="Lấy thời tiết tại vị trí hiện tại của bạn"
          className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-2 shrink-0 transition-colors cursor-pointer shadow-xs"
        >
          <MapPin
            className={`w-4 h-4 text-sky-500 ${isLocating ? 'animate-pulse' : ''}`}
          />
          <span className="hidden sm:inline">Vị trí của tôi</span>
        </button>

        {/* Dropdown Results */}
        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 z-50 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
            {isSearching ? (
              <div className="p-4 text-center text-xs text-slate-400">
                Đang tìm kiếm dữ liệu địa điểm...
              </div>
            ) : results.length > 0 ? (
              <div className="max-h-72 overflow-y-auto py-1 divide-y divide-slate-100 dark:divide-slate-800/60">
                {results.map((loc) => {
                  const isCurrent =
                    Math.abs(loc.latitude - currentLocation.latitude) < 0.05 &&
                    Math.abs(loc.longitude - currentLocation.longitude) < 0.05;
                  return (
                    <button
                      key={`${loc.id}-${loc.latitude}-${loc.longitude}`}
                      onClick={() => handleSelect(loc)}
                      className={`w-full px-3 sm:px-4 py-2.5 text-left flex items-center justify-between gap-3 text-sm transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 font-semibold'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
                        <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                        <div className="min-w-0 break-words leading-snug">
                          <span className="font-medium text-slate-900 dark:text-white">
                            {loc.name}
                          </span>
                          {loc.admin1 && loc.admin1 !== loc.name && (
                            <span className="text-xs text-slate-500 dark:text-slate-400 ml-1.5">
                              · {loc.admin1}
                            </span>
                          )}
                          {loc.country && (
                            <span className="text-xs text-slate-400 ml-1">
                              ({loc.country})
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="text-[11px] sm:text-xs text-slate-400 font-mono tabular-nums shrink-0 whitespace-nowrap">
                        {loc.latitude.toFixed(2)}°, {loc.longitude.toFixed(2)}°
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 text-center text-xs text-slate-400">
                Không tìm thấy địa điểm phù hợp. Vui lòng thử từ khóa khác.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Select Buttons - Popular Vietnam destinations */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <span className="text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap flex items-center gap-1 shrink-0 mr-1">
          <Compass className="w-3.5 h-3.5" />
          Phổ biến:
        </span>
        {POPULAR_CITIES.slice(0, 9).map((city) => {
          const isSelected =
            Math.abs(city.latitude - currentLocation.latitude) < 0.05 &&
            Math.abs(city.longitude - currentLocation.longitude) < 0.05;
          return (
            <button
              key={city.id}
              onClick={() => handleSelect(city)}
              disabled={isLoading && isSelected}
              className={`whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-sky-500 text-white font-semibold shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <span>{city.name}</span>
            </button>
          );
        })}
      </div>

      {/* Recent History if present */}
      {history.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs pt-0.5">
          <span className="text-slate-600 dark:text-slate-300 whitespace-nowrap flex items-center gap-1 shrink-0 mr-1">
            <Clock className="w-3 h-3" />
            Đã xem gần đây:
          </span>
          {history.map((hist) => (
            <button
              key={`hist-${hist.id}`}
              onClick={() => handleSelect(hist)}
              className="text-xs text-slate-700 dark:text-slate-300 hover:text-sky-500 dark:hover:text-sky-400 whitespace-nowrap cursor-pointer hover:underline"
            >
              {hist.name}
            </button>
          ))}
          <button
            onClick={() => {
              setHistory([]);
              localStorage.removeItem('weather_recent_locations');
            }}
            className="text-[11px] text-slate-400 hover:text-rose-500 ml-2 whitespace-nowrap cursor-pointer"
          >
            Xóa lịch sử
          </button>
        </div>
      )}
    </div>
  );
};
