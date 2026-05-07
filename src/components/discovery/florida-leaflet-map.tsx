"use client";

import { useEffect, useRef, useState } from "react";
import type {
  LatLngBoundsExpression,
  LatLngExpression,
  LeafletMouseEvent,
  Map as LeafletMap,
  LayerGroup,
} from "leaflet";
import type { Region } from "@/lib/services/taxonomy-service";
import type { RegionMapConfig } from "@/components/discovery/florida-map-config";

type FloridaLeafletMapProps = {
  childLocations: Region[];
  hoveredSlug: string | null;
  matchingRegionSlugs: Set<string>;
  regionConfigs: RegionMapConfig[];
  selectedLocationSlug: string | null;
  selectedRegionSlug: string | null;
  onHoverRegion: (slug: string | null) => void;
  onSelectLocation: (slug: string) => void;
  onSelectRegion: (slug: string) => void;
};

const floridaBounds: LatLngBoundsExpression = [
  [24.2, -87.9],
  [31.05, -79.65],
];

function locationPoint(region: Region): LatLngExpression | null {
  if (region.latitude === null || region.longitude === null) {
    return null;
  }

  return [region.latitude, region.longitude];
}

export function FloridaLeafletMap({
  childLocations,
  hoveredSlug,
  matchingRegionSlugs,
  regionConfigs,
  selectedLocationSlug,
  selectedRegionSlug,
  onHoverRegion,
  onSelectLocation,
  onSelectRegion,
}: Readonly<FloridaLeafletMapProps>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layerRef = useRef<LayerGroup | null>(null);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function initMap() {
      const L = await import("leaflet");

      if (!mounted || !containerRef.current || mapRef.current) {
        return;
      }

      const map = L.map(containerRef.current, {
        attributionControl: true,
        maxBounds: [
          [23.3, -89.0],
          [31.8, -78.2],
        ],
        maxBoundsViscosity: 0.6,
        scrollWheelZoom: false,
        zoomControl: true,
      });

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 14,
      }).addTo(map);

      map.fitBounds(floridaBounds, { padding: [10, 10] });
      layerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      setMapReady(true);
    }

    initMap();

    return () => {
      mounted = false;
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
      setMapReady(false);
    };
  }, []);

  useEffect(() => {
    async function renderLayers() {
      const map = mapRef.current;
      const layer = layerRef.current;

      if (!mapReady || !map || !layer) {
        return;
      }

      const L = await import("leaflet");
      layer.clearLayers();

      for (const config of regionConfigs) {
        const isSelected = selectedRegionSlug === config.slug;
        const isHovered = hoveredSlug === config.slug;
        const matchesFish = matchingRegionSlugs.has(config.slug);
        const polygon = L.polygon(config.polygon, {
          color: isSelected || isHovered ? "#071827" : "#486b5a",
          fillColor: isSelected
            ? "#f0b429"
            : matchesFish
              ? "#6ea37e"
              : "#c7b18a",
          fillOpacity: matchesFish ? 0.34 : 0.12,
          opacity: matchesFish ? 0.95 : 0.38,
          weight: isSelected || isHovered ? 3 : 2,
        });

        polygon
          .bindTooltip(config.shortName, {
            direction: "center",
            permanent: false,
            sticky: true,
          })
          .on("click", () => onSelectRegion(config.slug))
          .on("mouseover", (event: LeafletMouseEvent) => {
            onHoverRegion(config.slug);
            event.target.setStyle({ fillOpacity: 0.42, weight: 3 });
          })
          .on("mouseout", (event: LeafletMouseEvent) => {
            onHoverRegion(null);
            event.target.setStyle({
              fillOpacity: matchesFish ? 0.34 : 0.12,
              weight: isSelected ? 3 : 2,
            });
          });

        polygon.addTo(layer);
      }

      for (const location of childLocations) {
        const point = locationPoint(location);

        if (!point) {
          continue;
        }

        const isSelected = selectedLocationSlug === location.slug;
        L.circleMarker(point, {
          color: "#071827",
          fillColor: isSelected ? "#071827" : "#f0b429",
          fillOpacity: 0.95,
          radius: isSelected ? 9 : 7,
          weight: 2,
        })
          .bindTooltip(location.name, {
            direction: "top",
            offset: [0, -8],
            permanent: isSelected,
          })
          .on("click", () => onSelectLocation(location.slug))
          .addTo(layer);
      }
    }

    renderLayers();
  }, [
    childLocations,
    hoveredSlug,
    matchingRegionSlugs,
    mapReady,
    onHoverRegion,
    onSelectLocation,
    onSelectRegion,
    regionConfigs,
    selectedLocationSlug,
    selectedRegionSlug,
  ]);

  useEffect(() => {
    const map = mapRef.current;

    if (!mapReady || !map) {
      return;
    }

    const selectedLocation = childLocations.find(
      (location) => location.slug === selectedLocationSlug,
    );
    const selectedPoint = selectedLocation ? locationPoint(selectedLocation) : null;

    if (selectedPoint) {
      map.setView(selectedPoint, 10, { animate: true });
      return;
    }

    const selectedConfig = regionConfigs.find(
      (config) => config.slug === selectedRegionSlug,
    );

    if (selectedConfig) {
      map.fitBounds(selectedConfig.bounds, { animate: true, padding: [28, 28] });
      return;
    }

    map.fitBounds(floridaBounds, { animate: true, padding: [10, 10] });
  }, [childLocations, mapReady, regionConfigs, selectedLocationSlug, selectedRegionSlug]);

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200">
      <div
        aria-label="Florida regions map"
        className="h-[28rem] w-full bg-[#dbe8dc]"
        ref={containerRef}
        role="img"
      />
    </div>
  );
}
