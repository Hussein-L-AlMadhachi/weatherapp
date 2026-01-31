<script lang="ts">
  import type { DailyForecast } from './weather';
  import { getWeatherInfo, type WeatherIconName } from './weather';
  import { 
    Sun, CloudSun, Cloud, CloudFog, CloudDrizzle, 
    CloudRain, CloudRainWind, CloudSnow, Snowflake, 
    CloudLightning 
  } from 'lucide-svelte';
  
  interface Props {
    forecast: DailyForecast[];
  }
  
  let { forecast }: Props = $props();
  
  function formatDate(dateStr: string, index: number): string {
    if (index === 0) return 'Today';
    if (index === 1) return 'Tomorrow';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }
  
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

<div class="forecast-container">
  <h3 class="forecast-title">7-Day Forecast</h3>
  <div class="forecast-scroll">
    {#each forecast as day, index}
      <div class="forecast-card">
        <span class="forecast-date">{formatDate(day.date, index)}</span>
        <span class="forecast-icon">
          <svelte:component this={iconComponents[getWeatherInfo(day.weatherCode).icon]} size={32} strokeWidth={1.5} />
        </span>
        <div class="forecast-temps">
          <span class="temp-high">{day.tempMax}°</span>
          <span class="temp-low">{day.tempMin}°</span>
        </div>
      </div>
    {/each}
  </div>
</div>

<style>
  .forecast-container {
    width: 100%;
    max-width: 700px;
  }

  .forecast-title {
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--color-text-primary);
    margin-bottom: 16px;
  }

  .forecast-scroll {
    display: flex;
    gap: 12px;
    padding-bottom: 8px;
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
  }

  .forecast-card {
    flex: 0 0 auto;
    width: 90px;
    background: var(--color-bg-card);
    border-radius: var(--radius-md);
    padding: 16px 12px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    scroll-snap-align: start;
    transition: transform 0.2s ease;
  }

  .forecast-card:hover {
    border-width: 1px;
    border-color: var(--color-primary);
  }

  .forecast-date {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--color-text-secondary);
    text-align: center;
    white-space: nowrap;
  }

  .forecast-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-primary);
  }

  .forecast-temps {
    display: flex;
    gap: 8px;
    font-size: 0.875rem;
  }

  .temp-high {
    font-weight: 600;
    color: var(--color-text-primary);
  }

  .temp-low {
    color: var(--color-text-muted);
  }

  /* Hide scrollbar but keep functionality */
  .forecast-scroll::-webkit-scrollbar {
    height: 4px;
  }

  .forecast-scroll::-webkit-scrollbar-track {
    background: transparent;
  }

  .forecast-scroll::-webkit-scrollbar-thumb {
    background: var(--color-border);
    border-radius: 2px;
  }
</style>
