// HappyScenar — features/scenes.js : CRUD scènes, prompts auto, images et casting (vue 1)
    function addScene() {
        const stepId = appState.currentStepId;
        if (!appState.scenes[stepId]) appState.scenes[stepId] = [];
        appState.scenes[stepId].push({
            id: createUID(),
            heading: "INT. LIEU - JOUR",
            synopsis: "",
            dialogue: "",
            conflict: "",
            image: "",
            imagePrompt: "",
            videoPrompt: "",
            characterIds: []
        });
        saveData();
        renderScenes();
    }

    function updateScene(sceneId, field, value) {
        const scene = (appState.scenes[appState.currentStepId] || []).find(s => s.id === sceneId);
        if (scene) { scene[field] = value; saveData(); }
    }

    function autoGenerateScenePrompts(sceneId, langOverride = null) {
        const scene = (appState.scenes[appState.currentStepId] || []).find(s => s.id === sceneId);
        if (!scene) return;

        const lang = langOverride || getPromptLang();
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const styleSuffix = lang === 'fr' ? translatePromptTextOffline(appState.aiStyle || genreProfile.aiStyle, 'fr') : (appState.aiStyle || genreProfile.aiStyle);
        const charsPresent = (scene.characterIds || [])
            .map(id => appState.characters.find(c => c.id === id))
            .filter(Boolean);

        const useLock = scene.lockCharStyle !== false;
        const linkedLoc = scene.locationId ? (appState.locations || []).find(l => l.id === scene.locationId) : null;
        const locVisualDetail = (linkedLoc && useLock)
            ? [linkedLoc.description, linkedLoc.atmosphere].filter(Boolean).join(', ')
            : '';
        const location = (scene.heading || (linkedLoc ? `${linkedLoc.prefix} ${linkedLoc.name}` : (lang === 'fr' ? "lieu cinématographique" : "cinematic location")))
            + (locVisualDetail ? ` [${locVisualDetail}]` : '');
        const action = scene.synopsis || (lang === 'fr' ? "scène dramatique" : "dramatic confrontation");

        if (lang === 'fr') {
            const charDesc = charsPresent.length > 0
                ? charsPresent.map(c => useLock
                    ? `${c.name} [apparence : ${c.appearance || c.archetype} ; arc : ${c.arcStart || 'début'} -> ${c.arcEnd || 'fin'}]`
                    : `${c.name} (${c.archetype})`
                ).join(", ")
                : "un protagoniste solitaire";
            const soundNote = scene.soundAmbience ? ` Ambiance sonore : ${scene.soundAmbience}.` : '';
            scene.imagePrompt = `[${genreProfile.label}] Plan moyen large, ${location}. Avec ${charDesc}. Action : ${action}. Composition cinématographique avec belle profondeur de champ et éclairage atmosphérique.${soundNote} ${styleSuffix}`;
            scene.videoPrompt = `[${genreProfile.label}] Mouvement de caméra travelling avant lent, ${location}. ${charDesc} en action : ${action}.${soundNote} Particules atmosphériques subtiles, expressions naturelles, rendu cinéma fluide 24 ips, tension dramatique.`;
        } else {
            const charDesc = charsPresent.length > 0
                ? charsPresent.map(c => useLock
                    ? `${c.name} [appearance: ${c.appearance || c.archetype}; arc: ${c.arcStart || 'start'} -> ${c.arcEnd || 'end'}]`
                    : `${c.name} (${c.archetype})`
                ).join(", ")
                : "a lone protagonist";
            const soundNote = scene.soundAmbience ? ` Mood/audio cue: ${scene.soundAmbience}.` : '';
            scene.imagePrompt = `[${genreProfile.label}] Medium wide shot, ${location}. Featuring ${charDesc}. Action: ${action}. Composition with strong depth of field, atmospheric lighting.${soundNote} ${styleSuffix}`;
            scene.videoPrompt = `[${genreProfile.label}] Slow cinematic dolly-in camera movement, ${location}. ${charDesc} in motion: ${action}.${soundNote} Subtle atmospheric particles, natural facial expressions, smooth 24fps film motion, dramatic tension.`;
        }

        saveData();
        renderScenes();
        showToast(`✨ Prompts ${lang === 'fr' ? '🇫🇷 FR' : '🇬🇧 EN'} (${genreProfile.label}) générés !`);
    }

    function uploadSceneImage(sceneId, event) {
        const file = event.target.files[0];
        if (!file) return;
        compressImageFile(file, 640, (dataUrl) => {
            updateScene(sceneId, 'isAutoVisual', false);
            updateScene(sceneId, 'image', dataUrl);
            renderScenes();
        });
    }

    function setSceneImageUrl(sceneId) {
        const url = prompt("Collez l'URL de l'image de référence (https://...) :");
        if (url !== null) {
            const trimmed = url.trim();
            const clean = trimmed ? safeImageSrc(trimmed) : '';
            if (trimmed && !clean) { showToast("⚠️ URL d'image non autorisée (utilisez http://, https:// ou data:image/)."); return; }
            updateScene(sceneId, 'image', clean);
            renderScenes();
        }
    }

    function toggleSceneCharacter(sceneId, charId) {
        const scene = (appState.scenes[appState.currentStepId] || []).find(s => s.id === sceneId);
        if (!scene) return;
        if (!scene.characterIds) scene.characterIds = [];
        const idx = scene.characterIds.indexOf(charId);
        if (idx === -1) scene.characterIds.push(charId);
        else scene.characterIds.splice(idx, 1);
        saveData();
        renderScenes();
    }

    function deleteScene(sceneId) {
        appState.scenes[appState.currentStepId] = appState.scenes[appState.currentStepId].filter(s => s.id !== sceneId);
        saveData();
        renderScenes();
    }
