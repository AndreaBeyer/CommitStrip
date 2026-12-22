# CommitStrip Reader

<img src="assets/icon.png" width="96" alt="Icône CommitStrip Reader">

Lecteur gratuit et non officiel en React Native / Expo pour [CommitStrip](https://www.commitstrip.com/fr/), la BD sur la vie des développeurs. Découvre une planche aléatoire en un clic.

[Read in English](README.md)

## Télécharger

**[Télécharger l'APK Android (ARM64)](https://github.com/AndreaBeyer/CommitStrip/releases/latest)**

- Testé sur Samsung Galaxy Z Fold7 (Android, arm64-v8a).
- Connexion Internet nécessaire ; l'APK est autonome, aucun serveur de développement à lancer.
- Sans compte, publicité, collecte de statistiques ni achat intégré.

## Fonctionnalités

- Gros bouton **Au hasard** en bas, sans répétition immédiate.
- Planches françaises et anglaises, interface adaptée aux téléphones et tablettes, thème clair/sombre du système.
- Images originales chargées directement depuis CommitStrip, avec attribution et lien vers chaque publication.
- Une icône ouvre le menu de partage Android avec le lien original de la planche affichée.
- Gestion du chargement et des erreurs de connexion, avec possibilité de réessayer.

## Développement

```sh
npm ci
npm test
npm run check
npm start
```

Pour compiler un APK autonome Android (arm64-v8a), avec le SDK Android et Java installés : `npm run build:apk:local`. Le fichier obtenu est `dist/commitstrip-reader-arm64.apk`. Une clé locale dédiée à la signature reste en dehors du dépôt.

## Crédits et indépendance

Ce lecteur non officiel est non commercial et n'est affilié ni à CommitStrip ni à ses auteurs. Toutes les planches et leur signature appartiennent à CommitStrip ; aucune n'est incluse dans le code ou l'APK. Voir leurs [conditions d'utilisation](https://www.commitstrip.com/fr/about/). Le lecteur utilise l'API WordPress publique du site ; la disponibilité des archives dépend du site d'origine.
