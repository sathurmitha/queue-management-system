import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { GlassCard } from "./GlassCard";
import { Bell, CheckCircle2, XCircle, Info, X, Trash2 } from "lucide-react";
import { useToast, NotificationMessage } from "@/hooks/useToast";
import { useLanguage } from "@/context/LanguageContext";

export function NotificationsPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const { notifications, clearNotifications, markAllAsRead } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      markAllAsRead(); // Mark as read when opened
      
      gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3 });
      gsap.fromTo(
        panelRef.current,
        { x: "100%", opacity: 0 },
        { x: "0%", opacity: 1, duration: 0.4, ease: "power3.out" }
      );
    } else {
      document.body.style.overflow = "unset";
    }
  }, [isOpen]);

  const handleClose = () => {
    gsap.to(overlayRef.current, { opacity: 0, duration: 0.3 });
    gsap.to(panelRef.current, {
      x: "100%",
      opacity: 0,
      duration: 0.3,
      ease: "power2.in",
      onComplete: onClose,
    });
  };

  if (!isOpen) return null;

  const icons = {
    success: <CheckCircle2 className="text-green-500 mt-1 flex-shrink-0" size={20} />,
    error: <XCircle className="text-red-500 mt-1 flex-shrink-0" size={20} />,
    info: <Info className="text-[var(--color-primary-pink)] mt-1 flex-shrink-0" size={20} />
  };

  const translateNotification = (str: string) => {
    if (!str) return str;
    if (str.startsWith("Booking ")) {
      const dept = str.replace("Booking ", "");
      return t("Booking") + t(dept);
    }
    return t(str);
  };

  return (
    <>
      <div 
        ref={overlayRef} 
        onClick={handleClose}
        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40" 
      />
      <div 
        ref={panelRef}
        className="fixed top-0 right-0 h-full w-[90vw] md:w-[500px] lg:w-[600px] max-w-full z-50 p-4 shadow-2xl pointer-events-none"
      >
        <GlassCard className="h-full flex flex-col pointer-events-auto bg-white/90 border-[var(--color-primary-pink)]/20 shadow-[-10px_0_30px_rgba(255,123,139,0.1)] rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[var(--color-primary-pink)] to-[var(--color-secondary-peach)] opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>

          <div className="flex items-center justify-between p-6 border-b border-[var(--color-glass-border)] z-10">
            <div className="flex items-center gap-3">
              <div className="bg-[var(--color-primary-pink)]/10 text-[var(--color-primary-pink)] p-2 rounded-xl">
                <Bell size={20} />
              </div>
              <h2 className="text-xl font-bold text-[var(--color-text-primary)]">{t("Notifications")}</h2>
            </div>
            <button onClick={handleClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 z-10 space-y-3">
            {notifications.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-60">
                <Bell size={48} className="text-gray-300 mb-4" />
                <p className="text-gray-500 font-medium">{t("No notifications yet.")}</p>
                <p className="text-sm text-gray-400 mt-2">{t("When you book tokens or get called, alerts will appear here.")}</p>
              </div>
            ) : (
              notifications.map((n: NotificationMessage) => (
                <div key={n.id} className="p-4 rounded-2xl bg-white/60 border border-[var(--color-glass-border)] flex gap-4 hover:bg-white/80 transition-colors shadow-sm relative overflow-hidden">
                  {!n.isRead && <div className="absolute top-0 left-0 w-1 h-full bg-[var(--color-primary-pink)]"></div>}
                  {icons[n.type]}
                  <div>
                    <h4 className="font-bold text-[var(--color-text-primary)]">{translateNotification(n.title)}</h4>
                    {n.message && <p className="text-sm text-[var(--color-text-secondary)] mt-1">{translateNotification(n.message)}</p>}
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(n.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div className="p-4 border-t border-[var(--color-glass-border)] z-10">
              <button 
                onClick={clearNotifications}
                className="w-full py-3 flex items-center justify-center gap-2 text-red-500 font-medium hover:bg-red-50 rounded-xl transition-colors"
              >
                <Trash2 size={18} /> {t("Clear All")}
              </button>
            </div>
          )}
        </GlassCard>
      </div>
    </>
  );
}
