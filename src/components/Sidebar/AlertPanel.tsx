"use client";

import { Ban, AlertCircle, CameraOff, VolumeX, ShieldAlert, Loader2, Info } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/lib/LanguageContext";

interface AlertPanelProps {
  alerts?: string[];
  isLoading?: boolean;
  error?: string | null;
}

export default function AlertPanel({ alerts, isLoading, error }: AlertPanelProps) {
  const { t } = useLanguage();

  const defaultRules = [
    {
      icon: <CameraOff className="w-5 h-5 text-[#d90d5b]" />,
      title: t.defaultRules[0].title,
      desc: t.defaultRules[0].desc
    },
    {
      icon: <VolumeX className="w-5 h-5 text-[#d90d5b]" />,
      title: t.defaultRules[1].title,
      desc: t.defaultRules[1].desc
    },
    {
      icon: <Ban className="w-5 h-5 text-[#d90d5b]" />,
      title: t.defaultRules[2].title,
      desc: t.defaultRules[2].desc
    },
    {
      icon: <AlertCircle className="w-5 h-5 text-[#f59e0b]" />,
      title: t.defaultRules[3].title,
      desc: t.defaultRules[3].desc
    }
  ];

  const hasNoSpecialRules = alerts?.length === 1 && (alerts[0] === "ไม่มีข้อมูลข้อห้ามพิเศษ" || alerts[0] === "No special rules found.");

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="p-5 flex flex-col overflow-hidden flex-1 relative z-20">
      
      {/* Header */}
      <h2 className="text-2xl font-bold text-[#121112] mb-1.5 flex items-center gap-2 shrink-0">
        <ShieldAlert className="text-[#d90d5b] w-6 h-6" strokeWidth={2.5} />
        {t.alertsTitle}
      </h2>
      <p className="text-xs text-slate-500 mb-5 pb-4 border-b border-slate-100">
        {t.alertsSubtitle}
      </p>

      {/* Rules List */}
      <div className="overflow-y-auto pr-1 flex-1 space-y-3 custom-scrollbar relative min-h-[100px]">
        {isLoading ? (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-10 gap-3 text-slate-400"
          >
            <Loader2 className="w-6 h-6 animate-spin text-[#0953e6]" />
            <span className="text-xs">{t.analyzingData}</span>
          </motion.div>
        ) : error ? (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="p-3 bg-red-50 text-red-600 rounded-lg text-xs"
          >
            {error}
          </motion.div>
        ) : hasNoSpecialRules ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-slate-400 p-4 border border-dashed border-slate-200 rounded-xl bg-slate-50/50"
          >
            <Info className="w-5 h-5" />
            <p className="text-sm">{t.noSpecialRules}</p>
          </motion.div>
        ) : alerts && alerts.length > 0 ? (
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-3">
            {alerts.map((alertText, idx) => (
              <motion.div key={idx} variants={itemVariants} className="flex gap-4 items-start bg-rose-50/50 p-4 rounded-xl border border-rose-100 hover:bg-rose-50 transition-colors">
                <div className="shrink-0 bg-white p-2.5 rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-rose-100 text-[#d90d5b]">
                  <AlertCircle className="w-5 h-5 text-[#d90d5b]" />
                </div>
                <div className="flex flex-col pt-1.5">
                  <p className="text-[13px] text-[#121112] font-medium leading-relaxed">{alertText}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-3">
            {defaultRules.map((rule, idx) => (
              <motion.div key={idx} variants={itemVariants} className="flex gap-4 items-start bg-slate-50/70 p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                <div className="shrink-0 bg-white p-2.5 rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-slate-100 text-[#d90d5b]">
                  {rule.icon}
                </div>
                <div className="flex flex-col pt-0.5">
                  <h3 className="text-[13px] font-bold text-[#121112] mb-1 leading-none">{rule.title}</h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{rule.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
      
    </div>
  );
}
