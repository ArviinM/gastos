import React, { createContext, useCallback, useContext, useState } from 'react';
import Toast, { ToastVariant } from '../components/Toast';

interface ToastConfig {
  title: string;
  subtitle?: string;
  variant?: ToastVariant;
}

interface ToastContextValue {
  showToast: (config: ToastConfig) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [config, setConfig] = useState<ToastConfig>({ title: '' });

  const showToast = useCallback((newConfig: ToastConfig) => {
    // If a toast is already visible, hide it first so
    // the component re-mounts with fresh animation and timer.
    setVisible(false);
    // Use a microtask to ensure state flushes before showing the new toast.
    setTimeout(() => {
      setConfig(newConfig);
      setVisible(true);
    }, 50);
  }, []);

  const handleHide = useCallback(() => {
    setVisible(false);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <Toast
        visible={visible}
        title={config.title}
        subtitle={config.subtitle}
        variant={config.variant}
        onHide={handleHide}
      />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
