"use client";

import React, { useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { GradientButton } from "@/components/ui/GradientButton";
import { Loader2, Play, Check, SkipForward } from "lucide-react";
import { useQuery, useMutation } from "@apollo/client";
import { GET_DEPARTMENTS, GET_QUEUE, CALL_NEXT_TOKEN, COMPLETE_TOKEN, SKIP_TOKEN, GET_COMPLETED_TOKENS, DELETE_TOKEN } from "@/graphql/client";
import { useToast } from "@/hooks/useToast";
import socket from "@/lib/socketClient";
import { useEffect } from "react";
import { Trash2 } from "lucide-react";

export function QueueTab() {
  const { toast } = useToast();
  const { data: depsData, loading: depsLoading } = useQuery(GET_DEPARTMENTS);
  const [selectedDept, setSelectedDept] = useState<string>("");

  const { data: queueData, loading: queueLoading, refetch } = useQuery(GET_QUEUE, {
    variables: { departmentId: selectedDept },
    skip: !selectedDept,
    pollInterval: 5000,
  });

  const { data: completedData, loading: completedLoading, refetch: refetchCompleted } = useQuery(GET_COMPLETED_TOKENS, {
    variables: { departmentId: selectedDept },
    skip: !selectedDept,
    pollInterval: 5000,
  });

  const [callNext] = useMutation(CALL_NEXT_TOKEN);
  const [completeToken] = useMutation(COMPLETE_TOKEN);
  const [skipToken] = useMutation(SKIP_TOKEN);
  const [deleteToken] = useMutation(DELETE_TOKEN);

  const handleCallNext = async () => {
    try {
      await callNext({ variables: { departmentId: selectedDept } });
      toast("Success", "Called next token", "success");
      refetch();
    } catch (err: any) {
      toast("Error", err.message, "error");
    }
  };

  const handleComplete = async (tokenId: string) => {
    try {
      await completeToken({ variables: { tokenId } });
      toast("Success", "Token marked as completed", "success");
      refetch();
    } catch (err: any) {
      toast("Error", err.message, "error");
    }
  };

  const handleSkip = async (tokenId: string) => {
    try {
      await skipToken({ variables: { tokenId } });
      toast("Skipped", "Token skipped", "success");
      refetch();
    } catch (err: any) {
      toast("Error", err.message, "error");
    }
  };

  const handleDelete = async (tokenId: string) => {
    if (!window.confirm("Are you sure you want to delete this completed token?")) return;
    try {
      await deleteToken({ variables: { tokenId } });
      toast("Deleted", "Token deleted permanently", "success");
      refetchCompleted();
    } catch (err: any) {
      toast("Error", err.message, "error");
    }
  };

  useEffect(() => {
    const handleTokenBooked = (token: any) => {
      toast("New Booking", `Token ${token.tokenNumber} just joined the queue.`, "info");
      refetch();
    };

    socket.on("token-booked", handleTokenBooked);
    return () => {
      socket.off("token-booked", handleTokenBooked);
    };
  }, [toast, refetch]);

  if (depsLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-[var(--color-primary-pink)]" size={40} /></div>;

  const currentQueue = queueData?.getQueue || [];
  const currentServing = currentQueue.find((t: any) => t.status === "CALLED");
  const waitingTokens = currentQueue.filter((t: any) => t.status === "WAITING");
  
  const completedTokens = completedData?.getCompletedTokens || [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <GlassCard className="p-6">
        <label className="block text-sm font-bold text-[var(--color-text-primary)] mb-2">Select Department Queue</label>
        <select 
          className="w-full bg-white/50 border border-[var(--color-glass-border)] rounded-xl px-4 py-3 text-[var(--color-text-primary)] font-medium"
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
        >
          <option value="">-- Choose a Department --</option>
          {depsData?.getDepartments.map((dept: any) => (
            <option key={dept.id} value={dept.id}>{dept.name}</option>
          ))}
        </select>
      </GlassCard>

      {!selectedDept ? (
        <div className="text-center p-12 text-gray-400">Select a department above to manage its queue.</div>
      ) : queueLoading ? (
        <div className="flex justify-center p-12"><Loader2 className="animate-spin text-[var(--color-primary-pink)]" size={40} /></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <div className="lg:col-span-1 space-y-6">
            <GlassCard className="p-6 text-center">
              <h2 className="text-sm font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-4">Currently Serving</h2>
              {currentServing ? (
                <div className="space-y-6">
                  <div className="inline-block px-8 py-6 bg-gradient-to-br from-[var(--color-primary-pink)] to-[var(--color-secondary-peach)] rounded-2xl shadow-lg">
                    <h1 className="text-5xl font-black text-white tracking-tighter mb-2">{currentServing.tokenNumber}</h1>
                    <p className="text-white/90 font-medium text-lg text-center">{currentServing.user?.name || "Unknown Patient"}</p>
                  </div>
                  <div className="flex justify-center gap-2">
                    <button onClick={() => handleComplete(currentServing.id)} className="flex-1 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-bold flex justify-center items-center gap-2 transition-colors">
                      <Check size={18} /> Complete
                    </button>
                    <button onClick={() => handleSkip(currentServing.id)} className="flex-1 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-xl font-bold flex justify-center items-center gap-2 transition-colors">
                      <SkipForward size={18} /> Skip
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-gray-400">No token is currently being served.</div>
              )}
            </GlassCard>

            <GradientButton onClick={handleCallNext} fullWidth disabled={waitingTokens.length === 0}>
              <span className="flex items-center gap-2 py-2"><Play size={20} /> Call Next Token</span>
            </GradientButton>
          </div>

          <GlassCard className="lg:col-span-2 overflow-hidden">
            <h2 className="text-xl font-bold text-[var(--color-text-primary)] p-6 border-b border-[var(--color-glass-border)]">
              Waiting List ({waitingTokens.length})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--color-glass-border)] bg-white/10">
                    <th className="p-4 text-sm text-[var(--color-text-secondary)] font-medium">Token</th>
                    <th className="p-4 text-sm text-[var(--color-text-secondary)] font-medium">User</th>
                    <th className="p-4 text-sm text-[var(--color-text-secondary)] font-medium">Est. Wait</th>
                  </tr>
                </thead>
                <tbody>
                  {waitingTokens.map((token: any) => (
                    <tr key={token.id} className="border-b border-[var(--color-glass-border)] hover:bg-white/10 transition-colors">
                      <td className="p-4 font-bold text-[var(--color-text-primary)] text-lg">{token.tokenNumber}</td>
                      <td className="p-4 text-[var(--color-text-secondary)]">{token.user?.name || "Unknown"}</td>
                      <td className="p-4">
                        <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-sm font-medium">
                          {token.estimatedWaitTime} mins
                        </span>
                      </td>
                    </tr>
                  ))}
                  {waitingTokens.length === 0 && (
                    <tr><td colSpan={3} className="p-8 text-center text-gray-500">Queue is empty!</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </GlassCard>

          <GlassCard className="lg:col-span-3 overflow-hidden mt-6">
            <h2 className="text-xl font-bold text-[var(--color-text-primary)] p-6 border-b border-[var(--color-glass-border)]">
              Completed / Visited Tokens ({completedTokens.length})
            </h2>
            <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--color-glass-border)] bg-white/10">
                    <th className="p-4 text-sm text-[var(--color-text-secondary)] font-medium">Token</th>
                    <th className="p-4 text-sm text-[var(--color-text-secondary)] font-medium">User</th>
                    <th className="p-4 text-sm text-[var(--color-text-secondary)] font-medium">Completed At</th>
                    <th className="p-4 text-sm text-[var(--color-text-secondary)] font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {completedLoading ? (
                    <tr><td colSpan={4} className="p-8 text-center"><Loader2 className="animate-spin inline text-[var(--color-primary-pink)]" /></td></tr>
                  ) : completedTokens.map((token: any) => (
                    <tr key={token.id} className="border-b border-[var(--color-glass-border)] hover:bg-white/10 transition-colors">
                      <td className="p-4 font-bold text-[var(--color-text-primary)] text-lg">{token.tokenNumber}</td>
                      <td className="p-4 text-[var(--color-text-secondary)]">{token.user?.name || "Unknown"}</td>
                      <td className="p-4 text-[var(--color-text-secondary)]">
                        {new Date(parseInt(token.createdAt)).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-right">
                        <button onClick={() => handleDelete(token.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete record">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!completedLoading && completedTokens.length === 0 && (
                    <tr><td colSpan={4} className="p-8 text-center text-gray-500">No completed tokens found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </GlassCard>

        </div>
      )}
    </div>
  );
}
