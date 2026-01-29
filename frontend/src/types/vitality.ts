// Vitality and Analysis Types

// Vegetation Index constants
export const VegetationIndex = {
    NDVI: 'NDVI',   // Normalized Difference Vegetation Index
    EVI: 'EVI',     // Enhanced Vegetation Index
    NDWI: 'NDWI',   // Normalized Difference Water Index
    NDMI: 'NDMI',   // Normalized Difference Moisture Index
    SAVI: 'SAVI',   // Soil Adjusted Vegetation Index
    MSAVI: 'MSAVI', // Modified Soil Adjusted Vegetation Index
    NBR: 'NBR',     // Normalized Burn Ratio
} as const;

export type VegetationIndex = typeof VegetationIndex[keyof typeof VegetationIndex];

export interface IndexInfo {
    id: VegetationIndex;
    name: string;
    description: string;
    minValue: number;
    maxValue: number;
    colorScale: string[];
}

export const INDEX_INFO: Record<VegetationIndex, IndexInfo> = {
    [VegetationIndex.NDVI]: {
        id: VegetationIndex.NDVI,
        name: 'NDVI',
        description: 'Measures vegetation greenness and health',
        minValue: -1,
        maxValue: 1,
        colorScale: ['#d73027', '#fc8d59', '#fee08b', '#d9ef8b', '#91cf60', '#1a9850'],
    },
    [VegetationIndex.EVI]: {
        id: VegetationIndex.EVI,
        name: 'EVI',
        description: 'Enhanced vegetation index with atmospheric correction',
        minValue: -1,
        maxValue: 1,
        colorScale: ['#d73027', '#fc8d59', '#fee08b', '#d9ef8b', '#91cf60', '#1a9850'],
    },
    [VegetationIndex.NDWI]: {
        id: VegetationIndex.NDWI,
        name: 'NDWI',
        description: 'Normalized Difference Water Index',
        minValue: -1,
        maxValue: 1,
        colorScale: ['#f7fbff', '#deebf7', '#c6dbef', '#9ecae1', '#6baed6', '#2171b5'],
    },
    [VegetationIndex.NDMI]: {
        id: VegetationIndex.NDMI,
        name: 'NDMI',
        description: 'Measures vegetation water content',
        minValue: -1,
        maxValue: 1,
        colorScale: ['#a50026', '#d73027', '#f46d43', '#74add1', '#4575b4', '#313695'],
    },
    [VegetationIndex.SAVI]: {
        id: VegetationIndex.SAVI,
        name: 'SAVI',
        description: 'Minimizes soil brightness influences',
        minValue: -1,
        maxValue: 1,
        colorScale: ['#d73027', '#fc8d59', '#fee08b', '#d9ef8b', '#91cf60', '#1a9850'],
    },
    [VegetationIndex.MSAVI]: {
        id: VegetationIndex.MSAVI,
        name: 'MSAVI',
        description: 'Modified SAVI for low vegetation areas',
        minValue: -1,
        maxValue: 1,
        colorScale: ['#d73027', '#fc8d59', '#fee08b', '#d9ef8b', '#91cf60', '#1a9850'],
    },
    [VegetationIndex.NBR]: {
        id: VegetationIndex.NBR,
        name: 'NBR',
        description: 'Identifies burned areas and fire severity',
        minValue: -1,
        maxValue: 1,
        colorScale: ['#7f3b08', '#b35806', '#e08214', '#fdb863', '#fee0b6', '#d8daeb'],
    },
};

// Analysis types
export interface AnalysisRequest {
    regionId: string;
    indexType: VegetationIndex;
    startDate: string;
    endDate: string;
    cloudCoverMax?: number;
    /** BBox for ingestion: [minLon, minLat, maxLon, maxLat] */
    bbox?: [number, number, number, number];
    /** Optional specific geometry for this request (for sub-region clipping) */
    geometry?: GeoJSON.Geometry;
}

export interface AnalysisStats {
    min: number;
    max: number;
    mean: number;
    median: number;
    stdDev: number;
}

// Analysis Status constants
export const AnalysisStatus = {
    PENDING: 'PENDING',
    PROCESSING: 'PROCESSING',
    COMPLETED: 'COMPLETED',
    FAILED: 'FAILED',
} as const;

export type AnalysisStatus = typeof AnalysisStatus[keyof typeof AnalysisStatus];

export interface AnalysisResult {
    id: string;
    regionId: string;
    indexType: VegetationIndex;
    startDate: string;
    endDate: string;
    stats: AnalysisStats;
    imageUrl?: string;
    overlayUrl?: string;
    /** S3 path for TiTiler (legacy, single tile) */
    scenePath?: string;
    /** S3 paths for all tiles covering the region (multi-tile support) */
    scenePaths?: string[];
    createdAt: string;
    status: AnalysisStatus;
    /** Specific geometry (sub-region) used for this result */
    geometry?: GeoJSON.Geometry;
    errorMessage?: string;
}

export interface AnalysisJob {
    jobId: string;
    status: AnalysisStatus;
    progress: number;
    result?: AnalysisResult;
}

// Sentinel image metadata
export interface SentinelImage {
    id: string;
    date: string;
    cloudCover: number;
    coverage: number;
    provider: string;
    thumbnailUrl?: string;
    downloadUrl?: string;
}

export interface SentinelQueryParams {
    regionId?: string;
    startDate: string;
    endDate: string;
    cloudCoverMax?: number;
    limit?: number;
}

// User-defined region for analysis
export interface Region {
    id: string;
    name: string;
    geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon;
    created_at: string;
    user_id?: string;
}
