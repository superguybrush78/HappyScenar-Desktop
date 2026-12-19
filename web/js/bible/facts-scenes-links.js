// HappyScenar — bible/facts-scenes-links.js : liaison faits canoniques ↔ scènes (inspecteur, backlinks) (ex-08b §11)
    // =========================================================================
    // V75.3 : LIAISON FAITS CANONIQUES ↔ SCÈNES (INSPECTEUR, NORMAL & BACKLINKS)
    // =========================================================================
    function getScenesForFact(factId) {
        const matches = [];
        const checkList = (stepId, arr) => {
            (arr || []).forEach(sc => {
                if (Array.isArray(sc.factIds) && sc.factIds.includes(factId)) {
                    matches.push({ stepId, scene: sc });
                }
            });
        };
        checkList(0, appState.scenes[0]);
        HERO_STEPS.forEach(st => checkList(st.id, appState.scenes[st.id]));
        return matches;
    }

    function jumpToBibleFact(factId) {
        appState.selectedFactId = factId;
        switchView('characters');
        if (typeof setBibleSection === 'function') setBibleSection('facts');
        renderFactsSidebar();
        renderFactEditor();
    }

    function wsToggleInspFact(factId) {
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (!sc) return;
        if (!Array.isArray(sc.factIds)) sc.factIds = [];
        const idx = sc.factIds.indexOf(factId);
        if (idx >= 0) sc.factIds.splice(idx, 1);
        else sc.factIds.push(factId);
        saveData();
        renderWsInspector();
        if (wsSubView === 'corkboard') renderWsCorkboard();
        if (!document.getElementById('viewStructure').classList.contains('hidden')) renderScenes();
    }

    function toggleSceneFact(sceneId, factId) {
        const sc = (appState.scenes[appState.currentStepId] || []).find(s => s.id === sceneId);
        if (!sc) return;
        if (!Array.isArray(sc.factIds)) sc.factIds = [];
        const idx = sc.factIds.indexOf(factId);
        if (idx >= 0) sc.factIds.splice(idx, 1);
        else sc.factIds.push(factId);
        saveData();
        renderScenes();
    }

    function renderSceneFactsBarHtml(scene) {
        const facts = appState.canonFacts || [];
        if (facts.length === 0) return '';
        const pills = facts.map(f => {
            const sel = Array.isArray(scene.factIds) && scene.factIds.includes(f.id);
            const thumb = f.image || (typeof buildFactStudioCardSVG === 'function' ? buildFactStudioCardSVG(f.title, f.category || "Règle de l'univers", f.certainty || 'Canon établi') : '');
            return `<span class="char-pill ${sel ? 'selected' : ''}" style="font-size:0.78rem; ${sel ? 'border-color:#a855f7; background:rgba(168,85,247,0.22); color:#e9d5ff;' : ''}" onclick="toggleSceneFact(${scene.id}, ${f.id})" title="${escapeHtml(f.title)} (${escapeHtml(f.category || 'Règle')} • ${escapeHtml(f.certainty || 'Canon établi')})">
                ${thumb ? `<img src="${safeImageAttr(thumb)}" class="avatar-xs" style="border-radius:3px;">` : '📜'}
                ${escapeHtml(f.title.split('&')[0].trim().slice(0, 26))}
            </span>`;
        }).join('');
        return `<div class="scene-chars-bar" style="border-color:rgba(168,85,247,0.35); padding:6px 8px; margin-top:-4px;">
            <span style="font-size:0.74rem; color:#d8b4fe; font-weight:700; align-self:center; margin-right:2px;">📜 Faits :</span>
            ${pills}
        </div>`;
    }

    // Ajouter la section Backlinks (Scènes où le fait intervient) à la fin de renderFactEditor
    const _v753PrevRenderFactEditor = renderFactEditor;
    renderFactEditor = function() {
        _v753PrevRenderFactEditor();
        const f = getActiveCanonFact();
        const area = document.getElementById('factEditorArea');
        if (!f || !area) return;
        const linked = getScenesForFact(f.id);
        const backlinksCard = document.createElement('div');
        backlinksCard.className = 'card';
        backlinksCard.innerHTML = `
            <h4 style="color:#d8b4fe; margin-bottom:8px;">🎬 Scènes où ce fait canonique intervient (${linked.length})</h4>
            ${linked.length === 0
                ? `<div style="font-size:0.82rem; color:var(--text-muted); font-style:italic;">Aucune scène liée pour l'instant. Cochez ce fait dans l'Inspecteur (Mode Écriture) ou sur une carte de scène (Mode Normal).</div>`
                : `<div style="display:flex; flex-wrap:wrap; gap:7px;">${linked.map(({ stepId, scene }) => `
                    <button type="button" class="loc-backlink-chip" style="border-left-color:#a855f7;" onclick="switchView('write'); wsSelectScene(${stepId}, ${scene.id}, true);">
                        <span class="badge">${stepId === 0 ? 'Vrac' : 'Ét. ' + stepId}</span>
                        <span>${escapeHtml(scene.heading || 'Scène')}</span>
                    </button>
                `).join('')}</div>`
            }
        `;
        area.appendChild(backlinksCard);
    };

    // Auto-détection douce des faits canoniques évoqués dans les scènes si sc.factIds n'est pas encore défini
    function autoLinkSceneFactsFromText(st) {
        if (!st || !Array.isArray(st.canonFacts) || st.canonFacts.length === 0 || !st.scenes) return false;
        let changed = false;
        const stopWords = new Set(['dans', 'pour', 'avec', 'sans', 'plus', 'tout', 'tous', 'cette', 'leur', 'leurs', 'dont', 'mais', 'elle', 'nous', 'vous', 'sont', 'etre', 'fait', 'faits', 'regle', 'monde', 'univers', 'secret', 'pacte', 'chute', 'lignee', 'bataille', 'pouvoir', 'cache', 'sacree', 'lueur', 'bleue']);
        const factMatchers = st.canonFacts.map(f => {
            const rawTitle = normName(String(f.title || ''));
            const tokens = rawTitle
                .replace(/[^a-z0-9\s]/g, ' ')
                .split(/\s+/)
                .filter(w => w.length >= 5 && !stopWords.has(w));
            return { id: f.id, tokens };
        });
        Object.keys(st.scenes).forEach(stepKey => {
            (st.scenes[stepKey] || []).forEach(sc => {
                if (Array.isArray(sc.factIds)) return; // Respecte les choix explicites déjà enregistrés
                const hay = normName(`${sc.heading || ''} ${sc.synopsis || ''} ${sc.dialogue || ''} ${sc.conflict || ''}`);
                const found = [];
                factMatchers.forEach(m => {
                    if (m.tokens.length === 0) return;
                    const hits = m.tokens.filter(t => hay.includes(t)).length;
                    const threshold = m.tokens.length >= 3 ? 2 : 1;
                    if (hits >= threshold) found.push(m.id);
                });
                sc.factIds = found;
                changed = true;
            });
        });
        return changed;
    }

    const _v753PrevAutoLink = autoLinkImportedVisuals;
    autoLinkImportedVisuals = function(st) {
        let changed = _v753PrevAutoLink(st);
        if (autoLinkSceneFactsFromText(st)) changed = true;
        return changed;
    };

    // Exécute la liaison auto au démarrage sur le projet déjà ouvert
    setTimeout(() => {
        if (typeof appState === 'object' && autoLinkSceneFactsFromText(appState)) {
            saveData();
            if (typeof renderWsInspector === 'function') renderWsInspector();
            if (typeof renderScenes === 'function') renderScenes();
            if (typeof renderFactEditor === 'function' && !document.getElementById('viewCharacters').classList.contains('hidden')) renderFactEditor();
        }
    }, 390);

