export interface GeoLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  country_code?: string;
  country?: string;
  admin1?: string;
  timezone?: string;
}

export interface CurrentWeather {
  time: string;
  temperature: number;
  apparent_temperature: number;
  relative_humidity: number;
  is_day: number;
  precipitation: number;
  rain: number;
  weather_code: number;
  cloud_cover: number;
  pressure: number;
  wind_speed: number;
  wind_direction: number;
  wind_gusts: number;
  uv_index?: number;
  visibility?: number;
  dew_point?: number;
}

export interface HourlyForecastItem {
  time: string;
  temperature: number;
  apparent_temperature: number;
  relative_humidity: number;
  dew_point: number;
  precipitation_probability: number;
  precipitation: number;
  weather_code: number;
  pressure: number;
  cloud_cover: number;
  visibility: number;
  wind_speed: number;
  wind_direction: number;
  uv_index: number;
}

export interface DailyForecastItem {
  date: string;
  weather_code: number;
  temperature_max: number;
  temperature_min: number;
  apparent_temperature_max: number;
  apparent_temperature_min: number;
  sunrise: string;
  sunset: string;
  uv_index_max: number;
  precipitation_sum: number;
  precipitation_probability_max: number;
  wind_speed_max: number;
  wind_gusts_max: number;
  wind_direction_dominant: number;
}

export interface MonthlyForecastDay {
  date: string;
  dayNumber: number;
  dayOfWeek: string;
  weather_code: number;
  temperature_max: number;
  temperature_min: number;
  precipitation_probability: number;
  precipitation_sum: number;
  conditionName: string;
  isForecast: boolean;
}

export interface AirQualityData {
  european_aqi: number;
  us_aqi: number;
  pm10: number;
  pm2_5: number;
  carbon_monoxide: number;
  nitrogen_dioxide: number;
  sulphur_dioxide: number;
  ozone: number;
  level: {
    label: string;
    description: string;
    color: string;
    textColor: string;
    healthAdvice: string;
  };
}

export interface WeatherData {
  location: GeoLocation;
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  monthly: MonthlyForecastDay[];
  airQuality?: AirQualityData;
  lastUpdated: string;
}

export type TempUnit = 'C' | 'F';
export type SpeedUnit = 'kmh' | 'ms';
