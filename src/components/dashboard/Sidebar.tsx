"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { GlassCard } from "../ui/GlassCard";
import { LayoutDashboard, Ticket, ListOrdered, Bell, LogOut, Settings, Users, BarChart3, Building2 } from "lucide-react";
import gsap from "gsap";
import { useMutation } from "@apollo/client";
import { LOGOUT_USER } from "@/graphql/client";
import { useToast } from "@/hooks/useToast";
import { NotificationsPanel } from "../ui/NotificationsPanel";
import { useLanguage } from "@/context/LanguageContext";
import { Languages } from "lucide-react";

const userRoutes = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Book Token", path: "/book-token", icon: Ticket },
  { name: "My Tokens", path: "/my-tokens", icon: ListOrdered },
];

const adminRoutes = [
  { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { name: "Queue Management", path: "/admin/queue", icon: ListOrdered },
  { name: "Departments", path: "/admin/departments", icon: Building2 },
  { name: "User Management", path: "/admin/users", icon: Users },
  { name: "Analytics", path: "/admin/analytics", icon: BarChart3 },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const isAdmin = pathname.startsWith("/admin");
  const routes = isAdmin ? adminRoutes : userRoutes;
  
  const sidebarRef = useRef<HTMLDivElement>(null);
  const { toast, unreadCount } = useToast();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  const [logoutMutation] = useMutation(LOGOUT_USER);

  const handleLogout = async () => {
    try {
      await logoutMutation();
    } catch (e) {
      console.error(e);
    } finally {
      localStorage.removeItem("token");
      document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      router.push("/");
    }
  };

  useEffect(() => {
    if (sidebarRef.current) {
      gsap.fromTo(
        sidebarRef.current,
        { x: -100, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.8, ease: "power3.out" }
      );
    }
  }, []);

  return (
    <>
      <div ref={sidebarRef} className="h-screen p-6 w-72 shrink-0">
      <GlassCard className="h-full flex flex-col p-6">
        <div className="text-xl font-bold text-[var(--color-text-primary)] mb-10 pl-2">
          Smart<span className="text-[var(--color-primary-pink)]">Queue</span>
        </div>

        <div className="flex-1 space-y-2">
          {routes.map((route) => {
            const isActive = pathname === route.path;
            const Icon = route.icon;
            return (
              <Link key={route.path} href={route.path}>
                <div
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${
                    isActive
                      ? "bg-white/60 shadow-sm text-[var(--color-primary-pink)]"
                      : "text-[var(--color-text-secondary)] hover:bg-white/40 hover:text-[var(--color-text-primary)]"
                  }`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{t(route.name)}</span>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="pt-6 border-t border-[var(--color-glass-border)] space-y-2">
          {!isAdmin && (
            <button 
              onClick={() => setLanguage(language === "en" ? "ta" : "en")}
              className="w-full flex items-center justify-between px-4 py-3 rounded-2xl text-[var(--color-text-secondary)] hover:bg-white/40 hover:text-[var(--color-text-primary)] transition-all"
            >
              <div className="flex items-center gap-3">
                <Languages size={20} />
                <span className="font-medium">{language === "en" ? "தமிழ்" : "English"}</span>
              </div>
            </button>
          )}

          <button 
            onClick={() => setIsNotificationsOpen(true)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl text-[var(--color-text-secondary)] hover:bg-white/40 hover:text-[var(--color-text-primary)] transition-all relative group"
          >
            <div className="flex items-center gap-3">
              <Bell size={20} />
              <span className="font-medium">{t("Notifications")}</span>
            </div>
            {unreadCount > 0 && (
              <span className="bg-[var(--color-primary-pink)] text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-sm">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-[var(--color-text-secondary)] hover:bg-white/40 hover:text-red-500 transition-all">
            <LogOut size={20} />
            <span className="font-medium">{t("Logout")}</span>
          </button>
        </div>
      </GlassCard>
      </div>

      <NotificationsPanel 
        isOpen={isNotificationsOpen} 
        onClose={() => setIsNotificationsOpen(false)} 
      />
    </>
  );
}
