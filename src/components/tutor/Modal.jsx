import { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { X } from 'lucide-react';
import { iconButton } from '../../theme/appTheme';

/**
 * Centered dialog, or a right-hand side panel with `side`. Closes on Escape
 * and on a click outside, and moves focus into the dialog when it opens. It is
 * centered with auto margins, so the top of a tall one can be scrolled to.
 */
const Modal = ({ title, labelId, onClose, side = false, wide = false, children }) => {
  const boxRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  // Runs once per opening, so parent re-renders don't move focus.
  useEffect(() => {
    const prev = document.activeElement;
    const first = boxRef.current?.querySelector('input, select, textarea, button:not([data-close])');
    (first || boxRef.current)?.focus();
    const onKey = (e) => e.key === 'Escape' && closeRef.current();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-50 flex bg-[var(--overlay)] ${side ? 'justify-end' : 'items-start justify-center overflow-y-auto p-4'}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        tabIndex={-1}
        className={
          side
            ? 'flex h-full w-full max-w-[460px] flex-col gap-5 overflow-y-auto [&>*]:shrink-0 border-l border-[var(--line)] bg-[var(--surface)] p-5 text-[var(--ink)] outline-none sm:p-6'
            : `flex w-full sm:my-auto ${wide ? 'max-w-[560px]' : 'max-w-[460px]'} flex-col gap-4 [&>*]:shrink-0 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-5 text-[var(--ink)] outline-none sm:p-6`
        }
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id={labelId} className="m-0 text-[21px] font-extrabold leading-tight">{title}</h2>
          <button type="button" data-close className={iconButton} onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

Modal.propTypes = {
  title: PropTypes.node.isRequired,
  labelId: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  side: PropTypes.bool,
  wide: PropTypes.bool,
  children: PropTypes.node,
};

export default Modal;

export const fieldClass =
  'h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--input-bg)] px-3 text-base text-[var(--ink)] ' +
  'focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]';
export const labelClass = 'mb-1.5 block text-sm font-semibold';
export const secondaryButton =
  'inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 ' +
  'text-[15px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--hover)] disabled:cursor-not-allowed disabled:opacity-50';
export const solidButton =
  'inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[var(--accent)] px-4 text-[15px] font-semibold text-white ' +
  'transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50';
export const ErrorText = ({ children }) =>
  children ? <p role="alert" className="m-0 rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-sm font-medium text-[var(--danger)]">{children}</p> : null;
ErrorText.propTypes = { children: PropTypes.node };
