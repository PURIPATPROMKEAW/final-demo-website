"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

export type Language = "TH" | "EN";

export const translations = {
  TH: {
    search: "ค้นหา",
    info: "ข้อมูล",
    alert: "ข้อห้าม",
    close: "ปิด",
    loadingLocation: "กำลังหาตำแหน่งของคุณ...",
    locationError: "กรุณาอนุญาตการเข้าถึงตำแหน่ง เพื่อใช้งานตำแหน่งปัจจุบันของคุณ",
    noApiKey: "ไม่พบ API Key",
    noApiKeyDesc: "กรุณาระบุ NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ในไฟล์ .env.local ของคุณเพื่อใช้งานระบบแผนที่",
    currentLocation: "ตำแหน่งปัจจุบันของคุณ",
    originPlaceholder: "จุดเริ่มต้น",
    destPlaceholder: "จุดหมายปลายทาง",
    driving: "ขับรถ",
    walking: "เดิน",
    transit: "สาธารณะ",
    bicycling: "จักรยาน",
    searchPlaceholder: "ค้นหาจุดหมายปลายทาง",
    totalDistance: "ระยะทางรวม",
    estDuration: "ระยะเวลาโดยประมาณ",
    startNavigation: "เริ่มนำทาง",
    alertsTitle: "ข้อห้าม / คำเตือน",
    alertsSubtitle: "แนวทางปฏิบัติและข้อกังวลที่สำคัญสำหรับละแวกจุดหมายปลายทางที่คุณกำลังจะเดินทางไป",
    analyzingData: "กำลังวิเคราะห์ข้อมูล...",
    noSpecialRules: "ไม่มีข้อมูลข้อห้ามพิเศษ",
    defaultRules: [
      { title: "ห้ามถ่ายภาพในเขตหวงห้าม", desc: "กรุณางดถ่ายภาพหรือบันทึกวิดีโอในบริเวณที่มีป้ายกำกับอย่างเคร่งครัด เพื่อความปลอดภัยและเคารพสถานที่" },
      { title: "งดส่งเสียงดัง", desc: "โปรดรักษาความสงบเรียบร้อยและหลีกเลี่ยงการทำเสียงก่อกวนผู้อื่นที่สัญจรหรือใช้บริการในพื้นที่" },
      { title: "ห้ามทิ้งขยะไม่เป็นที่", desc: "กรุณาทิ้งขยะลงในถังที่จัดเตรียมไว้ให้ เพื่อรักษาความสะอาดของสถานที่ส่วนรวมและภูมิทัศน์ที่สวยงาม" },
      { title: "โปรดระวังทรัพย์สินมีค่า", desc: "โปรดเก็บรักษากระเป๋าและของมีค่าไว้กับตัวตลอดเวลา ทางสถานที่ไม่มีส่วนรับผิดชอบหากเกิดการสูญหาย" }
    ],
    selectedPlaceFallback: "สถานที่ที่คุณเลือก",
    defaultDescFallback: "สถานที่แห่งนี้เป็นจุดหมายปลายทางที่น่าสนใจและเต็มไปด้วยเรื่องราวที่คุณสามารถศึกษาหาความรู้ หรือพักผ่อนหย่อนใจได้ในบรรยากาศที่มีเอกลักษณ์เฉพาะตัว ภายในบริเวณมีพื้นที่กว้างขวาง เหมาะแก่การเยี่ยมเยียนและเก็บภาพความทรงจำที่น่าประทับใจ",
    infoHistoryTitle: "ข้อมูลและประวัติสถานที่",
    popularityScore: "คะแนนความนิยม",
    reviews: "รีวิว",
    chatErrorMsg: "ขออภัยค่ะ ระบบเกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง",
    chatQuickActions: ["ขอประวัติสถานที่", "เช็คข้อห้ามที่นี่", "การแต่งกายที่เหมาะสม"],
    chatWelcomeTitle: "สวัสดีค่ะ! ฉันคือ KnowWhere AI",
    chatContextAsk1: "คุณกำลังดู",
    chatContextAsk2: "มีคำถามอะไรเกี่ยวกับที่นี่ไหมคะ?",
    chatFallbackAsk: "มีคำถามเกี่ยวกับสถานที่ท่องเที่ยว ข้อห้าม หรือการเดินทาง ถามได้เลยค่ะ!",
    chatPlaceholder: "ถามอะไรฉันหน่อยสิ...",
  },
  EN: {
    search: "Search",
    info: "Info",
    alert: "Rules",
    close: "Close",
    loadingLocation: "Locating you...",
    locationError: "Please allow location access to use your current position.",
    noApiKey: "API Key Missing",
    noApiKeyDesc: "Please provide NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in your .env.local file to use the map system.",
    currentLocation: "Your current location",
    originPlaceholder: "Starting point",
    destPlaceholder: "Destination",
    driving: "Driving",
    walking: "Walking",
    transit: "Transit",
    bicycling: "Bicycling",
    searchPlaceholder: "Search destination",
    totalDistance: "Total Distance",
    estDuration: "Est. Duration",
    startNavigation: "Start Navigation",
    alertsTitle: "Rules / Warnings",
    alertsSubtitle: "Important guidelines and concerns for your destination area.",
    analyzingData: "Analyzing data...",
    noSpecialRules: "No special rules found.",
    defaultRules: [
      { title: "No Photography in Restricted Areas", desc: "Please refrain from taking photos or videos in strictly restricted areas for safety and respect." },
      { title: "Keep Noise Down", desc: "Please maintain order and avoid making disruptive noises to others in the area." },
      { title: "No Littering", desc: "Please dispose of trash in provided bins to keep the environment clean and beautiful." },
      { title: "Beware of Valuables", desc: "Keep your bags and valuables with you at all times. The venue is not responsible for lost items." }
    ],
    selectedPlaceFallback: "Selected Place",
    defaultDescFallback: "This place is an interesting destination filled with stories where you can learn or relax in a unique atmosphere. The spacious area is perfect for visiting and making memorable moments.",
    infoHistoryTitle: "Information & History",
    popularityScore: "Popularity Score",
    reviews: "reviews",
    chatErrorMsg: "Sorry, a connection error occurred. Please try again.",
    chatQuickActions: ["Tell me the history", "Check rules here", "Appropriate dress code"],
    chatWelcomeTitle: "Hello! I am KnowWhere AI",
    chatContextAsk1: "You are viewing",
    chatContextAsk2: "Do you have any questions about this place?",
    chatFallbackAsk: "Any questions about tourist spots, rules, or travel? Ask away!",
    chatPlaceholder: "Ask me anything...",
  }
};

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  t: typeof translations.TH;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("TH");

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === "TH" ? "EN" : "TH"));
  };

  const t = translations[language];

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
