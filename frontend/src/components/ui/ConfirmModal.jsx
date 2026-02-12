import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiAlertTriangle, FiX, FiCheck, FiInfo } from 'react-icons/fi';

const ConfirmContext = createContext(null);

export function useConfirm() {
  return useContext(ConfirmContext);
}

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);

  const confirm = useCallback(
    ({ title = 'ยืนยัน', message = 'คุณแน่ใจหรือไม่?', confirmText = 'ยืนยัน', cancelText = 'ยกเลิก', variant = 'danger' } = {}) => {
      return new Promise((resolve) => {
        setState({ title, message, confirmText, cancelText, variant, resolve });
      });
    },
    []
  );

  const handleConfirm = () => {
    state?.resolve(true);
    setState(null);
  };

  const handleCancel = () => {
    state?.resolve(false);
    setState(null);
  };

  useEffect(() => {
    if (!state) return;
    const handler = (e) => {
      if (e.key === 'Escape') handleCancel();
      if (e.key === 'Enter') handleConfirm();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  const variants = {
    danger: {
      icon: FiAlertTriangle,
      color: '#ef4444',
      bg: 'rgba(239,68,68,0.06)',
      ring: 'rgba(239,68,68,0.12)',
      glow: '0 0 24px rgba(239,68,68,0.2)',
      gradient: 'linear-gradient(135deg, #ef4444, #dc2626)',
    },
    warning: {
      icon: FiAlertTriangle,
      color: '#f59e0b',
      bg: 'rgba(245,158,11,0.06)',
      ring: 'rgba(245,158,11,0.12)',
      glow: '0 0 24px rgba(245,158,11,0.2)',
      gradient: 'linear-gradient(135deg, #f59e0b, #d97706)',
    },
    info: {
      icon: FiInfo,
      color: '#6366f1',
      bg: 'rgba(99,102,241,0.06)',
      ring: 'rgba(99,102,241,0.12)',
      glow: '0 0 24px rgba(99,102,241,0.2)',
      gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    },
    success: {
      icon: FiCheck,
      color: '#10b981',
      bg: 'rgba(16,185,129,0.06)',
      ring: 'rgba(16,185,129,0.12)',
      glow: '0 0 24px rgba(16,185,129,0.2)',
      gradient: 'linear-gradient(135deg, #10b981, #059669)',
    },
  };

  const v = variants[state?.variant] || variants.danger;
  const IconComponent = v.icon;

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <AnimatePresence>
        {state && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleCancel}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(2, 6, 23, 0.55)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
              padding: 20,
            }}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.88, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: 20 }}
              transition={{ type: 'spring', stiffness: 450, damping: 28 }}
              style={{
                background: '#fff',
                borderRadius: 24,
                width: '100%',
                maxWidth: 420,
                padding: '36px 32px 28px',
                boxShadow: `0 32px 80px rgba(2,6,23,0.2), 0 12px 32px rgba(2,6,23,0.1), ${v.glow}`,
                position: 'relative',
                border: '1px solid rgba(226, 232, 240, 0.4)',
              }}
            >
              {/* Close button */}
              <button
                onClick={handleCancel}
                style={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#94a3b8',
                  transition: 'all 0.2s',
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => { e.target.style.background = '#f1f5f9'; e.target.style.color = '#475569'; }}
                onMouseLeave={(e) => { e.target.style.background = 'none'; e.target.style.color = '#94a3b8'; }}
              >
                <FiX size={18} />
              </button>

              {/* Icon with ring */}
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 22 }}>
                <motion.div
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20, delay: 0.08 }}
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 18,
                    background: v.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: `0 0 0 8px ${v.ring}`,
                    position: 'relative',
                  }}
                >
                  <IconComponent size={28} color={v.color} />
                </motion.div>
              </div>

              {/* Text */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.25 }}
                style={{ textAlign: 'center' }}
              >
                <h3 style={{
                  fontSize: 19,
                  fontWeight: 800,
                  color: '#0f172a',
                  marginBottom: 8,
                  letterSpacing: '-0.3px',
                }}>
                  {state.title}
                </h3>
                <p style={{
                  fontSize: 14,
                  color: '#64748b',
                  lineHeight: 1.65,
                }}>
                  {state.message}
                </p>
              </motion.div>

              {/* Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.25 }}
                style={{
                  display: 'flex',
                  gap: 10,
                  marginTop: 26,
                }}
              >
                <button
                  onClick={handleCancel}
                  style={{
                    flex: 1,
                    padding: '12px 0',
                    borderRadius: 14,
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#475569',
                    background: '#f1f5f9',
                    border: '1px solid #e2e8f0',
                    cursor: 'pointer',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                  onMouseEnter={(e) => { e.target.style.background = '#e2e8f0'; e.target.style.transform = 'translateY(-1px)'; }}
                  onMouseLeave={(e) => { e.target.style.background = '#f1f5f9'; e.target.style.transform = 'translateY(0)'; }}
                >
                  {state.cancelText}
                </button>
                <button
                  onClick={handleConfirm}
                  style={{
                    flex: 1,
                    padding: '12px 0',
                    borderRadius: 14,
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#fff',
                    background: v.gradient,
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: `0 4px 16px ${v.ring}`,
                  }}
                  onMouseEnter={(e) => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = `${v.glow}, 0 6px 20px ${v.ring}`; }}
                  onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = `0 4px 16px ${v.ring}`; }}
                >
                  {state.confirmText}
                </button>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ConfirmContext.Provider>
  );
}
