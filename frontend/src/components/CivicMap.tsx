"use client";

import React, { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { MapIssueItem, MapHotspotItem } from "@/types";
import { getSeverityBadgeInfo, getStatusBadgeInfo } from "@/lib/utils";

interface CivicMapProps {
  issues?: MapIssueItem[];
  hotspots?: MapHotspotItem[];
  selectedIssueId?: string | null;
  onSelectIssue?: (issue: MapIssueItem) => void;
  center?: [number, number];
  zoom?: number;
  interactive?: boolean;
  showHotspots?: boolean;
  onLocationSelect?: (lat: number, lng: number) => void;
  pickerMode?: boolean;
  markerPosition?: [number, number] | null;
}

export default function CivicMap({
  issues = [],
  hotspots = [],
  selectedIssueId,
  onSelectIssue,
  center = [19.0760, 72.8777], // Default Mumbai
  zoom = 12,
  interactive = true,
  showHotspots = true,
  onLocationSelect,
  pickerMode = false,
  markerPosition,
}: CivicMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersGroupRef = useRef<any>(null);
  const pickerMarkerRef = useRef<any>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return; // already initialized

    // Dynamically require Leaflet
    const L = require("leaflet");

    // Initialize Map
    const map = L.map(mapContainerRef.current, {
      center: center,
      zoom: zoom,
      zoomControl: interactive,
      dragging: interactive,
      scrollWheelZoom: interactive,
    });

    // Dark Mapbox/CartoDB Carto dark matter tiles (free, crisp dark civic aesthetic)
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution:
        '&copy; <a href="https://carto.com/">CARTO</a>, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    const markersGroup = L.layerGroup().addTo(map);
    markersGroupRef.current = markersGroup;
    mapInstanceRef.current = map;

    // Handle map click for location picker
    if (pickerMode && onLocationSelect) {
      map.on("click", (e: any) => {
        const { lat, lng } = e.latlng;
        onLocationSelect(lat, lng);
      });
    }

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update center/zoom if prop changes
  useEffect(() => {
    if (mapInstanceRef.current && center) {
      mapInstanceRef.current.setView(center, zoom);
    }
  }, [center, zoom]);

  // Update markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markersGroupRef.current) return;
    const L = require("leaflet");
    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;

    markersGroup.clearLayers();

    // Render Hotspots if enabled
    if (showHotspots && hotspots.length > 0) {
      hotspots.forEach((hs) => {
        const circle = L.circle([hs.lat, hs.lng], {
          color: "#f43f5e",
          fillColor: "#f43f5e",
          fillOpacity: 0.15,
          radius: hs.radius_meters || 400,
          weight: 1.5,
          dashArray: "4, 6",
        });

        circle.bindTooltip(
          `<div class="text-xs font-semibold text-rose-400">🔥 ${hs.name}</div><div class="text-[10px] text-slate-300">${hs.incident_count} reports clustered</div>`,
          { className: "bg-slate-900 border border-slate-700 text-white rounded-lg p-2" }
        );
        markersGroup.addLayer(circle);
      });
    }

    // Render Issues
    issues.forEach((issue) => {
      const sevInfo = getSeverityBadgeInfo(issue.severity);
      const isSelected = selectedIssueId === issue.id;

      // Color mapping for pins
      let pinColor = "#3b82f6";
      if (issue.severity === "CRITICAL") pinColor = "#f43f5e";
      else if (issue.severity === "HIGH") pinColor = "#f97316";
      else if (issue.severity === "MEDIUM") pinColor = "#f59e0b";
      else if (issue.severity === "LOW") pinColor = "#10b981";

      const customIcon = L.divIcon({
        className: "custom-div-icon",
        html: `
          <div class="relative flex items-center justify-center cursor-pointer group">
            <div class="w-8 h-8 rounded-full flex items-center justify-center border-2 transition-transform transform group-hover:scale-125 ${
              isSelected ? "scale-125 ring-4 ring-blue-500/50" : ""
            }" style="background-color: ${pinColor}22; border-color: ${pinColor};">
              <div class="w-3 h-3 rounded-full" style="background-color: ${pinColor}"></div>
            </div>
            ${
              issue.report_count > 1
                ? `<span class="absolute -top-1 -right-1 bg-blue-600 text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center border border-slate-900">${issue.report_count}</span>`
                : ""
            }
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([issue.lat, issue.lng], { icon: customIcon });

      // Click callback
      marker.on("click", () => {
        if (onSelectIssue) onSelectIssue(issue);
      });

      // Popup preview
      const statusInfo = getStatusBadgeInfo(issue.status);
      const popupHtml = `
        <div class="p-2 space-y-2 min-w-[200px] text-slate-100">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded ${sevInfo.bg} ${sevInfo.color}">${issue.severity}</span>
            <span class="text-[10px] ${statusInfo.color}">${statusInfo.label}</span>
          </div>
          <div class="font-bold text-xs text-white">${issue.title}</div>
          <div class="text-[11px] text-slate-400 truncate">${issue.address}</div>
          <div class="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-800">
            <span>Priority Score: <strong class="text-blue-400">${issue.priority_score}/100</strong></span>
            <span>${issue.report_count} citizen reports</span>
          </div>
        </div>
      `;
      marker.bindPopup(popupHtml);

      markersGroup.addLayer(marker);
    });
  }, [issues, hotspots, selectedIssueId, showHotspots]);

  // Handle picker marker updates
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const L = require("leaflet");
    const map = mapInstanceRef.current;

    if (pickerMarkerRef.current) {
      map.removeLayer(pickerMarkerRef.current);
      pickerMarkerRef.current = null;
    }

    if (markerPosition) {
      const pickerIcon = L.divIcon({
        className: "picker-icon",
        html: `
          <div class="relative flex items-center justify-center animate-bounce">
            <div class="w-8 h-8 rounded-full bg-blue-500/30 border-2 border-blue-400 flex items-center justify-center shadow-lg shadow-blue-500/50">
              <div class="w-3.5 h-3.5 rounded-full bg-blue-400"></div>
            </div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
      });

      const marker = L.marker(markerPosition, { icon: pickerIcon }).addTo(map);
      pickerMarkerRef.current = marker;
      map.panTo(markerPosition);
    }
  }, [markerPosition]);

  return (
    <div className="relative w-full h-full min-h-[300px] rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
      <div ref={mapContainerRef} className="w-full h-full" />
    </div>
  );
}
