import React from "react";
import GlobalBackground from "../../components/three/GlobalBackground";
import Sidebar from "../../components/dashboard/Sidebar";
import { LanguageProvider } from "@/context/LanguageContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LanguageProvider>
      <div className="relative min-h-screen w-full overflow-hidden bg-[var(--color-background)] flex">
        {/* 3D Background */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <GlobalBackground />
        </div>
        
        {/* Sidebar */}
        <div className="relative z-20">
          <Sidebar />
        </div>

        {/* Main Content */}
        <div className="relative z-10 flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </div>
    </LanguageProvider>
  );
}
