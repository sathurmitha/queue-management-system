"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Language = "en" | "ta";

type Translations = {
  [key: string]: {
    en: string;
    ta: string;
  };
};

const translations: Translations = {
  // Sidebar
  "Dashboard": { en: "Dashboard", ta: "முகப்பு" },
  "Book Token": { en: "Book Token", ta: "டோக்கன் பதிவு" },
  "My Tokens": { en: "My Tokens", ta: "என் டோக்கன்கள்" },
  "Notifications": { en: "Notifications", ta: "அறிவிப்புகள்" },
  "Logout": { en: "Logout", ta: "வெளியேறு" },

  // Dashboard Page
  "Welcome back": { en: "Welcome back", ta: "மீண்டும் வருக" },
  "Manage your hospital queue tokens and appointments.": { en: "Manage your hospital queue tokens and appointments.", ta: "உங்கள் மருத்துவமனை டோக்கன்கள் மற்றும் சந்திப்புகளை நிர்வகிக்கவும்." },
  "Active Tokens": { en: "Active Tokens", ta: "செயலில் உள்ள டோக்கன்கள்" },
  "Currently waiting in queue": { en: "Currently waiting in queue", ta: "தற்போது வரிசையில் காத்திருக்கின்றன" },
  "Tokens Today": { en: "Tokens Today", ta: "இன்றைய டோக்கன்கள்" },
  "Total tokens processed": { en: "Total tokens processed", ta: "மொத்த டோக்கன்கள் செயலாக்கப்பட்டன" },
  "Avg Wait Time": { en: "Avg Wait Time", ta: "சராசரி காத்திருப்பு" },
  "Across all departments": { en: "Across all departments", ta: "அனைத்து துறைகளிலும்" },
  "Recent Activity": { en: "Recent Activity", ta: "சமீபத்திய செயல்பாடு" },
  "Your latest queue updates": { en: "Your latest queue updates", ta: "உங்கள் சமீபத்திய வரிசை அறிவிப்புகள்" },
  "Book a new token to see it here": { en: "Book a new token to see it here", ta: "புதிய டோக்கனைப் பதிவு செய்து இங்கே பார்க்கவும்" },
  "No active tokens": { en: "No active tokens", ta: "செயலில் உள்ள டோக்கன்கள் இல்லை" },
  "No recent activity": { en: "No recent activity", ta: "சமீபத்திய செயல்பாடுகள் இல்லை" },
  
  // Statuses
  "WAITING": { en: "WAITING", ta: "காத்திருப்பு" },
  "COMPLETED": { en: "COMPLETED", ta: "முடிந்தது" },
  "CALLED": { en: "CALLED", ta: "அழைக்கப்படுகிறது" },
  "SKIPPED": { en: "SKIPPED", ta: "தவிர்க்கப்பட்டது" },
  "min": { en: "min", ta: "நிமிடம்" },

  // Book Token Page
  "Book Your Token": { en: "Book Your Token", ta: "உங்கள் டோக்கனைப் பதிவு செய்யவும்" },
  "Select a department to join the queue.": { en: "Select a department to join the queue.", ta: "வரிசையில் சேர ஒரு துறையைத் தேர்ந்தெடுக்கவும்." },
  "Select Department": { en: "Select Department", ta: "துறையைத் தேர்ந்தெடுக்கவும்" },
  "Loading departments...": { en: "Loading departments...", ta: "துறைகளை ஏற்றுகிறது..." },
  "Select a department to view details": { en: "Select a department to view details", ta: "விவரங்களைக் காண ஒரு துறையைத் தேர்ந்தெடுக்கவும்" },
  "Est. Wait Time": { en: "Est. Wait Time", ta: "உத்தேச காத்திருப்பு நேரம்" },
  "People Waiting": { en: "People Waiting", ta: "காத்திருப்பவர்கள்" },
  "Join Queue": { en: "Join Queue", ta: "வரிசையில் சேரவும்" },
  "Department Closed": { en: "Department Closed", ta: "துறை மூடப்பட்டுள்ளது" },
  "Avg Service": { en: "Avg Service", ta: "சராசரி சேவை" },
  "Active Token:": { en: "Active Token:", ta: "செயலில் உள்ள டோக்கன்:" },
  "None": { en: "None", ta: "ஏதுமில்லை" },
  "m": { en: "m", ta: "நிமி" },

  "Live Tracking": { en: "Live Tracking", ta: "நேரடி கண்காணிப்பு" },
  "Department of ": { en: "Department of ", ta: "துறை: " },
  "Queue Position": { en: "Queue Position", ta: "வரிசை நிலை" },

  // Notifications
  "Booking": { en: "Booking", ta: "பதிவு: " },
  "Generating your secure queue token...": { en: "Generating your secure queue token...", ta: "உங்கள் பாதுகாப்பான வரிசை டோக்கன் உருவாக்கப்படுகிறது..." },
  "Token Booked Successfully!": { en: "Token Booked Successfully!", ta: "டோக்கன் வெற்றிகரமாக பதிவு செய்யப்பட்டது!" },
  "Redirecting to live tracking...": { en: "Redirecting to live tracking...", ta: "நேரடி கண்காணிப்பிற்கு திருப்பி விடப்படுகிறது..." },
  "No notifications yet.": { en: "No notifications yet.", ta: "இன்னும் அறிவிப்புகள் இல்லை." },
  "When you book tokens or get called, alerts will appear here.": { en: "When you book tokens or get called, alerts will appear here.", ta: "நீங்கள் டோக்கன்களைப் பதிவு செய்யும் போதோ அல்லது அழைக்கப்படும் போதோ, அறிவிப்புகள் இங்கே தோன்றும்." },
  "Clear All": { en: "Clear All", ta: "அனைத்தையும் அழி" },
  
  // Book Token Modal
  "Join Queue for": { en: "Join Queue for", ta: "வரிசையில் சேரவும்: " },
  "Please enter your details to generate your token.": { en: "Please enter your details to generate your token.", ta: "உங்கள் டோக்கனை உருவாக்க உங்கள் விவரங்களை உள்ளிடவும்." },
  "Client Name": { en: "Client Name", ta: "வாடிக்கையாளர் பெயர்" },
  "WhatsApp Number": { en: "WhatsApp Number", ta: "வாட்ஸ்அப் எண்" },
  "Cancel": { en: "Cancel", ta: "ரத்து செய்" },
  "Confirm & Book": { en: "Confirm & Book", ta: "உறுதிசெய்து பதிவு செய்" },
  "Success": { en: "Success", ta: "வெற்றி" },
  "Token booked successfully!": { en: "Token booked successfully!", ta: "டோக்கன் வெற்றிகரமாக பதிவு செய்யப்பட்டது!" },
  "Error": { en: "Error", ta: "பிழை" },

  // My Tokens Page
  "Manage your active queue positions and history.": { en: "Manage your active queue positions and history.", ta: "உங்கள் செயலில் உள்ள வரிசை நிலைகள் மற்றும் வரலாற்றை நிர்வகிக்கவும்." },
  "Token": { en: "Token", ta: "டோக்கன்" },
  "Department": { en: "Department", ta: "துறை" },
  "Status": { en: "Status", ta: "நிலை" },
  "Date": { en: "Date", ta: "தேதி" },
  "Actions": { en: "Actions", ta: "செயல்கள்" },
  "Cancel Token": { en: "Cancel Token", ta: "டோக்கனை ரத்து செய்" },
  "Loading your tokens...": { en: "Loading your tokens...", ta: "உங்கள் டோக்கன்களை ஏற்றுகிறது..." },
  "Failed to cancel token": { en: "Failed to cancel token", ta: "டோக்கனை ரத்து செய்வதில் தோல்வி" },

  // Departments
  "Cardiology": { en: "Cardiology", ta: "இருதயவியல்" },
  "General Medicine": { en: "General Medicine", ta: "பொது மருத்துவம்" },
  "Neurology": { en: "Neurology", ta: "நரம்பியல்" },
  "Orthopedics": { en: "Orthopedics", ta: "எலும்பியல்" },
  "Pediatrics": { en: "Pediatrics", ta: "குழந்தை மருத்துவம்" },
  "Dermatology": { en: "Dermatology", ta: "தோல் மருத்துவம்" },
  "Gynecology": { en: "Gynecology", ta: "மகப்பேறு மருத்துவம்" },
  "Ophthalmology": { en: "Ophthalmology", ta: "கண் மருத்துவம்" },
  "ENT": { en: "ENT", ta: "காது மூக்கு தொண்டை" },
  "Dental": { en: "Dental", ta: "பல் மருத்துவம்" },
  "Dentistry": { en: "Dentistry", ta: "பல் மருத்துவம்" },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>("en");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedLang = localStorage.getItem("app_language") as Language;
    if (savedLang && (savedLang === "en" || savedLang === "ta")) {
      setLanguageState(savedLang);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("app_language", lang);
  };

  const t = (key: string): string => {
    if (!mounted) return translations[key]?.en || key; // Default to English during SSR
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
