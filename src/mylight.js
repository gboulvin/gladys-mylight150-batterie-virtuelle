// -----------------------------------------------------------------------------
// MyLight150 cloud client.
//
// ASSUMPTION: MyLight150 publishes no documented public API. The endpoints
// (`POST /auth/login`, `GET /account/summary`) and the JSON field names below
// are a best guess and must be checked against the real service. Everything
// that depends on them is in this file (`parseSummary` maps the payload), so
// adjusting it does not touch the rest of the code.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'mylight150' });

const TIMEOUT_MS = 15_000;

/** Normalized account state, every energy in kWh and every price in EUR/kWh. */
export function parseSummary(raw) {
  const num = (value) => (Number.isFinite(Number(value)) ? Number(value) : null);
  const summary = {
    accountId: raw.account_id ?? raw.id ?? null,
    creditedKwh: num(raw.surplus_credited_kwh),
    storedKwh: num(raw.virtual_balance_kwh),
    productionKwh: num(raw.production_kwh),
    priceEurPerKwh: num(raw.tariff_eur_per_kwh),
    updatedAt: Date.now(),
  };
  if (summary.creditedKwh === null && summary.storedKwh === null) {
    throw new Error('Unexpected MyLight150 response: no balance found');
  }
  return summary;
}

export function createClient({ fetchImpl = globalThis.fetch } = {}) {
  let token = null;
  let tokenFor = null;

  async function request(config, path, init = {}) {
    const response = await fetchImpl(`${config.api_url}${path}`, {
      ...init,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { 'content-type': 'application/json', ...init.headers },
    });
    if (!response.ok) {
      const error = new Error(`MyLight150 answered HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }
    return response.json();
  }

  async function login(config) {
    if (!config.email || !config.password) {
      throw new Error('Email and password are required');
    }
    const body = await request(config, '/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: config.email, password: config.password }),
    });
    token = body.token;
    tokenFor = config.email;
    if (!token) {
      throw new Error('MyLight150 login returned no token');
    }
  }

  return {
    /** Read the account state, logging in first (or again after a 401). */
    async fetchSummary(config) {
      if (!token || tokenFor !== config.email) {
        await login(config);
      }
      const get = () =>
        request(config, '/account/summary', { headers: { authorization: `Bearer ${token}` } });
      try {
        return parseSummary(await get());
      } catch (err) {
        if (err.status !== 401) {
          throw err;
        }
        logger.info('Token expired, logging in again');
        await login(config);
        return parseSummary(await get());
      }
    },
  };
}
