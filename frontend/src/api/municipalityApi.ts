/**
 * Municipality API
 * ================
 * API calls for municipality lookup operations.
 * 
 * Usage:
 *   import { lookupMunicipality } from '@/api/municipalityApi';
 *   
 *   const details = await lookupMunicipality('Berlin');
 */

import { httpClient } from './httpClient';
import { API_ENDPOINTS } from '../constants/api';
import type { MunicipalityDetails, MunicipalityLookupParams } from '../types/api';

// ---------------------------------------------------------------------------
// API Functions
// ---------------------------------------------------------------------------

/**
 * Look up a municipality by name.
 * 
 * @param name - Municipality name to search for
 * @returns Municipality details including geometry
 * @throws Error if municipality not found (404)
 */
export async function lookupMunicipality(name: string): Promise<MunicipalityDetails> {
    const params: MunicipalityLookupParams = { name };

    const response = await httpClient.get<MunicipalityDetails>(
        API_ENDPOINTS.MUNICIPALITY.LOOKUP,
        { params }
    );

    return response.data;
}

/**
 * Look up a municipality and return null if not found (instead of throwing)
 * 
 * @param name - Municipality name to search for
 * @returns Municipality details or null if not found
 */
export async function lookupMunicipalitySafe(
    name: string
): Promise<MunicipalityDetails | null> {
    try {
        return await lookupMunicipality(name);
    } catch (error) {
        // Return null for 404 errors, rethrow others
        if (error && typeof error === 'object' && 'status' in error) {
            if ((error as { status: number }).status === 404) {
                return null;
            }
        }
        throw error;
    }
}

/**
 * Extract bounding box from municipality details
 * 
 * @param municipality - Municipality details
 * @returns Bounding box [minLon, minLat, maxLon, maxLat] or undefined
 */
export function getMunicipalityBbox(
    municipality: MunicipalityDetails
): [number, number, number, number] | undefined {
    return municipality.bbox;
}

/**
 * Get the center point of a municipality
 * 
 * @param municipality - Municipality details
 * @returns [lon, lat] center point or undefined
 */
export function getMunicipalityCenter(
    municipality: MunicipalityDetails
): [number, number] | undefined {
    if (!municipality.bbox) return undefined;

    const [minLon, minLat, maxLon, maxLat] = municipality.bbox;
    return [(minLon + maxLon) / 2, (minLat + maxLat) / 2];
}
