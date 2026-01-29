// Map Constants - Placeholder
// TODO: Define map configuration constants

export const MAP_CONFIG = {
  DEFAULT_CENTER: [51.1657, 10.4515] as [number, number], // Germany center
  DEFAULT_ZOOM: 6,
  MIN_ZOOM: 5, // Restrict zoom out
  MAX_ZOOM: 18,
  // Approximate bounds for Germany with some padding [[South, West], [North, East]]
  MAX_BOUNDS: [[47.0, 5.5], [55.5, 15.5]] as [[number, number], [number, number]],
  // Esri World Topo Map - shows forests (green), water, urban (grey), terrain
  TILE_LAYER: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
  attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, TomTom, Intermap, iPC, USGS, FAO, NPS, NRCAN, GeoBase, Kadaster NL, Ordnance Survey, Esri Japan, METI, Esri China (Hong Kong), and the GIS User Community',
  TITILER_ENDPOINT: 'http://localhost:8082',
} as const;

export const INDEX_COLORS = {
  NDVI: {
    LOW: '#d73027',
    MEDIUM: '#fee08b',
    HIGH: '#1a9850',
  },
  // Add more indices as needed
} as const;
