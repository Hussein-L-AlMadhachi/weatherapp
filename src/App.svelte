<script lang="ts">
  import { CloudSun, Globe, AlertTriangle } from 'lucide-svelte';
  import SearchBar from './lib/SearchBar.svelte';
  import WeatherCard from './lib/WeatherCard.svelte';
  import ForecastCard from './lib/ForecastCard.svelte';
  import { getWeatherByCity, fetchWeather, type WeatherData, type GeoLocation } from './lib/weather';
  
  let weatherData = $state<WeatherData | null>(null);
  let isLoading = $state(false);
  let error = $state<string | null>(null);
  let searchBar: SearchBar;
  
  async function handleSearch(event: CustomEvent<string>) {
    const city = event.detail;
    isLoading = true;
    error = null;
    searchBar?.setLoading(true);
    
    try {
      weatherData = await getWeatherByCity(city);
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to fetch weather data';
      weatherData = null;
    } finally {
      isLoading = false;
      searchBar?.setLoading(false);
    }
  }
  
  async function handleSelectCity(event: CustomEvent<GeoLocation>) {
    const location = event.detail;
    isLoading = true;
    error = null;
    searchBar?.setLoading(true);
    
    try {
      weatherData = await fetchWeather(location);
    } catch (err) {
      error = err instanceof Error ? err.message : 'Failed to fetch weather data';
      weatherData = null;
    } finally {
      isLoading = false;
      searchBar?.setLoading(false);
    }
  }
</script>

<main class="app">
  <header class="header">
    <h1 class="title">
      <span class="title-icon">
        <CloudSun size={40} strokeWidth={1.5} />
      </span>
      Weather App
    </h1>
    <p class="subtitle">Search for any city to get the current weather and forecast</p>
  </header>
  
  <section class="search-section">
    <SearchBar bind:this={searchBar} on:search={handleSearch} on:selectCity={handleSelectCity} />
  </section>
  
  {#if error}
    <div class="error-message">
      <span class="error-icon">
        <AlertTriangle size={24} />
      </span>
      <p>{error}</p>
    </div>
  {/if}
  
  {#if weatherData}
    <section class="weather-section">
      <WeatherCard 
        location={weatherData.location} 
        country={weatherData.country}
        weather={weatherData.current} 
      />
    </section>
    
    <section class="forecast-section">
      <ForecastCard forecast={weatherData.forecast} />
    </section>
  {:else if !error && !isLoading}
    <div class="empty-state">
      <span class="empty-icon">
        <Globe size={64} strokeWidth={1} />
      </span>
      <p>Enter a city name to get started</p>
    </div>
  {/if}
</main>

<style>
  .app {
    min-height: 100vh;
    padding: 40px 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .header {
    text-align: center;
    margin-bottom: 40px;
  }

  .title {
    font-size: 2.5rem;
    font-weight: 700;
    color: var(--color-text-primary);
    margin: 0 0 8px 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }

  .title-icon {
    display: flex;
    align-items: center;
    color: var(--color-primary);
  }

  .subtitle {
    font-size: 1.125rem;
    color: var(--color-text-secondary);
    margin: 0;
  }

  .search-section {
    width: 100%;
    display: flex;
    justify-content: center;
    margin-bottom: 40px;
  }

  .weather-section {
    display: flex;
    justify-content: center;
    margin-bottom: 32px;
  }

  .forecast-section {
    display: flex;
    justify-content: center;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .error-message {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 24px;
    background: var(--color-danger-light);
    border: 1px solid var(--color-danger);
    border-radius: var(--radius-md);
    margin-bottom: 24px;
    max-width: 500px;
  }

  .error-icon {
    display: flex;
    color: var(--color-danger);
  }

  .error-message p {
    margin: 0;
    color: var(--color-danger);
    font-weight: 500;
  }

  .empty-state {
    text-align: center;
    padding: 60px 20px;
    color: var(--color-text-muted);
  }

  .empty-icon {
    display: flex;
    justify-content: center;
    margin-bottom: 16px;
  }

  @keyframes pulse {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.05); opacity: 0.8; }
  }

  .empty-state p {
    margin: 0;
    font-size: 1.125rem;
  }

  @media (max-width: 480px) {
    .app {
      padding: 24px 16px;
    }

    .title {
      font-size: 1.75rem;
    }
  }
</style>
