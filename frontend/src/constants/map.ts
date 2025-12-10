// Map Constants - Placeholder
// TODO: Define map configuration constants

export const MAP_CONFIG = {
  DEFAULT_CENTER: [51.1657, 10.4515] as [number, number], // Germany center
  DEFAULT_ZOOM: 6,
  MIN_ZOOM: 3,
  MAX_ZOOM: 18,
  TILE_LAYER: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
} as const;

export const INDEX_COLORS = {
  NDVI: {
    LOW: '#d73027',
    MEDIUM: '#fee08b',
    HIGH: '#1a9850',
  },
  // Add more indices as needed
} as const;
