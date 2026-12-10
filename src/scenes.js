// Scene actions, keyed like the manifest `scene_actions`.
import { createLogger } from '@gladysassistant/integration-sdk';
import { battery } from './devices/battery.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the cloud now and hand the figures to the next actions of the scene.
  async refresh_data(gladys, { config }) {
    logger.info('Scene action refresh_data');
    const summary = await battery.refresh(gladys, config);
    return {
      stored_kwh: summary.storedKwh,
      credited_kwh: summary.creditedKwh,
      production_kwh: summary.productionKwh,
    };
  },
};
