import React, { createContext, useState, useCallback, useContext } from 'react';

export const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto remove after 3.5s
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {/* Toast Render Portal-ish Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 pointer-events-none">
        {toasts.map((t) => (
          <div 
            key={t.id} 
            className={`min-w-[300px] shadow-lg rounded-xl p-4 flex items-start gap-3 pointer-events-auto transform transition-all duration-300 ${t.type === 'error' ? 'bg-red-50 border border-red-200 text-red-800' : t.type === 'warning' ? 'bg-amber-50 border border-amber-200 text-amber-800' : 'bg-green-50 border border-green-200 text-green-800'}`}
          >
            <div className="flex-grow text-sm font-semibold">{t.message}</div>
            <button onClick={() => removeToast(t.id)} className="text-slate-400 hover:text-slate-600 focus:outline-none shrink-0">&times;</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
