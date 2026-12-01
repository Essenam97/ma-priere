# Ce que je dois faire moi-même

## Comptes

1. Compte Apple Developer Program (99 USD par an) : https://developer.apple.com/programs/
2. Compte Google Play Console (frais d'inscription unique de 25 USD) : https://play.google.com/console
   Pour un compte personnel récent, Google demande un test fermé avec des testeurs pendant une
   période donnée avant la mise en production : vérifier les conditions en vigueur dans la Play Console.
3. Compte Expo (gratuit) pour EAS : https://expo.dev/signup

## Avant le premier build

1. Relire `versets-a-relire.md`, corriger les phrases de prière dans `scripts/references.ts`,
   passer `reviewed: true` sur chaque phrase validée, puis :
   `npm run verses:build && npm run verses:verify && npm run verses:review`.
2. Vérifier que l'identifiant `com.essenam97.mapriere` me convient (impossible à changer après publication).
3. Remplacer l'icône provisoire (`assets/`) si je veux une icône dessinée par un graphiste.
4. Publier `store/politique-confidentialite.md` (dépôt GitHub public ou page web). Le contact et
   le lien dans `src/config.ts` pointent vers le dépôt `Essenam97/ma-priere` : à modifier si le dépôt
   porte un autre nom ou reste privé. Apple et Google exigent une URL publique.
5. `npx eas-cli@latest login` puis `npx eas-cli@latest init` pour lier le projet à mon compte Expo.

## Builds et envoi

- iOS : `npx eas-cli@latest build -p ios --profile production`, puis
  `npx eas-cli@latest submit -p ios --latest`. EAS crée les certificats et la fiche App Store Connect
  si je le laisse faire.
- Android : `npx eas-cli@latest build -p android --profile production`, puis
  `npx eas-cli@latest submit -p android --latest`. Le premier envoi sur Google Play doit parfois être
  fait à la main dans la Play Console (téléverser le fichier .aab), avant que l'envoi automatique
  fonctionne. Il faut aussi une clé de compte de service Google pour `eas submit`.

## Captures d'écran

- iPhone : au moins une série au format 6,9 pouces (1320 × 2868 ou 1290 × 2796).
  Pas de captures iPad : l'app est réglée pour iPhone uniquement.
- Android : au moins 2 captures de téléphone, plus l'image de présentation 1024 × 500.
- Écrans conseillés : verset du jour, choix des sujets, liste d'un sujet, favoris, réglages,
  en mode clair et en mode sombre.

## Questionnaires

- Apple, classification par âge : répondre « Aucun » à toutes les catégories de contenu.
- Apple, confidentialité de l'app : « Données non collectées ».
- Apple, chiffrement : l'app n'utilise pas de chiffrement non exempté (déjà déclaré dans la config).
- Google, classification du contenu (IARC) : catégorie « Référence, actualités ou éducation » ou
  « Autre », aucune violence, aucun contenu sensible, pas d'interaction entre utilisateurs.
- Google, sécurité des données : voir `store/fiche-google-play.md`.
