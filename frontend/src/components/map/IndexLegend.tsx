// Index Legend Component - Color scale for vegetation indices
import type { VegetationIndex, IndexInfo } from '../../types/vitality';
import './IndexLegend.css';

interface IndexLegendProps {
  indexType: VegetationIndex;
  indexInfo: IndexInfo;
  opacity?: number;
  onOpacityChange?: (opacity: number) => void;
}

export const IndexLegend = ({ indexType, indexInfo, opacity = 0.9, onOpacityChange }: IndexLegendProps) => {
  return (
    <div className="index-legend">
      <div className="legend-header">
        <span className="legend-title">{indexType}</span>
        <span className="legend-subtitle">{indexInfo.description}</span>
      </div>

      <div className="legend-scale">
        <div
          className="scale-gradient"
          style={{
            background: `linear-gradient(to right, ${indexInfo.colorScale.join(', ')})`,
          }}
        />
        <div className="scale-labels">
          <span>{indexInfo.minValue}</span>
          <span>0</span>
          <span>{indexInfo.maxValue}</span>
        </div>
      </div>

      <div className="legend-categories">
        <div className="category">
          <span className="category-color" style={{ background: indexInfo.colorScale[0] }} />
          <span className="category-label">Niedrig / Stress</span>
        </div>
        <div className="category">
          <span className="category-color" style={{ background: indexInfo.colorScale[2] }} />
          <span className="category-label">Mittel</span>
        </div>
        <div className="category">
          <span className="category-color" style={{ background: indexInfo.colorScale[5] }} />
          <span className="category-label">Hoch / Gesund</span>
        </div>
      </div>

      {/* Opacity Slider */}
      {onOpacityChange && (
        <div className="legend-opacity">
          <div className="opacity-header">
            <span className="opacity-label">Transparenz</span>
            <span className="opacity-value">{Math.round(opacity * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={Math.round(opacity * 100)}
            onChange={(e) => onOpacityChange(Number(e.target.value) / 100)}
            className="opacity-slider"
          />
        </div>
      )}
    </div>
  );
};
