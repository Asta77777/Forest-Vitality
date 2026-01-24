// Split Comparison Page Component
import { useState } from 'react';
import { useRegions, useAnalysis } from '../hooks';
import { useAuth } from '../hooks';
import { canAnalyze } from '../utils/roleUtils';
import { MapView } from '../components/map/MapView';
import { IndexLegend } from '../components/map/IndexLegend';
import { INDEX_INFO } from '../types/vitality';
import type { AnalysisResult } from '../types/vitality';
import './SplitComparisonPage.css';

const SplitComparisonPage = () => {
    const { regions, selectedRegion, selectRegion } = useRegions();
    const { results } = useAnalysis();
    const { user } = useAuth();

    const [leftResult, setLeftResult] = useState<AnalysisResult | null>(null);
    const [rightResult, setRightResult] = useState<AnalysisResult | null>(null);

    // Check if user can view comparisons
    const userCanAnalyze = canAnalyze(user);

    const regionResults = selectedRegion
        ? results.filter((r) => r.regionId === selectedRegion.id)
        : results;

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('de-DE', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const getResultLabel = (result: AnalysisResult) => {
        return `${result.indexType} - ${formatDate(result.startDate)}`;
    };

    // If user cannot analyze, show message
    if (!userCanAnalyze) {
        return (
            <div className="comparison-page">
                <div className="alert alert-info" style={{ margin: '2rem', maxWidth: '600px' }}>
                    <span>🔒</span>
                    <p>Sie haben keine Berechtigung, Vergleiche anzuzeigen. Kontaktieren Sie einen Administrator.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="comparison-page">
            <div className="comparison-header">
                <div className="header-controls">
                    <div className="control-group">
                        <label className="control-label">Region</label>
                        <select
                            value={selectedRegion?.id || ''}
                            onChange={(e) => {
                                selectRegion(e.target.value || null);
                                setLeftResult(null);
                                setRightResult(null);
                            }}
                        >
                            <option value="">Alle Regionen</option>
                            {regions.map((region) => (
                                <option key={region.id} value={region.id}>{region.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="control-group">
                        <label className="control-label">Linke Ansicht</label>
                        <select
                            value={leftResult?.id || ''}
                            onChange={(e) => {
                                const result = regionResults.find((r) => r.id === e.target.value);
                                setLeftResult(result || null);
                            }}
                        >
                            <option value="">Analyse wählen...</option>
                            {regionResults.map((result) => (
                                <option key={result.id} value={result.id}>
                                    {getResultLabel(result)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="swap-button-container">
                        <button
                            className="btn btn-secondary btn-icon"
                            onClick={() => {
                                const temp = leftResult;
                                setLeftResult(rightResult);
                                setRightResult(temp);
                            }}
                            title="Ansichten tauschen"
                            disabled={!leftResult && !rightResult}
                        >
                            ⇄
                        </button>
                    </div>

                    <div className="control-group">
                        <label className="control-label">Rechte Ansicht</label>
                        <select
                            value={rightResult?.id || ''}
                            onChange={(e) => {
                                const result = regionResults.find((r) => r.id === e.target.value);
                                setRightResult(result || null);
                            }}
                        >
                            <option value="">Analyse wählen...</option>
                            {regionResults.map((result) => (
                                <option key={result.id} value={result.id}>
                                    {getResultLabel(result)}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <div className="comparison-container">
                {/* Left Map */}
                <div className="comparison-panel">
                    {leftResult ? (
                        <>
                            <div className="panel-header">
                                <span className="badge badge-success">{leftResult.indexType}</span>
                                <span className="panel-date">{formatDate(leftResult.startDate)}</span>
                            </div>
                            <div className="panel-map">
                                <MapView
                                    regions={regions}
                                    selectedRegionId={leftResult.regionId}
                                    analysisOverlay={leftResult}
                                />
                                <IndexLegend
                                    indexType={leftResult.indexType}
                                    indexInfo={INDEX_INFO[leftResult.indexType]}
                                />
                            </div>
                            <div className="panel-stats">
                                <div className="stat-row">
                                    <span className="stat-label">Durchschnitt</span>
                                    <span className="stat-value">{leftResult.stats.mean.toFixed(3)}</span>
                                </div>
                                <div className="stat-row">
                                    <span className="stat-label">Min / Max</span>
                                    <span className="stat-value">
                                        {leftResult.stats.min.toFixed(2)} / {leftResult.stats.max.toFixed(2)}
                                    </span>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="empty-panel">
                            <span className="empty-icon">📊</span>
                            <p>Wähle eine Analyse für die linke Seite</p>
                        </div>
                    )}
                </div>

                {/* Divider */}
                <div className="comparison-divider">
                    <div className="divider-line"></div>
                    <span className="divider-text">VS</span>
                    <div className="divider-line"></div>
                </div>

                {/* Right Map */}
                <div className="comparison-panel">
                    {rightResult ? (
                        <>
                            <div className="panel-header">
                                <span className="badge badge-success">{rightResult.indexType}</span>
                                <span className="panel-date">{formatDate(rightResult.startDate)}</span>
                            </div>
                            <div className="panel-map">
                                <MapView
                                    regions={regions}
                                    selectedRegionId={rightResult.regionId}
                                    analysisOverlay={rightResult}
                                />
                                <IndexLegend
                                    indexType={rightResult.indexType}
                                    indexInfo={INDEX_INFO[rightResult.indexType]}
                                />
                            </div>
                            <div className="panel-stats">
                                <div className="stat-row">
                                    <span className="stat-label">Durchschnitt</span>
                                    <span className="stat-value">{rightResult.stats.mean.toFixed(3)}</span>
                                </div>
                                <div className="stat-row">
                                    <span className="stat-label">Min / Max</span>
                                    <span className="stat-value">
                                        {rightResult.stats.min.toFixed(2)} / {rightResult.stats.max.toFixed(2)}
                                    </span>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="empty-panel">
                            <span className="empty-icon">📊</span>
                            <p>Wähle eine Analyse für die rechte Seite</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Difference Summary */}
            {leftResult && rightResult && (
                <div className="difference-summary">
                    <h4>Vergleichszusammenfassung</h4>
                    <div className="diff-stats">
                        <div className="diff-stat">
                            <span className="diff-label">Änderung Durchschnitt</span>
                            <span className={`diff-value ${rightResult.stats.mean > leftResult.stats.mean ? 'positive' : 'negative'}`}>
                                {rightResult.stats.mean > leftResult.stats.mean ? '+' : ''}
                                {(rightResult.stats.mean - leftResult.stats.mean).toFixed(3)}
                            </span>
                        </div>
                        <div className="diff-stat">
                            <span className="diff-label">Prozentuale Änderung</span>
                            <span className={`diff-value ${rightResult.stats.mean > leftResult.stats.mean ? 'positive' : 'negative'}`}>
                                {rightResult.stats.mean > leftResult.stats.mean ? '+' : ''}
                                {(((rightResult.stats.mean - leftResult.stats.mean) / leftResult.stats.mean) * 100).toFixed(1)}%
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SplitComparisonPage;
