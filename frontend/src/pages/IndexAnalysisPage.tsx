// Index Analysis Page Component
import { useState } from 'react';
import { useRegionSearch, useAnalysis } from '../hooks';
import { useAuth } from '../hooks';
import { canAnalyze } from '../utils/roleUtils';
import { MapView } from '../components/map/MapView';
import { IndexLegend } from '../components/map/IndexLegend';
import { IndexSelector } from '../components/indexCalculator/IndexSelector';
import { RunAnalysisButton } from '../components/indexCalculator/RunAnalysisButton';
import { RegionSearchbox } from '../components/regions/RegionSearchbox';
import { VegetationIndex, INDEX_INFO, AnalysisStatus } from '../types/vitality';
import './IndexAnalysisPage.css';

const IndexAnalysisPage = () => {
    // Use new region search hook instead of old useRegions
    const {
        query,
        setQuery,
        results,
        selectedRegion,
        selectRegion,
        selectedGeometry,
        isLoading: isRegionLoading
    } = useRegionSearch();

    const { currentJob, isLoading, runAnalysis, getResultsByRegion } = useAnalysis();
    const { user } = useAuth();

    const [selectedIndex, setSelectedIndex] = useState<VegetationIndex>(VegetationIndex.NDVI);
    // Single date instead of range (cleaner for single-scene analysis)
    const [analysisDate, setAnalysisDate] = useState(() => {
        const date = new Date();
        date.setDate(date.getDate() - 7); // Default: 1 week ago (more likely to have clear imagery)
        return date.toISOString().split('T')[0];
    });
    const [resultsOpen, setResultsOpen] = useState(false);

    // Check if user can run analysis
    const userCanAnalyze = canAnalyze(user);

    // Get region ID for analysis results (use region name as ID for now)
    const regionId = selectedRegion ? `${selectedRegion.type}-${selectedRegion.name}` : null;
    const regionResults = regionId ? getResultsByRegion(regionId) : [];
    const latestResult = regionResults[0];

    const handleRunAnalysis = async () => {
        if (!selectedRegion || !selectedRegion.bbox) return;

        // Determine if we need to split the region (MultiPolygon)
        let subRegions: { bbox: [number, number, number, number], geometry: any }[] = [];

        // Recursive helper to flatten geometry into sub-regions
        const processGeometry = (geo: any) => {
            if (geo.type === 'Polygon') {
                const coords = geo.coordinates;
                const ring = coords[0];
                let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
                ring.forEach((p: any) => {
                    const [x, y] = p;
                    minX = Math.min(minX, x);
                    minY = Math.min(minY, y);
                    maxX = Math.max(maxX, x);
                    maxY = Math.max(maxY, y);
                });
                subRegions.push({
                    bbox: [minX, minY, maxX, maxY],
                    geometry: geo
                });
            } else if (geo.type === 'MultiPolygon') {
                geo.coordinates.forEach((coords: any) => {
                    processGeometry({ type: 'Polygon', coordinates: coords });
                });
            } else if (geo.type === 'GeometryCollection') {
                // Check if geometries exists and is array
                if (geo.geometries && Array.isArray(geo.geometries)) {
                    geo.geometries.forEach((g: any) => processGeometry(g));
                }
            }
        };

        if (selectedGeometry) {
            console.log('[Analysis] Processing geometry type:', selectedGeometry.type);
            processGeometry(selectedGeometry);

            // If flattening produced no regions (e.g. empty collection), fallback
            if (subRegions.length === 0) {
                subRegions = [{ bbox: selectedRegion.bbox, geometry: selectedGeometry }];
            }
        } else {
            subRegions = [{ bbox: selectedRegion.bbox, geometry: selectedGeometry }];
        }

        // Run analysis for each sub-region sequentially
        for (let i = 0; i < subRegions.length; i++) {
            const sub = subRegions[i];
            console.log(`[Analysis] Processing sub-region ${i + 1}/${subRegions.length}`);

            try {
                await runAnalysis({
                    regionId: regionId!,
                    indexType: selectedIndex,
                    startDate: analysisDate,
                    endDate: analysisDate,
                    bbox: sub.bbox,
                    geometry: sub.geometry,
                }, { append: i > 0 }); // Append subsequent results
            } catch (e) {
                console.warn(`[Analysis] Failed to load sub-region ${i + 1}`, e);
                // Continue with next region
            }

            // Removed artificial delay for performance
            // await new Promise(r => setTimeout(r, 0)); 
        }
    };

    const isAnalyzing = currentJob?.status === AnalysisStatus.PROCESSING;

    return (
        <div className="analysis-page">
            {/* Left Sidebar - Controls */}
            <div className="analysis-sidebar">
                <h3 className="sidebar-title">🔬 Analyse-Parameter</h3>

                {/* Region Selection - New Searchbox */}
                <div className="control-group">
                    <label className="control-label">Region</label>
                    <RegionSearchbox
                        query={query}
                        onQueryChange={setQuery}
                        results={results}
                        selectedRegion={selectedRegion}
                        onSelect={selectRegion}
                        isLoading={isRegionLoading}
                        placeholder="Bundesland, Bezirk oder Kreis suchen..."
                    />
                </div>

                {/* Index Selection */}
                {userCanAnalyze && (
                    <>
                        <div className="control-group">
                            <label className="control-label">Vegetationsindex</label>
                            <IndexSelector
                                selectedIndex={selectedIndex}
                                onSelect={setSelectedIndex}
                            />
                        </div>

                        {/* Date Selection (Single Day) */}
                        <div className="control-group">
                            <label className="control-label">Analysedatum</label>
                            <input
                                type="date"
                                value={analysisDate}
                                onChange={(e) => setAnalysisDate(e.target.value)}
                                className="date-input"
                                max={new Date().toISOString().split('T')[0]}
                            />
                            <span className="date-hint">Wähle einen Tag mit guter Satellitenabdeckung</span>
                        </div>

                        {/* Run Button */}
                        <RunAnalysisButton
                            onClick={handleRunAnalysis}
                            isLoading={isAnalyzing}
                            disabled={!selectedRegion || !selectedRegion.bbox || isLoading}
                            progress={currentJob?.progress}
                        />
                    </>
                )}

                {!userCanAnalyze && (
                    <div className="alert alert-info" style={{ marginTop: '1rem' }}>
                        <span>🔒</span>
                        <p>Sie haben keine Berechtigung, Analysen durchzuführen. Kontaktieren Sie einen Administrator.</p>
                    </div>
                )}
            </div>

            {/* Center - Map */}
            <div className="analysis-map-container">
                <MapView
                    selectedBbox={selectedRegion?.bbox}
                    selectedGeometry={selectedGeometry}
                    selectedRegionName={selectedRegion?.name}
                    analysisOverlay={null} // Deprecated for multi-results, or use latest
                    analysisOverlays={regionResults} // Pass ALL results for this region
                />

                {latestResult && resultsOpen && (
                    <IndexLegend
                        indexType={latestResult.indexType}
                        indexInfo={INDEX_INFO[latestResult.indexType]}
                    />
                )}

                {/* Toggle Button for Results Panel */}
                <button
                    className={`results-toggle ${resultsOpen ? 'open' : ''}`}
                    onClick={() => setResultsOpen(!resultsOpen)}
                    title={resultsOpen ? 'Ergebnisse ausblenden' : 'Ergebnisse einblenden'}
                >
                    <span className="toggle-icon">{resultsOpen ? '→' : '←'}</span>
                    <span className="toggle-label">Ergebnisse</span>
                    {regionResults.length > 0 && (
                        <span className="toggle-count">{regionResults.length}</span>
                    )}
                </button>
            </div>

            {/* Right Sidebar - Results (Collapsible) */}
            <div className={`results-sidebar ${resultsOpen ? 'open' : 'closed'}`}>
                <div className="results-sidebar-content">
                    <h3 className="sidebar-title">📊 Ergebnisse</h3>

                    {regionResults.length === 0 ? (
                        <div className="empty-results">
                            <span className="empty-icon">📋</span>
                            <p>
                                {selectedRegion
                                    ? 'Noch keine Analysen'
                                    : 'Wähle eine Region'}
                            </p>
                        </div>
                    ) : (
                        <div className="results-list">
                            {regionResults.map((result, index) => (
                                <div
                                    key={result.id}
                                    className={`result-card ${index === 0 ? 'result-card--latest' : ''}`}
                                >
                                    <div className="result-card-header">
                                        <span className="result-index-badge">
                                            {result.indexType}
                                        </span>
                                        {index === 0 && (
                                            <span className="latest-badge">Neu</span>
                                        )}
                                    </div>

                                    <div className="result-date">
                                        {new Date(result.createdAt).toLocaleDateString('de-DE', {
                                            day: '2-digit',
                                            month: 'short',
                                            year: 'numeric'
                                        })}
                                    </div>

                                    <div className="result-stats-grid">
                                        <div className="stat-box">
                                            <span className="stat-value">{result.stats.mean.toFixed(3)}</span>
                                            <span className="stat-label">Ø</span>
                                        </div>
                                        <div className="stat-box">
                                            <span className="stat-value">{result.stats.min.toFixed(3)}</span>
                                            <span className="stat-label">Min</span>
                                        </div>
                                        <div className="stat-box">
                                            <span className="stat-value">{result.stats.max.toFixed(3)}</span>
                                            <span className="stat-label">Max</span>
                                        </div>
                                        <div className="stat-box">
                                            <span className="stat-value">{result.stats.stdDev.toFixed(3)}</span>
                                            <span className="stat-label">σ</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default IndexAnalysisPage;
