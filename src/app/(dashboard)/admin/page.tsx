"use client";

import React, { useState } from "react";
import { OverviewTab } from "@/components/admin/OverviewTab";
import { DepartmentsTab } from "@/components/admin/DepartmentsTab";
import { QueueTab } from "@/components/admin/QueueTab";
import { UsersTab } from "@/components/admin/UsersTab";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="space-y-8 pt-4 pb-12">
      <div>
        <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">Admin Portal</h1>
        <p className="text-[var(--color-text-secondary)]">Manage departments, users, and real-time queues.</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-[var(--color-glass-border)] pb-px overflow-x-auto">
        {[
          { id: "overview", label: "Analytics Overview" },
          { id: "queue", label: "Queue Management" },
          { id: "departments", label: "Departments" },
          { id: "users", label: "User Access" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-3 font-medium text-sm rounded-t-xl transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-white/40 border-t border-x border-[var(--color-glass-border)] text-[var(--color-primary-pink)]"
                : "text-[var(--color-text-secondary)] hover:bg-white/10 hover:text-[var(--color-text-primary)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="min-h-[500px]">
        {activeTab === "overview" && <OverviewTab />}
        {activeTab === "queue" && <QueueTab />}
        {activeTab === "departments" && <DepartmentsTab />}
        {activeTab === "users" && <UsersTab />}
      </div>
    </div>
  );
}
