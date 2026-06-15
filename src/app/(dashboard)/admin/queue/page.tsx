"use client";

import React, { useEffect, useRef, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { GradientButton } from "@/components/ui/GradientButton";
import gsap from "gsap";
import { BellRing, SkipForward, CheckCircle2, Loader2 } from "lucide-react";
import { useQuery, useMutation } from "@apollo/client";
import { GET_DEPARTMENTS, GET_QUEUE, CALL_NEXT_TOKEN, COMPLETE_TOKEN, SKIP_TOKEN, GET_COMPLETED_TOKENS } from "@/graphql/client";
import { useToast } from "@/hooks/useToast";
import socket from "@/lib/socketClient";

export default function QueueManagementPage() {
  const tableRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const [selectedDeptId, setSelectedDeptId] = useState("");

  const { data: deptData, loading: deptsLoading } = useQuery(GET_DEPARTMENTS, {
    fetchPolicy: "network-only",
    onCompleted: (data) => {
      if (data?.getDepartments?.length > 0 && !selectedDeptId) {
        setSelectedDeptId(data.getDepartments[0].id);
      }
    }
  });

  const { data: queueData, loading: queueLoading, refetch } = useQuery(GET_QUEUE, {
    variables: { departmentId: selectedDeptId },
    skip: !selectedDeptId,
    fetchPolicy: "network-only",
    pollInterval: 5000 // Poll every 5s for demo since real sockets require the custom server
  });

  const { data: completedData, loading: completedLoading, refetch: refetchCompleted } = useQuery(GET_COMPLETED_TOKENS, {
    variables: { departmentId: selectedDeptId },
    skip: !selectedDeptId,
    pollInterval: 5000,
  });

  const [callNext] = useMutation(CALL_NEXT_TOKEN, {
    onCompleted: () => { 
      toast("Token Called", "The next patient has been called.", "success"); 
      socket.emit("call-next", { departmentId: selectedDeptId });
      refetch(); 
    },
    onError: (err) => toast("Error", err.message, "error")
  });

  const [completeToken] = useMutation(COMPLETE_TOKEN, {
    onCompleted: () => { 
      toast("Token Completed", "Patient service marked complete.", "success"); 
      socket.emit("call-next", { departmentId: selectedDeptId });
      refetch(); 
      refetchCompleted(); 
    },
    onError: (err) => toast("Error", err.message, "error")
  });

  const [skipToken] = useMutation(SKIP_TOKEN, {
    onCompleted: () => { 
      toast("Token Skipped", "Patient skipped in the queue.", "info"); 
      socket.emit("call-next", { departmentId: selectedDeptId });
      refetch(); 
      refetchCompleted(); 
    },
    onError: (err) => toast("Error", err.message, "error")
  });

  useEffect(() => {
    if (tableRef.current && queueData) {
      gsap.fromTo(
        tableRef.current,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }
      );
    }
  }, [queueData]);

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

  const activeToken = queueData?.getQueue?.find((t: any) => t.status === "CALLED");
  const waitingTokens = queueData?.getQueue?.filter((t: any) => t.status === "WAITING") || [];

  return (
    <div className="space-y-8 pt-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">Queue Management</h1>
          <p className="text-[var(--color-text-secondary)]">Manage active tokens.</p>
        </div>
        {deptsLoading ? <Loader2 className="animate-spin text-pink-500" /> : (
          <select 
            value={selectedDeptId}
            onChange={(e) => setSelectedDeptId(e.target.value)}
            className="bg-white/40 border border-[var(--color-glass-border)] text-[var(--color-text-primary)] px-4 py-2 rounded-xl outline-none font-medium backdrop-blur-md"
          >
            {deptData?.getDepartments?.map((dept: any) => (
              <option key={dept.id} value={dept.id}>{dept.name}</option>
            ))}
          </select>
        )}
      </div>

      <GlassCard className="p-8 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 border-[var(--color-primary-pink)]/30">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[var(--color-primary-pink)] to-[var(--color-secondary-peach)] opacity-10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        
        <div>
          <p className="text-sm font-bold text-[var(--color-primary-pink)] uppercase tracking-wider mb-2">Currently Serving</p>
          <h2 className="text-6xl font-black text-[var(--color-text-primary)]">
            {activeToken ? activeToken.tokenNumber : "NONE"}
          </h2>
          <p className="text-lg text-[var(--color-text-secondary)] mt-2">
            {activeToken ? `${activeToken.user?.name || "Unknown"} • Please assist` : "Queue is empty"}
          </p>
        </div>

        <div className="flex gap-4">
          <button 
            disabled={!activeToken}
            className="flex items-center gap-2 px-6 py-3 rounded-full border-2 border-[var(--color-primary-pink)] text-[var(--color-primary-pink)] font-medium hover:bg-[var(--color-primary-pink)] hover:text-white transition-all disabled:opacity-50"
          >
            <BellRing size={20} /> Recall
          </button>
          
          {activeToken ? (
            <GradientButton onClick={() => completeToken({ variables: { tokenId: activeToken.id } })} className="py-3 px-6 flex items-center gap-2">
              <CheckCircle2 size={20} /> Complete
            </GradientButton>
          ) : (
            <GradientButton onClick={() => callNext({ variables: { departmentId: selectedDeptId } })} className="py-3 px-6 flex items-center gap-2" disabled={waitingTokens.length === 0}>
              <CheckCircle2 size={20} /> Call Next
            </GradientButton>
          )}
        </div>
      </GlassCard>

      <div ref={tableRef}>
        <GlassCard className="overflow-hidden p-0">
          <div className="p-6 border-b border-[var(--color-glass-border)]">
            <h2 className="text-xl font-bold text-[var(--color-text-primary)]">Waiting Queue ({waitingTokens.length})</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/20 text-[var(--color-text-secondary)] text-sm uppercase tracking-wider">
                  <th className="p-4 pl-6 font-medium">Token</th>
                  <th className="p-4 font-medium">Patient Name</th>
                  <th className="p-4 font-medium">Est. Wait</th>
                  <th className="p-4 pr-6 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-glass-border)]">
                {waitingTokens.map((item: any) => (
                  <tr key={item.id} className="hover:bg-white/40 transition-colors">
                    <td className="p-4 pl-6 font-bold text-[var(--color-text-primary)]">{item.tokenNumber}</td>
                    <td className="p-4 text-[var(--color-text-primary)] font-medium">{item.user?.name || "Unknown"}</td>
                    <td className="p-4 text-[var(--color-text-secondary)]">{item.estimatedWaitTime}m</td>
                    <td className="p-4 pr-6 text-right space-x-2">
                      <button onClick={() => completeToken({ variables: { tokenId: item.id } })} className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors" title="Complete">
                        <CheckCircle2 size={18} />
                      </button>
                      <button onClick={() => skipToken({ variables: { tokenId: item.id } })} className="p-2 text-yellow-600 hover:bg-yellow-100 rounded-lg transition-colors" title="Skip">
                        <SkipForward size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {waitingTokens.length === 0 && (
                  <tr><td colSpan={4} className="p-8 text-center text-gray-500">No waiting patients.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>

        {/* Completed Tokens Section */}
        <GlassCard className="overflow-hidden p-0 mt-8">
          <div className="p-6 border-b border-[var(--color-glass-border)]">
            <h2 className="text-xl font-bold text-[var(--color-text-primary)]">Completed / Visited Tokens ({completedData?.getCompletedTokens?.length || 0})</h2>
          </div>
          
          <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/20 text-[var(--color-text-secondary)] text-sm uppercase tracking-wider">
                  <th className="p-4 pl-6 font-medium">Token</th>
                  <th className="p-4 font-medium">Patient Name</th>
                  <th className="p-4 font-medium">Completed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-glass-border)]">
                {completedLoading ? (
                  <tr><td colSpan={3} className="p-8 text-center"><Loader2 className="animate-spin inline text-[var(--color-primary-pink)]" /></td></tr>
                ) : completedData?.getCompletedTokens?.map((item: any) => (
                  <tr key={item.id} className="hover:bg-white/40 transition-colors">
                    <td className="p-4 pl-6 font-bold text-[var(--color-text-primary)]">{item.tokenNumber}</td>
                    <td className="p-4 text-[var(--color-text-primary)] font-medium">{item.user?.name || "Unknown"}</td>
                    <td className="p-4 text-[var(--color-text-secondary)]">{new Date(parseInt(item.createdAt)).toLocaleDateString()} {new Date(parseInt(item.createdAt)).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                  </tr>
                ))}
                {!completedLoading && (!completedData?.getCompletedTokens || completedData.getCompletedTokens.length === 0) && (
                  <tr><td colSpan={3} className="p-8 text-center text-gray-500">No completed tokens found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
