# Mylight150 batterie virtuelle

Virtuelle MyLight150-Batterie für Gladys: gutgeschriebener Solarüberschuss, Guthaben, Erzeugung und delegierter Tarif. Cloud-Dienst, Frankreich.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Mylight150 batterie virtuelle** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Geben Sie E-Mail und Passwort Ihres MyLight150-Kontos ein und nutzen Sie **Verbindung testen**. Optional: die API-Adresse (Standard belassen), die Schwelle für niedriges Guthaben (kWh) und das Aktualisierungsintervall (60 bis 3600 s, Standard 900). Das Passwort wird als Geheimnis gespeichert.

## Nutzung

Fügen Sie im Tab **Erkennung** das Gerät **MyLight150 virtual battery** hinzu. Es liefert vier schreibgeschützte Werte: gutgeschriebener Solarüberschuss (kWh), Guthaben der virtuellen Batterie (kWh), Solarerzeugung (kWh) und delegierter Tarif (EUR/kWh).

**Delegierte Preisberechnung:** Wählen Sie im Assistenten für Energieverträge die Vorlage **MyLight150 delegierter Tarif**. Gladys lässt Ihren Verbrauch dann von der Integration mit dem Tarif von MyLight150 bewerten.

## Szenen und Dashboards

- Auslöser **Solarüberschuss gutgeschrieben**: feuert, wenn der gutgeschriebene Überschuss steigt (Variablen: `credited_kwh`, `total_credited_kwh`).
- Auslöser **Guthaben niedrig**: feuert, wenn das Guthaben unter die Schwelle fällt (Variable: `balance_kwh`).
- Aktion **MyLight150-Daten aktualisieren**: liest die Cloud sofort und liefert `stored_kwh`, `credited_kwh` und `production_kwh`.
- Widget **Virtuelle Batterie**: Guthaben, Überschuss, Erzeugung, Cloud-Status und Aktualisieren-Schaltfläche.

## Einschränkungen

MyLight150 veröffentlicht keine dokumentierte öffentliche API: Endpunkte und Feldnamen sind Annahmen und müssen gegebenenfalls am echten Dienst angepasst werden. Der Dienst ist schreibgeschützt.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-mylight150-batterie-virtuelle/issues).
