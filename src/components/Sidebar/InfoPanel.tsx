/* eslint-disable @next/next/no-img-element */
"use client";

import { Info, MapPin, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/LanguageContext";

interface InfoPanelProps {
  destination: google.maps.places.PlaceResult | null;
  geminiData?: { summary: string; alerts: string[] } | null;
  isLoading?: boolean;
  error?: string | null;
}

export default function InfoPanel({ destination, geminiData, isLoading, error }: InfoPanelProps) {
  const { t } = useLanguage();

  const photoUrl = destination?.photos && destination.photos.length > 0 
    ? destination.photos[0].getUrl({ maxWidth: 800 }) 
    : "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?q=80&w=2000&auto=format&fit=crop";

  const name = destination?.name || t.selectedPlaceFallback;
  
  // Use google places editorial summary if available, otherwise mock text
  // @ts-expect-error editorial_summary might not be typed
  const description = destination?.editorial_summary?.overview 
    || t.defaultDescFallback;

  return (
    <div className="flex flex-col overflow-hidden flex-1 relative z-20">
      
      {/* Header Name */}
      <div className="p-5 pb-3 bg-white/95 shrink-0 z-10">
        <h2 className="text-xl font-bold text-[#121112] mb-1.5 leading-tight line-clamp-2">
          {name}
        </h2>
        {destination?.formatted_address && (
          <p className="text-slate-500 text-[11px] flex items-start gap-1 line-clamp-2 leading-relaxed">
            <MapPin className="w-3.5 h-3.5 mt-[1px] shrink-0 text-[#d90d5b]" />
            {destination.formatted_address}
          </p>
        )}
      </div>

      {/* Header Image */}
      <div className="relative w-full h-[180px] shrink-0 bg-slate-100">
        <img 
          src={photoUrl} 
          alt={name} 
          className="w-full h-full object-cover"
        />
      </div>

      {/* Content Area */}
      <div className="p-5 overflow-y-auto flex-1 custom-scrollbar">
        <div className="flex items-center gap-2 mb-3">
          <Info className="w-5 h-5 text-[#0953e6]" />
          <h3 className="font-bold text-[#121112]">{t.infoHistoryTitle}</h3>
        </div>
        
        <div className="relative min-h-[100px]">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-6 gap-3 text-slate-400"
              >
                <Loader2 className="w-6 h-6 animate-spin text-[#0953e6]" />
                <span className="text-xs">{t.analyzingData}</span>
              </motion.div>
            ) : error ? (
              <motion.div 
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-3 bg-red-50 text-red-600 rounded-lg text-xs"
              >
                {error}
              </motion.div>
            ) : geminiData?.summary ? (
              <motion.p 
                key="gemini"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="text-slate-600 text-[13px] leading-relaxed whitespace-pre-line"
              >
                {geminiData.summary}
              </motion.p>
            ) : (
              <motion.p 
                key="fallback"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-slate-600 text-[13px] leading-relaxed whitespace-pre-line"
              >
                {description}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {destination?.rating && (
          <div className="mt-6 flex items-center justify-between bg-slate-50/80 p-4 rounded-xl border border-slate-100">
            <span className="text-xs font-semibold text-slate-500">{t.popularityScore}</span>
            <div className="flex items-center gap-2">
              <span className="text-[#0953e6] font-bold text-lg">{destination.rating} / 5.0</span>
              <span className="text-[10px] text-slate-400 font-medium">({destination.user_ratings_total?.toLocaleString()} {t.reviews})</span>
            </div>
          </div>
        )}
      </div>
      
    </div>
  );
}
