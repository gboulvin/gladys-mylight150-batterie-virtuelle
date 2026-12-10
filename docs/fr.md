# Mylight150 batterie virtuelle

Batterie virtuelle MyLight150 pour Gladys : surplus solaire crédité, solde, production et tarif délégué. Service cloud, France.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Mylight150 batterie virtuelle** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

Saisissez l'e-mail et le mot de passe de votre compte MyLight150, puis utilisez **Tester la connexion**. Réglages facultatifs : l'adresse de l'API (laissez la valeur par défaut), le seuil de solde bas (kWh) et l'intervalle de rafraîchissement (60 à 3600 s, 900 par défaut). Le mot de passe est stocké comme un secret.

## Utilisation

Dans l'onglet **Découverte**, ajoutez l'appareil **MyLight150 virtual battery**. Il expose quatre valeurs en lecture seule : surplus solaire crédité (kWh), solde de la batterie virtuelle (kWh), production solaire (kWh) et tarif délégué (EUR/kWh).

**Tarification déléguée :** dans l'assistant de contrat d'énergie, choisissez le modèle **Tarif délégué MyLight150**. Gladys demande alors à l'intégration de valoriser votre consommation avec le tarif renvoyé par MyLight150.

## Scènes et tableaux de bord

- Déclencheur **Surplus solaire crédité** : se déclenche quand le surplus crédité augmente (variables : `credited_kwh`, `total_credited_kwh`).
- Déclencheur **Solde bas** : se déclenche quand le solde passe sous le seuil configuré (variable : `balance_kwh`).
- Action **Actualiser les données MyLight150** : lit le cloud maintenant et renvoie `stored_kwh`, `credited_kwh` et `production_kwh`.
- Widget **Batterie virtuelle** : solde, surplus, production, état du cloud et bouton d'actualisation.

## Limites

MyLight150 ne publie pas d'API publique documentée : les points d'accès et noms de champs utilisés sont des hypothèses, à ajuster sur le service réel. Le service est en lecture seule.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-mylight150-batterie-virtuelle/issues).
