"use client";

import { Search, Info, Ban } from "lucide-react";
import { cn } from "@/lib/utils";

interface LeftNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isOpen: boolean | ((prev: boolean) => boolean)) => void;
}

export default function LeftNav({ activeTab, setActiveTab, isSidebarOpen, setIsSidebarOpen }: LeftNavProps) {
  const navItems = [
    { id: "search", label: "ค้นหา", icon: Search },
    { id: "info", label: "ข้อมูล", icon: Info },
    { id: "rules", label: "ข้อห้าม", icon: Ban },
  ];

  return (
    <div className="bg-white/95 backdrop-blur-xl border-r border-slate-200 shadow-[4px_0_24px_rgba(0,0,0,0.05)] w-[5vw] min-w-[72px] h-full flex flex-col items-center justify-start gap-4 pt-[12vh] pb-8 z-50">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isPanelTab = item.id === "search" || item.id === "info";
        const isTabActiveContext = isPanelTab ? isSidebarOpen : true;
        const isActive = activeTab === item.id && isTabActiveContext;
        return (
          <button
            key={item.id}
            onClick={() => {
              if (activeTab === item.id) {
                // Toggle when same panel is clicked
                if (isPanelTab) {
                  setIsSidebarOpen((prev) => !prev);
                }
              } else {
                setActiveTab(item.id);
                // Open only if it's a panel-enabled tab
                setIsSidebarOpen(isPanelTab);
              }
            }}
            className={cn(
              "flex flex-col items-center justify-center w-[calc(100%-16px)] aspect-square max-h-[80px] rounded-2xl transition-all duration-300 relative mx-2",
              isActive 
                ? "bg-[#0953e6]/10 text-[#0953e6]" 
                : "text-slate-500 hover:bg-slate-100/50 hover:text-slate-800"
            )}
          >
            {isActive && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-[#0953e6] rounded-r-full" />
            )}
            <Icon 
              className={cn("w-6 h-6 mb-1.5 transition-transform duration-300", isActive && "scale-110")} 
              strokeWidth={isActive ? 2.5 : 2} 
            />
            <span className="text-[10px] font-bold tracking-wide">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
