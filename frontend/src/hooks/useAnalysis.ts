/**
 * Analysis Hooks - React Query hooks for regions, analysis, and Sentinel data
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as vitalityApi from '../api/vitalityApi';
import * as sentinelApi from '../api/sentinelApi';
import * as ingestApi from '../api/ingestApi';
import type { Region, SentinelSearchParams } from '../types/vitality';

// Query keys for cache management
export const queryKeys = {
  regions: ['regions'] as const,
  region: (id: string) => ['regions', id] as const,
  analysis: (regionId: string) => ['analysis', regionId] as const,
  sentinelScenes: (params: SentinelSearchParams) => ['sentinel', params] as const,
};

/**
 * Fetch all regions for the current user
 */
export const useRegions = () => {
  return useQuery({
    queryKey: queryKeys.regions,
    queryFn: vitalityApi.getRegions,
  });
};

/**
 * Fetch a specific region by ID
 */
export const useRegion = (id: string) => {
  return useQuery({
    queryKey: queryKeys.region(id),
    queryFn: () => vitalityApi.getRegionById(id),
    enabled: !!id, // Only fetch if id exists
  });
};

/**
 * Create a new region
 */
export const useCreateRegion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: vitalityApi.createRegion,
    onSuccess: () => {
      // Invalidate regions cache to refetch the list
      queryClient.invalidateQueries({ queryKey: queryKeys.regions });
    },
  });
};

/**
 * Update an existing region
 */
export const useUpdateRegion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Region> }) =>
      vitalityApi.updateRegion(id, data),
    onSuccess: (_, variables) => {
      // Invalidate both the specific region and the regions list
      queryClient.invalidateQueries({ queryKey: queryKeys.region(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.regions });
    },
  });
};

/**
 * Delete a region
 */
export const useDeleteRegion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: vitalityApi.deleteRegion,
    onSuccess: () => {
      // Invalidate regions cache after deletion
      queryClient.invalidateQueries({ queryKey: queryKeys.regions });
    },
  });
};

/**
 * Run vegetation index analysis on a region
 */
export const useRunAnalysis = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: vitalityApi.runAnalysis,
    onSuccess: (_, variables) => {
      // Invalidate analysis cache for this region
      queryClient.invalidateQueries({ queryKey: queryKeys.analysis(variables.region_id) });
    },
  });
};

/**
 * Fetch analysis results for a region
 */
export const useAnalysisResults = (regionId: string) => {
  return useQuery({
    queryKey: queryKeys.analysis(regionId),
    queryFn: () => vitalityApi.getAnalysisResults(regionId),
    enabled: !!regionId, // Only fetch if regionId exists
  });
};

/**
 * Search for Sentinel-2 scenes
 */
export const useSentinelScenes = (params: SentinelSearchParams) => {
  return useQuery({
    queryKey: queryKeys.sentinelScenes(params),
    queryFn: () => sentinelApi.searchSentinelScenes(params),
    enabled: params.bbox.length === 4, // Only fetch if bbox is valid
  });
};

/**
 * Trigger data ingestion for Sentinel scenes
 */
export const useTriggerIngestion = () => {
  return useMutation({
    mutationFn: ingestApi.triggerIngestion,
  });
};
