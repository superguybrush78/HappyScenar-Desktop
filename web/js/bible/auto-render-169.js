// HappyScenar — bible/auto-render-169.js : auto-rendu 16:9 des scènes (décor du lieu + persos SP-Studio) (ex-08b §7)
    // =========================================================================
    // V74.3 : AUTO-RENDU 16:9 DES SCÈNES (DÉCOR DU LIEU + PERSONNAGES SP-STUDIO)
    // =========================================================================
    function inferBackdropConfigFromHeading(heading, genre) {
        const h = normName(heading || '');
        let env = (typeof getDefaultEnvForGenre === 'function') ? getDefaultEnvForGenre(genre || 'fantasy') : 'forest';
        let light = (typeof getDefaultLightForGenre === 'function') ? getDefaultLightForGenre(genre || 'fantasy') : 'golden';
        let weatherKey = 'mist';

        if (/for[eê]t|bois|clairi[eè]re|pins|arbres|jungle/.test(h)) env = 'forest';
        else if (/grotte|caverne|lac|tunnel|gobelin|cachot|erebor|salle|cath[eé]drale|ch[aâ]teau|palais|fondcombe/.test(h)) env = 'cathedral';
        else if (/mont|falaise|col|carrock|d[eé]sert|canyon|lande|plaine/.test(h)) env = 'desert';
        else if (/bar|taverne|saloon|caf[eé]|auberge/.test(h)) env = 'bar';
        else if (/rue|ville|port|quai|gare|toit/.test(h)) env = 'street';
        else if (/vaisseau|station|mars|labo|cyber|orbite/.test(h)) env = 'mars';
        else if (/^int\./.test(h) || /salon|cuisine|couloir|chambre|bureau|atelier|cul-de-sac/.test(h)) env = 'interior';

        if (/nuit|obscur|sombre|noir|orage/.test(h)) light = 'noir';
        else if (/aube|matin|cr[eé]puscule|soir|dor[eé]/.test(h)) light = 'golden';
        else if (/jour|midi|soleil/.test(h)) light = 'day';
        else if (/lune|lunaire|brume/.test(h)) light = 'moon';

        if (/orage|pluie/.test(h)) weatherKey = 'rain';
        else if (/neige|glac/.test(h)) weatherKey = 'snow';
        else if (/jour|matin|aube/.test(h)) weatherKey = 'clear';
        else if (/flamme|feu|caverne|gobelin/.test(h)) weatherKey = 'dust';

        return { s3dPreset: { env, light, prop: 'none', focal: 35 }, weatherKey };
    }

    function loadImgAsync(src) {
        return new Promise((resolve) => {
            if (!src) return resolve(null);
            const im = new Image();
            im.onload = () => resolve(im);
            im.onerror = () => resolve(null);
            im.src = src;
        });
    }

    async function composeSceneAutoVisual(scene, st) {
        if (!scene || !st) return '';
        const W = 720, H = 405;
        const canvas = document.createElement('canvas');
        canvas.width = W; canvas.height = H;
        const ctx = canvas.getContext('2d');

        // 1. Fond 16:9 : image du lieu lié (si dispo) ou rendu Cinéma déduit de l'intitulé
        const locs = st.locations || [];
        let linkedLoc = scene.locationId ? locs.find(l => l.id === scene.locationId) : null;
        if (!linkedLoc && scene.heading && locs.length > 0) {
            const hNorm = normName(scene.heading);
            linkedLoc = locs.find(l => l.name && hNorm.includes(normName(l.name).split('(')[0].trim())) || null;
            if (linkedLoc) scene.locationId = linkedLoc.id;
        }

        let bgUrl = '';
        if (linkedLoc && linkedLoc.image && !isPlaceholderSvgImage(linkedLoc.image)) {
            bgUrl = linkedLoc.image;
        } else if (typeof renderLocRealisticCanvas === 'function') {
            const cfg = linkedLoc ? linkedLoc : inferBackdropConfigFromHeading(scene.heading, st.genre);
            bgUrl = renderLocRealisticCanvas(cfg, W, H);
        }

        const bgImg = await loadImgAsync(bgUrl);
        if (bgImg) {
            // Cover crop 16:9
            const scale = Math.max(W / bgImg.width, H / bgImg.height);
            const dw = bgImg.width * scale, dh = bgImg.height * scale;
            ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
        } else {
            const g = ctx.createLinearGradient(0, 0, 0, H);
            g.addColorStop(0, '#101827'); g.addColorStop(1, '#090d14');
            ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        }

        // Léger assombrissement bas pour intégrer les personnages dans le décor
        const floorGrad = ctx.createLinearGradient(0, H * 0.55, 0, H);
        floorGrad.addColorStop(0, 'rgba(0,0,0,0)');
        floorGrad.addColorStop(1, 'rgba(0,0,0,0.48)');
        ctx.fillStyle = floorGrad;
        ctx.fillRect(0, H * 0.55, W, H * 0.45);

        // 2. Incrustation des personnages présents dans la scène (jusqu'à 4 sprites SP-Studio détourés)
        const sceneChars = (scene.characterIds || [])
            .map(cid => (st.characters || []).find(c => c.id === cid))
            .filter(Boolean)
            .slice(0, 4);

        if (sceneChars.length > 0 && typeof buildSpStudioSVG === 'function') {
            const spriteUrls = sceneChars.map(c => {
                let sp = c.spStudioConfig ? { ...c.spStudioConfig } : (typeof inferSpStateFromCharacter === 'function' ? inferSpStateFromCharacter(c) : { ...SP_DEFAULT_STATE });
                sp.bg = 'transparent';
                return buildSpStudioSVG(sp);
            });
            const loadedSprites = await Promise.all(spriteUrls.map(loadImgAsync));
            const count = loadedSprites.filter(Boolean).length;
            if (count > 0) {
                const size = count === 1 ? 235 : (count === 2 ? 215 : (count === 3 ? 190 : 172));
                const spacing = count === 1 ? 0 : (count === 2 ? 235 : (count === 3 ? 182 : 148));
                const startX = W / 2 - ((count - 1) * spacing) / 2;
                let drawnIdx = 0;
                loadedSprites.forEach((im) => {
                    if (!im) return;
                    const cx = startX + drawnIdx * spacing;
                    const y = H - size - 8 + (count >= 3 && drawnIdx % 2 === 1 ? 8 : 0);
                    // Ombre au sol douce
                    ctx.save();
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
                    ctx.beginPath();
                    ctx.ellipse(cx, H - 14, size * 0.28, 10, 0, 0, Math.PI * 2);
                    ctx.fill();
                    // Légère ombre portée cinéma autour du personnage
                    ctx.shadowColor = 'rgba(0,0,0,0.55)';
                    ctx.shadowBlur = 14;
                    ctx.shadowOffsetY = 4;
                    ctx.drawImage(im, cx - size / 2, y, size, size);
                    ctx.restore();
                    drawnIdx++;
                });
            }
        }

        // 3. Vignette cinéma subtile + bandeau lieu discret
        const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, W * 0.72);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(0,0,0,0.36)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);

        return canvas.toDataURL('image/jpeg', 0.86);
    }

    async function autoComposeAllSceneVisuals(st, forceAll = false) {
        if (!st || !st.scenes) return false;
        const locImages = new Set((st.locations || []).map(l => l.image).filter(Boolean));
        const tasks = [];
        Object.keys(st.scenes).forEach(stepKey => {
            (st.scenes[stepKey] || []).forEach(sc => {
                const isBareLocCopy = sc.image && locImages.has(sc.image);
                const needsCompose = forceAll || !sc.image || !String(sc.image).trim() || sc.isAutoVisual === true || isPlaceholderSvgImage(sc.image) || isBareLocCopy;
                if (needsCompose) {
                    tasks.push(composeSceneAutoVisual(sc, st).then(url => {
                        if (url) {
                            sc.image = url;
                            sc.isAutoVisual = true;
                            return true;
                        }
                        return false;
                    }));
                }
            });
        });
        if (tasks.length === 0) return false;
        const results = await Promise.all(tasks);
        const anyChanged = results.some(Boolean);
        if (anyChanged) {
            saveData();
            if (typeof renderScenes === 'function') renderScenes();
            if (typeof renderWsInspector === 'function') renderWsInspector();
            if (typeof renderWsCorkboard === 'function' && typeof wsSubView !== 'undefined' && wsSubView === 'corkboard') renderWsCorkboard();
        }
        return anyChanged;
    }

    async function regenerateSceneAutoVisual(sceneId, stepIdOverride = null) {
        const sid = stepIdOverride !== null ? stepIdOverride : appState.currentStepId;
        const sc = (appState.scenes[sid] || []).find(s => s.id === sceneId)
            || Object.values(appState.scenes || {}).flat().find(s => s.id === sceneId);
        if (!sc) return;
        const url = await composeSceneAutoVisual(sc, appState);
        if (url) {
            sc.image = url;
            sc.isAutoVisual = true;
            saveData();
            if (typeof renderScenes === 'function') renderScenes();
            if (typeof renderWsInspector === 'function') renderWsInspector();
            if (typeof renderWsCorkboard === 'function' && typeof wsSubView !== 'undefined' && wsSubView === 'corkboard') renderWsCorkboard();
            showToast("🎬 Plan 16:9 composé (Décor + Personnages) !");
        }
    }

    // Mise à jour auto du plan 16:9 quand on coche/décoche un personnage dans une scène (si pas de photo perso)
    if (typeof toggleSceneCharacter === 'function') {
        const _v743PrevToggleSceneChar = toggleSceneCharacter;
        toggleSceneCharacter = function(sceneId, charId) {
            _v743PrevToggleSceneChar(sceneId, charId);
            const sc = (appState.scenes[appState.currentStepId] || []).find(s => s.id === sceneId);
            if (sc && (sc.isAutoVisual === true || !sc.image)) {
                regenerateSceneAutoVisual(sceneId, appState.currentStepId);
            }
        };
    }
    if (typeof wsToggleInspChar === 'function') {
        const _v743PrevWsToggleInspChar = wsToggleInspChar;
        wsToggleInspChar = function(charId) {
            _v743PrevWsToggleInspChar(charId);
            const sc = (typeof wsFindScene === 'function') ? wsFindScene(wsActiveStepId, wsActiveSceneId) : null;
            if (sc && (sc.isAutoVisual === true || !sc.image)) {
                regenerateSceneAutoVisual(sc.id, wsActiveStepId);
            }
        };
    }

    // Chaîner autoComposeAllSceneVisuals à la fin de applyImportedState & au démarrage
    const _v743PrevApplyImportedState = applyImportedState;
    applyImportedState = function(newState) {
        _v743PrevApplyImportedState(newState);
        autoComposeAllSceneVisuals(appState, false);
    };

    setTimeout(() => {
        if (typeof appState === 'object') {
            autoComposeAllSceneVisuals(appState, false);
        }
    }, 260);


