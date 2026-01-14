// Index Legend Component - Color scale for vegetation indices
import type { VegetationIndex, IndexInfo } from '../../types/vitality';
import './IndexLegend.css';

interface IndexLegendProps {
  indexType: VegetationIndex;
  indexInfo: IndexInfo;
}

export const IndexLegend = ({ indexType, indexInfo }: IndexLegendProps) => {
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
    </div>
  );
};
