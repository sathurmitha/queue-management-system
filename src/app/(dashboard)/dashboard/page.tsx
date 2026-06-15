"use client";

import React, { useEffect, useRef } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { GradientButton } from "@/components/ui/GradientButton";
import Link from "next/link";
import { Activity, Clock, Users, ArrowRight, Bell } from "lucide-react";
import gsap from "gsap";
import { useQuery } from "@apollo/client";
import { useLanguage } from "@/context/LanguageContext";
import { GET_MY_TOKENS } from "@/graphql/client";
import { Loader2 } from "lucide-react";

export default function UserDashboard() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();
  
  const { data, loading } = useQuery(GET_MY_TOKENS, {
    pollInterval: 5000,
    fetchPolicy: "network-only"
  });

  const activeToken = data?.getMyTokens?.find((t: any) => t.status === "WAITING" || t.status === "CALLED");

  useEffect(() => {
    if (!loading && containerRef.current) {
      gsap.fromTo(
        containerRef.current.children,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power3.out" }
      );
    }
  }, [loading]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <Loader2 className="animate-spin text-[var(--color-primary-pink)]" size={60} />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="space-y-8 pt-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">{t("Dashboard")}</h1>
          <p className="text-[var(--color-text-secondary)]">{t("Welcome back")}</p>
        </div>
        <Link href="/book-token">
          <GradientButton>{t("Book Token")}</GradientButton>
        </Link>
      </div>

      {/* Active Token Card */}
      {activeToken ? (
        <GlassCard className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[var(--color-primary-pink)] to-[var(--color-secondary-peach)] opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
          
          <h2 className="text-xl font-bold text-[var(--color-text-primary)] mb-6">{t("Active Tokens")}</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center md:text-left">
              <p className="text-[var(--color-text-secondary)] mb-1">Token Number</p>
              <h3 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary-pink)] to-[var(--color-secondary-peach)]">
                {activeToken.tokenNumber}
              </h3>
              <p className="text-sm font-medium mt-2 text-green-600 bg-green-100/50 inline-block px-3 py-1 rounded-full border border-green-200">
                Now Serving: {activeToken.department.currentToken?.tokenNumber || "None"}
              </p>
            </div>

            <div className="flex items-center gap-4 bg-white/40 p-4 rounded-2xl border border-[var(--color-glass-border)]">
              <div className="bg-[var(--color-primary-pink)] text-white p-3 rounded-full">
                <Users size={24} />
              </div>
              <div>
                <p className="text-sm text-[var(--color-text-secondary)]">Queue Position</p>
                <p className="text-2xl font-bold text-[var(--color-text-primary)]">{activeToken.status === "CALLED" ? "-" : `${activeToken.queuePosition}`}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/40 p-4 rounded-2xl border border-[var(--color-glass-border)]">
              <div className="bg-[var(--color-secondary-peach)] text-white p-3 rounded-full">
                <Clock size={24} />
              </div>
              <div>
                <p className="text-sm text-[var(--color-text-secondary)]">Estimated Wait</p>
                <p className="text-2xl font-bold text-[var(--color-text-primary)]">{activeToken.status === "CALLED" ? "-" : `~ ${activeToken.estimatedWaitTime} ${t("min")}`}</p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex gap-4">
            <Link href={`/token/${activeToken.tokenNumber}`} className="text-[var(--color-primary-pink)] hover:underline font-medium text-sm">
              View Live Tracking & QR
            </Link>
          </div>
        </GlassCard>
      ) : (
        <GlassCard className="text-center py-12">
          <h2 className="text-xl font-bold text-[var(--color-text-primary)] mb-2">{t("No active tokens")}</h2>
          <p className="text-[var(--color-text-secondary)] mb-6">{t("Book a new token to see it here")}</p>
          <Link href="/book-token">
            <GradientButton>{t("Book Token")}</GradientButton>
          </Link>
        </GlassCard>
      )}

      {/* Notifications */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <GlassCard>
          <div className="flex items-center gap-3 mb-6">
            <Bell className="text-[var(--color-primary-pink)]" size={24} />
            <h2 className="text-xl font-bold text-[var(--color-text-primary)]">{t("Recent Activity")}</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex gap-4 items-start p-3 bg-white/40 rounded-xl">
              <div className="w-2 h-2 mt-2 rounded-full bg-[var(--color-primary-pink)]"></div>
              <div>
                <p className="text-[var(--color-text-primary)] font-medium">Queue Moving Faster</p>
                <p className="text-sm text-[var(--color-text-secondary)]">Your wait time has decreased by 5 minutes.</p>
                <p className="text-xs text-gray-400 mt-1">10 mins ago</p>
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="text-xl font-bold text-[var(--color-text-primary)] mb-6">Quick Actions</h2>
          <div className="space-y-3">
            <Link href="/book-token" className="block w-full p-4 bg-white/40 hover:bg-white/60 transition-colors rounded-xl border border-[var(--color-glass-border)] text-center font-medium text-[var(--color-text-primary)]">
              {t("Book Token")}
            </Link>
            <Link href="/my-tokens" className="block w-full p-4 bg-white/40 hover:bg-white/60 transition-colors rounded-xl border border-[var(--color-glass-border)] text-center font-medium text-[var(--color-text-primary)]">
              {t("My Tokens")}
            </Link>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
