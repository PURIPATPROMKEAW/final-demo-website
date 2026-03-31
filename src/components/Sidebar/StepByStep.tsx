"use client";

import { motion } from "framer-motion";
import { Clock, Route, Navigation } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

interface StepByStepProps {
  routeInfo: {
    distance: string;
    duration: string;
    steps: google.maps.DirectionsStep[];
    end_location?: google.maps.LatLng;
  } | null;
  origin?: google.maps.places.PlaceResult | null;
  destination: google.maps.places.PlaceResult | null;
  travelMode: google.maps.TravelMode;
}

export default function StepByStep({ routeInfo, origin, destination, travelMode }: StepByStepProps) {
  const { t } = useLanguage();

  if (!routeInfo || !destination) return null;

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      initial={{ y: 10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="px-4 pt-4 pb-4 md:px-6 md:pb-6 flex flex-col relative z-20"
    >
      <div className="flex justify-between items-center bg-[#0953e6]/5 p-3 rounded-lg mb-4 border border-[#0953e6]/10 shrink-0">
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-500 font-medium mb-0.5">{t.totalDistance}</span>
          <span className="text-base font-bold text-[#0953e6] flex items-center gap-1.5">
            <Route className="w-3.5 h-3.5" /> {routeInfo.distance}
          </span>
        </div>
        <div className="flex flex-col text-right">
          <span className="text-[10px] text-slate-500 font-medium mb-0.5">{t.estDuration}</span>
          <span className="text-base font-bold text-[#d90d5b] flex items-center justify-end gap-1.5">
            <Clock className="w-3.5 h-3.5" /> {routeInfo.duration}
          </span>
        </div>
      </div>

      <div className="shrink-0 mb-3">
        <button 
          onClick={() => {
            const destLat = routeInfo.end_location?.lat() || destination.geometry?.location?.lat();
            const destLng = routeInfo.end_location?.lng() || destination.geometry?.location?.lng();
            const modeStr = travelMode.toLowerCase();
            
            let url = `https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLng}&travelmode=${modeStr}`;
            
            // If origin is specified, precise precise lat/lng
            if (origin?.geometry?.location) {
              const origLat = origin.geometry.location.lat();
              const origLng = origin.geometry.location.lng();
              url += `&origin=${origLat},${origLng}`;
            }

            if (destLat && destLng) {
              window.open(url, "_blank");
            }
          }}
          className="w-full bg-[#0953e6] hover:bg-[#073da8] text-white font-bold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-all shadow-sm active:scale-[0.98] text-sm"
        >
          <Navigation className="w-4 h-4 fill-current" />
          {t.startNavigation}
        </button>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-3 mt-2"
      >
        {routeInfo.steps.map((step, index) => (
          <motion.div 
            key={index} 
            variants={item}
            className="flex gap-3 items-start"
          >
            <div className="flex flex-col items-center gap-1 mt-1 shrink-0">
              <div className="w-5 h-5 rounded-full bg-[#121112]/5 flex items-center justify-center text-[10px] font-bold text-[#121112]/70">
                {index + 1}
              </div>
              {index < routeInfo.steps.length - 1 && (
                <div className="w-px h-full bg-slate-100"></div>
              )}
            </div>
            <div className="pb-3 border-b border-slate-100/60 w-full">
              <div 
                className="text-xs text-[#121112] leading-relaxed [&>b]:font-semibold [&>div]:mt-1"
                dangerouslySetInnerHTML={{ __html: step.instructions }} 
              />
              <div className="text-[10px] text-slate-500 mt-1 font-medium flex gap-1.5">
                <span className="bg-slate-50 px-1.5 py-0.5 rounded-sm">{step.distance?.text}</span>
                <span className="bg-slate-50 px-1.5 py-0.5 rounded-sm text-[#d90d5b]">{step.duration?.text}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}
