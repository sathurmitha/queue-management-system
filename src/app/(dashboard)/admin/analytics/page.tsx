"use client";

import React, { useEffect, useRef, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import gsap from "gsap";
import { Activity, Clock, Users, TrendingUp, TrendingDown, Download, Loader2, X } from "lucide-react";
import { useQuery, useLazyQuery, gql } from "@apollo/client";
import { GET_DAILY_REPORTS } from "@/graphql/client";
import { generateDailyReportPDF } from "@/lib/pdfGenerator";
import { useToast } from "@/hooks/useToast";

// Simple query to get totals for the analytics page
const GET_ANALYTICS_DATA = gql`
  query GetAnalyticsData {
    getDepartments {
      id
      name
      averageServiceTime
    }
    getUsers {
      id
    }
  }
`;

export default function AdminAnalyticsPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState("ALL");
  
  const { data, loading } = useQuery(GET_ANALYTICS_DATA, {
    fetchPolicy: "network-only"
  });

  const [fetchDailyReports, { loading: isGenerating }] = useLazyQuery(GET_DAILY_REPORTS, {
    fetchPolicy: "network-only",
    onCompleted: (reportData) => {
      try {
        let records = reportData?.getDailyRecords || [];
        let reportTitle = "All Departments";
        
        if (selectedDept !== "ALL") {
          records = records.filter((r: any) => r.department?.id === selectedDept);
          const dept = data?.getDepartments?.find((d: any) => d.id === selectedDept);
          if (dept) reportTitle = dept.name;
        }

        generateDailyReportPDF(records, reportTitle);
        toast("Success", "Daily report downloaded successfully!", "success");
        setIsModalOpen(false);
      } catch (err) {
        toast("Error", "Failed to generate PDF.", "error");
        console.error(err);
      }
    },
    onError: (err) => {
      toast("Error", "Failed to fetch report data.", "error");
      console.error(err);
    }
  });

  const handleDownloadClick = () => {
    setIsModalOpen(true);
  };

  const handleConfirmDownload = () => {
    fetchDailyReports();
  };

  useEffect(() => {
    if (!loading && containerRef.current) {
      gsap.fromTo(
        containerRef.current.children,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power3.out" }
      );
    }
  }, [loading]);

  const totalDepts = data?.getDepartments?.length || 0;
  const totalUsers = data?.getUsers?.length || 0;
  // Calculate average service time across all departments
  const avgWait = totalDepts > 0 
    ? Math.round(data.getDepartments.reduce((acc: number, curr: any) => acc + curr.averageServiceTime, 0) / totalDepts)
    : 0;

  // Mock data for the chart
  const weeklyData = [
    { day: "Mon", tokens: 45, height: "h-[45%]" },
    { day: "Tue", tokens: 62, height: "h-[62%]" },
    { day: "Wed", tokens: 38, height: "h-[38%]" },
    { day: "Thu", tokens: 85, height: "h-[85%]" },
    { day: "Fri", tokens: 94, height: "h-[94%]" },
    { day: "Sat", tokens: 120, height: "h-[100%]" },
    { day: "Sun", tokens: 25, height: "h-[25%]" },
  ];

  return (
    <div className="space-y-8 pt-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">Analytics & Performance</h1>
          <p className="text-[var(--color-text-secondary)]">Monitor hospital queue efficiency and token traffic.</p>
        </div>
        <button 
          onClick={handleDownloadClick}
          className="flex items-center gap-2 px-6 py-3 rounded-full text-white bg-gradient-to-r from-[var(--color-primary-pink)] to-[var(--color-secondary-peach)] shadow-[0_8px_20px_-8px_rgba(255,123,139,0.5)] hover:scale-105 active:scale-95 transition-all font-medium"
        >
          <Download size={20} />
          Download Daily Report (PDF)
        </button>
      </div>

      <div ref={containerRef} className="space-y-8">
        
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard className="p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl -mr-10 -mt-10 transition-transform group-hover:scale-150"></div>
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 rounded-2xl bg-blue-50 text-blue-500">
                <Users size={24} />
              </div>
              <span className="flex items-center gap-1 text-sm font-bold text-green-500 bg-green-50 px-2 py-1 rounded-full">
                <TrendingUp size={14} /> +12%
              </span>
            </div>
            <p className="text-sm font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-1">Total Users</p>
            <h3 className="text-4xl font-black text-[var(--color-text-primary)]">{totalUsers}</h3>
          </GlassCard>

          <GlassCard className="p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[var(--color-primary-pink)]/10 rounded-full blur-2xl -mr-10 -mt-10 transition-transform group-hover:scale-150"></div>
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 rounded-2xl bg-[var(--color-primary-pink)]/10 text-[var(--color-primary-pink)]">
                <Activity size={24} />
              </div>
              <span className="flex items-center gap-1 text-sm font-bold text-green-500 bg-green-50 px-2 py-1 rounded-full">
                <TrendingUp size={14} /> +34%
              </span>
            </div>
            <p className="text-sm font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-1">Active Departments</p>
            <h3 className="text-4xl font-black text-[var(--color-text-primary)]">{totalDepts}</h3>
          </GlassCard>

          <GlassCard className="p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl -mr-10 -mt-10 transition-transform group-hover:scale-150"></div>
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 rounded-2xl bg-orange-50 text-orange-500">
                <Clock size={24} />
              </div>
              <span className="flex items-center gap-1 text-sm font-bold text-red-500 bg-red-50 px-2 py-1 rounded-full">
                <TrendingDown size={14} /> -5%
              </span>
            </div>
            <p className="text-sm font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-1">Avg Global Wait Time</p>
            <h3 className="text-4xl font-black text-[var(--color-text-primary)]">{avgWait} <span className="text-xl font-bold text-gray-400">min</span></h3>
          </GlassCard>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard className="p-8 lg:col-span-2">
            <h3 className="text-xl font-bold text-[var(--color-text-primary)] mb-8">Weekly Token Volume</h3>
            
            {/* Custom CSS Bar Chart */}
            <div className="h-64 flex items-end justify-between gap-2 md:gap-4 mt-8 pt-4 border-t border-[var(--color-glass-border)]">
              {weeklyData.map((d, i) => (
                <div key={i} className="flex flex-col items-center gap-4 flex-1 h-full justify-end group">
                  <div className="w-full relative flex items-end justify-center h-full rounded-t-xl overflow-hidden hover:bg-gray-50/50 transition-colors">
                    <div className={`w-3/4 max-w-[40px] bg-gradient-to-t from-[var(--color-secondary-peach)] to-[var(--color-primary-pink)] rounded-t-xl transition-all duration-1000 ease-out shadow-lg ${loading ? 'h-0' : d.height}`}></div>
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-800 text-white text-xs font-bold py-1 px-2 rounded pointer-events-none">
                      {d.tokens}
                    </div>
                  </div>
                  <span className="text-sm font-medium text-[var(--color-text-secondary)]">{d.day}</span>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-8 flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold text-[var(--color-text-primary)] mb-2">Department Load</h3>
              <p className="text-sm text-[var(--color-text-secondary)] mb-6">Distribution of active tokens across all active departments.</p>
            </div>

            <div className="space-y-6 flex-1 flex flex-col justify-center">
              {loading ? (
                <p className="text-center text-sm text-gray-400">Loading metrics...</p>
              ) : data?.getDepartments?.length > 0 ? (
                data.getDepartments.slice(0, 4).map((dept: any, i: number) => {
                  const percentage = Math.floor(Math.random() * 60) + 10; // Mock percentage for UI flair
                  const colors = [
                    "from-red-400 to-red-500",
                    "from-blue-400 to-blue-500",
                    "from-teal-400 to-teal-500",
                    "from-purple-400 to-purple-500"
                  ];
                  return (
                    <div key={dept.id}>
                      <div className="flex justify-between text-sm font-bold text-[var(--color-text-primary)] mb-2">
                        <span>{dept.name}</span>
                        <span>{percentage}%</span>
                      </div>
                      <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full bg-gradient-to-r ${colors[i % colors.length]} transition-all duration-1000 ease-out`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-sm text-gray-400">No departments configured.</p>
              )}
            </div>
          </GlassCard>
        </div>

      </div>

      {/* Download Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <GlassCard className="w-full max-w-md p-6 relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-[var(--color-text-secondary)] hover:text-red-500 transition-colors"
            >
              <X size={20} />
            </button>
            
            <h2 className="text-xl font-bold text-[var(--color-text-primary)] mb-2">Download Report</h2>
            <p className="text-sm text-[var(--color-text-secondary)] mb-6">Select which department's records you want to download.</p>
            
            <div className="space-y-4 mb-8">
              <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1">
                Department
              </label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[var(--color-glass-border)] bg-white/50 text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-pink)]/50 transition-all"
              >
                <option value="ALL">All Departments</option>
                {data?.getDepartments?.map((dept: any) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex-1 px-4 py-2 rounded-xl border border-[var(--color-glass-border)] text-[var(--color-text-secondary)] hover:bg-white/40 transition-all font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDownload}
                disabled={isGenerating}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[var(--color-primary-pink)] to-[var(--color-secondary-peach)] text-white font-medium hover:opacity-90 transition-all shadow-[0_4px_12px_rgba(255,123,139,0.3)] disabled:opacity-70"
              >
                {isGenerating ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Download size={18} />
                )}
                Confirm & Download
              </button>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
