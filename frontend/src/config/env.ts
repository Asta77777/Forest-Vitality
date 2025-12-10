// Environment Configuration - Placeholder
// TODO: Implement environment variable handling

export const env = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  SENTINEL_API_KEY: import.meta.env.VITE_SENTINEL_API_KEY || '',
  MAP_TILE_URL: import.meta.env.VITE_MAP_TILE_URL || '',
  IS_DEVELOPMENT: import.meta.env.DEV,
  IS_PRODUCTION: import.meta.env.PROD,
} as const;
