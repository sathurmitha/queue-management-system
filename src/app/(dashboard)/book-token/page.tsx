"use client";

import React, { useEffect, useRef, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { FloatingInput } from "@/components/ui/FloatingInput";
import { Activity, Baby, Bone, Stethoscope, Syringe, Sparkles, Loader2, Brain, Eye, Ear, HeartPulse, Phone, User, X } from "lucide-react";
import gsap from "gsap";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/useToast";
import { useQuery, useMutation } from "@apollo/client";
import { GET_DEPARTMENTS, CREATE_TOKEN, GET_CURRENT_USER } from "@/graphql/client";
import socket from "@/lib/socketClient";
import { useLanguage } from "@/context/LanguageContext";

// UI mapping for dynamic departments
const getDeptStyling = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes("cardio")) return { icon: HeartPulse, color: "text-red-500", bg: "bg-red-50" };
  if (n.includes("pediatric")) return { icon: Baby, color: "text-blue-500", bg: "bg-blue-50" };
  if (n.includes("ortho")) return { icon: Bone, color: "text-orange-500", bg: "bg-orange-50" };
  if (n.includes("dent")) return { icon: Sparkles, color: "text-teal-500", bg: "bg-teal-50" };
  if (n.includes("derm")) return { icon: Syringe, color: "text-pink-500", bg: "bg-pink-50" };
  if (n.includes("neuro")) return { icon: Brain, color: "text-indigo-500", bg: "bg-indigo-50" };
  if (n.includes("ophthalmology") || n.includes("eye")) return { icon: Eye, color: "text-cyan-500", bg: "bg-cyan-50" };
  if (n.includes("ent") || n.includes("ear")) return { icon: Ear, color: "text-yellow-500", bg: "bg-yellow-50" };
  if (n.includes("gynecology")) return { icon: Activity, color: "text-rose-500", bg: "bg-rose-50" };
  return { icon: Stethoscope, color: "text-purple-500", bg: "bg-purple-50" }; // General Medicine fallback
};

