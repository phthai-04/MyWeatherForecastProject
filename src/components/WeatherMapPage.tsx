import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Crosshair,
  Droplets,
  Eye,
  EyeOff,
  FastForward,
  Gauge,
  Globe,
  Layers,
  Loader2,
  MapPin,
  Maximize2,
  Minimize2,
  Navigation,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sun,
  Thermometer,
  Umbrella,
  Wind,
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ALL_VIETNAM_PROVINCES, POPULAR_CITIES } from '../data/vietnamCities';
import { GeoLocation, TempUnit } from '../types/weather';
import { formatTemp, getWeatherCondition, getWindDirection } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface WeatherMapPageProps {
  currentLocation: GeoLocation;
  currentTemp?: number;
  unit: TempUnit;
  onSelectCity: (loc: GeoLocation) => void;
  onBackToForecast: () => void;
  isDark: boolean;
  isLoading?: boolean;
}

interface RadarFrame {
  time: number;
  path: string;
}

const CARTO_API_KEY =
  (import.meta as any).env?.VITE_CARTO_API_KEY || 'cb1_50bi_1_d92bcfb0a13714d9e8a0b041';

export const WeatherMapPage: React.FC<WeatherMapPageProps> = ({
  currentLocation,
  currentTemp,
  unit,
  onSelectCity,
  onBackToForecast,
  isDark,
  isLoading = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const baseTileLayerRef = useRef<L.TileLayer | null>(null);
  const radarTileLayerRef = useRef<L.TileLayer | null>(null);
  const satelliteTileLayerRef = useRef<L.TileLayer | null>(null);
  const markerGroupRef = useRef<L.LayerGroup | null>(null);

  // Layer State
  const [activeLayer, setActiveLayer] = useState<'radar' | 'satellite' | 'stations'>('radar');
  const [mapStyle, setMapStyle] = useState<'carto' | 'osm'>('carto');
  const [radarColorScheme, setRadarColorScheme] = useState<number>(2); // 2: Universal, 1: Classic, 4: Rainbow, 6: TITAN
  const [radarOpacity, setRadarOpacity] = useState<number>(0.85);

  // Radar Animation State
  const [radarFrames, setRadarFrames] = useState<RadarFrame[]>([]);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState<number>(800); // ms per frame
  const [rainViewerHost, setRainViewerHost] = useState('https://tilecache.rainviewer.com');

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeoLocation[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMarkerVisible, setIsMarkerVisible] = useState<boolean>(true);
  const [cityTemps, setCityTemps] = useState<Record<number, { temp: number; code: number; humidity?: number }>>({});

  // 1. Fetch RainViewer public API with correct frames & host
  useEffect(() => {
    let isMounted = true;
    async function loadRainViewer() {
      try {
        const res = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        if (res.ok) {
          const data = await res.json();
          const host = data.host || 'https://tilecache.rainviewer.com';
          const past: RadarFrame[] = data.radar?.past || [];
          const nowcast: RadarFrame[] = data.radar?.nowcast || [];
          const combined = [...past, ...nowcast];

          if (combined.length > 0 && isMounted) {
            setRainViewerHost(host);
            setRadarFrames(combined);
            // Default to the most recent past frame
            const initialIdx = Math.max(0, past.length - 1);
            setCurrentFrameIndex(initialIdx);
          }
        }
      } catch (e) {
        console.warn('RainViewer API fetch failed:', e);
      }
    }
    loadRainViewer();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Fetch lightweight current temperature only for the currently selected city on map
  const [singleCityTemp, setSingleCityTemp] = useState<number | null>(currentTemp ?? null);

  useEffect(() => {
    let isMounted = true;
    if (currentTemp !== undefined) {
      setSingleCityTemp(currentTemp);
      return;
    }
    async function loadPointTemp() {
      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${currentLocation.latitude}&longitude=${currentLocation.longitude}&current=temperature_2m`
        );
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data?.current?.temperature_2m !== undefined) {
            setSingleCityTemp(Math.round(data.current.temperature_2m));
          }
        }
      } catch {
        // fallback
      }
    }
    loadPointTemp();
    return () => {
      isMounted = false;
    };
  }, [currentLocation.latitude, currentLocation.longitude, currentTemp]);

  // Helper to build base tile URL
  const getBaseTileUrl = (dark: boolean, style: 'carto' | 'osm') => {
    if (style === 'osm') {
      return 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    }
    const cartoStyle = dark ? 'rastertiles/dark_all' : 'rastertiles/voyager';
    return `https://{s}.basemaps.cartocdn.com/${cartoStyle}/{z}/{x}/{y}{r}.png?key=${CARTO_API_KEY}`;
  };

  // 3. Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [currentLocation.latitude, currentLocation.longitude],
        zoom: 7,
        zoomControl: false,
        attributionControl: false,
        minZoom: 4,
        maxZoom: 18,
      });

      const baseTileUrl = getBaseTileUrl(isDark, mapStyle);
      const baseLayer = L.tileLayer(baseTileUrl, {
        subdomains: 'abcd',
        maxZoom: 19,
        attribution: '© OpenStreetMap, © CARTO',
      }).addTo(map);

      baseTileLayerRef.current = baseLayer;

      // Marker group
      const markerGroup = L.layerGroup().addTo(map);
      markerGroupRef.current = markerGroup;

      mapInstanceRef.current = map;

      setTimeout(() => {
        map.invalidateSize();
      }, 150);
    }

    const resizeObserver = new ResizeObserver(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    });

    resizeObserver.observe(mapContainerRef.current);

    return () => {
      resizeObserver.disconnect();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // 4. Update Base Tile Layer when Theme or Style changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (baseTileLayerRef.current) {
      map.removeLayer(baseTileLayerRef.current);
    }

    const baseTileUrl = getBaseTileUrl(isDark, mapStyle);
    const newBase = L.tileLayer(baseTileUrl, {
      subdomains: 'abcd',
      maxZoom: 19,
      attribution: '© OpenStreetMap, © CARTO',
    }).addTo(map);

    baseTileLayerRef.current = newBase;
    map.invalidateSize();
  }, [isDark, mapStyle]);

  // 5. Update Radar / Satellite Tile Layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear old radar layer
    if (radarTileLayerRef.current) {
      map.removeLayer(radarTileLayerRef.current);
      radarTileLayerRef.current = null;
    }
    // Clear old satellite layer
    if (satelliteTileLayerRef.current) {
      map.removeLayer(satelliteTileLayerRef.current);
      satelliteTileLayerRef.current = null;
    }

    if (activeLayer === 'radar' && radarFrames.length > 0) {
      const currentFrame = radarFrames[currentFrameIndex] || radarFrames[radarFrames.length - 1];
      if (currentFrame && currentFrame.path) {
        // Construct correct RainViewer tile URL with path and scheme
        const radarTileUrl = `${rainViewerHost}${currentFrame.path}/256/{z}/{x}/{y}/${radarColorScheme}/1_1.png`;
        const layer = L.tileLayer(radarTileUrl, {
          opacity: radarOpacity,
          zIndex: 40,
          maxZoom: 18,
        });
        layer.addTo(map);
        radarTileLayerRef.current = layer;
      }
    } else if (activeLayer === 'satellite' && radarFrames.length > 0) {
      const currentFrame = radarFrames[currentFrameIndex] || radarFrames[radarFrames.length - 1];
      if (currentFrame && currentFrame.path) {
        // Satellite infrared layer
        const satTileUrl = `${rainViewerHost}${currentFrame.path}/256/{z}/{x}/{y}/0/0_0.png`;
        const layer = L.tileLayer(satTileUrl, {
          opacity: 0.7,
          zIndex: 40,
          maxZoom: 18,
        });
        layer.addTo(map);
        satelliteTileLayerRef.current = layer;
      }
    }
  }, [activeLayer, radarFrames, currentFrameIndex, radarColorScheme, radarOpacity, rainViewerHost]);

  // 6. Animation loop for radar playback
  useEffect(() => {
    if (!isPlaying || radarFrames.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentFrameIndex((prev) => (prev + 1) % radarFrames.length);
    }, playSpeed);

    return () => clearInterval(interval);
  }, [isPlaying, radarFrames, playSpeed]);

  // 7. Update City Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !markerGroupRef.current) return;

    markerGroupRef.current.clearLayers();

    // If marker is hidden by user, do not render it
    if (!isMarkerVisible) return;

    // Only mark the currently selected city (currentLocation) with a red location pin
    const activeTemp = singleCityTemp ?? currentTemp ?? 26;
    const currentHtml = `
      <div class="group relative w-9 h-11 flex items-end justify-center cursor-pointer select-none">
        <!-- Subtle pulse ring at pin tip -->
        <span class="absolute bottom-0 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-red-500/45 animate-ping pointer-events-none"></span>
        <span class="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-2 h-1 rounded-full bg-black/30 blur-[1px] pointer-events-none"></span>

        <!-- Red Location Pin SVG -->
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 32"
          class="relative z-10 w-8 h-10 drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:scale-105"
          aria-label="${currentLocation.name}"
        >
          <path
            d="M12 1C6.477 1 2 5.477 2 11c0 7.25 8.65 17.85 9.6 19a.52.52 0 0 0 .8 0C13.35 28.85 22 18.25 22 11c0-5.523-4.477-10-10-10z"
            fill="#ef4444"
            stroke="#ffffff"
            stroke-width="1.6"
          />
          <circle cx="12" cy="11" r="3.8" fill="#ffffff" />
        </svg>

        <!-- Hover Tooltip with City Name, Temp & Hide Button (no hover gap) -->
        <div class="absolute bottom-9 left-1/2 -translate-x-1/2 pb-1.5 z-30 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-150">
          <div class="px-2.5 py-1 rounded-lg bg-slate-900/95 text-white text-[11px] font-semibold whitespace-nowrap shadow-xl border border-white/15 flex items-center gap-1.5">
            <span>${currentLocation.name}</span>
            <span class="font-mono tabular-nums text-rose-300">${formatTemp(activeTemp, unit)}</span>
            <button
              type="button"
              class="btn-hide-marker ml-0.5 w-4 h-4 rounded-full bg-white/15 hover:bg-red-500 text-white flex items-center justify-center text-[10px] font-bold transition-colors cursor-pointer shrink-0"
              title="Bấm để ẩn đánh dấu vị trí"
              aria-label="Ẩn đánh dấu vị trí"
            >
              ✕
            </button>
          </div>
        </div>
      </div>
    `;
    const currentIcon = L.divIcon({
      className: 'custom-current-location-pin',
      html: currentHtml,
      iconSize: [36, 44],
      iconAnchor: [18, 42],
    });
    const marker = L.marker([currentLocation.latitude, currentLocation.longitude], {
      icon: currentIcon,
      zIndexOffset: 1000,
    });
    marker.addTo(markerGroupRef.current!);

    const timer = setTimeout(() => {
      const el = marker.getElement();
      if (el) {
        const hideBtn = el.querySelector('.btn-hide-marker');
        if (hideBtn) {
          L.DomEvent.disableClickPropagation(hideBtn as HTMLElement);
          hideBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
            setIsMarkerVisible(false);
          });
        }
      }
    }, 20);

    return () => clearTimeout(timer);
  }, [currentLocation, currentTemp, singleCityTemp, unit, isMarkerVisible]);

  // Center map on location change & auto-restore marker visibility
  useEffect(() => {
    setIsMarkerVisible(true);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(
        [currentLocation.latitude, currentLocation.longitude],
        mapInstanceRef.current.getZoom(),
        { duration: 0.8 }
      );
    }
  }, [currentLocation]);

  // Map Controls
  const handleZoom = (delta: number) => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setZoom(mapInstanceRef.current.getZoom() + delta);
    }
  };

  const handleRecenterCity = () => {
    setIsMarkerVisible(true);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([currentLocation.latitude, currentLocation.longitude], 8, {
        animate: true,
      });
    }
  };

  const handleFitVietnam = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([16.0544, 107.5], 6, { animate: true });
    }
  };

  // Search autocomplete
  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (!val.trim()) {
      setSearchResults([]);
      setIsSearchOpen(false);
      return;
    }
    const clean = val.trim().toLowerCase();
    const matches = ALL_VIETNAM_PROVINCES.filter(
      (c) => c.name.toLowerCase().includes(clean) || c.admin1?.toLowerCase().includes(clean)
    ).slice(0, 8);
    setSearchResults(matches);
    setIsSearchOpen(true);
  };

  // Timestamp formatting
  const currentFrame = radarFrames[currentFrameIndex];
  const isNowcast = currentFrameIndex >= (radarFrames.length - (radarFrames.length > 13 ? 3 : 0));
  const formattedFrameTime = currentFrame
    ? new Date(currentFrame.time * 1000).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '--:--';
  const formattedFrameDate = currentFrame
    ? new Date(currentFrame.time * 1000).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
      })
    : '';

  return (
    <div className={`flex flex-col w-full ${isFullscreen ? 'fixed inset-0 z-50 bg-slate-950' : 'h-[calc(100vh-5rem)]'}`}>
      {/* Top Header Bar */}
      <div className="shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Back button & Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToForecast}
            className="hidden sm:flex px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-sky-500" />
            <span>Về trang dự báo</span>
          </button>

          <div>
            <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Umbrella className="hidden sm:block w-4 h-4 text-sky-500 shrink-0" />
              Bản đồ thời tiết & Radar mây mưa trực tiếp
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Vị trí đang chọn: <strong className="text-slate-800 dark:text-slate-200">{currentLocation.name}</strong> ({formatTemp(singleCityTemp ?? currentTemp ?? 26, unit)})
            </p>
          </div>
        </div>

        {/* Center/Right: Quick Search & Map Style */}
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
          {/* In-Map Search Box */}
          <div className="relative w-full sm:w-auto">
            <div className="relative w-full sm:w-60">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => searchQuery && setIsSearchOpen(true)}
                placeholder="Tìm tỉnh, thành phố..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Autocomplete Dropdown */}
            {isSearchOpen && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 z-50 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl overflow-hidden py-1 max-h-56 overflow-y-auto">
                {searchResults.map((city) => (
                  <button
                    key={city.id}
                    onClick={() => {
                      onSelectCity(city);
                      setIsSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
                  >
                    <span className="font-medium text-slate-900 dark:text-white">{city.name}</span>
                    <span className="text-[10px] text-slate-400">{city.admin1}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Map Layer Switcher Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl text-xs">
            <button
              onClick={() => setActiveLayer('radar')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                activeLayer === 'radar'
                  ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Umbrella className="w-3.5 h-3.5 text-sky-500" />
              <span>Radar mưa</span>
            </button>
            <button
              onClick={() => setActiveLayer('satellite')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                activeLayer === 'satellite'
                  ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Cloud className="w-3.5 h-3.5 text-cyan-400" />
              <span>Vệ tinh mây</span>
            </button>
          </div>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer shrink-0"
            title={isFullscreen ? 'Thu nhỏ giao diện' : 'Mở toàn màn hình'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Quick City Navigation Bar */}
      <div className="shrink-0 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/60 px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto text-xs">
        <span className="text-slate-500 dark:text-slate-400 text-[11px] font-medium whitespace-nowrap flex items-center gap-1 mr-1">
          <MapPin className="w-3 h-3 text-sky-500" />
          Tỉnh thành:
        </span>
        {POPULAR_CITIES.map((city) => {
          const isSelected =
            Math.abs(city.latitude - currentLocation.latitude) < 0.05 &&
            Math.abs(city.longitude - currentLocation.longitude) < 0.05;
          return (
            <button
              key={city.id}
              onClick={() => onSelectCity(city)}
              className={`whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                isSelected
                  ? 'bg-sky-500 text-white font-bold shadow-xs'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {city.name}
            </button>
          );
        })}
      </div>

      {/* Main Map Viewport */}
      <div className="relative flex-1 w-full overflow-hidden">
        <div ref={mapContainerRef} className="w-full h-full" />

        {/* Loading Indicator Tag */}
        {isLoading && (
          <div className="absolute top-4 left-4 z-30 px-3.5 py-2 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-sky-500/50 shadow-xl backdrop-blur-md flex items-center gap-2.5 text-xs font-semibold text-sky-600 dark:text-sky-400 animate-in fade-in">
            <Loader2 className="w-4 h-4 animate-spin text-sky-500" />
            <span>Đang cập nhật vị trí {currentLocation.name}...</span>
          </div>
        )}

        {/* Floating Controls (Zoom, Recenter, Fit Vietnam, Toggle Marker) */}
        <div className="absolute top-4 right-4 z-30 flex flex-col gap-1.5">
          <button
            onClick={() => handleZoom(1)}
            className="w-9 h-9 rounded-xl bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-md flex items-center justify-center font-bold text-base hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Phóng to"
          >
            +
          </button>
          <button
            onClick={() => handleZoom(-1)}
            className="w-9 h-9 rounded-xl bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-md flex items-center justify-center font-bold text-base hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Thu nhỏ"
          >
            -
          </button>
          <button
            onClick={handleRecenterCity}
            className="w-9 h-9 rounded-xl bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-md flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title={`Định vị về ${currentLocation.name}`}
          >
            <Crosshair className="w-4 h-4 text-sky-500" />
          </button>
          <button
            onClick={handleFitVietnam}
            className="w-9 h-9 rounded-xl bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-md flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Xem toàn cảnh Việt Nam"
          >
            <Globe className="w-4 h-4 text-emerald-500" />
          </button>
          <button
            onClick={() => setIsMarkerVisible(!isMarkerVisible)}
            className={`w-9 h-9 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-md flex items-center justify-center transition-colors cursor-pointer ${
              isMarkerVisible
                ? 'text-sky-500 hover:bg-slate-50 dark:hover:bg-slate-800'
                : 'text-amber-500 bg-amber-50/70 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50'
            }`}
            title={isMarkerVisible ? 'Ẩn đánh dấu thành phố' : `Hiện lại đánh dấu ${currentLocation.name}`}
          >
            {isMarkerVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
        </div>

        {/* Bottom Floating Radar Animation Player (When Radar or Satellite active) - Compact Low-Profile */}
        {activeLayer !== 'stations' && radarFrames.length > 0 && (
          <div className="absolute bottom-3 sm:bottom-4 left-3 right-3 sm:left-auto sm:right-4 sm:w-[460px] z-30 p-2 sm:p-2.5 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/90 dark:border-slate-800 shadow-xl backdrop-blur-md space-y-1.5 transition-all">
            {/* Row 1: Play/Pause, Step buttons, Speed & Color Toggles, Realtime Stamp */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 shrink-0">
                {/* Play / Pause Button */}
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className={`px-2.5 py-1 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs ${
                    isPlaying
                      ? 'bg-amber-500 hover:bg-amber-600 text-white'
                      : 'bg-sky-500 hover:bg-sky-600 text-white'
                  }`}
                  title={isPlaying ? 'Tạm dừng' : 'Chạy chu kỳ radar'}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3 h-3 fill-current" />
                      <span>Dừng</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-current" />
                      <span>Phát</span>
                    </>
                  )}
                </button>

                {/* Step back 10m */}
                <button
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentFrameIndex((prev) => (prev > 0 ? prev - 1 : radarFrames.length - 1));
                  }}
                  className="p-1 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                  title="Lùi 10 phút"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                {/* Step forward 10m */}
                <button
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentFrameIndex((prev) => (prev + 1) % radarFrames.length);
                  }}
                  className="p-1 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                  title="Tiến 10 phút"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                {/* Compact Speed Cycle Button */}
                <button
                  onClick={() => {
                    const speeds = [800, 500, 1000];
                    const next = speeds[(speeds.indexOf(playSpeed) + 1) % speeds.length];
                    setPlaySpeed(next);
                  }}
                  className="px-1.5 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 text-[10px] font-mono text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  title="Đổi tốc độ phát (click để chuyển)"
                >
                  {playSpeed === 1000 ? '0.8x' : playSpeed === 500 ? '1.5x' : '1x'}
                </button>

                {/* Compact Color Scheme Cycle Button (Radar only) */}
                {activeLayer === 'radar' && (
                  <button
                    onClick={() => {
                      const schemes = [2, 4, 6];
                      const next = schemes[(schemes.indexOf(radarColorScheme) + 1) % schemes.length];
                      setRadarColorScheme(next);
                    }}
                    className="px-1.5 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 text-[10px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                    title="Đổi bảng màu radar (click để chuyển)"
                  >
                    {radarColorScheme === 2 ? 'Màu Chuẩn' : radarColorScheme === 4 ? 'Cầu vồng' : 'TITAN'}
                  </button>
                )}
              </div>

              {/* Timestamp & Frame Status */}
              <div className="flex items-center gap-1.5 text-right font-mono text-xs overflow-hidden">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="font-bold tabular-nums text-slate-900 dark:text-white shrink-0">
                  {formattedFrameTime}
                </span>
                <span className="text-[10px] text-slate-400 hidden xs:inline shrink-0">
                  {isNowcast ? 'Dự báo' : 'Thực'} ({currentFrameIndex + 1}/{radarFrames.length})
                </span>
              </div>
            </div>

            {/* Row 2: Slim Scrub Slider Timeline */}
            <div className="flex items-center gap-2 pt-0.5">
              <span className="text-[9px] font-mono text-slate-400 shrink-0 tabular-nums">-2h</span>
              <input
                type="range"
                min={0}
                max={radarFrames.length - 1}
                value={currentFrameIndex}
                onChange={(e) => {
                  setIsPlaying(false);
                  setCurrentFrameIndex(Number(e.target.value));
                }}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-500"
              />
              <span className="text-[9px] font-mono text-sky-500 font-semibold shrink-0 tabular-nums">+30m</span>
            </div>
          </div>
        )}

        {/* Radar Intensity Legend (Bottom Left) - Compact */}
        <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 z-30 hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-lg backdrop-blur-md text-[11px]">
          <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
            <Umbrella className="w-3 h-3 text-sky-500" />
            Mưa:
          </span>
          <div className="flex items-center gap-1 font-mono text-[10px]">
            <span className="w-3 h-2 rounded-xs bg-cyan-300" title="Nhẹ (5-15 dBZ)"></span>
            <span className="text-slate-500">Nhẹ</span>
            <span className="w-3 h-2 rounded-xs bg-blue-500 ml-1" title="Vừa (15-30 dBZ)"></span>
            <span className="text-slate-500">Vừa</span>
            <span className="w-3 h-2 rounded-xs bg-amber-400 ml-1" title="To (30-45 dBZ)"></span>
            <span className="text-slate-500">To</span>
            <span className="w-3 h-2 rounded-xs bg-rose-600 ml-1" title="Dông sét (>45 dBZ)"></span>
            <span className="text-slate-500">Dông</span>
          </div>
        </div>
      </div>
    </div>
  );
};
