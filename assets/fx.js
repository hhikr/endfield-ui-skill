/**
 * Arknights: Endfield — Clean Motion & Interactive UI Helpers (v2.0)
 *
 * Compatibility bridge re-exporting authentic engineered motion primitives from
 * ./endfield-motion.js plus minimal accessible dialog & toast helpers.
 *
 * Legacy v1 gimmicks removed:
 *   - No random text-scramble readouts
 *   - No circular ViewTransition theme clip-path bloat
 *   - No slow-start cubic-bezier(0.7, 0, 0.2, 1) lag curve
 */

import {
  EASINGS,
  DURATIONS,
  STAGGER,
  prefersReducedMotion,
  runBootCurtain,
  flickerLock,
  revealSectionTitle,
  observeReveals,
  initEndfieldMotion,
} from './endfield-motion.js';

export {
  EASINGS,
  DURATIONS,
  STAGGER,
  prefersReducedMotion,
  runBootCurtain,
  flickerLock,
  revealSectionTitle,
  observeReveals,
  initEndfieldMotion,
};

function waitAnimations(el) {
  if (!el || prefersReducedMotion() || typeof el.getAnimations !== 'function') {
    return Promise.resolve();
  }
  const active = el.getAnimations({ subtree: true });
  if (!active.length) return Promise.resolve();
  return Promise.allSettled(active.map((anim) => anim.finished)).then(() => {});
}

const wiredTriggers = new WeakMap();
const wiredDialogs = new WeakMap();

function sanitizeDuration(value, fallback) {
  if (
    value === null ||
    value === undefined ||
    typeof value === 'boolean' ||
    typeof value === 'symbol' ||
    (typeof value === 'string' && value.trim() === '')
  ) {
    return Math.max(0, fallback);
  }
  const n = Number(value);
  return Math.max(0, Number.isFinite(n) ? n : fallback);
}

export async function closeDialog(dialog, returnValue = '') {
  if (
    !dialog ||
    !dialog.open ||
    !dialog.classList ||
    typeof dialog.classList.contains !== 'function' ||
    dialog.classList.contains('is-closing')
  ) {
    return;
  }
  if (typeof dialog.classList.add === 'function') {
    dialog.classList.add('is-closing');
  }
  await waitAnimations(dialog);
  if (typeof dialog.classList.remove === 'function') {
    dialog.classList.remove('is-closing');
  }
  if (typeof dialog.close === 'function') {
    dialog.close(returnValue);
  }
}

export function wireDialogs(root = typeof document !== 'undefined' ? document : null) {
  if (!root || typeof root.querySelectorAll !== 'function') {
    return { disconnect() {} };
  }

  const findDialogById = (id) => {
    if (!id) return null;
    if (typeof document !== 'undefined' && typeof document.getElementById === 'function') {
      const found = document.getElementById(id);
      if (found) return found;
    }
    if (typeof root.getElementById === 'function') {
      const found = root.getElementById(id);
      if (found) return found;
    }
    if (typeof root.querySelector === 'function') {
      try {
        const escaped =
          typeof globalThis.CSS?.escape === 'function'
            ? globalThis.CSS.escape(String(id))
            : String(id).replace(/[^a-zA-Z0-9_-]/g, '\\$&');
        return root.querySelector(`#${escaped}`);
      } catch {
        return null;
      }
    }
    return null;
  };

  const cleanups = [];

  root.querySelectorAll('[data-open]').forEach((trigger) => {
    if (!trigger || typeof trigger.addEventListener !== 'function') return;
    const prev = wiredTriggers.get(trigger);
    if (prev) {
      trigger.removeEventListener?.('click', prev);
      wiredTriggers.delete(trigger);
    }
    const onOpen = () => {
      const id = trigger.dataset?.open ?? trigger.getAttribute?.('data-open');
      const target = findDialogById(id);
      if (target && !target.open && typeof target.showModal === 'function') {
        target.showModal();
      }
    };
    trigger.addEventListener('click', onOpen);
    wiredTriggers.set(trigger, onOpen);
    cleanups.push(() => {
      if (wiredTriggers.get(trigger) === onOpen) {
        trigger.removeEventListener?.('click', onOpen);
        wiredTriggers.delete(trigger);
      }
    });
  });

  root.querySelectorAll('dialog').forEach((dialog) => {
    if (!dialog || typeof dialog.addEventListener !== 'function') return;
    const prev = wiredDialogs.get(dialog);
    if (prev) {
      dialog.removeEventListener?.('cancel', prev.onCancel);
      dialog.removeEventListener?.('click', prev.onClick);
      wiredDialogs.delete(dialog);
    }
    const onCancel = (event) => {
      event?.preventDefault?.();
      closeDialog(dialog);
    };
    const onClick = (event) => {
      if (event?.target === dialog) {
        closeDialog(dialog);
        return;
      }
      const closer = event?.target?.closest?.('[data-close]');
      if (closer) closeDialog(dialog, closer.value || closer.dataset?.close || '');
    };
    dialog.addEventListener('cancel', onCancel);
    dialog.addEventListener('click', onClick);
    wiredDialogs.set(dialog, { onCancel, onClick });
    cleanups.push(() => {
      const current = wiredDialogs.get(dialog);
      if (current && current.onCancel === onCancel && current.onClick === onClick) {
        dialog.removeEventListener?.('cancel', onCancel);
        dialog.removeEventListener?.('click', onClick);
        wiredDialogs.delete(dialog);
      }
    });
  });

  return {
    disconnect() {
      cleanups.forEach((fn) => fn());
    },
  };
}

export function toast(message, options = {}) {
  if (typeof document === 'undefined') return null;

  const { duration = 2200, container = null } =
    options && typeof options === 'object' ? options : {};

  const host = container || document.body;
  if (!host || typeof host.append !== 'function') return null;

  const el = document.createElement('div');
  el.className = 'ef-card';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.textContent = message == null ? '' : String(message);
  Object.assign(el.style, {
    position: 'fixed',
    right: '1.5rem',
    bottom: '1.5rem',
    zIndex: '9990',
    padding: '0.75rem 1.125rem',
    backgroundColor: '#191919',
    color: '#ffffff',
    borderLeft: '3px solid var(--ef-yellow, #fffa00)',
    fontSize: '0.875rem',
    transition: `opacity ${DURATIONS.micro}ms ${EASINGS.uiSnap}, transform ${DURATIONS.micro}ms ${EASINGS.uiSnap}`,
  });

  const canAnimateIn = !prefersReducedMotion() && typeof requestAnimationFrame === 'function';
  if (canAnimateIn) {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
  } else {
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
  }

  host.append(el);

  if (canAnimateIn) {
    requestAnimationFrame(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    });
  }

  const safeDuration = sanitizeDuration(duration, 2200);
  setTimeout(() => {
    if (prefersReducedMotion()) {
      el.remove();
      return;
    }
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    setTimeout(() => el.remove(), DURATIONS.micro + 20);
  }, safeDuration);

  return el;
}

export default {
  EASINGS,
  DURATIONS,
  STAGGER,
  prefersReducedMotion,
  runBootCurtain,
  flickerLock,
  revealSectionTitle,
  observeReveals,
  initEndfieldMotion,
  closeDialog,
  wireDialogs,
  toast,
};
