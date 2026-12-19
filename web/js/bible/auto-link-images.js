// HappyScenar — bible/auto-link-images.js : liaison automatique des images à l'import (persos, lieux, scènes) (ex-08b §6)
    // =========================================================================
    // V74.1 : LIAISON AUTOMATIQUE DES IMAGES (PERSONNAGES, LIEUX & SCÈNES) À L'IMPORT
    // =========================================================================
    function getSceneEffectiveImage(scene) {
        if (!scene) return '';
        if (scene.image && String(scene.image).trim()) return scene.image;
        if (scene.locationId && Array.isArray(appState.locations)) {
            const loc = appState.locations.find(l => l.id === scene.locationId);
            if (loc && loc.image && String(loc.image).trim()) return loc.image;
        }
        return '';
    }

    function isPlaceholderSvgImage(src) {
        if (!src || !String(src).trim()) return true;
        const s = String(src).trim();
        if (!s.startsWith('data:image/svg+xml')) return false;
        // Un vrai portrait SP-Studio utilise viewBox="0 0 320 320"
        if (s.includes('0%200%20320%20320') || s.includes('0 0 320 320')) return false;
        // Sinon (monogramme 120x120, vignette archétype ou carte lieu SVG simple) -> remplaçable par le rendu studio
        return true;
    }

    function autoLinkImportedVisuals(st) {
        if (!st || typeof st !== 'object') return false;
        let changed = false;

        // 1. Personnages : attribue directement le vrai portrait illustré SP-Studio Pro (V146 : inférence nom/apparence/genre/archétype)
        (st.characters || []).forEach((c, idx) => {
            if (!c.spStudioConfig) {
                if (typeof inferSpStateFromCharacter === 'function') {
                    c.spStudioConfig = inferSpStateFromCharacter(c, idx);
                } else if (typeof getArchetypeSpConfig === 'function') {
                    c.spStudioConfig = getArchetypeSpConfig(c.archetype || 'Allié', idx);
                }
            }
            if (c.spStudioConfig && typeof buildSpStudioSVG === 'function' && isPlaceholderSvgImage(c.image)) {
                c.image = buildSpStudioSVG(c.spStudioConfig);
                changed = true;
            } else if ((!c.image || !String(c.image).trim()) && typeof getArchetypeAvatarSVG === 'function') {
                c.image = getArchetypeAvatarSVG(c.archetype || 'Allié', idx);
                changed = true;
            }
        });

        // 2. Lieux : génère directement le décor Cinéma 16:9 hors-ligne si image vide ou simple vignette SVG
        (st.locations || []).forEach(l => {
            if (isPlaceholderSvgImage(l.image)) {
                if (typeof renderLocRealisticCanvas === 'function') {
                    const dataUrl = renderLocRealisticCanvas(l, 720, 405);
                    if (dataUrl) { l.image = dataUrl; changed = true; }
                } else if (typeof getLocationDefaultSVG === 'function' && !l.image) {
                    l.image = getLocationDefaultSVG(l.name, l.narrativeRole);
                    changed = true;
                }
            }
        });

        // 3. Scènes : relie au lieu correspondant et hérite directement de son visuel Cinéma
        const locs = st.locations || [];
        Object.keys(st.scenes || {}).forEach(stepKey => {
            (st.scenes[stepKey] || []).forEach(sc => {
                if (!sc.locationId && sc.heading && locs.length > 0) {
                    const hNorm = normName(sc.heading);
                    const matchedLoc = locs.find(l => l.name && hNorm.includes(normName(l.name).split('(')[0].trim()));
                    if (matchedLoc) { sc.locationId = matchedLoc.id; changed = true; }
                }
                if (isPlaceholderSvgImage(sc.image) && sc.locationId) {
                    const linkedLoc = locs.find(l => l.id === sc.locationId);
                    if (linkedLoc && linkedLoc.image) { sc.image = linkedLoc.image; changed = true; }
                }
            });
        });

        // 4. Objets : génère la carte visuelle si absente
        (st.items || []).forEach(it => {
            if ((!it.image || !String(it.image).trim()) && typeof buildItemStudioCardSVG === 'function') {
                it.image = buildItemStudioCardSVG(it.name, it.category || 'Objet', it.status || 'Intact', '#f59e0b');
                changed = true;
            }
        });

        // 5. Sélections par défaut de la Bible Centrale
        if (st.locations && st.locations.length && !st.selectedLocId) st.selectedLocId = st.locations[0].id;
        if (st.items && st.items.length && !st.selectedItemId) st.selectedItemId = st.items[0].id;
        if (st.canonFacts && st.canonFacts.length && !st.selectedFactId) st.selectedFactId = st.canonFacts[0].id;
        return changed;
    }

    // Auto-mise à niveau dès l'ouverture sur un projet déjà présent en mémoire (ex: Hobbit déjà importé)
    setTimeout(() => {
        if (typeof appState === 'object' && autoLinkImportedVisuals(appState)) {
            saveData();
            if (typeof renderCharactersSidebar === 'function') renderCharactersSidebar();
            if (typeof renderLocationsSidebar === 'function') renderLocationsSidebar();
            if (typeof renderItemsSidebar === 'function') renderItemsSidebar();
            if (typeof renderCharacterEditor === 'function') renderCharacterEditor();
            if (typeof renderLocationEditor === 'function') renderLocationEditor();
            if (typeof renderScenes === 'function') renderScenes();
            if (typeof renderWsInspector === 'function') renderWsInspector();
        }
    }, 120);

    // Surcharge propre de applyImportedState pour exécuter la liaison auto + rafraîchir les 4 onglets Bible
    const _v74PrevApplyImportedState = applyImportedState;
    applyImportedState = function(newState) {
        autoLinkImportedVisuals(newState);
        _v74PrevApplyImportedState(newState);
        if (appState.locations && appState.locations.length) appState.selectedLocId = appState.locations[0].id;
        if (appState.items && appState.items.length) appState.selectedItemId = appState.items[0].id;
        if (appState.canonFacts && appState.canonFacts.length) appState.selectedFactId = appState.canonFacts[0].id;
        if (typeof renderLocationsSidebar === 'function') renderLocationsSidebar();
        if (typeof renderItemsSidebar === 'function') renderItemsSidebar();
        if (typeof renderFactsSidebar === 'function') renderFactsSidebar();
        if (!document.getElementById('viewCharacters').classList.contains('hidden')) {
            if (typeof renderLocationEditor === 'function') renderLocationEditor();
            if (typeof renderItemEditor === 'function') renderItemEditor();
            if (typeof renderFactEditor === 'function') renderFactEditor();
        }
        saveData();
    };


