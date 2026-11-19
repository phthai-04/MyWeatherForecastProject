import React, { useEffect, useRef, useState } from 'react';
import {
  Cloud,
  Crosshair,
  Globe,
  Layers,
  Loader2,
  MapPin,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Thermometer,
  Umbrella,
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { POPULAR_CITIES } from '../data/vietnamCities';
import { GeoLocation, TempUnit } from '../types/weather';
import { formatTemp } from '../utils/weatherUtils';

interface WeatherMapProps {
  currentLocation: GeoLocation;
  currentTemp: number;
  unit: TempUnit;
  onSelectCity: (loc: GeoLocation) => void;
  onOpenMapPage?: () => void;
  isDark: boolean;
  isLoading?: boolean;
}

interface RadarFrame {
  time: number;
  path: string;
}

const CARTO_API_KEY =
  (import.meta as any).env?.VITE_CARTO_API_KEY || 'cb1_50bi_1_d92bcfb0a13714d9e8a0b041';

function getCartoTileUrl(dark: boolean): string {
  const style = dark ? 'rastertiles/dark_all' : 'rastertiles/voyager';
  return `https://{s}.basemaps.cartocdn.com/${style}/{z}/{x}/{y}{r}.png?key=${CARTO_API_KEY}`;
}

export const WeatherMap: React.FC<WeatherMapProps> = ({
  currentLocation,
  currentTemp,
  unit,
  onSelectCity,
  onOpenMapPage,
  isDark,
  isLoading = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const baseTileLayerRef = useRef<L.TileLayer | null>(null);
  const weatherOverlayLayerRef = useRef<L.TileLayer | null>(null);
  const markerGroupRef = useRef<L.LayerGroup | null>(null);

  const [activeLayer, setActiveLayer] = useState<'radar' | 'clouds' | 'standard'>('radar');
  const [isPlaying, setIsPlaying] = useState(false);
  const [radarFrames, setRadarFrames] = useState<RadarFrame[]>([]);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  const [rainViewerHost, setRainViewerHost] = useState('https://tilecache.rainviewer.com');
  const [cityTemps, setCityTemps] = useState<Record<number, number>>({});

  // 1. Fetch RainViewer radar frames
  useEffect(() => {
    let isMounted = true;
    async function loadRainViewerData() {
      try {
        const res = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        if (res.ok) {
          const data = await res.json();
          const host = data.host || 'https://tilecache.rainviewer.com';
          const pastFrames: RadarFrame[] = data.radar?.past || [];
          const nowcastFrames: RadarFrame[] = data.radar?.nowcast || [];
          const all = [...pastFrames, ...nowcastFrames];
          if (all.length > 0 && isMounted) {
            setRainViewerHost(host);
            setRadarFrames(all);
            setCurrentFrameIndex(Math.max(0, pastFrames.length - 1));
          }
        }
      } catch (e) {
        console.warn('RainViewer API notice:', e);
      }
    }
    loadRainViewerData();
    return () => {
      isMounted = false;
    };
  }, []);

  // 1b. Batch fetch real-time temperatures for all map stations
  useEffect(() => {
    let isMounted = true;
    async function loadCityTemps() {
      try {
        const lats = POPULAR_CITIES.map((c) => c.latitude).join(',');
        const lons = POPULAR_CITIES.map((c) => c.longitude).join(',');
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m`
        );
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && isMounted) {
            const map: Record<number, number> = {};
            data.forEach((item: any, i: number) => {
              if (item.current?.temperature_2m !== undefined && POPULAR_CITIES[i]) {
                map[POPULAR_CITIES[i].id] = Math.round(item.current.temperature_2m);
              }
            });
            setCityTemps(map);
          }
        }
      } catch {
        // optional
      }
    }
    loadCityTemps();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [currentLocation.latitude, currentLocation.longitude],
        zoom: 8,
        zoomControl: false,
        attributionControl: false,
        minZoom: 4,
        maxZoom: 18,
      });

      // CartoDB base tile layer with API key
      const baseLayer = L.tileLayer(getCartoTileUrl(isDark), {
        subdomains: 'abcd',
        maxZoom: 19,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, © <a href="https://carto.com/attributions">CARTO</a>',
      }).addTo(map);

      baseTileLayerRef.current = baseLayer;

      // Marker group
      const markerGroup = L.layerGroup().addTo(map);
      markerGroupRef.current = markerGroup;

      mapInstanceRef.current = map;

      // Force recalculation of container bounds
      setTimeout(() => {
        map.invalidateSize();
      }, 100);

      setTimeout(() => {
        map.invalidateSize();
      }, 500);
    }

    // Set up ResizeObserver to handle layout / container resizing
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

  // 3. Switch Base Tile Layer when Theme (Dark/Light) changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (baseTileLayerRef.current) {
      map.removeLayer(baseTileLayerRef.current);
    }

    const newBase = L.tileLayer(getCartoTileUrl(isDark), {
      subdomains: 'abcd',
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, © <a href="https://carto.com/attributions">CARTO</a>',
    });

    newBase.addTo(map);
    baseTileLayerRef.current = newBase;
    map.invalidateSize();
  }, [isDark]);

  // 4. Update Weather Overlay Layer (Radar / Clouds / Standard)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (weatherOverlayLayerRef.current) {
      map.removeLayer(weatherOverlayLayerRef.current);
      weatherOverlayLayerRef.current = null;
    }

    if (activeLayer === 'radar' && radarFrames.length > 0) {
      const currentFrame = radarFrames[currentFrameIndex] || radarFrames[radarFrames.length - 1];
      if (currentFrame && currentFrame.path) {
        const radarUrl = `${rainViewerHost}${currentFrame.path}/256/{z}/{x}/{y}/2/1_1.png`;
        const overlay = L.tileLayer(radarUrl, {
          opacity: 0.85,
          zIndex: 50,
        });
        overlay.addTo(map);
        weatherOverlayLayerRef.current = overlay;
      }
    } else if (activeLayer === 'clouds' && radarFrames.length > 0) {
      const currentFrame = radarFrames[currentFrameIndex] || radarFrames[radarFrames.length - 1];
      if (currentFrame && currentFrame.path) {
        const cloudUrl = `${rainViewerHost}${currentFrame.path}/256/{z}/{x}/{y}/0/0_0.png`;
        const overlay = L.tileLayer(cloudUrl, {
          opacity: 0.65,
          zIndex: 50,
        });
        overlay.addTo(map);
        weatherOverlayLayerRef.current = overlay;
      }
    }
  }, [activeLayer, radarFrames, currentFrameIndex, rainViewerHost]);

  // 5. Update City Pins & Selected City
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !markerGroupRef.current) return;

    markerGroupRef.current.clearLayers();

    // Only mark the currently selected city (currentLocation)
    const markerHtml = `
      <div class="px-3.5 py-1.5 rounded-full text-xs font-bold shadow-xl whitespace-nowrap cursor-default bg-sky-500 text-white ring-2 ring-white shadow-sky-500/50 flex items-center gap-2 z-30 scale-105">
        <span class="w-2.5 h-2.5 rounded-full bg-white animate-pulse"></span>
        <span class="tracking-wide">${currentLocation.name}</span>
        <span class="font-mono tabular-nums text-sky-100 font-extrabold bg-sky-600/70 px-1.5 py-0.5 rounded-md">${formatTemp(currentTemp, unit)}</span>
      </div>
    `;

    const customIcon = L.divIcon({
      className: 'custom-selected-city-pin',
      html: markerHtml,
      iconSize: [140, 32],
      iconAnchor: [70, 16],
    });

    const marker = L.marker([currentLocation.latitude, currentLocation.longitude], {
      icon: customIcon,
      zIndexOffset: 1000,
    });

    marker.addTo(markerGroupRef.current!);
  }, [currentLocation, currentTemp, unit]);

  // 6. Fly to new location when selected
  useEffect(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(
        [currentLocation.latitude, currentLocation.longitude],
        mapInstanceRef.current.getZoom() < 7 ? 8 : mapInstanceRef.current.getZoom(),
        { duration: 1.2 }
      );
    }
  }, [currentLocation]);

  // 7. Radar animation loop
  useEffect(() => {
    if (!isPlaying || radarFrames.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentFrameIndex((prev) => (prev + 1) % radarFrames.length);
    }, 800);

    return () => clearInterval(interval);
  }, [isPlaying, radarFrames]);

  // Center on current city
  const handleRecenterCity = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([currentLocation.latitude, currentLocation.longitude], 9, {
        duration: 1,
      });
    }
  };

  // Fit all Vietnam
  const handleFitVietnam = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.fitBounds(
        [
          [8.3, 102.1],
          [23.4, 109.8],
        ],
        { padding: [30, 30] }
      );
    }
  };

  const handleZoom = (delta: number) => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setZoom(mapInstanceRef.current.getZoom() + delta);
    }
  };

  const currentFrameDate =
    radarFrames[currentFrameIndex]
      ? new Date(radarFrames[currentFrameIndex].time * 1000).toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
        })
      : '--:--';

  return (
    <div
      id="section-map"
      className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-xs space-y-4 transition-colors"
    >
      {/* Map Header & Layer Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-sky-500" />
            Bản đồ thời tiết & Radar mây mưa
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Dữ liệu bản đồ sắc nét, trạm khí tượng và radar mây mưa trực tiếp
          </p>
        </div>

        {/* Functional Layer Filter Controls & Open Dedicated Page Button */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {onOpenMapPage && (
            <button
              onClick={onOpenMapPage}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-sky-500 hover:bg-sky-600 text-white transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
              title="Mở toàn màn hình trang riêng biệt cho bản đồ và radar"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Mở trang bản đồ riêng ↗</span>
            </button>
          )}

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              onClick={() => setActiveLayer('radar')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeLayer === 'radar'
                  ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Umbrella className="w-3.5 h-3.5" />
              Radar mưa
            </button>
            <button
              onClick={() => setActiveLayer('clouds')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeLayer === 'clouds'
                  ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Cloud className="w-3.5 h-3.5" />
              Vệ tinh mây
            </button>
            <button
              onClick={() => setActiveLayer('standard')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                activeLayer === 'standard'
                  ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Thermometer className="w-3.5 h-3.5" />
              Trạm khí tượng
            </button>
          </div>
        </div>
      </div>

      {/* Map Viewport Container */}
      <div className="relative w-full h-[460px] sm:h-[520px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner bg-slate-100 dark:bg-slate-950">
        <div ref={mapContainerRef} className="w-full h-full" style={{ minHeight: '460px' }} />

        {/* Loading Indicator for Map */}
        {isLoading && (
          <div className="absolute top-4 left-4 z-20 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-sky-500/50 shadow-md backdrop-blur-md flex items-center gap-2 text-xs font-semibold text-sky-600 dark:text-sky-400 animate-in fade-in">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Đang cập nhật vị trí...</span>
          </div>
        )}

        {/* Floating Controls: Zoom, Center City, Full Vietnam */}
        <div className="absolute top-4 right-4 z-20 flex flex-col gap-1.5">
          <button
            onClick={() => handleZoom(1)}
            className="w-9 h-9 rounded-xl bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 shadow-md flex items-center justify-center font-bold text-base hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Phóng to"
          >
            +
          </button>
          <button
            onClick={() => handleZoom(-1)}
            className="w-9 h-9 rounded-xl bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 shadow-md flex items-center justify-center font-bold text-base hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Thu nhỏ"
          >
            -
          </button>
          <button
            onClick={handleRecenterCity}
            className="w-9 h-9 rounded-xl bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 shadow-md flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title={`Định vị về ${currentLocation.name}`}
          >
            <Crosshair className="w-4 h-4 text-sky-500" />
          </button>
          <button
            onClick={handleFitVietnam}
            className="w-9 h-9 rounded-xl bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 shadow-md flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Xem toàn cảnh Việt Nam"
          >
            <Globe className="w-4 h-4 text-emerald-500" />
          </button>
        </div>

        {/* Floating Radar Animation Bar at Bottom */}
        {activeLayer !== 'standard' && radarFrames.length > 0 && (
          <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 z-20 p-2.5 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-lg backdrop-blur-md flex items-center gap-3 text-xs">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-1.5 rounded-lg bg-sky-500 text-white hover:bg-sky-600 transition-colors cursor-pointer shrink-0 shadow-xs"
              title={isPlaying ? 'Tạm dừng radar' : 'Phát chu kỳ radar'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>

            <div className="flex items-center gap-2 flex-1 sm:w-52">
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
            </div>

            <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200 font-semibold shrink-0">
              {currentFrameDate}
            </span>
          </div>
        )}

        {/* Rain Intensity Color Legend */}
        {activeLayer === 'radar' && (
          <div className="absolute bottom-4 left-4 z-20 hidden sm:flex items-center gap-2 p-2 rounded-lg bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 shadow-sm backdrop-blur-sm">
            <span className="font-semibold text-slate-900 dark:text-white">Cường độ mưa:</span>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2 bg-sky-300 rounded-xs" />
              <span>Nhẹ</span>
              <span className="w-2.5 h-2 bg-blue-500 rounded-xs ml-1" />
              <span>Vừa</span>
              <span className="w-2.5 h-2 bg-amber-500 rounded-xs ml-1" />
              <span>To</span>
              <span className="w-2.5 h-2 bg-rose-600 rounded-xs ml-1" />
              <span>Rất to</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
