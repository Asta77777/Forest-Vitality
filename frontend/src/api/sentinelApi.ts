/**
 * Sentinel API - Fetch Sentinel-2 satellite imagery metadata
 */
import { httpClient } from './httpClient';
import type { SceneMetadata, SentinelSearchParams } from '../types/vitality';

/**
 * Search for Sentinel-2 scenes matching the given criteria
 * Endpoint: GET /sentinel/fetch
 */
export const searchSentinelScenes = async (
  params: SentinelSearchParams
): Promise<SceneMetadata[]> => {
  const response = await httpClient.get<SceneMetadata[]>('/sentinel/fetch', {
    params: {
      bbox: params.bbox,
      date_from: params.date_from,
      date_to: params.date_to,
      cloud_cover_max: params.cloud_cover_max,
      processing_level: params.processing_level,
    },
  });
  
  return response.data;
};
