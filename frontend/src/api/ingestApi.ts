/**
 * Ingest API - Trigger data ingestion for Sentinel-2 scenes
 */
import { httpClient } from './httpClient';
import type { IngestionJob } from '../types/vitality';

export interface IngestRequest {
  bbox: [number, number, number, number]; // [min_lon, min_lat, max_lon, max_lat]
  from_date: string; // YYYY-MM-DD
  to_date: string; // YYYY-MM-DD
}

/**
 * Trigger data ingestion for the specified region and date range
 * Endpoint: POST /ingest/
 */
export const triggerIngestion = async (
  request: IngestRequest
): Promise<IngestionJob> => {
  const response = await httpClient.post<IngestionJob>('/ingest/', null, {
    params: {
      bbox: request.bbox,
      from_date: request.from_date,
      to_date: request.to_date,
    },
  });
  
  return response.data;
};
