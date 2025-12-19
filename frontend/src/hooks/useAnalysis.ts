// Analysis Hook - Mock Implementation
// TODO: F2 should replace with React Query implementation

import { useState, useCallback } from 'react';
import type { AnalysisRequest, AnalysisResult, AnalysisJob } from '../types/vitality';
import { AnalysisStatus, VegetationIndex } from '../types/vitality';

// Mock analysis results
const MOCK_RESULTS: AnalysisResult[] = [
    {
        id: 'analysis-1',
        regionId: 'region-1',
        indexType: VegetationIndex.NDVI,
        startDate: '2024-06-01',
        endDate: '2024-06-30',
        stats: { min: 0.12, max: 0.89, mean: 0.65, median: 0.68, stdDev: 0.15 },
        createdAt: '2024-07-01T10:00:00Z',
        status: AnalysisStatus.COMPLETED,
    },
    {
        id: 'analysis-2',
        regionId: 'region-2',
        indexType: VegetationIndex.NDMI,
        startDate: '2024-05-01',
        endDate: '2024-05-31',
        stats: { min: -0.2, max: 0.75, mean: 0.42, median: 0.45, stdDev: 0.18 },
        createdAt: '2024-06-05T14:30:00Z',
        status: AnalysisStatus.COMPLETED,
    },
];

interface UseAnalysisReturn {
    results: AnalysisResult[];
    currentJob: AnalysisJob | null;
    isLoading: boolean;
    error: string | null;
    runAnalysis: (request: AnalysisRequest) => Promise<AnalysisJob>;
    getResultsByRegion: (regionId: string) => AnalysisResult[];
    getResultById: (analysisId: string) => AnalysisResult | undefined;
}

export const useAnalysis = (): UseAnalysisReturn => {
    const [results, setResults] = useState<AnalysisResult[]>(MOCK_RESULTS);
    const [currentJob, setCurrentJob] = useState<AnalysisJob | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const runAnalysis = useCallback(async (request: AnalysisRequest): Promise<AnalysisJob> => {
        setIsLoading(true);
        setError(null);

        const jobId = `job-${Date.now()}`;
        const job: AnalysisJob = {
            jobId,
            status: AnalysisStatus.PENDING,
            progress: 0,
        };

        setCurrentJob(job);

        // Simulate job progress
        for (let progress = 0; progress <= 100; progress += 20) {
            await new Promise((resolve) => setTimeout(resolve, 400));
            setCurrentJob({
                ...job,
                status: progress < 100 ? AnalysisStatus.PROCESSING : AnalysisStatus.COMPLETED,
                progress,
            });
        }

        // Create mock result
        const newResult: AnalysisResult = {
            id: `analysis-${Date.now()}`,
            regionId: request.regionId,
            indexType: request.indexType,
            startDate: request.startDate,
            endDate: request.endDate,
            stats: {
                min: Math.random() * 0.3 - 0.1,
                max: 0.7 + Math.random() * 0.3,
                mean: 0.4 + Math.random() * 0.3,
                median: 0.45 + Math.random() * 0.25,
                stdDev: 0.1 + Math.random() * 0.15,
            },
            createdAt: new Date().toISOString(),
            status: AnalysisStatus.COMPLETED,
        };

        setResults((prev) => [newResult, ...prev]);
        setCurrentJob({ ...job, status: AnalysisStatus.COMPLETED, progress: 100, result: newResult });
        setIsLoading(false);

        return { ...job, status: AnalysisStatus.COMPLETED, progress: 100, result: newResult };
    }, []);

    const getResultsByRegion = useCallback(
        (regionId: string): AnalysisResult[] => {
            return results.filter((r) => r.regionId === regionId);
        },
        [results]
    );

    const getResultById = useCallback(
        (analysisId: string): AnalysisResult | undefined => {
            return results.find((r) => r.id === analysisId);
        },
        [results]
    );

    return {
        results,
        currentJob,
        isLoading,
        error,
        runAnalysis,
        getResultsByRegion,
        getResultById,
    };
};
