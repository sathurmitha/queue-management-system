"use client";

import React, { useEffect, useRef } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { GradientButton } from "@/components/ui/GradientButton";
import { Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import gsap from "gsap";
import Link from "next/link";
import { useQuery } from "@apollo/client";
import { GET_MY_TOKENS } from "@/graphql/client";
import { useLanguage } from "@/context/LanguageContext";
import socket from "@/lib/socketClient";

export default function MyTokensPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  const { data, loading, refetch } = useQuery(GET_MY_TOKENS, {
    fetchPolicy: "network-only",
    pollInterval: 5000 // Fallback
  });

  const tokens = data?.getMyTokens || [];

  useEffect(() => {
    if (!loading && containerRef.current) {
      gsap.fromTo(
        containerRef.current.children,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: "power2.out" }
      );
    }
  }, [loading]); // Run animation only on initial load

  useEffect(() => {
    if (!tokens || tokens.length === 0) return;

    // Join rooms for all departments the user has active tokens in
    tokens.forEach((token: any) => {
      if (token.department?.id) {
        socket.emit("join-department", token.department.id);
      }
    });

    const handleUpdate = () => {
      refetch();
    };

    socket.on("queue-updated", handleUpdate);
    return () => {
      socket.off("queue-updated", handleUpdate);
    };
  }, [tokens, refetch]);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'WAITING': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      case 'COMPLETED': return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'SKIPPED': return 'text-red-500 bg-red-500/10 border-red-500/20';
      default: return 'text-gray-500 bg-gray-500/10 border-gray-500/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'WAITING': return <Clock size={16} />;
      case 'COMPLETED': return <CheckCircle2 size={16} />;
      case 'SKIPPED': return <XCircle size={16} />;
      default: return <Clock size={16} />;
    }
  };

  return (
    <div className="space-y-8 pt-4">
      <div>
        <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">{t("My Tokens")}</h1>
        <p className="text-[var(--color-text-secondary)]">{t("Manage your active queue positions and history.")}</p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="animate-spin text-[var(--color-primary-pink)]" size={40} />
        </div>
      ) : (
        <div ref={containerRef} className="space-y-4">
          {tokens.map((token: any) => (
            <GlassCard key={token.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-[var(--color-primary-pink)]/50 transition-colors">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--color-primary-pink)]/20 to-[var(--color-secondary-peach)]/20 border border-[var(--color-primary-pink)]/30 flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl font-black text-[var(--color-primary-pink)]">{token.tokenNumber?.split('-')[0]}</span>
                </div>
                
                <div>
                  <h3 className="text-2xl font-bold text-[var(--color-text-primary)]">{token.tokenNumber}</h3>
                  <p className="text-[var(--color-text-secondary)] font-medium">{t(token.department?.name)}</p>
                  <p className="text-sm text-[var(--color-text-secondary)] mt-1">{new Date(parseInt(token.createdAt)).toLocaleString()}</p>
                  {token.status === 'WAITING' && (
                    <p className="text-sm font-bold mt-2 text-blue-500">Queue Position: {token.queuePosition}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-col md:items-end gap-3">
                <div className={`px-4 py-1.5 rounded-full border flex items-center gap-2 text-sm font-bold tracking-wide ${getStatusColor(token.status)}`}>
                  {getStatusIcon(token.status)}
                  {t(token.status)}
                </div>
                
                {token.status === 'WAITING' && (
                  <Link href={`/token/${token.tokenNumber}`}>
                    <GradientButton className="py-2 px-6">
                      View Live Tracking & QR
                    </GradientButton>
                  </Link>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
