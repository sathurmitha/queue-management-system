"use client";

import React, { useEffect, useRef, use } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import gsap from "gsap";
import QRCode from "react-qr-code";
import { useQuery } from "@apollo/client";
import { gql } from "@apollo/client";
import { Loader2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import socket from "@/lib/socketClient";

const GET_TOKEN = gql`
  query GetToken($tokenNumber: String!) {
    getTokenByNumber(tokenNumber: $tokenNumber) {
      id
      tokenNumber
      status
      estimatedWaitTime
      queuePosition
      department {
        id
        name
      }
    }
  }
`;

export default function TokenTrackingPage({ params }: { params: Promise<{ tokenNumber: string }> }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const resolvedParams = use(params);
  const { t } = useLanguage();

  const { data, loading, refetch } = useQuery(GET_TOKEN, {
    variables: { tokenNumber: resolvedParams.tokenNumber },
    pollInterval: 3000, // Kept as fallback, socket handles instant updates
    fetchPolicy: "network-only"
  });

  const token = data?.getTokenByNumber;

  useEffect(() => {
    if (!loading && token && containerRef.current) {
      gsap.fromTo(
        containerRef.current.children,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power3.out" }
      );
    }
  }, [loading, token?.id]); // Only run animation on first load

  useEffect(() => {
    if (!token?.department?.id) return;
    
    // Join the department room for specific updates
    socket.emit("join-department", token.department.id);

    const handleUpdate = () => {
      refetch();
    };

    socket.on("queue-updated", handleUpdate);
    return () => {
      socket.off("queue-updated", handleUpdate);
    };
  }, [token?.department?.id, refetch]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <Loader2 className="animate-spin text-[var(--color-primary-pink)]" size={60} />
      </div>
    );
  }

  if (!token) {
    return (
      <div className="flex justify-center items-center h-[70vh] flex-col text-center">
        <h1 className="text-4xl font-bold text-[var(--color-text-primary)]">Token Not Found</h1>
        <p className="text-[var(--color-text-secondary)] mt-4">This token number might be invalid or has expired.</p>
      </div>
    );
  }

  const isCalled = token.status === "CALLED";
  const isCompleted = token.status === "COMPLETED";

  return (
    <div className="max-w-4xl mx-auto pt-8">
      <div ref={containerRef} className="space-y-8">
        
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-[var(--color-text-primary)]">{t("Live Tracking")}</h1>
          <p className="text-[var(--color-text-secondary)] text-lg">{t("Department of ")}{t(token.department?.name)}</p>
        </div>

        <GlassCard className="relative overflow-hidden text-center py-16 px-4 group">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary-pink)]/5 to-[var(--color-secondary-peach)]/5 pointer-events-none"></div>
          
          <div className={`inline-block px-6 py-2 rounded-full font-bold text-sm tracking-wider mb-8 border transition-colors
            ${isCalled ? 'bg-green-100 text-green-700 border-green-200 animate-pulse' : 
              isCompleted ? 'bg-gray-100 text-gray-700 border-gray-200' : 'bg-yellow-100 text-yellow-700 border-yellow-200'}
          `}>
            {t(token.status)}
          </div>

          <h2 className="text-8xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-br from-[var(--color-primary-pink)] to-[var(--color-secondary-peach)] drop-shadow-sm mb-4">
            {token.tokenNumber}
          </h2>
          
          <div className="flex justify-center gap-12 mt-12">
            <div>
              <p className="text-[var(--color-text-secondary)] font-medium mb-1">{t("Queue Position")}</p>
              <p className="text-3xl font-bold text-[var(--color-text-primary)]">{isCalled || isCompleted ? '-' : token.queuePosition}</p>
            </div>
            <div>
              <p className="text-[var(--color-text-secondary)] font-medium mb-1">{t("Est. Wait Time")}</p>
              <p className="text-3xl font-bold text-[var(--color-text-primary)]">{isCalled || isCompleted ? '-' : `${token.estimatedWaitTime} ${t("min")}`}</p>
            </div>
          </div>
        </GlassCard>

        <div className="flex justify-center mt-12">
          <GlassCard className="p-6 bg-white inline-block shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)]">
            <QRCode 
              value={`http://localhost:3000/token/${token.tokenNumber}`}
              size={200}
              fgColor="var(--color-text-primary)"
              bgColor="#ffffff"
            />
          <div className="mt-8 pt-6 border-t border-[var(--color-glass-border)]">
            <div className="flex items-center justify-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              <p className="text-sm font-medium text-green-600">Live updates connected</p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  </div>
  );
}
