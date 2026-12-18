import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion as _motion } from 'framer-motion';
import { FiX, FiMaximize2, FiMinimize2 } from 'react-icons/fi';

const SIZES = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-xl',
  lg: 'sm:max-w-3xl',
  xl: 'sm:max-w-5xl',
  full: 'sm:max-w-[min(1400px,100vw)]',
};

let openCount = 0;

/* the full-size choice is remembered per drawer title */
const maxKey = (title) => `jm.drawerMax.${typeof title === 'string' ? title : ''}`;
const readMax = (title) => {
  try { return localStorage.getItem(maxKey(title)) === '1'; } catch { return false; }
};

/**
 * Slide-in sheet from the right. Used everywhere instead of popups.
 * Drawers stack: each new one renders above the previous, and Esc closes the top one.
 */
export default function Drawer({
  open,
  onClose,
  title,
  subtitle,
  icon: Icon,
  size = 'md',
  footer,
  children,
  bodyClassName = '',
  closeOnOverlay = true,
  showClose = true,
}) {
  const panel = useRef(null);
  const canMax = size !== 'sm';
  const [max, setMax] = useState(() => canMax && readMax(title));
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (open) setMax(canMax && readMax(title));
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleMax = () => setMax((m) => {
    try { localStorage.setItem(maxKey(title), m ? '0' : '1'); } catch { /* private window */ }
    return !m;
  });

  useEffect(() => {
    if (!open) return undefined;
    openCount += 1;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key !== 'Escape' || !showClose) return;
      const top = [...document.querySelectorAll('[data-drawer]')].pop();
      if (panel.current && panel.current === top) closeRef.current?.();
    };
    window.addEventListener('keydown', onKey);
    // focus the first box once, never steal focus the user already moved inside
    const t = setTimeout(() => {
      if (panel.current && !panel.current.contains(document.activeElement)) {
        panel.current
          .querySelector('input:not([type=hidden]):not([disabled]):not([type=checkbox]):not([type=radio]), select, textarea')
          ?.focus({ preventScroll: true });
      }
    }, 90);
    return () => {
      openCount -= 1;
      if (!openCount) document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      clearTimeout(t);
    };
  }, [open, showClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <div key="drawer" className="fixed inset-0 z-50 flex justify-end sm:p-2 print:hidden">
          <_motion.div
            className="absolute inset-0 bg-zinc-950/30 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeOnOverlay && showClose ? onClose : undefined}
          />
          <_motion.section
            ref={panel}
            data-drawer
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === 'string' ? title : undefined}
            initial={{ x: 64, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 48, opacity: 0, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } }}
            transition={{ type: 'spring', stiffness: 420, damping: 38, mass: 0.85 }}
            className={`relative flex h-full w-full flex-col overflow-hidden bg-white text-left shadow-drawer ring-1 ring-black/10 transition-[max-width] duration-300 sm:rounded-xl ${max ? 'sm:max-w-full' : SIZES[size] || size}`}
          >
            <header className="flex h-14 shrink-0 items-center gap-3 border-b border-zinc-200 bg-zinc-50/80 px-4 backdrop-blur-md">
              {Icon && (
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-zinc-900 text-white">
                  <Icon className="h-4 w-4" />
                </span>
              )}
              <div className="min-w-0 flex-1 leading-tight">
                <h2 className="truncate text-[15px] font-semibold text-zinc-900">{title}</h2>
                {subtitle && <p className="truncate text-xs text-zinc-500">{subtitle}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {canMax && (
                  <button
                    type="button"
                    onClick={toggleMax}
                    title={max ? 'Back to normal size' : 'Full size'}
                    className="hidden h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100 sm:flex"
                  >
                    {max ? <FiMinimize2 className="h-3.5 w-3.5" /> : <FiMaximize2 className="h-3.5 w-3.5" />}
                    <span className="hidden md:inline">{max ? 'Normal' : 'Full size'}</span>
                  </button>
                )}
                {showClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    title="Close (Esc)"
                    className="flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-semibold text-zinc-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <FiX className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Close</span>
                    <kbd className="hidden rounded bg-zinc-100 px-1 font-sans text-[10px] font-bold text-zinc-500 sm:inline">Esc</kbd>
                  </button>
                )}
              </div>
            </header>
            <div className={`flex-1 overflow-y-auto px-5 py-5 sm:px-6 ${bodyClassName}`}>{children}</div>
            {footer && (
              <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-zinc-200 bg-zinc-50/80 px-4 py-3 backdrop-blur-md">
                {footer}
              </footer>
            )}
          </_motion.section>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
