// Open-Meteo Weather API Service
// Free weather API - no API key required

export interface CurrentWeather {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  isDay: boolean;
}

export interface DailyForecast {
  date: string;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
}

export interface WeatherData {
  location: string;
  country: string;
  current: CurrentWeather;
  forecast: DailyForecast[];
}

export interface GeoLocation {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

// Weather code to icon name mapping (Lucide icon names)
export type WeatherIconName = 
  | 'sun'
  | 'cloud-sun'
  | 'cloud'
  | 'cloud-fog'
  | 'cloud-drizzle'
  | 'cloud-rain'
  | 'cloud-rain-wind'
  | 'cloud-snow'
  | 'snowflake'
  | 'cloud-lightning';

const weatherDescriptions: Record<number, { description: string; icon: WeatherIconName }> = {
  0: { description: 'Clear sky', icon: 'sun' },
  1: { description: 'Mainly clear', icon: 'cloud-sun' },
  2: { description: 'Partly cloudy', icon: 'cloud-sun' },
  3: { description: 'Overcast', icon: 'cloud' },
  45: { description: 'Foggy', icon: 'cloud-fog' },
  48: { description: 'Depositing rime fog', icon: 'cloud-fog' },
  51: { description: 'Light drizzle', icon: 'cloud-drizzle' },
  53: { description: 'Moderate drizzle', icon: 'cloud-drizzle' },
  55: { description: 'Dense drizzle', icon: 'cloud-drizzle' },
  56: { description: 'Light freezing drizzle', icon: 'cloud-snow' },
  57: { description: 'Dense freezing drizzle', icon: 'cloud-snow' },
  61: { description: 'Slight rain', icon: 'cloud-rain' },
  63: { description: 'Moderate rain', icon: 'cloud-rain' },
  65: { description: 'Heavy rain', icon: 'cloud-rain-wind' },
  66: { description: 'Light freezing rain', icon: 'cloud-snow' },
  67: { description: 'Heavy freezing rain', icon: 'cloud-snow' },
  71: { description: 'Slight snow', icon: 'cloud-snow' },
  73: { description: 'Moderate snow', icon: 'cloud-snow' },
  75: { description: 'Heavy snow', icon: 'snowflake' },
  77: { description: 'Snow grains', icon: 'snowflake' },
  80: { description: 'Slight rain showers', icon: 'cloud-rain' },
  81: { description: 'Moderate rain showers', icon: 'cloud-rain' },
  82: { description: 'Violent rain showers', icon: 'cloud-rain-wind' },
  85: { description: 'Slight snow showers', icon: 'cloud-snow' },
  86: { description: 'Heavy snow showers', icon: 'snowflake' },
  95: { description: 'Thunderstorm', icon: 'cloud-lightning' },
  96: { description: 'Thunderstorm with slight hail', icon: 'cloud-lightning' },
  99: { description: 'Thunderstorm with heavy hail', icon: 'cloud-lightning' },
};

export function getWeatherInfo(code: number): { description: string; icon: WeatherIconName } {
  return weatherDescriptions[code] || { description: 'Unknown', icon: 'cloud' };
}

// Search for multiple cities (for autocomplete)
export async function searchCities(query: string, count: number = 5): Promise<GeoLocation[]> {
  if (!query.trim() || query.length < 2) {
    return [];
  }
  
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=${count}&language=en&format=json`
  );
  
  if (!response.ok) {
    return [];
  }
  
  const data = await response.json();
  
  if (!data.results || data.results.length === 0) {
    return [];
  }
  
  return data.results.map((result: any) => ({
    name: result.name,
    country: result.country || '',
    latitude: result.latitude,
    longitude: result.longitude,
  }));
}

// Search for a city using Open-Meteo Geocoding API
export async function searchCity(query: string): Promise<GeoLocation | null> {
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`
  );
  
  if (!response.ok) {
    throw new Error('Failed to search for city');
  }
  
  const data = await response.json();
  
  if (!data.results || data.results.length === 0) {
    return null;
  }
  
  const result = data.results[0];
  return {
    name: result.name,
    country: result.country || '',
    latitude: result.latitude,
    longitude: result.longitude,
  };
}

// Fetch weather data for given coordinates
export async function fetchWeather(location: GeoLocation): Promise<WeatherData> {
  const { latitude, longitude, name, country } = location;
  
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
  );
  
  if (!response.ok) {
    throw new Error('Failed to fetch weather data');
  }
  
  const data = await response.json();
  
  return {
    location: name,
    country: country,
    current: {
      temperature: Math.round(data.current.temperature_2m),
      feelsLike: Math.round(data.current.apparent_temperature),
      humidity: data.current.relative_humidity_2m,
      windSpeed: Math.round(data.current.wind_speed_10m),
      weatherCode: data.current.weather_code,
      isDay: data.current.is_day === 1,
    },
    forecast: data.daily.time.map((date: string, index: number) => ({
      date,
      tempMax: Math.round(data.daily.temperature_2m_max[index]),
      tempMin: Math.round(data.daily.temperature_2m_min[index]),
      weatherCode: data.daily.weather_code[index],
    })),
  };
}

// Main function to get weather by city name
export async function getWeatherByCity(cityName: string): Promise<WeatherData> {
  const location = await searchCity(cityName);
  
  if (!location) {
    throw new Error(`City "${cityName}" not found`);
  }
  
  return fetchWeather(location);
}
