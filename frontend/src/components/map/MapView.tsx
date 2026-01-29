// Map View Component - Main map with Leaflet
import { useEffect, useRef, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MAP_CONFIG } from '../../constants/map';
import { useMapStore } from '../../state/mapStore';
import type { Region } from '../../types/geometry';
import type { AnalysisResult } from '../../types/vitality';
import './MapView.css';

interface MapViewProps {
  regions?: Region[];
  selectedRegionId?: string | null;
  onRegionClick?: (regionId: string) => void;
  analysisOverlay?: AnalysisResult | null;
}

export const MapView = ({
  regions = [],
  selectedRegionId,
  onRegionClick,
  analysisOverlay,
}: MapViewProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const regionsLayerRef = useRef<L.LayerGroup | null>(null);

  // Get the setBounds action from the map store
  const setBounds = useMapStore((state) => state.setBounds);

  // Handler to update map bounds in global store (for AI geo-context)
  const updateMapBounds = useCallback((map: L.Map) => {
    const bounds = map.getBounds();
    const center = map.getCenter();
    const zoom = map.getZoom();

    setBounds({
      bbox: [
        bounds.getWest(),  // min longitude
        bounds.getSouth(), // min latitude  
        bounds.getEast(),  // max longitude
        bounds.getNorth(), // max latitude
      ],
      center: [center.lng, center.lat],
      zoom,
    });
  }, [setBounds]);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      center: MAP_CONFIG.DEFAULT_CENTER,
      zoom: MAP_CONFIG.DEFAULT_ZOOM,
      minZoom: MAP_CONFIG.MIN_ZOOM,
      maxZoom: MAP_CONFIG.MAX_ZOOM,
      zoomControl: true,
      worldCopyJump: true,
    });

    // Add tile layer
    L.tileLayer(MAP_CONFIG.TILE_LAYER, {
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);

    // Create regions layer group
    regionsLayerRef.current = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;

    // Emit initial bounds
    updateMapBounds(map);

    // Listen for map movement and zoom events to update geo-context
    map.on('moveend', () => updateMapBounds(map));
    map.on('zoomend', () => updateMapBounds(map));

    return () => {
      map.off('moveend');
      map.off('zoomend');
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [updateMapBounds]);

  // Update regions on map
  useEffect(() => {
    const map = mapInstanceRef.current;
    const regionsLayer = regionsLayerRef.current;
    if (!map || !regionsLayer) return;

    regionsLayer.clearLayers();

    regions.forEach((region) => {
      const isSelected = region.id === selectedRegionId;

      // Convert coordinates to Leaflet format (swap lng/lat to lat/lng)
      const coords = region.geometry.coordinates[0] as [number, number][];
      const coordinates = coords.map(
        (coord) => [coord[1], coord[0]] as L.LatLngTuple
      );

      const polygon = L.polygon(coordinates, {
        color: isSelected ? '#22c55e' : '#3b82f6',
        weight: isSelected ? 3 : 2,
        fillColor: isSelected ? '#22c55e' : '#3b82f6',
        fillOpacity: isSelected ? 0.3 : 0.15,
      });

      polygon.on('click', () => {
        onRegionClick?.(region.id);
      });

      polygon.bindTooltip(region.name, {
        permanent: false,
        direction: 'center',
      });

      polygon.addTo(regionsLayer);
    });
  }, [regions, selectedRegionId, onRegionClick]);

  // Fit bounds to selected region
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedRegionId) return;

    const region = regions.find((r) => r.id === selectedRegionId);
    if (!region) return;

    const coords = region.geometry.coordinates[0] as [number, number][];
    const coordinates = coords.map(
      (coord) => [coord[1], coord[0]] as L.LatLngTuple
    );

    const bounds = L.latLngBounds(coordinates);
    map.fitBounds(bounds, { padding: [50, 50] });
  }, [selectedRegionId, regions]);

  // Show analysis overlay indicator
  useEffect(() => {
    if (analysisOverlay) {
      console.log('Analysis overlay available:', analysisOverlay.indexType);
      // In a real implementation, this would render a raster overlay
      // For mock purposes, we just log it
    }
  }, [analysisOverlay]);

  return (
    <div className="map-view-container">
      <div ref={mapRef} className="map-view" />
      {analysisOverlay && (
        <div className="overlay-indicator">
          <span className="overlay-badge">{analysisOverlay.indexType}</span>
          <span className="overlay-text">Overlay aktiv</span>
        </div>
      )}
    </div>
  );
};
