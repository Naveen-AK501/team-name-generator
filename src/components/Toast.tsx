import { Check, AlertCircle } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'default' | 'error';
}

interface ToastProps {
  toast: ToastMessage | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      key={toast.id}
      className={`toast ${toast.tone === 'error' ? 'is-error' : ''}`}
      role="status"
      aria-live="polite"
    >
      {toast.tone === 'error' ? <AlertCircle size={15} /> : <Check size={15} />}
      <span>{toast.text}</span>
    </div>
  );
}
