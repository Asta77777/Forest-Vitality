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
    const [startDate, setStartDate] = useState(() => {
        const date = new Date();
        date.setMonth(date.getMonth() - 1);
        return date.toISOString().split('T')[0];
    });
    const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [resultsOpen, setResultsOpen] = useState(false);

    // Check if user can run analysis
    const userCanAnalyze = canAnalyze(user);

    // Get region ID for analysis results (use region name as ID for now)
    const regionId = selectedRegion ? `${selectedRegion.type}-${selectedRegion.name}` : null;
    const regionResults = regionId ? getResultsByRegion(regionId) : [];
    const latestResult = regionResults[0];

    const handleRunAnalysis = async () => {
        if (!selectedRegion || !selectedRegion.bbox) return;

        await runAnalysis({
            regionId: regionId!,
            indexType: selectedIndex,
            startDate,
            endDate,
        });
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

                        {/* Date Range */}
                        <div className="control-group">
                            <label className="control-label">Zeitraum</label>
                            <div className="date-range">
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="date-input"
                                />
                                <span className="date-separator">bis</span>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="date-input"
                                />
                            </div>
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
                    analysisOverlay={latestResult}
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
