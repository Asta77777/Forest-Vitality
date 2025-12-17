/**
 * Vitality Types - Vegetation indices, analysis results, and satellite data
 */
import type { Geometry, Polygon, MultiPolygon } from 'geojson';

// Vegetation index types supported by the backend
export type VegetationIndexType = 'NDVI' | 'EVI' | 'NDMI' | 'NDWI';

// Processing levels for Sentinel-2 imagery
export type ProcessingLevel = 'L1C' | 'L2A';

// Spectral band from Sentinel-2 satellite
export interface Band {
  name: string; // e.g., "B04" (Red), "B08" (NIR)
  href: string; // Download URL for the band data
}

// Sentinel-2 scene metadata
export interface SceneMetadata {
  id: string; // Unique scene identifier
  product_id: string; // Sentinel product ID
  acquisition_date: string; // ISO 8601 date string
  cloud_coverage: number; // Percentage (0-100)
  tile_id: string; // Sentinel tile ID (e.g., "31TCJ")
  footprint: Geometry; // Geographic boundary of the scene
  bands: Band[]; // Available spectral bands
  processing_level: ProcessingLevel; // L1C or L2A
}

// User-defined region for analysis
export interface Region {
  id: string; // Unique region identifier
  name: string; // User-provided name
  geometry: Polygon | MultiPolygon; // Region boundary
  created_at: string; // ISO 8601 date string
  user_id?: string; // Owner (if auth is enabled)
}

// Vegetation index calculation result
export interface IndexResult {
  index_type: VegetationIndexType; // Which index was calculated
  mean: number; // Average value across the region
  min: number; // Minimum value
  max: number; // Maximum value
  std: number; // Standard deviation
  median: number; // Median value
}

// Complete analysis result for a region
export interface AnalysisResult {
  id: string; // Unique analysis identifier
  region_id: string; // Associated region
  scene_id: string; // Scene used for analysis
  acquisition_date: string; // Date of satellite imagery
  indices: IndexResult[]; // Calculated vegetation indices
  image_url?: string; // URL to visualization (optional)
  created_at: string; // When the analysis was run
}

// Request payload for triggering analysis
export interface AnalysisRequest {
  region_id: string; // Region to analyze
  index_types: VegetationIndexType[]; // Which indices to calculate
  date_from: string; // Start date (YYYY-MM-DD)
  date_to: string; // End date (YYYY-MM-DD)
  cloud_cover_max?: number; // Maximum acceptable cloud coverage (default: 20)
}

// Time-series data point for trend visualization
export interface TimeSeriesDataPoint {
  date: string; // ISO 8601 date
  value: number; // Index value
  cloud_coverage: number; // Cloud percentage for this scene
}

// Time-series analysis result
export interface TimeSeriesResult {
  region_id: string;
  index_type: VegetationIndexType;
  data_points: TimeSeriesDataPoint[];
  trend?: 'increasing' | 'decreasing' | 'stable'; // Optional trend analysis
}

// Sentinel data search filters
export interface SentinelSearchParams {
  bbox: [number, number, number, number]; // [min_lon, min_lat, max_lon, max_lat]
  date_from: string; // YYYY-MM-DD
  date_to: string; // YYYY-MM-DD
  cloud_cover_max?: number; // Maximum cloud coverage percentage
  processing_level?: ProcessingLevel; // L1C or L2A
}

// Ingestion job status
export type IngestionStatus = 'pending' | 'processing' | 'completed' | 'failed';

// Data ingestion job
export interface IngestionJob {
  id: string;
  status: IngestionStatus;
  scene_id: string;
  started_at: string;
  completed_at?: string;
  error_message?: string;
}
