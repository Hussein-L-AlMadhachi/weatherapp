<script lang="ts">
  import type { CurrentWeather } from './weather';
  import { getWeatherInfo, type WeatherIconName } from './weather';
  import { 
    Sun, CloudSun, Cloud, CloudFog, CloudDrizzle, 
    CloudRain, CloudRainWind, CloudSnow, Snowflake, 
    CloudLightning, Thermometer, Droplets, Wind 
  } from 'lucide-svelte';
  
  interface Props {
    location: string;
    country: string;
    weather: CurrentWeather;
  }
  
  let { location, country, weather }: Props = $props();
  
  $effect(() => {
    weatherInfo = getWeatherInfo(weather.weatherCode);
  });
  
  let weatherInfo = $state(getWeatherInfo(weather.weatherCode));
  
  const iconComponents: Record<WeatherIconName, typeof Sun> = {
    'sun': Sun,
    'cloud-sun': CloudSun,
    'cloud': Cloud,
    'cloud-fog': CloudFog,
    'cloud-drizzle': CloudDrizzle,
    'cloud-rain': CloudRain,
    'cloud-rain-wind': CloudRainWind,
    'cloud-snow': CloudSnow,
    'snowflake': Snowflake,
    'cloud-lightning': CloudLightning,
  };
</script>

<div class="weather-card">
  <div class="location">
    <h2 class="city">{location}</h2>
    <span class="country">{country}</span>
  </div>
  
  <div class="current-weather">
    <span class="weather-icon">
      <svelte:component this={iconComponents[weatherInfo.icon]} size={64} strokeWidth={1.5} />
    </span>
    <div class="temperature">
      <span class="temp-value">{weather.temperature}</span>
      <span class="temp-unit">°C</span>
    </div>
  </div>
  
  <p class="description">{weatherInfo.description}</p>
  
  <div class="details">
    <div class="detail-item">
      <span class="detail-icon">
        <Thermometer size={20} />
      </span>
      <div class="detail-info">
        <span class="detail-label">Feels like</span>
        <span class="detail-value">{weather.feelsLike}°C</span>
      </div>
    </div>
    
    <div class="detail-item">
      <span class="detail-icon">
        <Droplets size={20} />
      </span>
      <div class="detail-info">
        <span class="detail-label">Humidity</span>
        <span class="detail-value">{weather.humidity}%</span>
      </div>
    </div>
    
    <div class="detail-item">
      <span class="detail-icon">
        <Wind size={20} />
      </span>
      <div class="detail-info">
        <span class="detail-label">Wind</span>
        <span class="detail-value">{weather.windSpeed} km/h</span>
      </div>
    </div>
  </div>
</div>

<style>
  .weather-card {
    background: var(--color-bg-card);
    border-radius: var(--radius-lg);
    padding: 32px;
    text-align: center;
    width: 100%;
    max-width: 400px;
  }

  .location {
    margin-bottom: 24px;
  }

  .city {
    font-size: 1.75rem;
    font-weight: 700;
    color: var(--color-text-primary);
    margin: 0;
  }

  .country {
    font-size: 1rem;
    color: var(--color-text-secondary);
  }

  .current-weather {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    margin-bottom: 16px;
  }

  .weather-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-primary);
  }

  .temperature {
    display: flex;
    align-items: flex-start;
  }

  .temp-value {
    font-size: 4rem;
    font-weight: 700;
    color: var(--color-text-primary);
    line-height: 1;
  }

  .temp-unit {
    font-size: 1.5rem;
    font-weight: 500;
    color: var(--color-text-secondary);
    margin-top: 8px;
  }

  .description {
    font-size: 1.125rem;
    color: var(--color-text-secondary);
    margin-bottom: 24px;
  }

  .details {
    display: flex;
    justify-content: center;
    gap: 24px;
    padding-top: 24px;
    border-top: 1px solid var(--color-border-light);
  }

  .detail-item {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .detail-icon {
    display: flex;
    align-items: center;
    color: var(--color-text-muted);
  }

  .detail-info {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }

  .detail-label {
    font-size: 0.75rem;
    color: var(--color-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .detail-value {
    font-size: 1rem;
    font-weight: 600;
    color: var(--color-text-primary);
  }

  @media (max-width: 480px) {
    .weather-card {
      padding: 24px;
    }

    .details {
      flex-direction: column;
      gap: 16px;
      align-items: center;
    }

    .detail-item {
      width: 100%;
      justify-content: center;
    }
  }
</style>
