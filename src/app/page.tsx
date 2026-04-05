"use client";

import { useState, useEffect, useRef } from "react";
import { APIProvider } from "@vis.gl/react-google-maps";
import { AnimatePresence, motion } from "framer-motion";
import RouteMap from "@/components/Map/RouteMap";
import InputPanel from "@/components/Sidebar/InputPanel";
import StepByStep from "@/components/Sidebar/StepByStep";
import TopSearchBar from "@/components/Sidebar/TopSearchBar";
import InfoPanel from "@/components/Sidebar/InfoPanel";
import AlertPanel from "@/components/Sidebar/AlertPanel";
import { Loader2, X, Search, Info, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/LanguageContext";

export default function Home() {
  const { language, t } = useLanguage();
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  
  const [origin, setOrigin] = useState<google.maps.places.PlaceResult | null>(null);
  const [destination, setDestination] = useState<google.maps.places.PlaceResult | null>(null);
  const [travelMode, setTravelMode] = useState<google.maps.TravelMode>("DRIVING" as google.maps.TravelMode);
  
  const [routeInfo, setRouteInfo] = useState<{
    distance: string;
    duration: string;
    steps: google.maps.DirectionsStep[];
  } | null>(null);

  const [activeTab, setActiveTab] = useState("search");
  const [isExpandedMob, setIsExpandedMob] = useState(false);
  const isTransitioningRef = useRef(false);

  const handleSetExpanded = (val: boolean) => {
    setIsExpandedMob(val);
    isTransitioningRef.current = true;
    setTimeout(() => {
      isTransitioningRef.current = false;
    }, 450);
  };

  const [geminiData, setGeminiData] = useState<{ summary: string; alerts: string[] } | null>(null);
  const [isLoadingGemini, setIsLoadingGemini] = useState(false);
  const [geminiError, setGeminiError] = useState<string | null>(null);

  useEffect(() => {
    // Reset tab to search if destination is cleared
    if (!destination) {
      setTimeout(() => setActiveTab("search"), 0);
      setGeminiData(null);
      setGeminiError(null);
    }
    handleSetExpanded(false);
  }, [destination]);

  useEffect(() => {
    if (destination?.name) {
      const fetchGeminiData = async () => {
        setIsLoadingGemini(true);
        setGeminiError(null);
        try {
          const res = await fetch("/api/gemini", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              placeName: destination.name,
              placeTypes: destination.types?.join(", ") || "",
              language: language
            })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "เกิดข้อผิดพลาดบางประการ");
          setGeminiData({ summary: data.summary, alerts: data.alerts });
        } catch (error: any) {
          setGeminiError(error.message || "ไม่สามารถโหลดข้อมูลสถานที่ได้");
        } finally {
          setIsLoadingGemini(false);
        }
      };
      
      fetchGeminiData();
    }
  }, [destination, language]);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        },
        (error) => {
          console.error("Error getting location:", error);
          setLocationError("กรุณาอนุญาตการเข้าถึงตำแหน่ง เพื่อใช้งานตำแหน่งปัจจุบันของคุณ");
        }
      );
    } else {
      setTimeout(() => setLocationError("เบราว์เซอร์ของคุณไม่รองรับการขอตำแหน่ง"), 0);
    }
  }, []);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey || apiKey === "YOUR_API_KEY_HERE") {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center border-t-4 border-[#d90d5b]">
          <h1 className="text-2xl font-bold text-[#121112] mb-4">{t.noApiKey}</h1>
          <p className="text-slate-600 mb-6">{t.noApiKeyDesc}</p>
        </div>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} language={language.toLowerCase()} region="TH">
      <main className="relative h-screen w-full overflow-hidden bg-slate-50 flex flex-row font-sans">
        
        {/* Main Content Area (Map) */}
        <div className="relative flex-1 h-full overflow-hidden">
          <div className="absolute inset-0 z-0">
            <RouteMap 
              origin={origin}
              destination={destination}
              travelMode={travelMode}
              setRouteInfo={setRouteInfo}
              userLocation={userLocation}
              onDestinationSelect={setDestination}
              isPanelOpen={!!destination}
            />
          </div>

          {!userLocation && !locationError && (
             <div className="absolute top-4 right-4 z-50 bg-white/95 backdrop-blur-md px-5 py-3 rounded-2xl shadow-lg flex items-center gap-3 text-sm text-[#0953e6] font-medium border border-slate-100">
               <Loader2 className="w-5 h-5 animate-spin" /> {t.loadingLocation}
             </div>
          )}

          {locationError && (
            <div className="absolute top-4 right-4 z-50 bg-white/95 backdrop-blur-md px-5 py-3 rounded-2xl shadow-lg flex items-center gap-3 text-sm text-[#d90d5b] font-medium border border-[#d90d5b]/20">
              {t.locationError}
            </div>
          )}

          {/* Combined TopSearchBar and Dropdown / Bottom Sheet Panel */}
          <div className="absolute inset-0 md:bottom-auto md:right-auto z-30 p-4 md:p-6 flex flex-col pointer-events-none w-full md:w-[424px]">
            
            {/* Always visible Search bar */}
            <div className="pointer-events-auto shrink-0 w-full md:w-[376px]">
              <TopSearchBar onDestinationSelect={setDestination} isExpanded={!!destination} />
            </div>

            <AnimatePresence>
              {destination && (
                <motion.div
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 50 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className={cn(
                    "pointer-events-auto bg-white/95 backdrop-blur-xl",
                    "shadow-[0_-15px_40px_-10px_rgba(0,0,0,0.15)] md:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.15)]",
                    "border-t border-slate-200 md:border-t-0 md:border-x md:border-b",
                    "rounded-t-3xl md:rounded-t-none md:rounded-b-2xl",
                    "flex flex-col z-20 shrink min-h-0",
                    "fixed inset-x-0 bottom-0 top-auto",
                    "md:relative md:inset-auto w-full md:w-[376px] transition-[height] duration-400 ease-out",
                    isExpandedMob ? "h-[85vh] md:h-auto" : "h-[45vh] md:h-auto",
                    "md:max-h-[calc(100vh-8rem)]"
                  )}
                >
                  {/* External Navigator Bar (Horizontal on Mobile, Attached Right on Desktop) */}
                  <div className="md:absolute md:top-4 md:-right-[54px]
                    flex flex-row md:flex-col items-center justify-around md:justify-start
                    bg-white/95 backdrop-blur-xl 
                    md:shadow-[4px_4px_10px_rgba(0,0,0,0.05)] 
                    border-b border-slate-100 md:border-b-0 md:border md:border-l-0 border-slate-200 
                    rounded-t-3xl md:rounded-t-none md:rounded-r-2xl 
                    p-2 md:p-1.5 md:gap-1 z-10 pointer-events-auto 
                    w-full md:w-auto shrink-0 relative">
                    
                    {/* Mobile Grab Indicator */}
                    <div 
                      className="absolute -top-2 left-0 right-0 h-10 flex justify-center items-start pt-3 md:hidden cursor-pointer"
                      onClick={() => handleSetExpanded(!isExpandedMob)}
                    >
                      <div className="w-12 h-[5px] bg-slate-300 rounded-full hover:bg-slate-400 transition-colors"></div>
                    </div>

                    <button onClick={() => setActiveTab("search")} className={cn("mt-2 md:mt-0 p-2 md:p-2.5 rounded-xl transition-all flex-1 md:flex-none flex justify-center", activeTab==="search" ? "bg-[#0953e6]/10 text-[#0953e6]" : "text-slate-500 hover:bg-slate-100")} title={t.search}> <Search className="w-5 h-5 md:w-5 md:h-5" /> </button>
                    <button onClick={() => setActiveTab("info")} className={cn("mt-2 md:mt-0 p-2 md:p-2.5 rounded-xl transition-all flex-1 md:flex-none flex justify-center", activeTab==="info" ? "bg-[#0953e6]/10 text-[#0953e6]" : "text-slate-500 hover:bg-slate-100")} title={t.info}> <Info className="w-5 h-5 md:w-5 md:h-5" /> </button>
                    <button onClick={() => setActiveTab("alert")} className={cn("mt-2 md:mt-0 p-2 md:p-2.5 rounded-xl transition-all flex-1 md:flex-none flex justify-center", activeTab==="alert" ? "bg-[#d90d5b]/10 text-[#d90d5b]" : "text-slate-500 hover:bg-slate-100")} title={t.alert}> <AlertTriangle className="w-5 h-5 md:w-5 md:h-5" /> </button>
                    <div className="hidden md:block w-6 h-px bg-slate-200 mx-auto my-1.5"></div>
                    <div className="md:hidden w-px h-6 bg-slate-200 mx-1 mt-2"></div>
                    <button onClick={() => { setDestination(null); setRouteInfo(null); }} className="mt-2 md:mt-0 p-2 md:p-2.5 rounded-xl hover:bg-red-50 text-slate-500 hover:text-red-500 transition-all flex justify-center" title={t.close}> <X className="w-5 h-5 md:w-5 md:h-5" /> </button>
                  </div>

                  {/* Dropdown Scrollable Container */}
                  <div 
                    className="overflow-y-auto flex flex-col w-full h-full relative md:rounded-b-2xl custom-scrollbar pb-6 md:pb-0"
                    onScroll={(e) => {
                      if (isTransitioningRef.current) return;
                      const target = e.target as HTMLDivElement;
                      if (target.scrollTop > 10 && !isExpandedMob) {
                        handleSetExpanded(true);
                      } else if (target.scrollTop <= 0 && isExpandedMob) {
                        handleSetExpanded(false);
                      }
                    }}
                  >
                    <div className="flex flex-col min-h-[calc(85vh+20px)] md:min-h-0 w-full">
                      {activeTab === "search" && (
                        <>
                          <InputPanel 
                            onOriginSelect={setOrigin}
                            onDestinationSelect={setDestination}
                            travelMode={travelMode}
                            setTravelMode={setTravelMode}
                            userLocation={userLocation}
                            destination={destination}
                          />
                          <StepByStep routeInfo={routeInfo} origin={origin} destination={destination} travelMode={travelMode} />
                        </>
                      )}
                      {activeTab === "info" && <InfoPanel destination={destination} geminiData={geminiData} isLoading={isLoadingGemini} error={geminiError} />}
                      {activeTab === "alert" && <AlertPanel alerts={geminiData?.alerts} isLoading={isLoadingGemini} error={geminiError} />}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </APIProvider>
  );
}
