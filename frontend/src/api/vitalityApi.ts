/**
 * Vitality API - Regions management and vegetation index analysis
 */
import { httpClient } from './httpClient';
import type { Region, AnalysisRequest, AnalysisResult } from '../types/vitality';

/**
 * Get all regions for the current user
 * Endpoint: GET /regions
 */
export const getRegions = async (): Promise<Region[]> => {
  const response = await httpClient.get<Region[]>('/regions');
  return response.data;
};

/**
 * Get a specific region by ID
 * Endpoint: GET /regions/{id}
 */
export const getRegionById = async (id: string): Promise<Region> => {
  const response = await httpClient.get<Region>(`/regions/${id}`);
  return response.data;
};

/**
 * Create a new region
 * Endpoint: POST /regions
 */
export const createRegion = async (region: Omit<Region, 'id' | 'created_at'>): Promise<Region> => {
  const response = await httpClient.post<Region>('/regions', region);
  return response.data;
};

/**
 * Update an existing region
 * Endpoint: PUT /regions/{id}
 */
export const updateRegion = async (id: string, region: Partial<Region>): Promise<Region> => {
  const response = await httpClient.put<Region>(`/regions/${id}`, region);
  return response.data;
};

/**
 * Delete a region
 * Endpoint: DELETE /regions/{id}
 */
export const deleteRegion = async (id: string): Promise<void> => {
  await httpClient.delete(`/regions/${id}`);
};

/**
 * Trigger vegetation index analysis for a region
 * Endpoint: POST /analysis
 */
export const runAnalysis = async (request: AnalysisRequest): Promise<AnalysisResult> => {
  const response = await httpClient.post<AnalysisResult>('/analysis', request);
  return response.data;
};

/**
 * Get analysis results for a region
 * Endpoint: GET /analysis?region_id={regionId}
 */
export const getAnalysisResults = async (regionId: string): Promise<AnalysisResult[]> => {
  const response = await httpClient.get<AnalysisResult[]>('/analysis', {
    params: { region_id: regionId },
  });
  return response.data;
};

/**
 * Get a specific analysis result by ID
 * Endpoint: GET /analysis/{id}
 */
export const getAnalysisById = async (id: string): Promise<AnalysisResult> => {
  const response = await httpClient.get<AnalysisResult>(`/analysis/${id}`);
  return response.data;
};
