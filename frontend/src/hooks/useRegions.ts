// Regions Hook - Mock Implementation
// TODO: F2 should replace with React Query implementation

import { useState, useCallback } from 'react';
import type { Region, CreateRegionInput, GeoJSONPolygon } from '../types';

// Mock data for development
const MOCK_REGIONS: Region[] = [
    {
        id: 'region-1',
        name: 'Schwarzwald Nord',
        description: 'Nördlicher Teil des Schwarzwalds',
        geometry: {
            type: 'Polygon',
            coordinates: [[[8.0, 48.5], [8.5, 48.5], [8.5, 49.0], [8.0, 49.0], [8.0, 48.5]]],
        },
        areaHectares: 125000,
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-15T10:00:00Z',
        userId: 'user-123',
    },
    {
        id: 'region-2',
        name: 'Bayerischer Wald',
        description: 'Nationalpark Bayerischer Wald',
        geometry: {
            type: 'Polygon',
            coordinates: [[[13.2, 48.9], [13.5, 48.9], [13.5, 49.1], [13.2, 49.1], [13.2, 48.9]]],
        },
        areaHectares: 24250,
        createdAt: '2024-02-20T14:30:00Z',
        updatedAt: '2024-02-20T14:30:00Z',
        userId: 'user-123',
    },
    {
        id: 'region-3',
        name: 'Harz Nationalpark',
        description: 'Nationalpark Harz mit Brocken',
        geometry: {
            type: 'Polygon',
            coordinates: [[[10.5, 51.7], [10.9, 51.7], [10.9, 51.9], [10.5, 51.9], [10.5, 51.7]]],
        },
        areaHectares: 24700,
        createdAt: '2024-03-10T09:15:00Z',
        updatedAt: '2024-03-10T09:15:00Z',
        userId: 'user-123',
    },
];

interface UseRegionsReturn {
    regions: Region[];
    isLoading: boolean;
    error: string | null;
    selectedRegion: Region | null;
    selectRegion: (regionId: string | null) => void;
    createRegion: (input: CreateRegionInput) => Promise<Region>;
    deleteRegion: (regionId: string) => Promise<void>;
    refetch: () => void;
}

export const useRegions = (): UseRegionsReturn => {
    const [regions, setRegions] = useState<Region[]>(MOCK_REGIONS);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);

    const selectedRegion = regions.find((r) => r.id === selectedRegionId) || null;

    const selectRegion = useCallback((regionId: string | null) => {
        setSelectedRegionId(regionId);
    }, []);

    const createRegion = useCallback(async (input: CreateRegionInput): Promise<Region> => {
        setIsLoading(true);
        setError(null);

        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 500));

        const newRegion: Region = {
            id: `region-${Date.now()}`,
            name: input.name,
            description: input.description,
            geometry: input.geometry as GeoJSONPolygon,
            areaHectares: Math.floor(Math.random() * 50000) + 1000,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            userId: 'user-123',
        };

        setRegions((prev) => [...prev, newRegion]);
        setIsLoading(false);
        return newRegion;
    }, []);

    const deleteRegion = useCallback(async (regionId: string): Promise<void> => {
        setIsLoading(true);
        setError(null);

        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 300));

        setRegions((prev) => prev.filter((r) => r.id !== regionId));
        if (selectedRegionId === regionId) {
            setSelectedRegionId(null);
        }
        setIsLoading(false);
    }, [selectedRegionId]);

    const refetch = useCallback(() => {
        setIsLoading(true);
        // Simulate refetch
        setTimeout(() => {
            setIsLoading(false);
        }, 300);
    }, []);

    return {
        regions,
        isLoading,
        error,
        selectedRegion,
        selectRegion,
        createRegion,
        deleteRegion,
        refetch,
    };
};
