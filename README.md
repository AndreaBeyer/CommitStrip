# CommitStrip Reader

Lecteur personnel non officiel de [CommitStrip](https://www.commitstrip.com/fr/), développé en React Native avec Expo. Une planche aléatoire en un clic, en français ou en anglais, avec un thème suivant le système. Les images restent hébergées par CommitStrip et leur signature est conservée. Chaque planche propose un lien vers sa publication originale.

Ce projet est non commercial et n'est pas affilié aux auteurs. Aucune planche n'est redistribuée dans le dépôt. Voir les [conditions d'utilisation des strips](https://www.commitstrip.com/fr/about/).

## Développement

```sh
npm ci
npm test
npm run check
npm start
```

Connexion Internet nécessaire pour lire les planches. Le bouton « Au hasard » utilise la pagination actuelle de l'API WordPress officielle et ignore les publications sans planche. La version locale ne nécessite aucun serveur applicatif.

## APK Android autonome (arm64)

`npm run build:apk:local` génère un APK de test local signé avec une clé dédiée, conservée hors du dépôt. Le fichier est disponible dans `dist/commitstrip-reader-arm64.apk`.
