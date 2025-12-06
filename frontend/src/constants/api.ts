// API Constants - Placeholder
// TODO: Define API endpoints and configuration

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
  },
  VITALITY: {
    INDICES: '/vitality/indices',
    ANALYZE: '/vitality/analyze',
  },
  SENTINEL: {
    SCENES: '/sentinel/scenes',
    DOWNLOAD: '/sentinel/download',
  },
  INGEST: {
    UPLOAD: '/ingest/upload',
    STATUS: '/ingest/status',
  },
} as const;
