/**
 * Arknights: Endfield — Engineered Mechanical Motion Engine (v2.0)
 *
 * Forensically grounded in Hypergryph/Gryphline live production choreography:
 *   - Non-bouncy damped deceleration curves (primaryDecel, uiSnap, heroScale,
 *     curtainWipe, bootCurtain)
 *   - #FFFA00 boot curtain wipe (scaleX 0 -> 1 -> 0)
 *   - 3-pulse CRT flicker-lock ignition ending permanently solid at opacity: 1
 *   - Two-stage SectionTitle bar slide + -45deg -> 0deg arrow snap
 *   - IntersectionObserver scroll-triggered staggered reveals (50-120ms steps)
 *   - Strict prefers-reduced-motion parity (never leaves elements at opacity: 0)
 */

export const EASINGS = Object.freeze({
  primaryDecel: 'cubic-bezier(0.22, 1, 0.36, 1)',
  uiSnap: 'cubic-bezier(0.35, 0, 0.25, 1)',
  heroScale: 'cubic-bezier(0.16, 1, 0.3, 1)',
  curtainWipe: 'cubic-bezier(0.78, 0.14, 0.15, 0.86)',
  bootCurtain: 'cubic-bezier(1, 0, 0.7, 1)',
  secondaryGlide: 'cubic-bezier(0.33, 1, 0.68, 1)',
});

export const DURATIONS = Object.freeze({
  micro: 160,
  hover: 200,
  panel: 300,
  tab: 280,
  reveal: 380,
  titleSlide: 500,
  titleArrowDelay: 300,
  titleArrow: 200,
  flicker: 420,
  bootCurtain: 600,
  bootFade: 1000,
});

export const STAGGER = Object.freeze({
  fast: 50,
  standard: 80,
  section: 120,
  flickerSibling: 35,
  maxTotal: 600,
});

export function prefersReducedMotion() {
  try {
    const mm =
      typeof globalThis.matchMedia === 'function'
        ? globalThis.matchMedia.bind(globalThis)
        : typeof window !== 'undefined' && typeof window.matchMedia === 'function'
          ? window.matchMedia.bind(window)
          : null;
    if (!mm) return false;
    return Boolean(mm('(prefers-reduced-motion: reduce)')?.matches);
  } catch {
    return false;
  }
}

function hasClassList(el) {
  return Boolean(
    el &&
      el.classList &&
      typeof el.classList.add === 'function' &&
      typeof el.classList.remove === 'function',
  );
}

function isElementLike(el) {
  return Boolean(hasClassList(el) && el.style && typeof el.style === 'object');
}

