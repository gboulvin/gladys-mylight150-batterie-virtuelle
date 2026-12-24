# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-10

### Added

- MyLight150 virtual battery device: solar surplus credited, balance, production and delegated tariff (cloud, France).
- Delegated energy-contract pricing template "MyLight150 delegated tariff" (`onEnergyPrice`, `onEnergyCurrent`).
- Scene triggers `surplus_credited` and `balance_low`, scene action `refresh_data`, dashboard widget `battery_status`.
- "Test the connection" action in the Configuration screen; texts in English, French, German and Spanish.

### Changed

- The SDK `@gladysassistant/integration-sdk` is on its latest version (0.16.1).

### Removed

- The template demo devices, weather provider, demo scene entries and widget.

[Unreleased]: https://github.com/gboulvin/gladys-mylight150-batterie-virtuelle/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-mylight150-batterie-virtuelle/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-mylight150-batterie-virtuelle/releases/tag/v1.1.0
