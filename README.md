# Ma prière

J'ai construit cette app avec Expo (React Native, TypeScript). L'utilisateur choisit ses
sujets de prière et reçoit des notifications locales avec un verset biblique lié à l'un d'eux.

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
