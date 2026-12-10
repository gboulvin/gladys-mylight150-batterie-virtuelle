# Mylight150 batterie virtuelle

MyLight150 virtual battery for Gladys: credited solar surplus, balance, production and the delegated tariff. Cloud service, France.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Mylight150 batterie virtuelle** and click **Install**.
3. Wait for the container to start.

## Configuration

Enter the email and password of your MyLight150 account, then use **Test the connection**. Optional settings: the API address (leave the default), the low-balance threshold (kWh) and the refresh interval (60 to 3600 s, 900 by default). The password is stored as a secret.

## Usage

In the **Discovery** tab, add the **MyLight150 virtual battery** device. It has four read-only values: solar surplus credited (kWh), virtual battery balance (kWh), solar production (kWh) and the delegated tariff (EUR/kWh).

**Delegated pricing:** in the energy contract wizard, pick the **MyLight150 delegated tariff** template. Gladys then asks the integration to price your consumption with the tariff MyLight150 returns.

## Scenes and dashboards

- Trigger **Solar surplus credited**: fires when the credited surplus increases (variables: `credited_kwh`, `total_credited_kwh`).
- Trigger **Balance low**: fires when the balance falls below the configured threshold (variable: `balance_kwh`).
- Action **Refresh MyLight150 data**: reads the cloud now and returns `stored_kwh`, `credited_kwh` and `production_kwh`.
- Widget **Virtual battery**: balance, surplus, production, cloud status and a refresh button.

## Limits

MyLight150 publishes no documented public API: the endpoints and field names used are assumptions that may need adjusting against the real service. The service is read-only.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-mylight150-batterie-virtuelle/issues).
