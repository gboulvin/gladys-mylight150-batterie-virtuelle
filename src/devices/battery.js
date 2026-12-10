// -----------------------------------------------------------------------------
// Device: the MyLight150 virtual battery of the account (one per account).
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { createClient } from '../mylight.js';

export const DEVICE_TYPE = 'mylight150-battery';
export const TRIGGERS = { SURPLUS_CREDITED: 'surplus_credited', BALANCE_LOW: 'balance_low' };
export const FEATURE = {
  CREDITED: 'surplus-credited',
  STORED: 'stored-balance',
  PRODUCTION: 'production',
  PRICE: 'price',
};

const logger = createLogger({ name: DEVICE_TYPE });

export const client = createClient();

// Last known account state, shared by the poll, the scene action, the widget
// and the delegated pricing.
export const state = { summary: null, lastError: null };

// The account email is the stable unique id the platform gives us, as the
// cloud returns no device list; it is only known to the user's own config.
function platformId(config) {
  return (config.email || 'account').toLowerCase();
}

const kwhFeature = (ids, key, name, max) => ({
  name,
  external_id: ids.feature(key),
  category: DEVICE_FEATURE_CATEGORIES.ENERGY_SENSOR,
  type: DEVICE_FEATURE_TYPES.ENERGY_SENSOR.ENERGY,
  unit: DEVICE_FEATURE_UNITS.KILOWATT_HOUR,
  min: 0,
  max,
  read_only: true,
  has_feedback: false,
  keep_history: true,
});

export const battery = {
  key: DEVICE_TYPE,
  sceneTriggers: Object.values(TRIGGERS),

  deviceExternalId(gladys, config) {
    return gladys.externalIds(DEVICE_TYPE, platformId(config)).device;
  },

  buildDevice(gladys, config) {
    const ids = gladys.externalIds(DEVICE_TYPE, platformId(config));
    return {
      name: 'MyLight150 virtual battery',
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        kwhFeature(ids, FEATURE.CREDITED, 'Solar surplus credited', 1_000_000),
        kwhFeature(ids, FEATURE.STORED, 'Virtual battery balance', 1_000_000),
        kwhFeature(ids, FEATURE.PRODUCTION, 'Solar production', 1_000_000),
        {
          name: 'Delegated tariff',
          external_id: ids.feature(FEATURE.PRICE),
          category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
          type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
          unit: DEVICE_FEATURE_UNITS.EURO,
          min: 0,
          max: 10,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
      ],
    };
  },

  /**
   * Read the cloud, publish the states and fire the scene triggers.
   * Resolves the new summary. Triggers fire only on a CHANGE since the
   * previous read, so a restart does not replay an old event.
   */
  async refresh(gladys, config) {
    const ids = gladys.externalIds(DEVICE_TYPE, platformId(config));
    let summary;
    try {
      summary = await client.fetchSummary(config);
    } catch (err) {
      state.lastError = err.message;
      throw err;
    }
    state.lastError = null;
    const previous = state.summary;
    state.summary = summary;

    const states = [
      [FEATURE.CREDITED, summary.creditedKwh],
      [FEATURE.STORED, summary.storedKwh],
      [FEATURE.PRODUCTION, summary.productionKwh],
      [FEATURE.PRICE, summary.priceEurPerKwh],
    ]
      .filter(([, value]) => value !== null)
      .map(([key, value]) => ({ device_feature_external_id: ids.feature(key), state: value }));
    await gladys.publishStates(states);

    const device = ids.device;
    if (previous && summary.creditedKwh > (previous.creditedKwh ?? Infinity)) {
      await gladys.publishSceneEvent(TRIGGERS.SURPLUS_CREDITED, {
        device,
        credited_kwh: round(summary.creditedKwh - previous.creditedKwh),
        total_credited_kwh: summary.creditedKwh,
      });
    }
    const low = config.low_balance_kwh;
    if (
      previous &&
      summary.storedKwh !== null &&
      previous.storedKwh !== null &&
      previous.storedKwh >= low &&
      summary.storedKwh < low
    ) {
      await gladys.publishSceneEvent(TRIGGERS.BALANCE_LOW, {
        device,
        balance_kwh: summary.storedKwh,
      });
    }
    logger.info(`Read: stored ${summary.storedKwh} kWh, credited ${summary.creditedKwh} kWh`);
    return summary;
  },

  async onPoll(gladys, config) {
    await battery.refresh(gladys, config);
  },

  actions: {
    async test_connection(gladys, { config }) {
      const summary = await client.fetchSummary(config);
      return {
        en: `Connected: ${summary.storedKwh ?? '?'} kWh in the virtual battery.`,
        fr: `Connecté : ${summary.storedKwh ?? '?'} kWh dans la batterie virtuelle.`,
        de: `Verbunden: ${summary.storedKwh ?? '?'} kWh in der virtuellen Batterie.`,
        es: `Conectado: ${summary.storedKwh ?? '?'} kWh en la batería virtual.`,
      };
    },
  },
};

function round(value) {
  return Math.round(value * 1000) / 1000;
}
