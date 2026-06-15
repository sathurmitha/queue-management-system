"use client";

import React, { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Users, Ticket, Clock, CheckCircle, Loader2 } from "lucide-react";
import { useQuery } from "@apollo/client";
import { GET_ANALYTICS, GET_DEPARTMENTS, GET_SKIPPED_TOKENS } from "@/graphql/client";

export function OverviewTab() {
  const [mounted, setMounted] = useState(false);
  const { data: analyticsData, loading: analyticsLoading } = useQuery(GET_ANALYTICS, { pollInterval: 10000 });
  const { data: depsData, loading: depsLoading } = useQuery(GET_DEPARTMENTS, { pollInterval: 10000 });
  const { data: skippedData, loading: skippedLoading } = useQuery(GET_SKIPPED_TOKENS, { pollInterval: 10000 });

  useEffect(() => {
    setMounted(true);
  }, []);

  if (analyticsLoading || depsLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-[var(--color-primary-pink)]" size={40} /></div>;
  }

  const analytics = analyticsData?.getAnalytics || {
    totalTokens: 0,
    activeQueue: 0,
    completedTokens: 0,
    averageWaitTime: 0
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <GlassCard className="p-6 flex items-center gap-6 border-[var(--color-primary-pink)]/30 hover:shadow-[0_8px_30px_rgb(255,123,139,0.12)] transition-all">
          <div className="w-14 h-14 rounded-2xl bg-[var(--color-primary-pink)] text-white flex items-center justify-center shadow-lg shadow-[var(--color-primary-pink)]/30">
            <Ticket size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--color-text-secondary)]">Total Tokens</p>
            <h3 className="text-3xl font-black text-[var(--color-text-primary)]">{analytics.totalTokens}</h3>
          </div>
        </GlassCard>

        <GlassCard className="p-6 flex items-center gap-6 border-[var(--color-secondary-peach)]/30 hover:shadow-[0_8px_30px_rgb(255,160,122,0.12)] transition-all">
          <div className="w-14 h-14 rounded-2xl bg-[var(--color-secondary-peach)] text-white flex items-center justify-center shadow-lg shadow-[var(--color-secondary-peach)]/30">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--color-text-secondary)]">Active Queue</p>
            <h3 className="text-3xl font-black text-[var(--color-text-primary)]">{analytics.activeQueue}</h3>
          </div>
        </GlassCard>

        <GlassCard className="p-6 flex items-center gap-6 border-green-500/30 hover:shadow-[0_8px_30px_rgba(34,197,94,0.12)] transition-all">
          <div className="w-14 h-14 rounded-2xl bg-green-500 text-white flex items-center justify-center shadow-lg shadow-green-500/30">
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--color-text-secondary)]">Completed</p>
            <h3 className="text-3xl font-black text-[var(--color-text-primary)]">{analytics.completedTokens}</h3>
          </div>
        </GlassCard>

        <GlassCard className="p-6 flex items-center gap-6 border-slate-800/30 hover:shadow-[0_8px_30px_rgba(30,41,59,0.12)] transition-all">
          <div className="w-14 h-14 rounded-2xl bg-slate-800 text-white flex items-center justify-center shadow-lg shadow-slate-800/30">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--color-text-secondary)]">Avg. Wait Time</p>
            <h3 className="text-3xl font-black text-[var(--color-text-primary)]">
              {analytics.averageWaitTime} <span className="text-lg text-[var(--color-text-secondary)] font-medium">min</span>
            </h3>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <GlassCard className="lg:col-span-2 overflow-hidden flex flex-col">
          <h2 className="text-xl font-bold text-[var(--color-text-primary)] mb-6">Skipped Tokens</h2>
          <div className="overflow-y-auto max-h-[300px] flex-1 pr-2">
            {skippedLoading ? (
               <div className="flex justify-center p-8"><Loader2 className="animate-spin text-[var(--color-primary-pink)]" size={30} /></div>
            ) : skippedData?.getSkippedTokens?.length === 0 ? (
               <p className="text-sm text-gray-500 text-center py-4">No skipped tokens found.</p>
            ) : (
               <div className="space-y-3">
                 {skippedData?.getSkippedTokens?.slice(0, 10).map((token: any) => (
                   <div key={token.id} className="p-4 bg-white/40 rounded-xl border border-[var(--color-glass-border)] flex justify-between items-center hover:bg-white/60 transition-colors">
                     <div className="flex items-center gap-4">
                       <span className="text-lg font-bold text-red-500">{token.tokenNumber}</span>
                       <div>
                         <p className="text-sm font-medium text-[var(--color-text-primary)]">{token.user?.name || "Unknown User"}</p>
                         <p className="text-xs text-[var(--color-text-secondary)]">{token.department?.name}</p>
                       </div>
                     </div>
                     <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                       {new Date(parseInt(token.createdAt)).toLocaleDateString()} {new Date(parseInt(token.createdAt)).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                     </span>
                   </div>
                 ))}
               </div>
            )}
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="text-xl font-bold text-[var(--color-text-primary)] mb-6">Department Status</h2>
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
            {depsData?.getDepartments.map((dept: any) => (
              <div key={dept.id} className="p-4 bg-white/40 rounded-xl border border-[var(--color-glass-border)] flex justify-between items-center">
                <div>
                  <h3 className="font-medium text-[var(--color-text-primary)]">{dept.name}</h3>
                  <p className="text-sm text-[var(--color-text-secondary)]">Est: {dept.averageServiceTime}m/token</p>
                </div>
                {dept.status === "ACTIVE" ? (
                  <span className="text-sm font-bold text-[var(--color-primary-pink)]">
                    {dept.currentToken ? `Now: ${dept.currentToken.tokenNumber}` : "Empty Queue"}
                  </span>
                ) : (
                  <span className="text-sm font-bold text-gray-500">CLOSED</span>
                )}
              </div>
            ))}
            {(!depsData?.getDepartments || depsData.getDepartments.length === 0) && (
              <p className="text-sm text-gray-500 text-center py-4">No departments found.</p>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
