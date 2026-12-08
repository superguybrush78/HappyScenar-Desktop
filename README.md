# HappyScenar Desktop (Tauri v2)

Version logiciel natif multiplateforme (**Windows**, **macOS Apple Silicon & Intel**, **Linux**) de **HappyScenar**, propulsée par **Tauri v2** (~10 Mo, zéro Electron).

## Fonctionnalités natives Desktop
- **Ouverture & sauvegarde directe sur disque** :
  - `Ctrl+S` / `Cmd+S` : enregistre directement dans le fichier `.happyscenar` ouvert (sans dialogue de téléchargement navigateur).
  - `Ctrl+Shift+S` / `Cmd+Shift+S` : *Enregistrer sous…* via la boîte de dialogue native de l'OS.
  - `Ctrl+O` / `Cmd+O` : *Ouvrir…* (`.happyscenar`, `.json`, `.md`).
- **Association de fichiers `.happyscenar`** : double-cliquer sur un projet dans le Finder / l'Explorateur l'ouvre directement dans HappyScenar.
- **Titre de fenêtre synchronisé** avec le nom du scénario et du fichier actif.
- **100 % hors-ligne** avec IndexedDB + stockage local natif + exemple complet *Dune 2* embarqué dans `web/examples/`.

## Architecture
```text
HappyScenar-Desktop/
├── web/                              ← Cœur applicatif HappyScenar (HTML / CSS / JS)
│   └── js/00-platform-bridge.js      ← Pont natif Tauri v2 (Ctrl+S/O, fichiers, fenêtre)
├── src-tauri/                        ← Backend Rust Tauri v2 + icônes + capabilities
├── scripts/sync_web.py               ← Resynchronise web/ depuis le repo HappyScenar
└── .github/workflows/build-desktop.yml ← Compilation auto Windows / macOS / Linux
```

## Obtenir les installateurs en 1 clic (sans rien installer localement)
1. Ouvre l'onglet **Actions** de ce dépôt GitHub (`Build HappyScenar Desktop`).
2. Le build se lance automatiquement à chaque `push` sur `main` (ou manuellement via **Run workflow**).
3. Télécharge l'installateur dans la section **Artifacts** :
   - **Windows** : `.exe` (NSIS) & `.msi`
   - **macOS** : `.dmg` (Apple Silicon M1/M2/M3/M4 et Intel)
   - **Linux** : `.AppImage` & `.deb`
4. Pour publier une **Release GitHub** prête à partager, pousse simplement un tag :
   ```bash
   git tag v1.5.8 && git push origin v1.5.8
   ```

## Développement local
Prérequis : [Node.js 20+](https://nodejs.org/), [Rust](https://rustup.rs/) et les dépendances WebView de votre OS ([guide Tauri v2](https://v2.tauri.app/start/prerequisites/)).

```bash
npm install
npm run dev      # Lancer en mode développement
npm run build    # Compiler l'installateur natif pour votre OS
```

## Synchroniser avec le dépôt Web HappyScenar
```bash
npm run sync:web
```
