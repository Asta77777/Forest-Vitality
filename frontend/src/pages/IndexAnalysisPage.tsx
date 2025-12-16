// Index Analysis Page Component
import { useState } from 'react';
import { useRegions, useAnalysis } from '../hooks';
import { MapView } from '../components/map/MapView';
import { IndexLegend } from '../components/map/IndexLegend';
import { IndexSelector } from '../components/indexCalculator/IndexSelector';
import { RunAnalysisButton } from '../components/indexCalculator/RunAnalysisButton';
import { VegetationIndex, INDEX_INFO, AnalysisStatus } from '../types/vitality';
import './IndexAnalysisPage.css';

const IndexAnalysisPage = () => {
    const { regions, selectedRegion, selectRegion } = useRegions();
    const { currentJob, isLoading, runAnalysis, getResultsByRegion } = useAnalysis();

    const [selectedIndex, setSelectedIndex] = useState<VegetationIndex>(VegetationIndex.NDVI);
    const [startDate, setStartDate] = useState(() => {
        const date = new Date();
        date.setMonth(date.getMonth() - 1);
        return date.toISOString().split('T')[0];
    });
    const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);

    const regionResults = selectedRegion ? getResultsByRegion(selectedRegion.id) : [];
    const latestResult = regionResults[0];

    const handleRunAnalysis = async () => {
        if (!selectedRegion) return;

        await runAnalysis({
            regionId: selectedRegion.id,
            indexType: selectedIndex,
            startDate,
            endDate,
        });
    };

    const isAnalyzing = currentJob?.status === AnalysisStatus.PROCESSING;

    return (
        <div className="analysis-page">
            <div className="analysis-sidebar">
                <div className="analysis-controls">
                    <h3 className="control-title">Analyse-Parameter</h3>

                    {/* Region Selection */}
                    <div className="control-group">
                        <label className="control-label">Region</label>
                        <select
                            value={selectedRegion?.id || ''}
                            onChange={(e) => selectRegion(e.target.value || null)}
                            className="region-select"
                        >
                            <option value="">Region auswählen...</option>
                            {regions.map((region) => (
                                <option key={region.id} value={region.id}>
                                    {region.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Index Selection */}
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
                        disabled={!selectedRegion || isLoading}
                        progress={currentJob?.progress}
                    />
                </div>

                {/* Results List */}
                <div className="results-section">
                    <h3 className="control-title">Ergebnisse</h3>
                    {regionResults.length === 0 ? (
                        <div className="empty-results">
                            <p className="text-sm text-muted">
                                {selectedRegion
                                    ? 'Keine Analysen für diese Region'
                                    : 'Wähle eine Region aus'
                                }
                            </p>
                        </div>
                    ) : (
                        <div className="results-list">
                            {regionResults.map((result) => (
                                <div key={result.id} className="result-item">
                                    <div className="result-header">
                                        <span className="result-index badge badge-success">
                                            {result.indexType}
                                        </span>
                                        <span className="result-date text-sm text-muted">
                                            {new Date(result.createdAt).toLocaleDateString('de-DE')}
                                        </span>
                                    </div>
                                    <div className="result-stats">
                                        <div className="stat">
                                            <span className="stat-label">Ø</span>
                                            <span className="stat-value">{result.stats.mean.toFixed(3)}</span>
                                        </div>
                                        <div className="stat">
                                            <span className="stat-label">Min</span>
                                            <span className="stat-value">{result.stats.min.toFixed(3)}</span>
                                        </div>
                                        <div className="stat">
                                            <span className="stat-label">Max</span>
                                            <span className="stat-value">{result.stats.max.toFixed(3)}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="analysis-map-container">
                <MapView
                    regions={regions}
                    selectedRegionId={selectedRegion?.id}
                    onRegionClick={selectRegion}
                    analysisOverlay={latestResult}
                />

                {latestResult && (
                    <IndexLegend
                        indexType={latestResult.indexType}
                        indexInfo={INDEX_INFO[latestResult.indexType]}
                    />
                )}
            </div>
        </div>
    );
};

export default IndexAnalysisPage;
