"use client";

import { useEffect, useState } from "react";
import {
  Map,
  useMap,
  useMapsLibrary,
  AdvancedMarker,
  Pin,
  MapControl,
  ControlPosition
} from "@vis.gl/react-google-maps";
import { customLocations } from "@/lib/customLocations";
import CustomZoomControl from "./CustomZoomControl";
import Chatbot from "./Chatbot";
import LanguageSwitcher from "./LanguageSwitcher";
import { useLanguage } from "@/lib/LanguageContext";
import { cn } from "@/lib/utils";

interface RouteMapProps {
  origin: google.maps.places.PlaceResult | null,
  destination: google.maps.places.PlaceResult | null,
  travelMode: google.maps.TravelMode,
  setRouteInfo: React.Dispatch<React.SetStateAction<any>>,
  userLocation: { lat: number; lng: number } | null,
  onDestinationSelect?: (place: google.maps.places.PlaceResult | null) => void;
  isPanelOpen?: boolean;
}

export default function RouteMap({ origin, destination, travelMode, setRouteInfo, userLocation, onDestinationSelect, isPanelOpen }: RouteMapProps) {
  const { language } = useLanguage();
  const map = useMap();
  const routesLibrary = useMapsLibrary("routes");
  const [directionsService, setDirectionsService] = useState<google.maps.DirectionsService>();
  const [directionsRenderer, setDirectionsRenderer] = useState<google.maps.DirectionsRenderer>();

  useEffect(() => {
    if (!routesLibrary || !map) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDirectionsService(new routesLibrary.DirectionsService());
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDirectionsRenderer(new routesLibrary.DirectionsRenderer({ map }));
  }, [routesLibrary, map]);

  useEffect(() => {
    if (!directionsService || !directionsRenderer) return;

    if (!origin || !destination) {
      directionsRenderer.setDirections(null);
      setRouteInfo(null);
      return;
    }

    const originLocation = origin.geometry?.location || origin.name;
    const destLocation = destination.geometry?.location || destination.name;

    if (!originLocation || !destLocation) return;

    directionsService
      .route({
        origin: originLocation,
        destination: destLocation,
        travelMode: travelMode,
        provideRouteAlternatives: true,
        ...(travelMode === "DRIVING" as google.maps.TravelMode ? { drivingOptions: { departureTime: new Date() } } : {}),
      })
      .then((response) => {
        // หาเส้นทางที่ใช้เวลาน้อยที่สุด (รวมการจราจร)
        const fastestRoute = response.routes.reduce((best, current) => {
          const currentDuration = current.legs[0]?.duration_in_traffic?.value || current.legs[0]?.duration?.value || Infinity;
          const bestDuration = best.legs[0]?.duration_in_traffic?.value || best.legs[0]?.duration?.value || Infinity;
          return currentDuration < bestDuration ? current : best;
        }, response.routes[0]);

        // อัปเดต Directions ให้แสดงผลเฉพาะเส้นทางที่เร็วที่สุด
        directionsRenderer.setDirections({ ...response, routes: [fastestRoute] });
        
        const route = fastestRoute.legs[0];
        setRouteInfo({
          distance: route.distance?.text || "",
          duration: route.duration_in_traffic?.text || route.duration?.text || "",
          steps: route.steps,
          end_location: route.end_location
        });
      })
      .catch((e) => {
        console.error("Directions request failed", e);
        setRouteInfo(null);
      });
  }, [directionsService, directionsRenderer, origin, destination, travelMode, setRouteInfo]);

  const [initialPanDone, setInitialPanDone] = useState(false);

  useEffect(() => {
    if (map && userLocation && !initialPanDone) {
      map.panTo(userLocation);
      map.setZoom(15);
      setInitialPanDone(true);
    }
  }, [map, userLocation, initialPanDone]);

  return (
    <>
      <Map
        defaultCenter={{ lat: 13.7563, lng: 100.5018 }} // Bangkok default
        defaultZoom={12}
        mapId={process.env.NEXT_PUBLIC_MAP_ID || "DEMO_MAP_ID"}
        disableDefaultUI={true}
        zoomControl={false}
      >

        {customLocations.map((place) => {
          const name = language === "EN" && place.shortNameEn ? place.shortNameEn : place.shortName;
          const desc = language === "EN" && place.descriptionEn ? place.descriptionEn : place.description;

          return (
            <AdvancedMarker 
              key={place.id} 
              position={{ lat: place.lat, lng: place.lng }} 
              title={name}
              onClick={() => {
                if (onDestinationSelect) {
                  const mockResult: google.maps.places.PlaceResult = {
                    place_id: place.id,
                    name: name,
                    formatted_address: desc || name,
                    geometry: {
                      location: new google.maps.LatLng(place.lat, place.lng)
                    },
                    types: ["custom_poi"],
                    photos: place.imageUrl ? [{
                      getUrl: () => place.imageUrl!
                    } as unknown as google.maps.places.PlacePhoto] : [] 
                  };
                  onDestinationSelect(mockResult);
                }
              }}
            >
            <div className="relative flex flex-col items-center hover:scale-105 transition-transform cursor-pointer origin-bottom group z-10 disabled:z-0">
              
              {/* Outer shape of the marker (White Pin Container) */}
              <div className="relative bg-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.25)] rounded-full p-[2px] flex items-center justify-center w-6 h-6 md:w-7 md:h-7 z-10 border border-slate-100">
                {/* Inner Element (Colored Circle) */}
                <div 
                  className="w-full h-full rounded-full flex items-center justify-center p-1"
                  style={{ backgroundColor: place.themeColor }}
                >
                  <img src={place.innerIconUrl} alt={place.shortName} className="w-full h-full object-contain filter brightness-0 invert opacity-100" />
                </div>
              </div>

              {/* Triangle pointer at the bottom */}
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-r-[4px] border-t-[6px] border-l-transparent border-r-transparent border-t-white z-[5]"></div>

              {/* Label (Right Side) */}
              <div className="absolute left-[calc(100%+6px)] top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 pointer-events-none">
                <span 
                  className="text-[11px] font-bold bg-white/95 backdrop-blur-sm px-2 py-0.5 rounded shadow-sm border border-slate-100/80"
                  style={{ color: place.themeColor }}
                >
                  {name}
                </span>
              </div>
            </div>
          </AdvancedMarker>
        )})}

        {userLocation && (
          <AdvancedMarker position={userLocation} title="ตำแหน่งปัจจุบันของคุณ">
            <Pin background={"#0953e6"} borderColor={"#0953e6"} glyphColor={"#fff"} />
          </AdvancedMarker>
        )}
      </Map>

      {/* Floating Controls (Separated from Map rendering to prevent layout shifts) */}
      <div className={cn(
        "absolute right-4 md:right-6 flex flex-col gap-3 items-end pointer-events-none z-50 transition-all duration-300",
        isPanelOpen ? "hidden md:flex bottom-[calc(65vh+1rem)] md:bottom-6" : "flex bottom-8 md:bottom-6"
      )}>
        <div className="pointer-events-auto flex flex-col gap-2">
          <CustomZoomControl />
        </div>
        <Chatbot destinationContext={destination} userLocation={userLocation} onDestinationSelect={onDestinationSelect} />
      </div>

      <div className={cn("transition-opacity duration-300", isPanelOpen ? "hidden md:block" : "block")}>
        <LanguageSwitcher />
      </div>
    </>
  );
}
