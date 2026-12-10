// Delegated pricing (manifest `energy_contracts`): MyLight150 sets the price of
// the kWh, Gladys asks the integration to price the intervals.
import { state } from './devices/battery.js';

function currentPrice() {
  const price = state.summary?.priceEurPerKwh;
  if (!Number.isFinite(price)) {
    // Throwing makes the core retry later: never a silent zero cost.
    throw new Error('MyLight150 tariff not known yet');
  }
  return price;
}

export function priceIntervals({ intervals }) {
  const price = currentPrice();
  return intervals.map(({ starts_at, kwh }) => ({
    starts_at,
    cost: kwh * price,
    label: 'MyLight150',
  }));
}

export function currentEnergyPrice() {
  return { price: currentPrice(), label: 'MyLight150' };
}
