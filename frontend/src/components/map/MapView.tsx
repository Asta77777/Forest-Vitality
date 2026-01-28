// Map View Component - Main map with Leaflet
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MAP_CONFIG } from '../../constants/map';
import type { Region } from '../../types/geometry';
import type { AnalysisResult } from '../../types/vitality';
import './MapView.css';

interface MapViewProps {
  /** Legacy regions from useRegions (optional) */
  regions?: Region[];
  selectedRegionId?: string | null;
  onRegionClick?: (regionId: string) => void;
  analysisOverlay?: AnalysisResult | null;
  /** New: BBox to zoom to [minLon, minLat, maxLon, maxLat] */
  selectedBbox?: [number, number, number, number] | null;
  /** New: Geometry to display (Polygon, MultiPolygon, or GeometryCollection) */
  selectedGeometry?: GeoJSON.Geometry | GeoJSON.GeometryCollection | null;
  /** New: Name for tooltip */
  selectedRegionName?: string;
}

export const MapView = ({
  regions = [],
  selectedRegionId,
  onRegionClick,
  analysisOverlay,
  selectedBbox,
  selectedGeometry,
  selectedRegionName,
}: MapViewProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const regionsLayerRef = useRef<L.LayerGroup | null>(null);
  const selectedLayerRef = useRef<L.LayerGroup | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      center: MAP_CONFIG.DEFAULT_CENTER,
      zoom: 6, // Force zoom 6
      minZoom: 6, // Prevent zooming out further than Germany
      maxZoom: MAP_CONFIG.MAX_ZOOM,
      zoomControl: true,
      worldCopyJump: false,
    });

    // Add tile layer
    L.tileLayer(MAP_CONFIG.TILE_LAYER, {
      attribution: MAP_CONFIG.attribution,
    }).addTo(map);

    // Create layer groups
    regionsLayerRef.current = L.layerGroup().addTo(map);
    selectedLayerRef.current = L.layerGroup().addTo(map);

    // Create strict bounds (Germany)
    const southWest = L.latLng(47.0, 5.5);
    const northEast = L.latLng(55.5, 15.5);
    const bounds = L.latLngBounds(southWest, northEast);

    // Apply strict bounds immediately
    map.setMaxBounds(bounds);
    map.options.maxBoundsViscosity = 1.0;

    // Increase minZoom to restrict zoom-out further
    map.setMinZoom(6);

    // Load Germany GeoJSON for inverse mask
    fetch('/data/germany.geo.json')
      .then((res) => res.json())
      .then((data) => {
        if (!map) return;

        // Assuming FeatureCollection with one feature or just Feature
        const feature = data.features ? data.features[0] : data;
        const geometry = feature.geometry;

        let polygons: any[] = [];
        if (geometry.type === 'MultiPolygon') {
          polygons = geometry.coordinates;
        } else if (geometry.type === 'Polygon') {
          polygons = [geometry.coordinates];
        }

        // Prepare holes (Germany bounds)
        // GeoJSON is [lng, lat], Leaflet needs [lat, lng]
        const holes = polygons.map((poly: any[]) => {
          // poly[0] is the outer ring
          return poly[0].map((coord: number[]) => [coord[1], coord[0]]);
        });

        // World polygon (Clockwise)
        const worldCoords = [
          [90, -180],
          [90, 180],
          [-90, 180],
          [-90, -180]
        ];

        // Combine: [World, Hole1, Hole2, ...]
        // Note: Leaflet handles holes automatically if passed as subsequent arrays
        const maskCoords = [worldCoords, ...holes];

        L.polygon(maskCoords as any, {
          color: 'transparent', // No border
          fillColor: '#000000', // Black
          fillOpacity: 0.5,     // Subtle darkening
          stroke: false,
          interactive: false    // Let clicks pass through
        }).addTo(map);

        console.log('Germany mask loaded successfully');
      })
      .catch((err) => console.error('Failed to load Germany mask:', err));

    console.log('Map locked to Germany (Zoom 6+)', bounds);

    // Force refresh size after mount to handle layout issues
    setTimeout(() => {
      map.invalidateSize();
      map.fitBounds(bounds); // Ensure we start optimally
    }, 200);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update legacy regions on map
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

  // Fit bounds to selected legacy region
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedRegionId || selectedBbox) return; // Skip if using new bbox system

    const region = regions.find((r) => r.id === selectedRegionId);
    if (!region) return;

    const coords = region.geometry.coordinates[0] as [number, number][];
    const coordinates = coords.map(
      (coord) => [coord[1], coord[0]] as L.LatLngTuple
    );

    const bounds = L.latLngBounds(coordinates);
    map.fitBounds(bounds, { padding: [50, 50] });
  }, [selectedRegionId, regions, selectedBbox]);

  // Handle new bbox-based zoom
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedBbox) return;

    const [minLon, minLat, maxLon, maxLat] = selectedBbox;
    const bounds = L.latLngBounds(
      [minLat, minLon], // Southwest
      [maxLat, maxLon]  // Northeast
    );
    map.fitBounds(bounds, { padding: [50, 50] });
  }, [selectedBbox]);

  // Display selected geometry (new system)
  useEffect(() => {
    const selectedLayer = selectedLayerRef.current;
    if (!selectedLayer) return;

    selectedLayer.clearLayers();

    if (!selectedGeometry) return;

    const style: L.PathOptions = {
      color: '#22c55e',
      weight: 3,
      fillColor: '#22c55e',
      fillOpacity: 0.15,
    };

    try {
      // Handle different geometry types
      if (selectedGeometry.type === 'GeometryCollection') {
        // Render each geometry in the collection
        selectedGeometry.geometries.forEach((geom) => {
          if (geom.type === 'Polygon' || geom.type === 'MultiPolygon') {
            const geoJsonLayer = L.geoJSON(geom as GeoJSON.Geometry, { style });
            geoJsonLayer.addTo(selectedLayer);
          }
        });
      } else if (selectedGeometry.type === 'Polygon' || selectedGeometry.type === 'MultiPolygon') {
        const geoJsonLayer = L.geoJSON(selectedGeometry as GeoJSON.Geometry, { style });

        if (selectedRegionName) {
          geoJsonLayer.bindTooltip(selectedRegionName, {
            permanent: false,
            direction: 'center',
          });
        }

        geoJsonLayer.addTo(selectedLayer);
      }
    } catch (err) {
      console.error('Error rendering geometry:', err);
    }
  }, [selectedGeometry, selectedRegionName]);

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
