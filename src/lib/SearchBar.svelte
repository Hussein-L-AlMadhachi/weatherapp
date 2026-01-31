<script lang="ts">
  import { Search, Loader2, MapPin } from 'lucide-svelte';
  import { createEventDispatcher } from 'svelte';
  import { searchCities, type GeoLocation } from './weather';
  
  const dispatch = createEventDispatcher<{ search: string; selectCity: GeoLocation }>();
  
  let query = $state('');
  let isLoading = $state(false);
  let suggestions = $state<GeoLocation[]>([]);
  let showSuggestions = $state(false);
  let isSearchingSuggestions = $state(false);
  let debounceTimer: ReturnType<typeof setTimeout>;
  let selectedIndex = $state(-1);
  
  export function setLoading(loading: boolean) {
    isLoading = loading;
  }
  
  function handleInput() {
    selectedIndex = -1;
    
    // Debounce the API call
    clearTimeout(debounceTimer);
    
    if (query.trim().length < 2) {
      suggestions = [];
      showSuggestions = false;
      return;
    }
    
    isSearchingSuggestions = true;
    debounceTimer = setTimeout(async () => {
      try {
        suggestions = await searchCities(query, 5);
        showSuggestions = suggestions.length > 0;
      } catch {
        suggestions = [];
        showSuggestions = false;
      } finally {
        isSearchingSuggestions = false;
      }
    }, 300);
  }
  
  function handleSubmit(e: Event) {
    e.preventDefault();
    if (query.trim()) {
      showSuggestions = false;
      dispatch('search', query.trim());
    }
  }
  
  function selectSuggestion(city: GeoLocation) {
    query = `${city.name}, ${city.country}`;
    showSuggestions = false;
    dispatch('selectCity', city);
  }
  
  function handleKeydown(e: KeyboardEvent) {
    if (!showSuggestions || suggestions.length === 0) return;
    
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIndex = (selectedIndex + 1) % suggestions.length;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIndex = selectedIndex <= 0 ? suggestions.length - 1 : selectedIndex - 1;
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault();
      selectSuggestion(suggestions[selectedIndex]);
    } else if (e.key === 'Escape') {
      showSuggestions = false;
      selectedIndex = -1;
    }
  }
  
  function handleBlur() {
    // Delay hiding to allow click on suggestion
    setTimeout(() => {
      showSuggestions = false;
      selectedIndex = -1;
    }, 200);
  }
  
  function handleFocus() {
    if (suggestions.length > 0 && query.trim().length >= 2) {
      showSuggestions = true;
    }
  }
</script>

<form class="search-bar" onsubmit={handleSubmit}>
  <div class="search-input-wrapper">
    <span class="search-icon">
      {#if isSearchingSuggestions}
        <Loader2 size={18} class="animate-spin" />
      {:else}
        <Search size={18} />
      {/if}
    </span>
    <input
      type="text"
      bind:value={query}
      oninput={handleInput}
      onkeydown={handleKeydown}
      onblur={handleBlur}
      onfocus={handleFocus}
      placeholder="Search for a city..."
      class="search-input"
      disabled={isLoading}
      autocomplete="off"
    />
    
    {#if showSuggestions}
      <div class="suggestions-dropdown">
        {#each suggestions as city, index}
          <button
            type="button"
            class="suggestion-item"
            class:selected={index === selectedIndex}
            onclick={() => selectSuggestion(city)}
          >
            <MapPin size={16} />
            <span class="suggestion-text">
              <span class="suggestion-city">{city.name}</span>
              <span class="suggestion-country">{city.country}</span>
            </span>
          </button>
        {/each}
      </div>
    {/if}
  </div>
  <button type="submit" class="search-button" disabled={isLoading || !query.trim()}>
    {#if isLoading}
      <span class="spinner">
        <Loader2 size={20} class="animate-spin" />
      </span>
    {:else}
      Search
    {/if}
  </button>
</form>

<style>
  .search-bar {
    display: flex;
    gap: 12px;
    width: 100%;
    max-width: 500px;
  }

  .search-input-wrapper {
    flex: 1;
    position: relative;
    display: flex;
    align-items: center;
  }

  .search-icon {
    position: absolute;
    left: 16px;
    display: flex;
    align-items: center;
    color: var(--color-text-muted);
    pointer-events: none;
    z-index: 1;
  }

  .search-icon :global(svg) {
    animation: none;
  }

  .search-icon :global(.animate-spin) {
    animation: spin 1s linear infinite;
  }

  .search-input {
    width: 100%;
    padding: 14px 14px 14px 48px;
    border: 2px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-bg-card);
    color: var(--color-text-primary);
    font-size: 1rem;
    font-family: inherit;
    transition: all 0.2s ease;
  }

  .search-input:focus {
    outline: none;
    border-color: var(--color-primary);
    border-width: 1px;
  }

  .search-input::placeholder {
    color: var(--color-text-muted);
  }

  .search-input:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .suggestions-dropdown {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    margin-top: 4px;
    background: var(--color-bg-card);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    border-width: 1px;
    overflow: hidden;
    z-index: 100;
  }

  .suggestion-item {
    width: 100%;
    padding: 12px 16px;
    display: flex;
    align-items: center;
    gap: 12px;
    background: none;
    border: none;
    cursor: pointer;
    text-align: left;
    font-family: inherit;
    color: var(--color-text-primary);
    transition: background-color 0.15s ease;
  }

  .suggestion-item:hover,
  .suggestion-item.selected {
    background: var(--color-bg-card-hover);
  }

  .suggestion-item :global(svg) {
    color: var(--color-text-muted);
    flex-shrink: 0;
  }

  .suggestion-text {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .suggestion-city {
    font-weight: 500;
    font-size: 0.95rem;
  }

  .suggestion-country {
    font-size: 0.8rem;
    color: var(--color-text-muted);
  }

  .search-button {
    padding: 14px 28px;
    border: none;
    border-radius: var(--radius-lg);
    background: var(--color-primary);
    color: var(--color-text-inverse);
    font-size: 1rem;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 100px;
  }

  .search-button:hover:not(:disabled) {
    background: var(--color-primary-hover);
    box-shadow: var(--shadow-md);
    transform: translateY(-1px);
  }

  .search-button:active:not(:disabled) {
    transform: translateY(0);
  }

  .search-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .spinner {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .spinner :global(svg) {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (max-width: 480px) {
    .search-bar {
      flex-direction: column;
    }

    .search-button {
      width: 100%;
    }
  }
</style>
