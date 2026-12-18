import { AnimatePresence, motion as _motion } from 'framer-motion';

/** A small "working…" pill in the corner; it never blocks the page. */
export default function BusyIndicator({ show, label = 'Working…' }) {
  return (
    <AnimatePresence>
      {show && (
        <_motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.18 }}
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full bg-zinc-900 py-2 pl-3 pr-4 text-sm font-medium text-white shadow-lg print:hidden"
        >
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          {label}
        </_motion.div>
      )}
    </AnimatePresence>
  );
}
