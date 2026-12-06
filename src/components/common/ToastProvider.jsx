import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import styles from './ToastProvider.module.css';

const ToastContext = createContext(null);

const ICONS = { error: '✖', success: '✓', warning: '⚠', info: 'i' };

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(({ type = 'info', title, message, duration = 5000 }) => {
    const normalizedMessage = typeof message === 'string' ? message.trim() : '';
    if (!normalizedMessage) return;
    const chaveToast = `${type}|${normalizedMessage}`;
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setToasts((current) => {
      if (current.some((item) => item.key === chaveToast)) return current;
      return [...current, { id, key: chaveToast, type, title, message: normalizedMessage }];
    });
    if (duration > 0) window.setTimeout(() => dismissToast(id), duration);
  }, [dismissToast]);

  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className={styles.viewport} aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <div key={toast.id} className={`${styles.toast} ${styles[toast.type] || styles.info}`} role={toast.type === 'error' ? 'alert' : 'status'}>
            <span className={styles.icon} aria-hidden="true">{ICONS[toast.type] || ICONS.info}</span>
            <div className={styles.body}>
              {toast.title ? <p className={styles.title}>{toast.title}</p> : null}
              <p className={styles.message}>{toast.message}</p>
            </div>
            <button type="button" className={styles.close} aria-label="Fechar notificação" onClick={() => dismissToast(toast.id)}>×</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast deve ser usado dentro de ToastProvider');
  return context;
}
