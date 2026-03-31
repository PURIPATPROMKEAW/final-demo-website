"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Globe } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

export default function LanguageSwitcher() {
  const { language, toggleLanguage } = useLanguage();

  return (
    <div className="absolute top-24 right-4 md:top-6 md:right-6 z-50 pointer-events-auto transition-all duration-300">
      <motion.button
        onClick={toggleLanguage}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/90 backdrop-blur-xl border border-white/50 shadow-[0_4px_16px_rgba(0,0,0,0.1)] transition-colors hover:bg-white text-slate-700"
        aria-label="Toggle Language"
      >
        <Globe size={18} className="text-[#0953e6]" />
        
        <div className="w-5 h-5 relative font-bold text-sm flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={language}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="absolute"
            >
              {language}
            </motion.span>
          </AnimatePresence>
        </div>
      </motion.button>
    </div>
  );
}
