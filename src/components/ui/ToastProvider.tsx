"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const scheduleDismiss = useCallback(
    (id: string) => {
      const existing = timersRef.current.get(id);
      if (existing) clearTimeout(existing);
      const timer = setTimeout(() => dismiss(id), 4500);
      timersRef.current.set(id, timer);
    },
    [dismiss]
  );

  const showToast = useCallback(
    (message: string, type: ToastType = "info") => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      scheduleDismiss(id);
    },
    [scheduleDismiss]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  const latestMessage = toasts[toasts.length - 1]?.message ?? "";

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Centralized screen-reader announcement region */}
      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {latestMessage}
      </div>

      <div
        role="region"
        aria-label="Notifications"
        className="no-print fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            onMouseEnter={() => {
              const timer = timersRef.current.get(toast.id);
              if (timer) clearTimeout(timer);
            }}
            onMouseLeave={() => scheduleDismiss(toast.id)}
            onFocus={() => {
              const timer = timersRef.current.get(toast.id);
              if (timer) clearTimeout(timer);
            }}
            onBlur={() => scheduleDismiss(toast.id)}
            className={cn(
              "flex items-start gap-3 rounded-xl border bg-white p-3.5 text-sm shadow-lg",
              toast.type === "success" && "border-emerald-200 text-emerald-950",
              toast.type === "error" && "border-rose-200 text-rose-950",
              toast.type === "info" && "border-slate-200 text-slate-900"
            )}
          >
            <span className="mt-0.5 shrink-0" aria-hidden="true">
              {toast.type === "success" && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
              {toast.type === "error" && <AlertCircle className="h-4 w-4 text-rose-600" />}
              {toast.type === "info" && <Info className="h-4 w-4 text-indigo-600" />}
            </span>
            <p className="flex-1 font-medium">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-indigo-600 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider.");
  }
  return ctx;
}
