// Draw Tools Component - Polygon drawing tools
import { useState } from 'react';
import type { GeoJSONPolygon } from '../../types/geometry';
import './DrawTools.css';

interface DrawToolsProps {
  onDrawComplete: (geometry: GeoJSONPolygon) => void;
  onCancel: () => void;
}

export const DrawTools = ({ onDrawComplete, onCancel }: DrawToolsProps) => {
  const [points, setPoints] = useState<[number, number][]>([]);


  // Note: In a real implementation, this would integrate with Leaflet.draw plugin
  // For mock purposes, we provide a UI guide

  const handleFinish = () => {
    if (points.length < 3) {
      // Use mock polygon for demo
      const mockPolygon: GeoJSONPolygon = {
        type: 'Polygon',
        coordinates: [
          [
            [10.0 + Math.random() * 2, 50.0 + Math.random()],
            [10.5 + Math.random() * 2, 50.0 + Math.random()],
            [10.5 + Math.random() * 2, 50.5 + Math.random()],
            [10.0 + Math.random() * 2, 50.5 + Math.random()],
            [10.0 + Math.random() * 2, 50.0 + Math.random()],
          ],
        ],
      };
      onDrawComplete(mockPolygon);
    } else {
      // Close the polygon
      const closedPoints: [number, number][] = [...points, points[0]];
      const polygon: GeoJSONPolygon = {
        type: 'Polygon',
        coordinates: [closedPoints],
      };
      onDrawComplete(polygon);
    }
  };

  return (
    <div className="draw-tools">
      <div className="draw-toolbar">
        <div className="toolbar-info">
          <span className="toolbar-icon">✏️</span>
          <span className="toolbar-text">
            {points.length === 0
              ? 'Klicke auf die Karte zum Zeichnen'
              : `${points.length} Punkte gesetzt`
            }
          </span>
        </div>

        <div className="toolbar-actions">
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => setPoints([])}
            disabled={points.length === 0}
          >
            Zurücksetzen
          </button>
          <button
            className="btn btn-sm btn-secondary"
            onClick={onCancel}
          >
            Abbrechen
          </button>
          <button
            className="btn btn-sm btn-primary"
            onClick={handleFinish}
          >
            Fertig (Demo)
          </button>
        </div>
      </div>

      <div className="draw-instructions">
        <p>💡 <strong>Demo-Modus:</strong> Klicke &quot;Fertig&quot; um eine zufällige Region zu erstellen.</p>
        <p className="text-sm text-muted">
          In der vollständigen Version: Punkte auf Karte klicken → Polygon zeichnen → Speichern
        </p>
      </div>
    </div>
  );
};
