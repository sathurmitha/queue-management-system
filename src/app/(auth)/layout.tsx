import React from "react";
import GlobalBackground from "../../components/three/GlobalBackground";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[var(--color-background)]">
      {/* 3D Background */}
      <div className="absolute inset-0 z-0">
        <GlobalBackground />
      </div>
      
      {/* Content */}
      <div className="relative z-10 w-full max-w-md px-6">
        {children}
      </div>
    </div>
  );
}
