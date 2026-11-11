import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { motion } from "../motion";
import styles from "./Toast.module.css";

type ToastItem = { id: number; message: string };

type ToastApi = { show: (message: string) => void };

const ToastContext = createContext<ToastApi | null>(null);

/** Hosts toasts in a polite live region so screen readers announce them. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  const show = useCallback((message: string) => {
    const id = nextId.current++;
    setItems((current) => [...current.slice(-2), { id, message }]);
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      setItems((current) => current.filter((item) => item.id !== id));
    }, motion.toast);
    timers.current.add(timer);
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => clearTimeout(timer));
  }, []);

  const api = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className={styles.region} role="status" aria-live="polite">
        {items.map((item) => (
          <div key={item.id} className={styles.toast}>
            {item.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/** Shows a short message. Outside a ToastProvider it does nothing (useful in isolated tests). */
export function useToast(): ToastApi {
  return useContext(ToastContext) ?? { show: () => undefined };
}
