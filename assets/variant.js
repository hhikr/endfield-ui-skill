/**
 * Arknights: Endfield — Surface Polarity & Campaign Theme Controller (v2.0)
 *
 * Authentic dual-polarity management (light concrete <-> dark charcoal/obsidian)
 * plus opt-in campaign theme modulation (default Endfield Yellow vs. warm
 * version-briefing gold).
 *
 * Brand-erasing v1 color swaps (ice, lime, coldstore, nightshift, cut scaling)
 * have been permanently abolished.
 */

export const POLARITIES = Object.freeze(['light', 'dark']);
export const CAMPAIGN_THEMES = Object.freeze(['default', 'briefing-gold']);

const STORAGE_POLARITY = 'ef-polarity';
const STORAGE_CAMPAIGN = 'ef-campaign';

function defaultTarget() {
  return typeof document !== 'undefined' ? document.documentElement : null;
}

function readStorage(key) {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
  } catch {
    // Ignore restricted storage contexts
  }
}

function canReadAttr(target) {
  return Boolean(target && typeof target.getAttribute === 'function');
}

function canWriteAttr(target) {
  return Boolean(target && typeof target.setAttribute === 'function');
}

function pickValid(candidates, allowed, fallback) {
  for (const candidate of candidates) {
    if (allowed.includes(candidate)) return candidate;
  }
  return fallback;
}

export function getPolarity(target = defaultTarget()) {
  if (!canReadAttr(target)) return 'light';
  return pickValid(
    [target.getAttribute('data-ef-polarity'), target.getAttribute('data-theme')],
    POLARITIES,
    'light',
  );
}

const wiredPolarityButtons = new WeakMap();

export function setPolarity(polarity, options = {}) {
  const { target = defaultTarget(), persist = true } =
    options && typeof options === 'object' ? options : {};
  const normalized = polarity === 'dark' ? 'dark' : 'light';
  if (!canWriteAttr(target)) return normalized;

  target.setAttribute('data-ef-polarity', normalized);
  target.setAttribute('data-theme', normalized);

  if (persist) writeStorage(STORAGE_POLARITY, normalized);

  if (typeof globalThis.CustomEvent === 'function' && typeof target.dispatchEvent === 'function') {
    target.dispatchEvent(
      new globalThis.CustomEvent('ef:polarity-change', {
        detail: { polarity: normalized },
      }),
    );
  }
  return normalized;
}

export function togglePolarity(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { target = defaultTarget(), ...rest } = opts;
  const next = getPolarity(target) === 'dark' ? 'light' : 'dark';
  return setPolarity(next, { ...rest, target });
}

export function getCampaignTheme(target = defaultTarget()) {
  if (!canReadAttr(target)) return 'default';
  const current = target.getAttribute('data-ef-campaign');
  return CAMPAIGN_THEMES.includes(current) ? current : 'default';
}

export function setCampaignTheme(theme, options = {}) {
  const { target = defaultTarget(), persist = true } =
    options && typeof options === 'object' ? options : {};
  const normalized = CAMPAIGN_THEMES.includes(theme) ? theme : 'default';
  if (!canWriteAttr(target)) return normalized;

  if (normalized === 'default') {
    if (typeof target.removeAttribute === 'function') {
      target.removeAttribute('data-ef-campaign');
    }
  } else {
    target.setAttribute('data-ef-campaign', normalized);
  }

  if (persist) writeStorage(STORAGE_CAMPAIGN, normalized);

  if (typeof globalThis.CustomEvent === 'function' && typeof target.dispatchEvent === 'function') {
    target.dispatchEvent(
      new globalThis.CustomEvent('ef:campaign-change', {
        detail: { campaign: normalized },
      }),
    );
  }
  return normalized;
}

export function wirePolarityToggle(
  root = typeof document !== 'undefined' ? document : null,
  options = {},
) {
  const {
    selector = '[data-ef-polarity-toggle], [data-theme-toggle]',
    target = defaultTarget(),
  } = options && typeof options === 'object' ? options : {};

  if (!root || typeof root.querySelectorAll !== 'function' || !canWriteAttr(target)) {
    return { disconnect() {} };
  }

  const buttons = Array.from(root.querySelectorAll(selector));
  const cleanups = [];

  buttons.forEach((btn) => {
    if (!btn || typeof btn !== 'object') return;

    const prev = wiredPolarityButtons.get(btn);
    if (prev) {
      btn.removeEventListener?.('click', prev.onClick);
      prev.target?.removeEventListener?.('ef:polarity-change', prev.syncBtn);
      wiredPolarityButtons.delete(btn);
    }

    const syncBtn = () => {
      if (typeof btn.setAttribute === 'function') {
        btn.setAttribute('aria-pressed', String(getPolarity(target) === 'dark'));
      }
    };

    const onClick = () => {
      togglePolarity({ target });
      syncBtn();
    };

    if (typeof btn.addEventListener === 'function') {
      btn.addEventListener('click', onClick);
    }
    target.addEventListener?.('ef:polarity-change', syncBtn);
    wiredPolarityButtons.set(btn, { onClick, syncBtn, target });
    syncBtn();

    cleanups.push(() => {
      const current = wiredPolarityButtons.get(btn);
      if (current && current.onClick === onClick) {
        btn.removeEventListener?.('click', onClick);
        target.removeEventListener?.('ef:polarity-change', syncBtn);
        wiredPolarityButtons.delete(btn);
      }
    });
  });

  return {
    disconnect() {
      cleanups.forEach((fn) => fn());
    },
  };
}

export function initVariant(options = {}) {
  const { target = defaultTarget(), persist = true } =
    options && typeof options === 'object' ? options : {};
  if (!canReadAttr(target) || !canWriteAttr(target)) {
    return { polarity: 'light', campaign: 'default' };
  }

  let query = null;
  try {
    if (typeof location !== 'undefined' && location.search) {
      query = new URLSearchParams(location.search);
    }
  } catch {
    query = null;
  }

  const validQueryPolarity = pickValid(
    [query?.get('polarity'), query?.get('theme')],
    POLARITIES,
    null,
  );
  const savedPolarity = readStorage(STORAGE_POLARITY);
  const resolvedPolarity = pickValid(
    [
      validQueryPolarity,
      savedPolarity,
      target.getAttribute('data-ef-polarity'),
      target.getAttribute('data-theme'),
    ],
    POLARITIES,
    'light',
  );

  const validQueryCampaign = pickValid([query?.get('campaign')], CAMPAIGN_THEMES, null);
  const savedCampaign = readStorage(STORAGE_CAMPAIGN);
  const resolvedCampaign = pickValid(
    [validQueryCampaign, savedCampaign, target.getAttribute('data-ef-campaign')],
    CAMPAIGN_THEMES,
    'default',
  );

  setPolarity(resolvedPolarity, { target, persist: Boolean(persist && validQueryPolarity) });
  setCampaignTheme(resolvedCampaign, { target, persist: Boolean(persist && validQueryCampaign) });

  return { polarity: resolvedPolarity, campaign: resolvedCampaign };
}

const EndfieldVariant = Object.freeze({
  POLARITIES,
  CAMPAIGN_THEMES,
  getPolarity,
  setPolarity,
  togglePolarity,
  getCampaignTheme,
  setCampaignTheme,
  wirePolarityToggle,
  initVariant,
});

if (typeof globalThis !== 'undefined') {
  globalThis.EndfieldVariant = EndfieldVariant;
}

if (typeof document !== 'undefined') {
  initVariant({ persist: false });
}

export default EndfieldVariant;
