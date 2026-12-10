export const SUMMARY = {
  account_id: 'acc-1',
  surplus_credited_kwh: 120.5,
  virtual_balance_kwh: 42.25,
  production_kwh: 900,
  tariff_eur_per_kwh: 0.1,
};

/** A fake fetch: login then summary, counting calls; `summary` can change. */
export function fakeFetch(state = { summary: SUMMARY, fail401Once: false }) {
  const calls = [];
  const impl = async (url, init = {}) => {
    calls.push({ url, init });
    const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
    if (url.endsWith('/auth/login')) return json({ token: 't1' });
    if (state.fail401Once) {
      state.fail401Once = false;
      return json({}, 401);
    }
    return json(state.summary);
  };
  return { impl, calls, state };
}
