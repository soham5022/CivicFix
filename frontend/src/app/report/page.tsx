"use client";

import React, { useState } from "react";
import ImageStep from "@/components/wizard/ImageStep";
import AIStep from "@/components/wizard/AIStep";
import LocationStep from "@/components/wizard/LocationStep";
import DuplicateStep from "@/components/wizard/DuplicateStep";
import ReviewStep from "@/components/wizard/ReviewStep";
import { AIAnalysis } from "@/types";
import { Camera, Cpu, MapPin, CopyCheck, FileCheck, Check } from "lucide-react";

export default function ReportPage() {
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Wizard form state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);

  // Location state
  const [lat, setLat] = useState<number>(19.0596);
  const [lng, setLng] = useState<number>(72.8295);
  const [address, setAddress] = useState<string>("Linking Road, Bandra West, Mumbai, MH");
  const [locality, setLocality] = useState<string>("Bandra West");
  const [landmark, setLandmark] = useState<string>("Near Shoppers Stop Signal");

  // Duplicate state
  const [joinIncidentId, setJoinIncidentId] = useState<string | null>(null);

  const steps = [
    { number: 1, label: "Image Upload", icon: Camera },
    { number: 2, label: "AI Analysis", icon: Cpu },
    { number: 3, label: "Location", icon: MapPin },
    { number: 4, label: "Duplicate Check", icon: CopyCheck },
    { number: 5, label: "Review & Submit", icon: FileCheck },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 min-h-[85vh]">
      {/* Wizard Progress Bar */}
      <div className="border-b border-slate-800 pb-6">
        <div className="flex items-center justify-between max-w-3xl mx-auto">
          {steps.map((step) => {
            const Icon = step.icon;
            const isCompleted = currentStep > step.number;
            const isCurrent = currentStep === step.number;

            return (
              <div key={step.number} className="flex items-center">
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl font-bold text-xs transition-all ${
                      isCompleted
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                        : isCurrent
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30 scale-110"
                        : "bg-slate-900 text-slate-500 border border-slate-800"
                    }`}
                  >
                    {isCompleted ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                  </div>
                  <span
                    className={`text-[11px] font-medium hidden sm:block ${
                      isCurrent ? "text-blue-400 font-bold" : isCompleted ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {step.number < steps.length && (
                  <div
                    className={`h-0.5 w-8 sm:w-16 mx-1 sm:mx-2 transition-colors ${
                      currentStep > step.number ? "bg-emerald-500/50" : "bg-slate-800"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="pt-2">
        {currentStep === 1 && (
          <ImageStep
            imageFile={imageFile}
            imageUrl={imageUrl}
            onImageSelected={(file, url) => {
              setImageFile(file);
              setImageUrl(url);
              // Reset analysis if image changed
              setAnalysis(null);
            }}
            onNext={() => setCurrentStep(2)}
          />
        )}

        {currentStep === 2 && (
          <AIStep
            imageFile={imageFile}
            imageUrl={imageUrl}
            analysis={analysis}
            onAnalysisComplete={(res) => setAnalysis(res)}
            onNext={() => setCurrentStep(3)}
            onBack={() => setCurrentStep(1)}
          />
        )}

        {currentStep === 3 && (
          <LocationStep
            lat={lat}
            lng={lng}
            address={address}
            locality={locality}
            landmark={landmark}
            onLocationChange={(locData) => {
              setLat(locData.lat);
              setLng(locData.lng);
              setAddress(locData.address);
              setLocality(locData.locality);
              setLandmark(locData.landmark);
            }}
            onNext={() => setCurrentStep(4)}
            onBack={() => setCurrentStep(2)}
          />
        )}

        {currentStep === 4 && (
          <DuplicateStep
            categoryCode={analysis?.category?.toLowerCase().replace(/\s+/g, "_") || "pothole"}
            lat={lat}
            lng={lng}
            selectedJoinIncidentId={joinIncidentId}
            onSelectJoinIncident={(id) => setJoinIncidentId(id)}
            onNext={() => setCurrentStep(5)}
            onBack={() => setCurrentStep(3)}
          />
        )}

        {currentStep === 5 && (
          <ReviewStep
            imageUrl={imageUrl}
            analysis={analysis}
            lat={lat}
            lng={lng}
            address={address}
            locality={locality}
            landmark={landmark}
            joinIncidentId={joinIncidentId}
            onBack={() => setCurrentStep(4)}
          />
        )}
      </div>
    </div>
  );
}
