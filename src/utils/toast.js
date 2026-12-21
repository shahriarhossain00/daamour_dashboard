let toasts = [];
const toastListeners = new Set();
const emitToasts = () => toastListeners.forEach((listener) => listener());
export const subscribeToasts = (listener) => {
  toastListeners.add(listener);
  return () => toastListeners.delete(listener);
};
export const emptyToasts = [];
export const getToasts = () => toasts;

export function toast(text, type = "success") {
  const id = Date.now() + Math.random();
  toasts = [...toasts, { id, text, type }];
  emitToasts();
  setTimeout(() => {
    toasts = toasts.filter((item) => item.id !== id);
    emitToasts();
  }, 3000);
}
