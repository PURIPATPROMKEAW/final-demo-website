"use client";

import { useEffect, useState } from "react";
import { MapPin, Car, Footprints, Bus, Bike } from "lucide-react";
import { cn } from "@/lib/utils";
import HybridAutocomplete from "./HybridAutocomplete";
import { useLanguage } from "@/lib/LanguageContext";

interface InputPanelProps {
  onOriginSelect: (place: google.maps.places.PlaceResult | null) => void;
  onDestinationSelect: (place: google.maps.places.PlaceResult | null) => void;
  travelMode: google.maps.TravelMode;
  setTravelMode: (mode: google.maps.TravelMode) => void;
  userLocation: { lat: number; lng: number } | null;
  destination?: google.maps.places.PlaceResult | null;
}

export default function InputPanel({ onOriginSelect, onDestinationSelect, travelMode, setTravelMode, userLocation, destination }: InputPanelProps) {
  const { t } = useLanguage();
  const [originText, setOriginText] = useState("");

  useEffect(() => {
    if (userLocation && (!originText || originText === "ตำแหน่งปัจจุบันของคุณ" || originText === "Your current location")) {
      setOriginText(t.currentLocation);
      const mockPlace: any = {
        name: t.currentLocation,
        geometry: {
          location: typeof window !== 'undefined' && window.google?.maps?.LatLng
            ? new window.google.maps.LatLng(userLocation.lat, userLocation.lng)
            : { lat: userLocation.lat, lng: userLocation.lng }
        }
      };
      onOriginSelect(mockPlace);
    }
  }, [userLocation, originText, t.currentLocation, onOriginSelect]);

  const travelModes = [
    { mode: "DRIVING", icon: Car, label: t.driving },
    { mode: "WALKING", icon: Footprints, label: t.walking },
    { mode: "TRANSIT", icon: Bus, label: t.transit },
    { mode: "BICYCLING", icon: Bike, label: t.bicycling },
  ];

  return (
    <div className="px-4 pt-4 pb-2 md:px-6 md:pt-6 md:pb-4 shrink-0 relative z-20 border-b border-slate-100">
      <div className="space-y-3 relative">
        <div className="flex flex-col gap-3 relative z-10 w-full overflow-visible">
          
          <div className="relative">
            <HybridAutocomplete 
              onPlaceSelect={(place) => {
                onOriginSelect(place);
                if (place?.name) setOriginText(place.name);
              }}
              defaultValue={originText}
              placeholder={t.originPlaceholder}
              icon={
                <div className="w-3 h-3 ml-3 rounded-full border-[3px] border-[#0953e6]"></div>
              }
              className="w-full bg-slate-50 border border-slate-200 rounded-lg focus-within:ring-2 focus-within:ring-[#0953e6]/50 focus-within:border-[#0953e6] transition-all"
              inputClassName="w-full pl-[34px] pr-3 py-2.5 text-sm"
            />
          </div>

          <div className="absolute left-[17px] top-[30px] bottom-[30px] w-[2px] border-l-2 border-dashed border-slate-200 -z-10"></div>

          <div className="relative">
            <HybridAutocomplete 
              onPlaceSelect={onDestinationSelect}
              defaultValue={destination?.name || destination?.formatted_address || ""}
              placeholder={t.destPlaceholder}
              icon={
                <MapPin className="w-4 h-4 ml-2.5 text-[#d90d5b] shadow-sm rounded-full bg-slate-50 leading-none" />
              }
              className="w-full bg-slate-50 border border-slate-200 rounded-lg focus-within:ring-2 focus-within:ring-[#d90d5b]/50 focus-within:border-[#d90d5b] transition-all"
              inputClassName="w-full pl-[34px] pr-3 py-2.5 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex justify-between gap-1 overflow-x-auto pb-1">
        {travelModes.map((item) => {
          const Icon = item.icon;
          const isActive = travelMode === item.mode;
          return (
            <button
              key={item.mode}
              onClick={() => setTravelMode(item.mode as google.maps.TravelMode)}
              className={cn(
                "flex flex-1 flex-col items-center justify-center py-1.5 px-1 rounded-lg transition-all text-xs font-medium",
                isActive 
                  ? "bg-[#0953e6]/10 text-[#0953e6] shadow-sm" 
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="text-[10px] tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
