"use client";

import React, { useState } from "react";
import { MapPin, Navigation, Compass, Building, CheckCircle2 } from "lucide-react";
import CivicMap from "@/components/CivicMap";

interface LocationStepProps {
  lat: number;
  lng: number;
  address: string;
  locality: string;
  landmark: string;
  onLocationChange: (data: { lat: number; lng: number; address: string; locality: string; landmark: string }) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function LocationStep({
  lat,
  lng,
  address,
  locality,
  landmark,
  onLocationChange,
  onNext,
  onBack,
}: LocationStepProps) {
  const [gpsLoading, setGpsLoading] = useState(false);

  const handleMapLocationSelect = (selectedLat: number, selectedLng: number) => {
    // Reverse geocode simulation / lookup
    const simulatedLocality = selectedLat > 19.1 ? "Andheri East" : (selectedLat < 19.03 ? "Colaba / Fort" : "Bandra West");
    const simulatedAddress = `${simulatedLocality} Main Arterial Corridor, Mumbai, MH`;

    onLocationChange({
      lat: Number(selectedLat.toFixed(6)),
      lng: Number(selectedLng.toFixed(6)),
      address: simulatedAddress,
      locality: simulatedLocality,
      landmark: landmark || "Near Metro Pillar / Main Junction",
    });
  };

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        handleMapLocationSelect(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        setGpsLoading(false);
        // Fallback default Bandra coordinates
        handleMapLocationSelect(19.0596, 72.8295);
      },
      { timeout: 10000 }
    );
  };

  return (
    <div className="space-y-6">
      <div className="text-center max-w-lg mx-auto">
        <h2 className="text-xl font-bold text-white tracking-tight flex items-center justify-center gap-2">
          <MapPin className="h-5 w-5 text-blue-400" />
          Location & Spatial Geocoding
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Click anywhere on the map to pinpoint the exact location or use your device GPS.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 max-w-4xl mx-auto">
        {/* Left: Map Picker */}
        <div className="md:col-span-7 space-y-3">
          <div className="relative h-[360px] w-full rounded-2xl overflow-hidden border border-slate-800 shadow-xl">
            <CivicMap
              center={[lat || 19.0596, lng || 72.8295]}
              zoom={13}
              interactive={true}
              pickerMode={true}
              markerPosition={lat && lng ? [lat, lng] : null}
              onLocationSelect={handleMapLocationSelect}
            />
            {/* GPS shortcut button on top of map */}
            <button
              type="button"
              onClick={handleUseGPS}
              disabled={gpsLoading}
              className="absolute top-3 right-3 z-[400] flex items-center gap-1.5 rounded-lg bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-white border border-slate-700 shadow-lg backdrop-blur-md hover:bg-slate-800 transition-all"
            >
              <Navigation className={`h-3.5 w-3.5 text-blue-400 ${gpsLoading ? "animate-spin" : ""}`} />
              <span>{gpsLoading ? "Locating..." : "Use Current GPS"}</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-500 text-center">
            📍 Coordinates: {lat.toFixed(5)}, {lng.toFixed(5)}
          </p>
        </div>

        {/* Right: Address & Landmark Form */}
        <div className="md:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Detected Street Address
              </label>
              <textarea
                value={address}
                onChange={(e) => onLocationChange({ lat, lng, address: e.target.value, locality, landmark })}
                rows={2}
                placeholder="Street address or corridor name"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Locality / Suburb / Ward
              </label>
              <input
                type="text"
                value={locality}
                onChange={(e) => onLocationChange({ lat, lng, address, locality: e.target.value, landmark })}
                placeholder="e.g. Bandra West, Ward H-West"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Nearby Landmark (Optional)
              </label>
              <input
                type="text"
                value={landmark}
                onChange={(e) => onLocationChange({ lat, lng, address, locality, landmark: e.target.value })}
                placeholder="e.g. Opposite Shoppers Stop, Metro Pillar 42"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="rounded-xl bg-blue-950/20 border border-blue-500/20 p-3 text-[11px] text-slate-400 flex items-start gap-2">
              <Compass className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
              <span>Location data is used for duplicate clustering and municipal dispatch routing.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={onBack}
          className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-all shadow-md shadow-blue-600/20"
        >
          Check Duplicates →
        </button>
      </div>
    </div>
  );
}
