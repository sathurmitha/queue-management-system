"use client";

import React from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Shield, User as UserIcon, Trash2, Edit2, Loader2 } from "lucide-react";
import { useQuery } from "@apollo/client";
import { gql } from "@apollo/client";

const GET_USERS = gql`
  query GetUsers {
    getUsers {
      id name email role createdAt
    }
  }
`;

export default function AdminUsersPage() {
  const { data, loading } = useQuery(GET_USERS, {
    fetchPolicy: "network-only"
  });

  return (
    <div className="space-y-8 pt-4">
      <div>
        <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">User Management</h1>
        <p className="text-[var(--color-text-secondary)]">Manage administrators and regular users.</p>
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
                  <th className="p-4 pl-6 font-medium">User</th>
                  <th className="p-4 font-medium">Email</th>
                  <th className="p-4 font-medium">Role</th>
                  <th className="p-4 font-medium">Joined</th>
                  <th className="p-4 pr-6 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-glass-border)]">
                {data?.getUsers?.map((u: any) => (
                  <tr key={u.id} className="hover:bg-white/40 transition-colors">
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--color-primary-pink)]/20 to-transparent flex items-center justify-center">
                          <UserIcon className="text-[var(--color-primary-pink)]" size={20} />
                        </div>
                        <span className="font-bold text-[var(--color-text-primary)]">{u.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-[var(--color-text-secondary)]">{u.email}</td>
                    <td className="p-4">
                      {u.role === "ADMIN" ? (
                        <span className="flex items-center gap-1 text-xs font-bold text-purple-600 bg-purple-100 px-2 py-1 rounded w-max">
                          <Shield size={14} /> ADMIN
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-gray-600 bg-gray-100 px-2 py-1 rounded w-max">
                          USER
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-[var(--color-text-secondary)] text-sm">
                      {new Date(parseInt(u.createdAt)).toLocaleDateString()}
                    </td>
                    <td className="p-4 pr-6 text-right space-x-2">
                      <button className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors" title="Edit">
                        <Edit2 size={18} />
                      </button>
                      <button className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors" title="Delete">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
