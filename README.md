# Ma prière

J'ai construit cette app avec Expo (SDK 58, React Native, TypeScript) et Expo Router.
L'utilisateur choisit ses sujets de prière parmi six et reçoit des notifications locales
avec un verset biblique lié à l'un d'eux. Pas de serveur, pas de compte, aucune donnée collectée.

## Organisation

```
src/app/            écrans (Expo Router) : onboarding, onglets, écran d'un verset
src/components/     composants d'interface
src/data/           sujets, versets (verses.json généré), accès aux versets
src/domain/         logique pure : rotation des versets, planification, verset du jour
src/services/       stockage (AsyncStorage), notifications, tâche de fond, partage
src/state/          état de l'app et actions
scripts/            choix des références et scripts d'extraction et de vérification
sources/            fichier source Louis Segond 1910 et sa provenance
store/              politique de confidentialité, fiches des stores, liste de tâches
__tests__/          tests Jest
```

## Commandes

```bash
npm install
npm start              # serveur de développement
npm test               # tests unitaires
npm run typecheck
npm run lint
```

## Texte biblique

Tous les versets viennent de la Louis Segond 1910 (domaine public), fichier
`sources/fraLSG_vpl.txt` téléchargé sur eBible.org. La provenance exacte et l'empreinte
SHA-256 sont dans `sources/PROVENANCE.md`.

Je n'écris jamais le texte d'un verset à la main. Je choisis les références dans
`scripts/references.ts`, puis :

```bash
npm run verses:build    # extrait le texte du fichier source vers src/data/verses.json
npm run verses:verify   # compare chaque verset au fichier source, échoue au moindre écart
npm run verses:review   # régénère versets-a-relire.md
```

Les phrases de prière sont des brouillons tant que `reviewed: true` n'est pas posé sur
l'entrée correspondante.

## Fonctionnement des notifications

- Je programme une fenêtre glissante de 14 jours (au plus 42 notifications à 3 par jour),
  sous la limite iOS de 64 notifications locales en attente.
- Je reprogramme tout à l'ouverture de l'app, au retour au premier plan, quand les sujets
  ou les horaires changent, et via `expo-background-task` quand le système l'autorise.
- Avant chaque reprogrammation, les notifications dont l'heure est passée vont dans
  l'historique et dans la rotation. Les sujets tournent dans un ordre fixe, et un verset
  ne revient pas avant que tout le stock de son sujet ait été envoyé.
- Android : canal « Versets du jour », permission `POST_NOTIFICATIONS` demandée après le choix
  des sujets, pas d'alarme exacte.
- Toucher une notification ouvre l'écran du verset.

## Tester sur mon téléphone

### Avec Expo Go

Rapide pour vérifier les écrans, mais limité.

1. Installer Expo Go sur le téléphone. Il doit correspondre au SDK 58.
2. `npm start`, puis scanner le QR code (appareil photo sur iPhone, Expo Go sur Android).

Dans Expo Go, les plugins de configuration ne sont pas appliqués : nom de l'app, icône et
couleur de notification, identifiants, réglages de la tâche de fond. Je considère donc
Expo Go comme insuffisant pour tester les notifications ; la tâche de fond échoue sans
bruit si elle n'est pas disponible.

### Avec un development build

C'est la manière fiable de tester les notifications.

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile development --platform android
npx eas-cli@latest build --profile development --platform ios
```

- Android : installer l'APK depuis le lien donné par EAS.
- iOS : enregistrer d'abord l'iPhone avec `npx eas-cli@latest device:create`, ce qui
  demande le compte Apple Developer payant.

Ensuite `npm start` et ouvrir le projet depuis l'app de développement installée.

Pour vérifier les notifications : régler une heure deux ou trois minutes plus tard dans
Réglages, fermer l'app, attendre, puis toucher la notification. Elle doit ouvrir le bon verset.
Pour un build proche de la production sans passer par les stores :
`npx eas-cli@latest build --profile preview --platform android`.

## Publication

Voir `store/a-faire-moi-meme.md`, `store/fiche-app-store.md`, `store/fiche-google-play.md`
et `store/politique-confidentialite.md`.
