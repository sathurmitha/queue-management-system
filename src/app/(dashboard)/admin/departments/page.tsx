"use client";

import React, { useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { GradientButton } from "@/components/ui/GradientButton";
import { Plus, Edit2, Trash2, Loader2, PlayCircle, PauseCircle, CheckCircle2 } from "lucide-react";
import { useQuery, useMutation } from "@apollo/client";
import { GET_DEPARTMENTS, CREATE_DEPARTMENT, UPDATE_DEPARTMENT, DELETE_DEPARTMENT } from "@/graphql/client";
import { useToast } from "@/hooks/useToast";
import { FloatingInput } from "@/components/ui/FloatingInput";

export default function AdminDepartmentsPage() {
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newDeptName, setNewDeptName] = useState("");
  const [newDeptTime, setNewDeptTime] = useState("");
  const [newDeptStatus, setNewDeptStatus] = useState("ACTIVE");

  const { data, loading, refetch } = useQuery(GET_DEPARTMENTS, {
    fetchPolicy: "network-only"
  });

  const [createDepartment, { loading: creating }] = useMutation(CREATE_DEPARTMENT, {
    onCompleted: () => {
      toast("Success", "Department created successfully", "success");
      closeModal();
      refetch();
    },
    onError: (err) => toast("Error", err.message, "error")
  });

  const [updateDepartment, { loading: updating }] = useMutation(UPDATE_DEPARTMENT, {
    onCompleted: () => {
      toast("Success", "Department updated successfully", "success");
      closeModal();
      refetch();
    },
    onError: (err) => toast("Error", err.message, "error")
  });

  const [deleteDepartment] = useMutation(DELETE_DEPARTMENT, {
    onCompleted: () => {
      toast("Deleted", "Department removed successfully", "success");
      refetch();
    },
    onError: (err) => toast("Error", err.message, "error")
  });

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setNewDeptName("");
    setNewDeptTime("");
    setNewDeptStatus("ACTIVE");
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeptName) return;
    
    if (editingId) {
      updateDepartment({
        variables: {
          id: editingId,
          name: newDeptName,
          averageServiceTime: parseInt(newDeptTime) || 15,
          status: newDeptStatus
        }
      });
    } else {
      createDepartment({
        variables: {
          name: newDeptName,
          averageServiceTime: parseInt(newDeptTime) || 15,
          status: newDeptStatus
        }
      });
    }
  };

  const openEdit = (dept: any) => {
    setEditingId(dept.id);
    setNewDeptName(dept.name);
    setNewDeptTime(dept.averageServiceTime?.toString() || "15");
    setNewDeptStatus(dept.status || "ACTIVE");
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this department?")) {
      deleteDepartment({ variables: { id } });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE": return <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded w-max"><PlayCircle size={14} /> ACTIVE</span>;
      case "INACTIVE": return <span className="flex items-center gap-1 text-xs font-bold text-gray-600 bg-gray-100 px-2 py-1 rounded w-max"><CheckCircle2 size={14} /> INACTIVE</span>;
      case "PAUSED": return <span className="flex items-center gap-1 text-xs font-bold text-yellow-600 bg-yellow-100 px-2 py-1 rounded w-max"><PauseCircle size={14} /> PAUSED</span>;
      default: return <span className="text-xs font-bold text-gray-600 bg-gray-100 px-2 py-1 rounded w-max">{status}</span>;
    }
  };

  return (
    <div className="space-y-8 pt-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">Departments</h1>
          <p className="text-[var(--color-text-secondary)]">Manage hospital departments and service times.</p>
        </div>
        <GradientButton className="py-2.5 px-6 flex items-center gap-2" onClick={() => { setEditingId(null); setIsModalOpen(true); }}>
          <Plus size={20} />
          New Department
        </GradientButton>
      </div>

      {loading ? (
        <div className="flex justify-center h-64 items-center">
          <Loader2 className="animate-spin text-[var(--color-primary-pink)]" size={40} />
        </div>
      ) : (
        <GlassCard className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/20 text-[var(--color-text-secondary)] text-sm uppercase tracking-wider">
                  <th className="p-4 pl-6 font-medium">Department Name</th>
                  <th className="p-4 font-medium">Avg Service Time</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Active Queue</th>
                  <th className="p-4 pr-6 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-glass-border)]">
                {data?.getDepartments?.map((dept: any) => (
                  <tr key={dept.id} className="hover:bg-white/40 transition-colors">
                    <td className="p-4 pl-6 font-bold text-[var(--color-text-primary)]">{dept.name}</td>
                    <td className="p-4 text-[var(--color-text-secondary)]">{dept.averageServiceTime} min</td>
                    <td className="p-4">{getStatusBadge(dept.status || "ACTIVE")}</td>
                    <td className="p-4 text-[var(--color-text-secondary)]">
                      {dept.currentToken ? (
                        <span className="px-2 py-1 rounded bg-[var(--color-primary-pink)]/10 text-[var(--color-primary-pink)] font-medium text-sm">
                          {dept.currentToken.tokenNumber}
                        </span>
                      ) : "None"}
                    </td>
                    <td className="p-4 pr-6 text-right space-x-2">
                      <button onClick={() => openEdit(dept)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors" title="Edit">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => handleDelete(dept.id)} className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors" title="Delete">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {(!data?.getDepartments || data.getDepartments.length === 0) && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-[var(--color-text-secondary)]">
                      No departments found. Create one to get started!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <GlassCard className="w-full max-w-md animate-float" style={{ animationDuration: '6s' }}>
            <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-6">{editingId ? "Edit Department" : "Create Department"}</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <FloatingInput
                label="Department Name"
                type="text"
                value={newDeptName}
                onChange={(e) => setNewDeptName(e.target.value)}
                required
              />
              <FloatingInput
                label="Average Service Time (minutes)"
                type="number"
                value={newDeptTime}
                onChange={(e) => setNewDeptTime(e.target.value)}
                required
              />
              
              <div className="pt-2">
                <label className="text-sm font-medium text-[var(--color-text-secondary)] block mb-2">Initial Status</label>
                <select 
                  value={newDeptStatus} 
                  onChange={(e) => setNewDeptStatus(e.target.value)}
                  className="w-full bg-white/50 border border-[var(--color-glass-border)] text-[var(--color-text-primary)] px-4 py-3 rounded-xl outline-none focus:border-[var(--color-primary-pink)] transition-colors"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="PAUSED">PAUSED</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>

              <div className="flex gap-4 mt-8">
                  <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 py-3 rounded-full border border-gray-300 font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <GradientButton type="submit" disabled={creating || updating} className="flex-1 py-3">
                  {creating || updating ? <Loader2 className="animate-spin mx-auto" size={20} /> : (editingId ? "Save Changes" : "Create")}
                </GradientButton>
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
