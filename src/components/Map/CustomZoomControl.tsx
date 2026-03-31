"use client";

import { useMap, MapControl, ControlPosition } from "@vis.gl/react-google-maps";
import { Plus, Minus } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

export default function CustomZoomControl() {
  const map = useMap();
  const [zoom, setZoom] = useState<number | undefined>();

  useEffect(() => {
    if (!map) return;

    // Initialize with current values
    setZoom(map.getZoom());
    
    const listener = map.addListener("zoom_changed", () => {
      setZoom(map.getZoom());
    });

    return () => {
      google.maps.event.removeListener(listener);
    };
  }, [map]);

  const handleZoomIn = () => {
    if (map) {
      const currentZoom = map.getZoom();
      if (currentZoom !== undefined) {
        // Checking against maxZoom is handled inherently by google maps, but we can be safe
        map.setZoom(currentZoom + 1);
      }
    }
  };

  const handleZoomOut = () => {
    if (map) {
      const currentZoom = map.getZoom();
      if (currentZoom !== undefined) {
        map.setZoom(currentZoom - 1);
      }
    }
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={handleZoomIn}
        className="w-[42px] h-[42px] rounded-xl bg-white/70 backdrop-blur-md shadow-[0_4px_12px_rgba(0,0,0,0.15)] flex items-center justify-center text-slate-700 hover:text-black border border-white/50 transition-colors"
        aria-label="Zoom In"
      >
        <Plus size={20} strokeWidth={2.5} />
      </motion.button>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={handleZoomOut}
        className="w-[42px] h-[42px] rounded-xl bg-white/70 backdrop-blur-md shadow-[0_4px_12px_rgba(0,0,0,0.15)] flex items-center justify-center text-slate-700 hover:text-black border border-white/50 transition-colors"
        aria-label="Zoom Out"
      >
        <Minus size={20} strokeWidth={2.5} />
      </motion.button>
    </>
  );
}

