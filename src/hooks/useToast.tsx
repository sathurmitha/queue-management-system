"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { Bell, CheckCircle2, XCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "info";

interface ToastMessage {
  id: string;
  title: string;
  message?: string;
  type: ToastType;
}

export interface NotificationMessage extends ToastMessage {
  createdAt: Date;
  isRead: boolean;
}

interface ToastContextType {
  toast: (title: string, message?: string, type?: ToastType) => void;
  notifications: NotificationMessage[];
  clearNotifications: () => void;
  markAllAsRead: () => void;
  unreadCount: number;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [notifications, setNotifications] = useState<NotificationMessage[]>([]);

  // Load from local storage on mount (optional but nice)
  useEffect(() => {
    const saved = localStorage.getItem("smartqueue_notifications");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setNotifications(parsed.map((n: any) => ({ ...n, createdAt: new Date(n.createdAt) })));
      } catch (e) {}
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem("smartqueue_notifications", JSON.stringify(notifications.slice(-50))); // Keep last 50
  }, [notifications]);

  const toast = (title: string, message?: string, type: ToastType = "info") => {
    const id = Math.random().toString(36).substring(2, 9);
    const newMsg = { id, title, message, type };
    
    // Add to popup toasts
    setToasts((prev) => [...prev, newMsg]);
    
    // Add to persistent notification history
    setNotifications((prev) => [{ ...newMsg, createdAt: new Date(), isRead: false }, ...prev]);

    // Auto dismiss after 5 seconds
    setTimeout(() => {
      removeToast(id);
    }, 5000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map(n => ({ ...n, isRead: true })));
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <ToastContext.Provider value={{ toast, notifications, clearNotifications, markAllAsRead, unreadCount }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

function ToastContainer({ toasts, removeToast }: { toasts: ToastMessage[]; removeToast: (id: string) => void }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} removeToast={removeToast} />
      ))}
    </div>
  );
}

function ToastItem({ toast, removeToast }: { toast: ToastMessage; removeToast: (id: string) => void }) {
  const elRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (elRef.current) {
      // Entrance animation
      gsap.fromTo(
        elRef.current,
        { x: 100, opacity: 0, scale: 0.9 },
        { x: 0, opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.5)" }
      );
    }
  }, []);

  const handleClose = () => {
    if (elRef.current) {
      gsap.to(elRef.current, {
        x: 100,
        opacity: 0,
        scale: 0.9,
        duration: 0.3,
        ease: "power2.in",
        onComplete: () => removeToast(toast.id)
      });
    }
  };

  const icons = {
    success: <CheckCircle2 className="text-green-500" size={24} />,
    error: <XCircle className="text-red-500" size={24} />,
    info: <Info className="text-[var(--color-primary-pink)]" size={24} />
  };

  return (
    <div
      ref={elRef}
      className="pointer-events-auto flex items-start gap-4 p-4 glass-card bg-white/70 min-w-[300px] shadow-lg border-[var(--color-primary-pink)]/20 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[var(--color-primary-pink)] to-[var(--color-secondary-peach)]"></div>
      
      <div className="flex-shrink-0 mt-0.5">
        {icons[toast.type]}
      </div>
      
      <div className="flex-1">
        <h4 className="font-bold text-[var(--color-text-primary)]">{toast.title}</h4>
        {toast.message && <p className="text-sm text-[var(--color-text-secondary)] mt-1">{toast.message}</p>}
      </div>

      <button 
        onClick={handleClose}
        className="text-gray-400 hover:text-gray-600 transition-colors"
      >
        <X size={18} />
      </button>
    </div>
  );
}
