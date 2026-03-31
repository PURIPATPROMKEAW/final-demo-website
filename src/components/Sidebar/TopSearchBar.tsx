"use client";

import { useMapsLibrary } from "@vis.gl/react-google-maps";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import HybridAutocomplete from "./HybridAutocomplete";
import { useLanguage } from "@/lib/LanguageContext";

interface TopSearchBarProps {
  onDestinationSelect: (place: google.maps.places.PlaceResult | null) => void;
  isExpanded?: boolean;
}

export default function TopSearchBar({ onDestinationSelect, isExpanded }: TopSearchBarProps) {
  const { t } = useLanguage();

  return (
    <div className={cn(
      "relative bg-white/95 backdrop-blur-xl border border-slate-200 transition-all duration-300 focus-within:ring-2 focus-within:ring-[#0953e6]/20 relative z-30",
      isExpanded ? "rounded-2xl md:rounded-t-2xl md:rounded-b-none md:border-b-slate-100 shadow-md md:shadow-sm" : "rounded-2xl shadow-lg"
    )}>
      <HybridAutocomplete 
        className="w-full"
        onPlaceSelect={onDestinationSelect}
        placeholder={t.searchPlaceholder}
        inputClassName="pl-5 pr-12 py-3.5 text-base font-medium"
      />
      <div className="absolute right-0 top-0 bottom-0 w-12 flex items-center justify-center text-slate-400 pointer-events-none">
        <Search className="w-5 h-5 text-[#0953e6]" strokeWidth={2.5} />
      </div>
    </div>
  );
}
