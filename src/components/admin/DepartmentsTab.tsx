"use client";

import React, { useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { GradientButton } from "@/components/ui/GradientButton";
import { Plus, Trash2, Edit, Loader2, Power } from "lucide-react";
import { useQuery, useMutation } from "@apollo/client";
import { GET_DEPARTMENTS, CREATE_DEPARTMENT, DELETE_DEPARTMENT, UPDATE_DEPARTMENT } from "@/graphql/client";
import { useToast } from "@/hooks/useToast";

export function DepartmentsTab() {
  const { toast } = useToast();
  const { data, loading, refetch } = useQuery(GET_DEPARTMENTS);
  const [createDept, { loading: creating }] = useMutation(CREATE_DEPARTMENT);
  const [deleteDept] = useMutation(DELETE_DEPARTMENT);
  const [updateDept] = useMutation(UPDATE_DEPARTMENT);
  
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [avgTime, setAvgTime] = useState("10");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDept({ variables: { id: editingId, name, averageServiceTime: parseInt(avgTime) } });
        toast("Success", "Department updated successfully", "success");
      } else {
        await createDept({ variables: { name, averageServiceTime: parseInt(avgTime), status: "ACTIVE" } });
        toast("Success", "Department created successfully", "success");
      }
      setShowForm(false);
      setEditingId(null);
      setName("");
      refetch();
    } catch (err: any) {
      toast("Error", err.message, "error");
    }
  };

  const openEdit = (dept: any) => {
    setEditingId(dept.id);
    setName(dept.name);
    setAvgTime(dept.averageServiceTime.toString());
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this department?")) return;
    try {
      await deleteDept({ variables: { id } });
      toast("Deleted", "Department removed", "success");
      refetch();
    } catch (err: any) {
      toast("Error", err.message, "error");
    }
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    if (!window.confirm(`Are you sure you want to ${newStatus === "ACTIVE" ? "activate" : "inactivate"} this department?`)) return;
    try {
      await updateDept({ variables: { id, status: newStatus } });
      toast("Updated", `Department is now ${newStatus}`, "success");
      refetch();
    } catch (err: any) {
      toast("Error", err.message, "error");
    }
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-[var(--color-primary-pink)]" size={40} /></div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-[var(--color-text-primary)]">Manage Departments</h2>
        <GradientButton onClick={() => {
          if (showForm) {
            setEditingId(null);
            setName("");
            setAvgTime("10");
          }
          setShowForm(!showForm);
        }}>
          <span className="flex items-center gap-2"><Plus size={18} /> {editingId ? "Cancel Edit" : "New Department"}</span>
        </GradientButton>
      </div>

      {showForm && (
        <GlassCard className="p-6">
          <form onSubmit={handleCreate} className="flex flex-col md:flex-row gap-4 items-end">
            <div className="w-full md:w-1/2">
              <label className="block text-sm text-[var(--color-text-secondary)] mb-1">Department Name</label>
              <input 
                required 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/50 border border-[var(--color-glass-border)] rounded-xl px-4 py-2" 
                placeholder="e.g. Cardiology" 
              />
            </div>
            <div className="w-full md:w-1/4">
              <label className="block text-sm text-[var(--color-text-secondary)] mb-1">Avg Time (mins)</label>
              <input 
                required 
                type="number" 
                value={avgTime} 
                onChange={(e) => setAvgTime(e.target.value)}
                className="w-full bg-white/50 border border-[var(--color-glass-border)] rounded-xl px-4 py-2" 
              />
            </div>
            <GradientButton disabled={creating} type="submit" className="w-full md:w-auto">
              {creating ? <Loader2 className="animate-spin" size={20} /> : "Save"}
            </GradientButton>
          </form>
        </GlassCard>
      )}

      <GlassCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-glass-border)]">
                <th className="p-4 text-sm text-[var(--color-text-secondary)] font-medium">Name</th>
                <th className="p-4 text-sm text-[var(--color-text-secondary)] font-medium">Service Time</th>
                <th className="p-4 text-sm text-[var(--color-text-secondary)] font-medium">Waiting Tokens</th>
                <th className="p-4 text-sm text-[var(--color-text-secondary)] font-medium">Status</th>
                <th className="p-4 text-sm text-[var(--color-text-secondary)] font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.getDepartments.map((dept: any) => (
                <tr key={dept.id} className="border-b border-[var(--color-glass-border)] hover:bg-white/10 transition-colors">
                  <td className="p-4 font-medium text-[var(--color-text-primary)]">{dept.name}</td>
                  <td className="p-4 text-[var(--color-text-secondary)]">{dept.averageServiceTime} mins</td>
                  <td className="p-4 text-[var(--color-text-secondary)]">
                    <span className="font-bold text-[var(--color-text-primary)]">{dept.waitingTokensCount || 0}</span> waiting
                  </td>
                  <td className="p-4">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--color-primary-pink)] text-white">
                      {dept.status}
                    </span>
                  </td>
                  <td className="p-4 text-right flex justify-end gap-2">
                    <button 
                      onClick={() => openEdit(dept)} 
                      className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit size={18} />
                    </button>
                    <button 
                      onClick={() => toggleStatus(dept.id, dept.status)} 
                      className={`p-2 rounded-lg transition-colors ${dept.status === 'ACTIVE' ? 'text-yellow-500 hover:bg-yellow-50' : 'text-green-500 hover:bg-green-50'}`}
                      title={dept.status === 'ACTIVE' ? 'Inactivate' : 'Activate'}
                    >
                      <Power size={18} />
                    </button>
                    <button onClick={() => handleDelete(dept.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {(!data?.getDepartments || data.getDepartments.length === 0) && (
                <tr><td colSpan={4} className="p-8 text-center text-gray-500">No departments found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