export default function BookTokenPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [clientName, setClientName] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState<any>(null);

  const { data: userData } = useQuery(GET_CURRENT_USER, {
    onCompleted: (data) => {
      if (data?.getCurrentUser) {
        if (data.getCurrentUser.phoneNumber) {
          setPhoneNumber(data.getCurrentUser.phoneNumber);
        }
        if (data.getCurrentUser.name) {
          setClientName(data.getCurrentUser.name);
        }
      }
    }
  });

  const { data, loading: queryLoading, refetch } = useQuery(GET_DEPARTMENTS, {
    fetchPolicy: "network-only",
    pollInterval: 5000,
  });

  const [createToken] = useMutation(CREATE_TOKEN, {
    onCompleted: (data) => {
      setIsModalOpen(false);
      setSelectedDept(null);
      if (data && data.createToken && data.createToken.tokenNumber) {
        socket.emit("token-booked", data.createToken);
        toast("Token Booked Successfully!", "Redirecting to live tracking...", "success");
        router.push(`/token/${data.createToken.tokenNumber}`);
      } else {
        setLoadingId(null);
        toast("Booking Failed", "The server did not return a valid token.", "error");
      }
    },
    onError: (error) => {
      setIsModalOpen(false);
      setLoadingId(null);
      toast("Booking Error", error.message, "error");
    }
  });

  useEffect(() => {
    if (!queryLoading && data?.getDepartments?.length > 0 && containerRef.current) {
      gsap.fromTo(
        containerRef.current.children,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power3.out" }
      );
    }
  }, [queryLoading]); // Only run on initial load

  useEffect(() => {
    if (!data?.getDepartments) return;

    // Join all department rooms to receive real-time updates for the dashboard
    data.getDepartments.forEach((dept: any) => {
      socket.emit("join-department", dept.id);
    });

    const handleUpdate = () => {
      refetch();
    };

    socket.on("queue-updated", handleUpdate);
    return () => {
      socket.off("queue-updated", handleUpdate);
    };
  }, [data?.getDepartments, refetch]);

  const handleBookToken = (dept: any) => {
    setSelectedDept(dept);
    setIsModalOpen(true);
  };

  const confirmBooking = () => {
    if (!selectedDept) return;
    setLoadingId(selectedDept.id);
    toast(`Booking ${selectedDept.name}`, "Generating your secure queue token...", "info");
    createToken({ variables: { departmentId: selectedDept.id, phoneNumber, name: clientName } });
  };

  return (
    <div className="space-y-8 pt-4">
      <div>
        <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">{t("Book Your Token")}</h1>
        <p className="text-[var(--color-text-secondary)]">{t("Select a department to join the queue.")}</p>
      </div>



      {queryLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="animate-spin text-[var(--color-primary-pink)]" size={40} />
        </div>
      ) : (
        <div ref={containerRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.getDepartments?.map((dept: any) => {
            const style = getDeptStyling(dept.name);
            const Icon = style.icon;
            const isLoading = loadingId === dept.id;
            
            return (
              <GlassCard key={dept.id} className="relative group hover:border-[var(--color-primary-pink)] transition-all overflow-hidden flex flex-col">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[var(--color-primary-pink)] to-[var(--color-secondary-peach)] opacity-0 group-hover:opacity-10 transition-opacity rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
                
                <div className="flex items-start justify-between mb-6">
                  <div className={`p-4 rounded-2xl ${style.bg}`}>
                    <Icon className={style.color} size={28} />
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">{t("Avg Service")}</p>
                    <p className="text-xl font-bold text-[var(--color-text-primary)]">{dept.averageServiceTime}{t("m")}</p>
                  </div>
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h2 className="text-xl font-bold text-[var(--color-text-primary)]">{t(dept.name)}</h2>
                    {dept.status === "PAUSED" && (
                      <span className="text-[10px] font-bold bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full uppercase tracking-wider">Paused</span>
                    )}
                    {dept.status === "INACTIVE" && (
                      <span className="text-[10px] font-bold bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full uppercase tracking-wider">Inactive</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-[var(--color-text-secondary)] mb-6">
                    <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
                    <span className="text-sm">{t("Active Token:")} {dept.currentToken?.tokenNumber || t("None")}</span>
                  </div>
                </div>

                <button 
                  onClick={() => handleBookToken(dept)}
                  disabled={loadingId !== null || dept.status !== "ACTIVE"}
                  className={`w-full py-3 rounded-full font-medium transition-all duration-300 flex items-center justify-center gap-2
                    ${isLoading ? 'bg-gray-300 text-gray-500 cursor-wait' : 
                      dept.status !== "ACTIVE" ? 'bg-gray-200 text-gray-400 cursor-not-allowed border border-gray-300' :
                      'text-white bg-gradient-to-r from-[var(--color-primary-pink)] to-[var(--color-secondary-peach)] shadow-[0_8px_20px_-8px_rgba(255,123,139,0.5)] hover:scale-[1.02] active:scale-95'}
                    ${loadingId !== null && !isLoading ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="animate-spin text-gray-500" size={20} />
                      <span className="text-gray-500">Booking...</span>
                    </>
                  ) : dept.status === "PAUSED" ? (
                    "Currently Paused"
                  ) : dept.status === "INACTIVE" ? (
                    "Not Available"
                  ) : (
                    t("Join Queue")
                  )}
                </button>
              </GlassCard>
            );
          })}
          {(!data?.getDepartments || data.getDepartments.length === 0) && (
            <p className="text-[var(--color-text-secondary)] col-span-3 text-center">No departments available at the moment. Please contact an administrator.</p>
          )}
        </div>
      )}

      {/* Join Queue Modal */}
      {isModalOpen && selectedDept && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white/90 dark:bg-slate-900/90 border border-white/20 dark:border-slate-700/50 rounded-3xl p-8 max-w-md w-full shadow-2xl relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            >
              <X size={24} />
            </button>
            <h2 className="text-2xl font-bold text-[var(--color-text-primary)] dark:text-white mb-2">{t("Join Queue for")} {t(selectedDept.name)}</h2>
            <p className="text-[var(--color-text-secondary)] dark:text-gray-300 mb-6">{t("Please enter your details to generate your token.")}</p>
            
            <div className="space-y-5 mb-8">
              <FloatingInput
                label={t("Client Name")}
                type="text"
                icon={User}
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Enter your name"
              />
              <FloatingInput
                label={t("WhatsApp Number")}
                type="tel"
                icon={Phone}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="e.g. +1234567890"
              />
            </div>
            
            <div className="flex gap-4">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="flex-1 py-3 rounded-full font-medium border border-gray-300 dark:border-gray-600 text-[var(--color-text-primary)] dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                {t("Cancel")}
              </button>
              <button 
                onClick={confirmBooking}
                disabled={loadingId !== null}
                className="flex-1 py-3 rounded-full font-medium text-white bg-gradient-to-r from-[var(--color-primary-pink)] to-[var(--color-secondary-peach)] shadow-[0_8px_20px_-8px_rgba(255,123,139,0.5)] hover:scale-[1.02] active:scale-95 transition-all flex justify-center items-center gap-2"
              >
                {loadingId !== null ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Booking...</span>
                  </>
                ) : (
                  t("Confirm & Book")
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

