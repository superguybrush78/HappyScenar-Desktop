# Architecture — HappyScenar Desktop (après Phases 2 & 3 du refactoring)

## Ordre de chargement (web/js/boot.js)

Les scripts sont des scripts classiques (pas de modules ES) : chaque fichier
déclare ses fonctions dans la portée globale partagée. L'ordre ci-dessous est
celui de `boot.js` (70 entrées, toutes vérifiées existantes).

```text
00-storage.js               (index.html)  HJStore : IndexedDB (images séparées, backups)
00-platform-bridge.js        (index.html)  Pont natif Tauri v2 + normalisation HappyMonkey
boot.js                      (index.html)  Chargeur : lit l'état, puis charge MODULES dans l'ordre

01-data-knowledge.js                      appState (let global), migration, saveData, toasts, archétypes
core/         (ex-02-state-core)          persistence, import-export, drive
features/      (ex-02-state-core)          assets, image-analysis, scenes, characters, moodboard
ui/            (ex-02-state-core)          navigation, rendus des vues, création de projet
03-animatic-exports.js                    animatique & exports (inchangé)
characters/    (ex-04)                     prompt-studio, avatar-generator, spstudio-creator,
                                          spstudio-guard, bilingual-prompts, examples-library
audio/         (ex-05)                     music-engine, mobile-behaviors
studio/        (ex-05)                     shot-3d-studio
dialogues/     (ex-05)                     dialogue-studio, voice-playback
06-ai-bridges-onboarding.js               ponts IA déportées (inchangé)
writing/       (ex-07)                     radical-mode, editor-tools, coach-drawer, studio-mode,
                                          script-sheet, corkboard-timeline, inspector-pins, free-write
bible/         (ex-08a + 08b)              locations, loc-studio-3d, feuille-blanche, classify-accents,
                                          story-doctor, bible-central, offline-analysis,
                                          list-generators, auto-link-images, auto-render-169,
                                          objects-images, nano-banana-gen, objects-scenes-links,
                                          facts-scenes-links
theater/       (ex-08b)                    scene3d-choice, decors-3d, theater-25d, touch-fixes
09-factsboard-ergo.js                    (inchangé)
10-moodboard-wall.js                     (inchangé)
11-access-camera-prompts.js              (inchangé)
production/    (ex-12)                     dossier-pdf, decoupage-plans, avatars, themes,
                                          scene-badges, hover-preview, spstudio-genres
13..16                                    (inchangés : scene-studio, director-copilot,
                                          author-readability, precision-prompts)
```

## Fichiers obsolètes (plus chargés par boot.js, à supprimer après validation)

`02-state-core.js`, `04-characters-spstudio.js`, `05-audio-3d-dialogues.js`,
`07-writing-studio.js`, `08a-bible-locations-3d.js`, `08b-3d-theater-lore.js`,
`12-production-themes.js` — chacun ne contient plus qu'un pointeur documentaire
vers ses modules extraits.

## Règles

1. **Une fonction par fichier** : toute nouvelle fonction va dans le module de sa
   responsabilité ; on ne réélargit jamais un fichier obsolète.
2. **Pas de version dans les noms de fichiers** : la version vit dans
   `package.json`, `src-tauri/tauri.conf.json` et les tags git.
3. **Persistance** : toute mutation d'état passe par `schedulePersist()` ;
   écriture différée (400 ms) + sauvegarde d'urgence (`visibilitychange`/`pagehide`).
4. **Clés de stockage stables** : `herosJourneyDataV29`, `hj_v147_*`, `hj_v149_*`
   etc. ne doivent jamais être renommées (données utilisateurs).
5. **Taille limite** : viser < 600 lignes par module. Restent aujourd'hui au-delà :
   `studio/shot-3d-studio.js` (960), `characters/spstudio-creator.js` (739, fonction
   SVG monolithique), `characters/avatar-generator.js` (813), `bible/loc-studio-3d.js`
   (726), `production/themes.js` (656), `production/decoupage-plans.js` (624),
   `audio/music-engine.js` (608) — à découper lors d'un refactoring fonctionnel,
   pas par simple déplacement (fonctions longues sans seams clairs).
6. **Ordre des sections préservé** : les modules d'un même ex-fichier sont chargés
   dans l'ordre original des sections (les patchs `const _vNN_...` à l'ancienne
   s'exécutent au chargement dans le même ordre qu'avant).

## Prochaines étapes

- Validation fonctionnelle complète (voir checklist) puis suppression des fichiers obsolètes
- Phase 3 suite : second découpage des 6 modules > 600 lignes ; puis 01/03/09/10/11 si besoin
- Phase 4 : clés API → keyring Tauri ; mini-store à abonnements ; vider index.html (303 Ko)
- Tests : smoke tests Playwright (racine), puis Vitest sur core/
