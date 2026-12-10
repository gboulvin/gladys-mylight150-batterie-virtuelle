import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';
import { createClient, parseSummary } from '../src/mylight.js';
import { battery, state } from '../src/devices/battery.js';
import { buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { WIDGETS, refreshWidgets } from '../src/widgets.js';
import { priceIntervals, currentEnergyPrice } from '../src/energy.js';
import { SUMMARY, fakeFetch } from './helpers.js';

const config = normalizeConfig({ email: 'Me@Example.fr', password: 'pw' });

// The battery module owns one shared client: swap its fetch per test.
async function withFetch(fake, fn) {
  const { client } = await import('../src/devices/battery.js');
  const original = client.fetchSummary;
  const fresh = createClient({ fetchImpl: fake.impl });
  client.fetchSummary = fresh.fetchSummary;
  state.summary = null;
  try {
    await fn();
  } finally {
    client.fetchSummary = original;
  }
}

test('normalizeConfig applies defaults, coerces and clamps', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
  const c = normalizeConfig({
    poll_frequency: '10',
    api_url: 'https://x.test//',
    low_balance_kwh: '3',
  });
  assert.equal(c.poll_frequency, 60);
  assert.equal(c.api_url, 'https://x.test');
  assert.equal(c.low_balance_kwh, 3);
});

test('parseSummary maps the cloud payload and rejects an empty one', () => {
  const s = parseSummary(SUMMARY);
  assert.equal(s.storedKwh, 42.25);
  assert.equal(s.priceEurPerKwh, 0.1);
  assert.throws(() => parseSummary({}), /no balance/);
});

test('the client logs in once, then reuses the token and renews it on a 401', async () => {
  const fake = fakeFetch();
  const client = createClient({ fetchImpl: fake.impl });
  await client.fetchSummary(config);
  await client.fetchSummary(config);
  assert.equal(fake.calls.filter((c) => c.url.endsWith('/auth/login')).length, 1);
  fake.state.fail401Once = true;
  await client.fetchSummary(config);
  assert.equal(fake.calls.filter((c) => c.url.endsWith('/auth/login')).length, 2);
});

test('the client refuses to call the cloud without credentials', async () => {
  const client = createClient({ fetchImpl: fakeFetch().impl });
  await assert.rejects(client.fetchSummary(normalizeConfig()), /required/);
});

test('Gladys accepts the discovery payload, with the columns it needs', async () => {
  const gladys = createFakeGladys();
  const devices = buildDiscoveredDevices(gladys, config);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  for (const f of devices[0].features) {
    for (const k of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(f[k], undefined, `${f.external_id}.${k}`);
    }
    assert.ok(f.min <= f.max);
  }
});

test('a poll publishes the states and fires triggers on changes only', async () => {
  const fake = fakeFetch();
  await withFetch(fake, async () => {
    const gladys = createFakeGladys();
    await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
    await battery.onPoll(gladys, config);
    assert.equal(gladys.fake.sceneEvents?.length ?? 0, 0, 'first read fires nothing');

    fake.state.summary = { ...SUMMARY, surplus_credited_kwh: 125.5, virtual_balance_kwh: 0.5 };
    await battery.onPoll(gladys, config);
    const events = gladys.fake.sceneEvents.map((e) => e.key ?? e.trigger ?? e);
    assert.equal(events.length, 2);
    assert.match(JSON.stringify(gladys.fake.sceneEvents), /surplus_credited/);
    assert.match(JSON.stringify(gladys.fake.sceneEvents), /balance_low/);
    assert.match(JSON.stringify(gladys.fake.sceneEvents), /"credited_kwh":5/);
  });
});

test('the poller honours poll_frequency', async () => {
  await withFetch(fakeFetch(), async () => {
    const gladys = createFakeGladys();
    const device = buildDiscoveredDevices(gladys, config)[0];
    const poll = createPoller();
    assert.equal(await poll(gladys, device, config), true);
    assert.equal(await poll(gladys, device, config), false);
  });
});

test('refresh_data scene action returns the declared outputs', async () => {
  await withFetch(fakeFetch(), async () => {
    const out = await SCENE_ACTIONS.refresh_data(createFakeGladys(), { config });
    assert.deepEqual(out, { stored_kwh: 42.25, credited_kwh: 120.5, production_kwh: 900 });
  });
});

test('the widget content is valid, device-bound, and its button works', async () => {
  await withFetch(fakeFetch(), async () => {
    const gladys = createFakeGladys();
    const widget = WIDGETS.battery_status;
    const content = await widget.get(gladys, {
      settings: {},
      language: 'en',
      units: 'metric',
      config,
    });
    assert.deepEqual(validateWidgetContent(content), []);
    const ids = new Set(
      buildDiscoveredDevices(gladys, config)[0].features.map((f) => f.external_id),
    );
    for (const c of content.components.filter((x) => x.device_feature)) {
      assert.ok(ids.has(c.device_feature));
    }
    const msg = await widget.action(gladys, { actionKey: 'refresh', params: {}, config });
    assert.ok(msg.en);
    await assert.rejects(widget.action(gladys, { actionKey: 'x', params: {}, config }), /Unknown/);
    refreshWidgets(gladys);
    assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
  });
});

test('delegated pricing prices each interval, and refuses while the tariff is unknown', async () => {
  state.summary = null;
  assert.throws(() => currentEnergyPrice(), /not known/);
  state.summary = parseSummary(SUMMARY);
  const costs = priceIntervals({ intervals: [{ starts_at: '2026-01-01T00:00:00Z', kwh: 2 }] });
  assert.equal(costs[0].cost, 0.2);
  assert.equal(currentEnergyPrice().price, 0.1);
});
