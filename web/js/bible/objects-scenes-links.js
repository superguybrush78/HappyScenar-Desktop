// HappyScenar — bible/objects-scenes-links.js : liaison objets/artefacts ↔ scènes (inspecteur, backlinks) (ex-08b §10)
    // =========================================================================
    // V75.2 : LIAISON OBJETS / ARTEFACTS ↔ SCÈNES (INSPECTEUR, NORMAL & BACKLINKS)
    // =========================================================================
    function getScenesForItem(itemId) {
        const matches = [];
        const checkList = (stepId, arr) => {
            (arr || []).forEach(sc => {
                if (Array.isArray(sc.itemIds) && sc.itemIds.includes(itemId)) {
                    matches.push({ stepId, scene: sc });
                }
            });
        };
        checkList(0, appState.scenes[0]);
        HERO_STEPS.forEach(st => checkList(st.id, appState.scenes[st.id]));
        return matches;
    }

    function jumpToBibleItem(itemId) {
        appState.selectedItemId = itemId;
        switchView('characters');
        if (typeof setBibleSection === 'function') setBibleSection('items');
        renderItemsSidebar();
        renderItemEditor();
    }

    function wsToggleInspItem(itemId) {
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (!sc) return;
        if (!Array.isArray(sc.itemIds)) sc.itemIds = [];
        const idx = sc.itemIds.indexOf(itemId);
        if (idx >= 0) sc.itemIds.splice(idx, 1);
        else sc.itemIds.push(itemId);
        saveData();
        renderWsInspector();
        if (wsSubView === 'corkboard') renderWsCorkboard();
        if (!document.getElementById('viewStructure').classList.contains('hidden')) renderScenes();
    }

    function toggleSceneItem(sceneId, itemId) {
        const sc = (appState.scenes[appState.currentStepId] || []).find(s => s.id === sceneId);
        if (!sc) return;
        if (!Array.isArray(sc.itemIds)) sc.itemIds = [];
        const idx = sc.itemIds.indexOf(itemId);
        if (idx >= 0) sc.itemIds.splice(idx, 1);
        else sc.itemIds.push(itemId);
        saveData();
        renderScenes();
    }

    function renderSceneItemsBarHtml(scene) {
        const items = appState.items || [];
        if (items.length === 0) return '';
        const pills = items.map(it => {
            const sel = Array.isArray(scene.itemIds) && scene.itemIds.includes(it.id);
            const thumb = it.image || (typeof buildItemStudioCardSVG === 'function' ? buildItemStudioCardSVG(it.name, it.category || 'Objet', it.status || 'Intact', '#f59e0b') : '');
            return `<span class="char-pill ${sel ? 'selected' : ''}" style="font-size:0.78rem; ${sel ? 'border-color:#f59e0b; background:rgba(245,158,11,0.2); color:#fde68a;' : ''}" onclick="toggleSceneItem(${scene.id}, ${it.id})" title="${escapeHtml(it.name)} (${escapeHtml(it.category || 'Objet')})">
                ${thumb ? `<img src="${safeImageAttr(thumb)}" class="avatar-xs" style="border-radius:3px;">` : '🎒'}
                ${escapeHtml(it.name.split('(')[0].trim())}
            </span>`;
        }).join('');
        return `<div class="scene-chars-bar" style="border-color:rgba(245,158,11,0.32); padding:6px 8px; margin-top:-4px;">
            <span style="font-size:0.74rem; color:#fbbf24; font-weight:700; align-self:center; margin-right:2px;">🎒 Objets :</span>
            ${pills}
        </div>`;
    }

    // Ajouter la section Backlinks (Scènes où l'objet apparaît) à la fin de renderItemEditor
    const _v752PrevRenderItemEditor = renderItemEditor;
    renderItemEditor = function() {
        _v752PrevRenderItemEditor();
        const it = getActiveItem();
        const area = document.getElementById('itemEditorArea');
        if (!it || !area) return;
        const linked = getScenesForItem(it.id);
        const backlinksCard = document.createElement('div');
        backlinksCard.className = 'card';
        backlinksCard.innerHTML = `
            <h4 style="color:#fbbf24; margin-bottom:8px;">🎬 Scènes où cet objet apparaît (${linked.length})</h4>
            ${linked.length === 0
                ? `<div style="font-size:0.82rem; color:var(--text-muted); font-style:italic;">Aucune scène liée pour l'instant. Cochez cet objet dans l'Inspecteur (Mode Écriture) ou sur une carte de scène (Mode Normal).</div>`
                : `<div style="display:flex; flex-wrap:wrap; gap:7px;">${linked.map(({ stepId, scene }) => `
                    <button type="button" class="loc-backlink-chip" style="border-left-color:#f59e0b;" onclick="switchView('write'); wsSelectScene(${stepId}, ${scene.id}, true);">
                        <span class="badge">${stepId === 0 ? 'Vrac' : 'Ét. ' + stepId}</span>
                        <span>${escapeHtml(scene.heading || 'Scène')}</span>
                    </button>
                `).join('')}</div>`
            }
        `;
        area.appendChild(backlinksCard);
    };

    // Auto-détection douce des objets mentionnés dans les scènes lorsqu'un projet n'a pas encore de sc.itemIds
    function autoLinkSceneItemsFromText(st) {
        if (!st || !Array.isArray(st.items) || st.items.length === 0 || !st.scenes) return false;
        let changed = false;
        const itemMatchers = st.items.map(it => {
            const base = normName(String(it.name || '').split('(')[0].split('&')[0].trim());
            const alt = normName(String(it.name || '').replace(/^(l'|le |la |les |un |une |des )/i, '').split('(')[0].trim());
            const keys = [base, alt].filter(k => k && k.length >= 4);
            return { id: it.id, keys };
        });
        Object.keys(st.scenes).forEach(stepKey => {
            (st.scenes[stepKey] || []).forEach(sc => {
                if (Array.isArray(sc.itemIds)) return; // Respecte les choix explicites déjà enregistrés
                const hay = normName(`${sc.heading || ''} ${sc.synopsis || ''} ${sc.dialogue || ''}`);
                const found = [];
                itemMatchers.forEach(m => {
                    if (m.keys.some(k => hay.includes(k))) found.push(m.id);
                });
                sc.itemIds = found;
                changed = true;
            });
        });
        return changed;
    }

    const _v752PrevAutoLink = autoLinkImportedVisuals;
    autoLinkImportedVisuals = function(st) {
        let changed = _v752PrevAutoLink(st);
        if (autoLinkSceneItemsFromText(st)) changed = true;
        return changed;
    };

    // Enrichir autoGenerateScenePrompts avec les objets liés à la scène
    if (typeof autoGenerateScenePrompts === 'function') {
        const _v752PrevAutoGenScenePrompts = autoGenerateScenePrompts;
        autoGenerateScenePrompts = function(sceneId, langOverride = null) {
            _v752PrevAutoGenScenePrompts(sceneId, langOverride);
            const sc = (appState.scenes[appState.currentStepId] || []).find(s => s.id === sceneId);
            if (!sc || !Array.isArray(sc.itemIds) || sc.itemIds.length === 0) return;
            const itemNames = sc.itemIds
                .map(id => (appState.items || []).find(it => it.id === id))
                .filter(Boolean)
                .map(it => it.name.split('(')[0].trim());
            if (itemNames.length > 0 && sc.imagePrompt && !sc.imagePrompt.includes(itemNames[0])) {
                const lang = langOverride || getPromptLang();
                const prefix = lang === 'fr' ? `Objets clés visibles : ${itemNames.join(', ')}. ` : `Key props visible: ${itemNames.join(', ')}. `;
                sc.imagePrompt = prefix + sc.imagePrompt;
                saveData();
                renderScenes();
            }
        };
    }

    // Exécute la liaison auto au démarrage sur le projet déjà ouvert
    setTimeout(() => {
        if (typeof appState === 'object' && autoLinkSceneItemsFromText(appState)) {
            saveData();
            if (typeof renderWsInspector === 'function') renderWsInspector();
            if (typeof renderScenes === 'function') renderScenes();
            if (typeof renderItemEditor === 'function' && !document.getElementById('viewCharacters').classList.contains('hidden')) renderItemEditor();
        }
    }, 360);


