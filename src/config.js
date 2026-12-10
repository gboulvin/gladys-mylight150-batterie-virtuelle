// Defaults mirror the `default` values of the manifest `config_schema`
// (test/manifest.test.js checks it).
export const DEFAULT_CONFIG = {
  email: '',
  password: '',
  // ASSUMPTION: public endpoint of the MyLight150 cloud. MyLight150 documents no
  // public API, so the URL is configurable instead of hard-coded.
  api_url: 'https://api.mylight150.com',
  // kWh below which the `balance_low` scene trigger fires.
  low_balance_kwh: 1,
  // Seconds between two cloud reads (Gladys polls once a minute at most).
  poll_frequency: 900,
  // Reserved key: the integration is cloud-only, so Gladys shows no local/cloud
  // switch and the value is ignored.
  GLADYS_PREFER_LOCAL: true,
};

/**
 * Merge the user config with the defaults and force the types.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const num = (value, fallback) => (Number.isFinite(Number(value)) ? Number(value) : fallback);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    email: String(raw.email ?? '').trim(),
    password: String(raw.password ?? ''),
    api_url: String(raw.api_url || DEFAULT_CONFIG.api_url).replace(/\/+$/, ''),
    low_balance_kwh: num(raw.low_balance_kwh ?? DEFAULT_CONFIG.low_balance_kwh, 1),
    poll_frequency: Math.max(60, num(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency, 900)),
    GLADYS_PREFER_LOCAL: raw.GLADYS_PREFER_LOCAL !== false,
  };
}
