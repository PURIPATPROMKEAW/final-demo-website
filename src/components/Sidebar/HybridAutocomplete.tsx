"use client";

import { useState, useEffect, useRef } from "react";
import { useMapsLibrary, useMap } from "@vis.gl/react-google-maps";
import { MapPin, Search as SearchIcon, Star, Loader2 } from "lucide-react";
import { customLocations, CustomLocation } from "@/lib/customLocations";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/LanguageContext";

interface HybridAutocompleteProps {
  onPlaceSelect: (place: google.maps.places.PlaceResult | null) => void;
  placeholder?: string;
  icon?: React.ReactNode;
  defaultValue?: string;
  className?: string;
  inputClassName?: string;
  rightIcon?: React.ReactNode;
}

type PredictionResult = 
  | { type: "custom"; data: CustomLocation }
  | { type: "google"; data: google.maps.places.AutocompletePrediction };

export default function HybridAutocomplete({ 
  onPlaceSelect, 
  placeholder = "ค้นหาสถานที่", 
  icon, 
  defaultValue = "", 
  className,
  inputClassName,
  rightIcon
}: HybridAutocompleteProps) {
  const { language } = useLanguage();
  const [inputValue, setInputValue] = useState(defaultValue);
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  
  const placesLibrary = useMapsLibrary("places");
  const map = useMap(); 
  
  const [autocompleteService, setAutocompleteService] = useState<google.maps.places.AutocompleteService | null>(null);
  const [placesService, setPlacesService] = useState<google.maps.places.PlacesService | null>(null);

  // Initialize Services
  useEffect(() => {
    if (!placesLibrary) return;
    setAutocompleteService(new placesLibrary.AutocompleteService());
    
    // PlacesService needs an attribution container
    const dummyElement = document.createElement("div");
    setPlacesService(new placesLibrary.PlacesService(map || dummyElement));
  }, [placesLibrary, map]);

  // Sync default value if it changes
  useEffect(() => {
    setInputValue(defaultValue);
  }, [defaultValue]);

  // Handle outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch predictions
  useEffect(() => {
    if (!inputValue.trim()) {
      setPredictions([]);
      return;
    }

    if (!isOpen) return;

    let active = true;

    // 1. Fetch Custom Locations locally
    const filterText = inputValue.toLowerCase();
    const customMatches = customLocations.filter(p => {
      const name = language === "EN" && p.shortNameEn ? p.shortNameEn : p.shortName;
      const desc = language === "EN" && p.descriptionEn ? p.descriptionEn : p.description;
      return name.toLowerCase().includes(filterText) ||
             (desc && desc.toLowerCase().includes(filterText));
    }).map(p => ({ type: "custom" as const, data: p }));

    // 2. Fetch Google Places
    if (autocompleteService) {
      autocompleteService.getPlacePredictions(
        { input: inputValue, language: language.toLowerCase(), region: "TH" },
        (googleResults, status) => {
          if (!active) return;
          
          let googleMatches: PredictionResult[] = [];
          if (status === google.maps.places.PlacesServiceStatus.OK && googleResults) {
            googleMatches = googleResults.map(r => ({ type: "google" as const, data: r }));
          }
          
          // Combine and set (Custom first)
          setPredictions([...customMatches, ...googleMatches]);
        }
      );
    } else {
      setPredictions(customMatches);
    }

    return () => { active = false; };
  }, [inputValue, autocompleteService, isOpen]);

  const handleSelect = (result: PredictionResult) => {
    setIsOpen(false);

    if (result.type === "custom") {
      const place = result.data;
      const name = language === "EN" && place.shortNameEn ? place.shortNameEn : place.shortName;
      const desc = language === "EN" && place.descriptionEn ? place.descriptionEn : place.description;
      setInputValue(name);
      
      // Mock PlaceResult for Custom Locations
      const mockResult: google.maps.places.PlaceResult = {
        place_id: place.id,
        name: name,
        formatted_address: desc || name,
        geometry: {
          location: new google.maps.LatLng(place.lat, place.lng)
        },
        types: ["custom_poi"],
        photos: [] 
      };
      
      onPlaceSelect(mockResult);
    } 
    else if (result.type === "google") {
      const prediction = result.data;
      setInputValue(prediction.structured_formatting.main_text);
      
      if (!placesService) return;
      
      setIsLoadingDetails(true);
      placesService.getDetails(
        { 
          placeId: prediction.place_id,
          fields: ["geometry", "name", "formatted_address", "place_id", "photos", "types", "editorial_summary"]
        },
        (placeResult, status) => {
          setIsLoadingDetails(false);
          if (status === google.maps.places.PlacesServiceStatus.OK && placeResult) {
            onPlaceSelect(placeResult);
          } else {
            console.error("Failed to get place details:", status);
          }
        }
      );
    }
  };

  return (
    <div className={cn("relative", className)} ref={containerRef}>
      {/* Input Target */}
      <div className="relative">
        {icon && (
          <div className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center justify-center">
            {icon}
          </div>
        )}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setIsOpen(true);
            if (!e.target.value) onPlaceSelect(null);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (inputValue) {
                onPlaceSelect({ name: inputValue } as google.maps.places.PlaceResult);
                setIsOpen(false);
              }
            }
          }}
          placeholder={placeholder}
          className={cn(
            "w-full bg-transparent focus:outline-none text-[#121112] placeholder-slate-400 disabled:opacity-50",
            inputClassName || (icon ? "pl-8 pr-12 py-2.5" : "px-4 py-2.5")
          )}
          disabled={isLoadingDetails}
        />
        {rightIcon && (
          <button
            type="button"
            className="absolute right-0 top-0 bottom-0 w-12 flex items-center justify-center text-slate-400 hover:text-[#0953e6] transition-colors"
            onClick={(e) => {
              e.preventDefault();
              if (inputValue) {
                onPlaceSelect({ name: inputValue } as google.maps.places.PlaceResult);
                setIsOpen(false);
              }
            }}
          >
            {rightIcon}
          </button>
        )}
        {isLoadingDetails && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0953e6]">
            <Loader2 className="w-4 h-4 animate-spin" />
          </div>
        )}
      </div>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && predictions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
            className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-slate-100 max-h-[300px] overflow-y-auto z-50 custom-scrollbar"
          >
            {predictions.map((res, i) => {
              if (res.type === "custom") {
                const p = res.data;
                const name = language === "EN" && p.shortNameEn ? p.shortNameEn : p.shortName;
                const desc = language === "EN" && p.descriptionEn ? p.descriptionEn : p.description;
                return (
                  <button
                    key={`custom-${p.id}`}
                    onClick={() => handleSelect(res)}
                    className="w-full text-left px-4 py-3 hover:bg-slate-50 border-b border-slate-50 last:border-b-0 flex items-start gap-3 transition-colors"
                  >
                    <div className="shrink-0 p-2 rounded-full mt-0.5" style={{ backgroundColor: `${p.themeColor.substring(0, 7)}20` }}>
                      <Star className="w-4 h-4" style={{ color: p.themeColor, fill: `${p.themeColor.substring(0, 7)}40` }} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold" style={{ color: p.themeColor }}>{name} <span className="text-[10px] font-medium px-1.5 py-0.5 rounded ml-1" style={{ backgroundColor: `${p.themeColor.substring(0, 7)}15`, color: p.themeColor }}>Recommend</span></span>
                      {desc && <span className="text-xs text-slate-500 mt-0.5">{desc}</span>}
                    </div>
                  </button>
                );
              } else {
                const p = res.data;
                return (
                  <button
                    key={`google-${p.place_id}`}
                    onClick={() => handleSelect(res)}
                    className="w-full text-left px-4 py-3 hover:bg-slate-50 border-b border-slate-50 last:border-b-0 flex items-start gap-3 transition-colors"
                  >
                    <div className="shrink-0 bg-slate-100 p-2 rounded-lg mt-0.5">
                      <MapPin className="w-4 h-4 text-slate-500" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-[#121112]">{p.structured_formatting.main_text}</span>
                      <span className="text-xs text-slate-500 mt-0.5 truncate max-w-[280px]">{p.structured_formatting.secondary_text}</span>
                    </div>
                  </button>
                );
              }
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
