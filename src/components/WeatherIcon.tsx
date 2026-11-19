import React from 'react';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudRainWind,
  CloudSun,
  Moon,
  MoonStar,
  Snowflake,
  Sun,
  SunDim,
} from 'lucide-react';
import { getWeatherCondition } from '../utils/weatherUtils';

interface WeatherIconProps {
  code: number;
  isDay?: number;
  className?: string;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({
  code,
  isDay = 1,
  className = 'w-6 h-6',
}) => {
  const cond = getWeatherCondition(code, isDay);

  switch (cond.iconName) {
    case 'Sun':
      return <Sun className={`${className} text-amber-400`} />;
    case 'Moon':
      return <Moon className={`${className} text-indigo-300`} />;
    case 'SunDim':
      return <SunDim className={`${className} text-amber-300`} />;
    case 'MoonStar':
      return <MoonStar className={`${className} text-indigo-200`} />;
    case 'CloudSun':
      return <CloudSun className={`${className} text-amber-400`} />;
    case 'CloudMoon':
      return <CloudMoon className={`${className} text-indigo-300`} />;
    case 'Cloud':
      return <Cloud className={`${className} text-slate-400`} />;
    case 'CloudFog':
      return <CloudFog className={`${className} text-teal-400`} />;
    case 'CloudDrizzle':
      return <CloudDrizzle className={`${className} text-cyan-400`} />;
    case 'CloudRain':
      return <CloudRain className={`${className} text-blue-400`} />;
    case 'CloudRainWind':
      return <CloudRainWind className={`${className} text-sky-400`} />;
    case 'CloudLightning':
      return <CloudLightning className={`${className} text-amber-400`} />;
    case 'Snowflake':
      return <Snowflake className={`${className} text-sky-200`} />;
    default:
      return <CloudSun className={`${className} text-sky-400`} />;
  }
};
