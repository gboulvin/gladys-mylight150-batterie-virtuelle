// Device registry and poll dispatcher (one device type for now).
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { battery } from './battery.js';

export const DEVICE_BLUEPRINTS = [battery];

// Scene trigger keys the devices fire: each must be declared in the manifest.
export const SCENE_TRIGGER_KEYS = DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers ?? []);

export function buildDiscoveredDevices(gladys, config) {
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys, config));
}

export function findBlueprintByDevice(gladys, device, config) {
  return DEVICE_BLUEPRINTS.find((bp) => bp.deviceExternalId(gladys, config) === device.external_id);
}

// Gladys' poll ticks drift by a few ms: a read due within the next half-minute
// runs now, so a 900 s interval does not slip to 960 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * `onPoll` dispatcher honouring the user's `poll_frequency` (seconds) by
 * skipping polls in between. Resolves true when the device was read.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const blueprint = findBlueprintByDevice(gladys, device, config);
    if (!blueprint || typeof blueprint.onPoll !== 'function') {
      return false;
    }
    const now = Date.now();
    const last = lastReads.get(device.external_id);
    if (last !== undefined && now - last < config.poll_frequency * 1000 - POLL_TOLERANCE_MS) {
      return false;
    }
    await blueprint.onPoll(gladys, config);
    lastReads.set(device.external_id, now);
    return true;
  };
}
