import { useEffect, useState } from 'react';
import { FiAlertTriangle } from 'react-icons/fi';
import Drawer from './Drawer';

/** A yes / no question shown in a small drawer. */
export function ConfirmDrawer({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  tone = 'danger',
  loading = false,
  children,
}) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={title}
      icon={FiAlertTriangle}
      size="sm"
      footer={(
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>{cancelText}</button>
          <button
            type="button"
            className={`btn ${tone === 'danger' ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Please wait…' : confirmText}
          </button>
        </>
      )}
    >
      {message && <p className="text-sm leading-relaxed text-zinc-600">{message}</p>}
      {children && <div className={message ? 'mt-4' : ''}>{children}</div>}
    </Drawer>
  );
}

/* ---- imperative use: `if (!(await confirmDrawer({ ... }))) return;` ---- */
let push = null;
const queue = [];

export function confirmDrawer(options) {
  const opts = typeof options === 'string' ? { message: options } : options;
  return new Promise((resolve) => {
    const req = { ...opts, resolve };
    if (push) push(req); else queue.push(req);
  });
}

/** Mount once near the root of the app. */
export function ConfirmHost() {
  const [req, setReq] = useState(null);

  useEffect(() => {
    push = (r) => setReq(r);
    if (queue.length) setReq(queue.shift());
    return () => { push = null; };
  }, []);

  const finish = (answer) => {
    req?.resolve(answer);
    setReq(queue.length ? queue.shift() : null);
  };

  return (
    <ConfirmDrawer
      open={!!req}
      title={req?.title || 'Please confirm'}
      message={req?.message}
      confirmText={req?.confirmText || 'Yes, continue'}
      cancelText={req?.cancelText || 'Cancel'}
      tone={req?.tone || 'primary'}
      onClose={() => finish(false)}
      onConfirm={() => finish(true)}
    />
  );
}

export default ConfirmDrawer;