function clampDuration(value, fallback) {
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

function waitMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Runs the signature #FFFA00 full-viewport boot curtain wipe.
 * Immediately hides the curtain when prefers-reduced-motion is active.
 */
export async function runBootCurtain(el, options = {}) {
  if (!isElementLike(el)) return;

  const {
    duration = DURATIONS.bootCurtain,
    delay = 0,
    onMidpoint = null,
    onComplete = null,
  } = options && typeof options === 'object' ? options : {};

  const setAttr = (name, val) => {
    if (typeof el.setAttribute === 'function') el.setAttribute(name, val);
  };

  const finishImmediate = (fireMidpoint = true) => {
    el.classList.remove('is-sweeping');
    el.style.display = 'none';
    setAttr('aria-hidden', 'true');
    if (fireMidpoint && typeof onMidpoint === 'function') onMidpoint();
    if (typeof onComplete === 'function') onComplete();
  };

  if (prefersReducedMotion() || el.isConnected === false) {
    finishImmediate(true);
    return;
  }

  const safeDuration = clampDuration(duration, DURATIONS.bootCurtain);
  const safeDelay = clampDuration(delay, 0);

  el.style.display = 'block';
  setAttr('aria-hidden', 'false');
  el.classList.remove('is-sweeping');

  if (safeDelay > 0) await waitMs(safeDelay);

  if (el.isConnected === false) {
    finishImmediate(true);
    return;
  }

  // Use Web Animations API when connected for deterministic completion
  if (typeof el.animate === 'function' && el.isConnected !== false) {
    const half = Math.round(safeDuration * 0.52);
    const inAnim = el.animate(
      [
        { transformOrigin: 'left center', transform: 'scaleX(0)', opacity: 1 },
        { transformOrigin: 'left center', transform: 'scaleX(1)', opacity: 1 },
      ],
      { duration: half, easing: EASINGS.bootCurtain, fill: 'forwards' },
    );

    try {
      await inAnim.finished;
    } catch {
      // Animation canceled externally
    }

    if (typeof onMidpoint === 'function') onMidpoint();

    if (el.isConnected === false) {
      inAnim?.cancel?.();
      finishImmediate(false);
      return;
    }

    const outAnim = el.animate(
      [
        { transformOrigin: 'right center', transform: 'scaleX(1)', opacity: 1 },
        { transformOrigin: 'right center', transform: 'scaleX(0)', opacity: 0.92 },
      ],
      { duration: safeDuration - half, easing: EASINGS.curtainWipe, fill: 'forwards' },
    );

    try {
      await outAnim.finished;
    } catch {
      // Animation canceled externally
    }

    inAnim?.cancel?.();
    outAnim?.cancel?.();
  } else {
    void el.offsetWidth;
    el.classList.add('is-sweeping');
    await waitMs(Math.round(safeDuration * 0.52));
    if (typeof onMidpoint === 'function') onMidpoint();
    await waitMs(Math.round(safeDuration * 0.48));
    el.classList.remove('is-sweeping');
  }

  el.style.display = 'none';
  setAttr('aria-hidden', 'true');
  if (typeof onComplete === 'function') onComplete();
}

/**
 * 3-pulse CRT flicker-lock ignition ending permanently solid at opacity: 1.
 * Supports official-v4 profile ("v4") and version-v1d7 profile ("briefing").
 */
export async function flickerLock(el, options = {}) {
  if (!isElementLike(el)) return;

  const {
    duration = DURATIONS.flicker,
    delay = 0,
    profile = 'v4',
  } = options && typeof options === 'object' ? options : {};

  if (prefersReducedMotion() || el.isConnected === false) {
    el.classList.remove('is-igniting');
    el.classList.add('is-locked');
    el.style.opacity = '1';
    return;
  }

  const safeDuration = clampDuration(duration, DURATIONS.flicker);
  const safeDelay = clampDuration(delay, 0);

  if (safeDelay > 0) await waitMs(safeDelay);

  if (el.isConnected === false) {
    el.classList.remove('is-igniting');
    el.classList.add('is-locked');
    el.style.opacity = '1';
    return;
  }

  const keyframes =
    profile === 'briefing'
      ? [
          { opacity: 0, offset: 0 },
          { opacity: 0.9, offset: 0.16 },
          { opacity: 0.1, offset: 0.24 },
          { opacity: 0.85, offset: 0.48 },
          { opacity: 0.15, offset: 0.58 },
          { opacity: 1, offset: 1 },
        ]
      : [
          { opacity: 0, offset: 0 },
          { opacity: 0.5, offset: 0.1 },
          { opacity: 0, offset: 0.13 },
          { opacity: 0.55, offset: 0.24 },
          { opacity: 0, offset: 0.28 },
          { opacity: 0.6, offset: 0.44 },
          { opacity: 0.08, offset: 0.49 },
          { opacity: 1, offset: 1 },
        ];

  el.classList.remove('is-locked');

  if (typeof el.animate === 'function' && el.isConnected !== false) {
    const anim = el.animate(keyframes, {
      duration: safeDuration,
      easing: 'linear',
      fill: 'forwards',
    });
    try {
      await anim.finished;
    } catch {
      // Canceled
    }
    anim?.cancel?.();
  } else {
    el.classList.add('is-igniting');
    await waitMs(safeDuration);
    el.classList.remove('is-igniting');
  }

  el.style.opacity = '1';
  el.classList.add('is-locked');
}

/**
 * Triggers the official two-stage SectionTitle mechanical reveal:
 *   Stage 1 (500ms): gray arrow block slides out of horizontal clip mask
 *   Stage 2 (200ms @ 300ms delay): arrow snaps upright from -45deg to 0deg
 */
export function revealSectionTitle(el, options = {}) {
  if (!hasClassList(el)) return;

  const { replay = false } = options && typeof options === 'object' ? options : {};

  if (prefersReducedMotion()) {
    el.classList.add('is-revealed');
    return;
  }

  if (replay) {
    el.classList.remove('is-revealed');
    void el.offsetWidth;
  }

  if (typeof globalThis.requestAnimationFrame === 'function') {
    globalThis.requestAnimationFrame(() => el.classList.add('is-revealed'));
  } else {
    el.classList.add('is-revealed');
  }
}

/**
 * Scroll-triggered staggered reveal observer (50-120ms steps).
 * Automatically falls back to immediate reveal when IntersectionObserver is
 * unavailable or prefers-reduced-motion is active.
 */
export function observeReveals(
  root = typeof document !== 'undefined' ? document : null,
  options = {},
) {
  if (!root || typeof root.querySelectorAll !== 'function') {
    return { disconnect() {} };
  }

  const {
    selector = '[data-ef-reveal], .ef-reveal, .ef-section-title, .ef-flicker-lock, .ef-wipe-reveal',
    staggerMs = STAGGER.standard,
    threshold = 0.12,
    rootMargin = '0px 0px -32px 0px',
    once = true,
  } = options && typeof options === 'object' ? options : {};

  const targets = Array.from(root.querySelectorAll(selector));
  if (targets.length === 0) return { disconnect() {} };

  const activate = (el, delay = 0) => {
    if (!isElementLike(el)) return;
    const hasClass = (cls) =>
      typeof el.classList.contains === 'function' && el.classList.contains(cls);

    if (hasClass('ef-section-title') || el.dataset?.efReveal === 'section-title') {
      if (delay > 0 && !prefersReducedMotion()) {
        setTimeout(() => revealSectionTitle(el), delay);
      } else {
        revealSectionTitle(el);
      }
      return;
    }

    if (hasClass('ef-flicker-lock') || el.dataset?.efReveal === 'flicker') {
      flickerLock(el, { delay });
      return;
    }

    if (delay > 0 && !prefersReducedMotion()) {
      el.style.transitionDelay = `${delay}ms`;
    } else {
      el.style.transitionDelay = '0ms';
    }
    el.classList.add('is-revealed');
  };

  if (prefersReducedMotion() || typeof globalThis.IntersectionObserver !== 'function') {
    targets.forEach((el) => activate(el, 0));
    return { disconnect() {} };
  }

  const safeStagger = clampDuration(staggerMs, STAGGER.standard);
  const step = Math.max(STAGGER.fast, Math.min(STAGGER.section, safeStagger));

  const observer = new globalThis.IntersectionObserver(
    (entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting);
      if (visible.length === 0) return;

      const perItemDelay =
        visible.length > 1
          ? Math.min(step, Math.floor(STAGGER.maxTotal / (visible.length - 1)))
          : 0;

      visible.forEach((entry, idx) => {
        const el = entry.target;
        const rawDelay = el?.dataset?.efDelay;
        const hasExplicitDelay =
          typeof rawDelay === 'string' && rawDelay.trim() !== '' && Number.isFinite(Number(rawDelay));
        const explicitDelay = hasExplicitDelay ? Number(rawDelay) : NaN;
        const computedDelay =
          Number.isFinite(explicitDelay) && explicitDelay >= 0
            ? explicitDelay
            : idx * perItemDelay;
        activate(el, computedDelay);
        if (once) observer.unobserve(el);
      });
    },
    { threshold, rootMargin },
  );

  targets.forEach((el) => observer.observe(el));

  return {
    disconnect() {
      observer.disconnect();
    },
  };
}

/**
 * Convenience initializer wiring scroll reveals and optional boot curtain.
 */
export function initEndfieldMotion(
  root = typeof document !== 'undefined' ? document : null,
  options = {},
) {
  if (!root) return { disconnect() {} };

  const {
    bootCurtainSelector = '[data-ef-boot-curtain]',
    autoBoot = false,
    ...revealOptions
  } = options && typeof options === 'object' ? options : {};

  const curtain = root.querySelector?.(bootCurtainSelector);
  if (autoBoot && curtain) {
    runBootCurtain(curtain);
  }

  return observeReveals(root, revealOptions);
}

const EndfieldMotion = Object.freeze({
  EASINGS,
  DURATIONS,
  STAGGER,
  prefersReducedMotion,
  runBootCurtain,
  flickerLock,
  revealSectionTitle,
  observeReveals,
  initEndfieldMotion,
});

if (typeof globalThis !== 'undefined') {
  globalThis.EndfieldMotion = EndfieldMotion;
}

export default EndfieldMotion;
