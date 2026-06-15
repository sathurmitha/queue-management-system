"use client";

import React from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Loader2, Shield } from "lucide-react";
import { useQuery, useMutation } from "@apollo/client";
import { GET_USERS, UPDATE_USER_ROLE } from "@/graphql/client";
import { useToast } from "@/hooks/useToast";

export function UsersTab() {
  const { toast } = useToast();
  const { data, loading, refetch } = useQuery(GET_USERS);
  const [updateRole, { loading: updating }] = useMutation(UPDATE_USER_ROLE);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await updateRole({ variables: { userId, role: newRole } });
      toast("Role Updated", `User role changed to ${newRole}`, "success");
      refetch();
    } catch (err: any) {
      toast("Error", err.message, "error");
    }
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-[var(--color-primary-pink)]" size={40} /></div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <GlassCard className="overflow-hidden">
        <h2 className="text-xl font-bold text-[var(--color-text-primary)] p-6 border-b border-[var(--color-glass-border)] flex items-center gap-2">
          <Shield size={22} className="text-[var(--color-primary-pink)]" /> User Management
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-glass-border)] bg-white/10">
                <th className="p-4 text-sm text-[var(--color-text-secondary)] font-medium">Name</th>
                <th className="p-4 text-sm text-[var(--color-text-secondary)] font-medium">Email</th>
                <th className="p-4 text-sm text-[var(--color-text-secondary)] font-medium">Joined</th>
                <th className="p-4 text-sm text-[var(--color-text-secondary)] font-medium">Role</th>
              </tr>
            </thead>
            <tbody>
              {data?.getUsers.map((user: any) => (
                <tr key={user.id} className="border-b border-[var(--color-glass-border)] hover:bg-white/10 transition-colors">
                  <td className="p-4 font-medium text-[var(--color-text-primary)]">{user.name}</td>
                  <td className="p-4 text-[var(--color-text-secondary)]">{user.email}</td>
                  <td className="p-4 text-[var(--color-text-secondary)]">
                    {new Date(parseInt(user.createdAt)).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <select
                      className={`px-3 py-1.5 rounded-xl text-sm font-bold border transition-colors outline-none cursor-pointer
                        ${user.role === 'ADMIN' ? 'bg-purple-100 text-purple-700 border-purple-200' : 
                          user.role === 'STAFF' ? 'bg-blue-100 text-blue-700 border-blue-200' : 
                          'bg-gray-100 text-gray-700 border-gray-200'}`}
                      value={user.role}
                      disabled={updating || user.email === "sathurmitharaj@gmail.com"}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    >
                      <option value="USER">USER</option>
                      <option value="STAFF">STAFF</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                </tr>
              ))}
              {(!data?.getUsers || data.getUsers.length === 0) && (
                <tr><td colSpan={4} className="p-8 text-center text-gray-500">No users found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
