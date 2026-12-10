// Dashboard widget: the virtual battery at a glance.
import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { battery, state, FEATURE } from './devices/battery.js';

const logger = createLogger({ name: 'widgets' });

export const BATTERY_STATUS_WIDGET = 'battery_status';

const featureId = (gladys, config, key) =>
  gladys.externalIds('mylight150-battery', (config.email || 'account').toLowerCase()).feature(key);

export const WIDGETS = {
  [BATTERY_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug('onWidgetGet <- battery_status');
      const tile = (key, label, icon) => ({
        type: 'value',
        label,
        icon,
        device_feature: featureId(gladys, config, key),
      });
      const status = state.lastError
        ? {
            value: { en: 'Error', fr: 'Erreur', de: 'Fehler', es: 'Error' },
            color: WIDGET_COLORS.DANGER,
          }
        : state.summary
          ? { value: { en: 'OK', fr: 'OK', de: 'OK', es: 'OK' }, color: WIDGET_COLORS.SUCCESS }
          : {
              value: { en: 'Waiting', fr: 'En attente', de: 'Wartet', es: 'En espera' },
              color: WIDGET_COLORS.NEUTRAL,
            };
      return {
        ttl_seconds: 300,
        components: [
          tile(
            FEATURE.STORED,
            { en: 'Balance', fr: 'Solde', de: 'Guthaben', es: 'Saldo' },
            'battery',
          ),
          tile(
            FEATURE.CREDITED,
            {
              en: 'Surplus credited',
              fr: 'Surplus crédité',
              de: 'Überschuss gutgeschr.',
              es: 'Excedente abonado',
            },
            'sun',
          ),
          tile(
            FEATURE.PRODUCTION,
            { en: 'Production', fr: 'Production', de: 'Erzeugung', es: 'Producción' },
            'zap',
          ),
          {
            type: 'status',
            items: [
              {
                label: {
                  en: 'MyLight150 cloud',
                  fr: 'Cloud MyLight150',
                  de: 'MyLight150-Cloud',
                  es: 'Nube MyLight150',
                },
                icon: 'cloud',
                ...status,
              },
            ],
          },
          {
            type: 'button',
            label: {
              en: 'Refresh now',
              fr: 'Actualiser',
              de: 'Jetzt aktualisieren',
              es: 'Actualizar ahora',
            },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: 'refresh', params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      if (actionKey === 'refresh') {
        await battery.refresh(gladys, config);
        return {
          en: 'Data refreshed.',
          fr: 'Données actualisées.',
          de: 'Daten aktualisiert.',
          es: 'Datos actualizados.',
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull the widgets now (fire-and-forget). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
