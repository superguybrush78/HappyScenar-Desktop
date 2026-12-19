// HappyScenar — writing/corkboard-timeline.js : tableau de liège + frise visuelle Plottr (ex-07 §6)
    // ---------- SOUS-VUE 2 : TABLEAU DE LIÈGE (SCRIVENER / MILANOTE) ----------
    function setWsCorkFilter(f) {
        wsCorkFilter = f;
        ['all', '0', '1', '2', '3'].forEach(k => {
            const btn = document.getElementById('corkFilter_' + k);
            if (btn) btn.classList.toggle('active', k === f);
        });
        renderWsCorkboard();
    }

    function renderWsCorkboard() {
        const container = document.getElementById('wsCorkboardContent');
        if (!container) return;
        let steps;
        if (wsCorkFilter === '0') steps = [UNCLASSIFIED_STEP];
        else if (wsCorkFilter === 'all') steps = [UNCLASSIFIED_STEP, ...HERO_STEPS];
        else steps = HERO_STEPS.filter(s => String(s.act) === wsCorkFilter);
        const actColors = { 0: 'var(--ai-cyan)', 1: 'var(--act1)', 2: 'var(--act2)', 3: 'var(--act3)' };

        container.innerHTML = steps.map(st => {
            const list = appState.scenes[st.id] || [];
            const cardsHtml = list.length > 0 ? list.map(sc => {
                const chars = (sc.characterIds || []).map(id => appState.characters.find(c => c.id === id)).filter(Boolean);
                return `
                    <div class="ws-index-card ${sc.id === wsActiveSceneId ? 'active-card' : ''}"
                         style="border-top-color:${actColors[st.act]};"
                         draggable="true"
                         ondragstart="wsCorkDragStart(event, ${st.id}, ${sc.id})"
                         ondragend="this.classList.remove('dragging')"
                         onclick="wsSelectScene(${st.id}, ${sc.id}, false)">
                        ${((typeof getSceneEffectiveImage === 'function' ? getSceneEffectiveImage(sc) : sc.image) ? `<img class="ws-index-thumb" src="${safeImageAttr(typeof getSceneEffectiveImage === 'function' ? getSceneEffectiveImage(sc) : sc.image)}" alt="">` : '')}
                        <div class="ws-index-title">${escapeHtml(sc.heading || 'SCÈNE SANS TITRE')}</div>
                        <div class="ws-index-synopsis">${escapeHtml(sc.synopsis || sc.dialogue || 'Double-cliquez ou cliquez sur Écrire pour rédiger cette scène.')}</div>
                        <div class="ws-index-foot">
                            <div style="display:flex; gap:3px; align-items:center; flex-wrap:wrap;">
                                ${chars.slice(0, 4).map(c => c.image ? `<img src="${c.image}" class="avatar-xs" style="border-radius:50%; border:1px solid var(--accent);" title="${escapeHtml(c.name)}">` : `<span class="badge">${escapeHtml(c.name.slice(0, 6))}</span>`).join('')}
                                ${(sc.itemIds || []).map(iid => (appState.items || []).find(it => it.id === iid)).filter(Boolean).slice(0, 3).map(it => `<span class="badge" style="border:1px solid rgba(245,158,11,0.5); color:#fde68a; font-size:0.68rem;" title="${escapeHtml(it.name)}">🎒 ${escapeHtml(it.name.split('(')[0].trim().slice(0, 12))}</span>`).join('')}
                                ${(sc.factIds || []).map(fid => (appState.canonFacts || []).find(f => f.id === fid)).filter(Boolean).slice(0, 2).map(f => `<span class="badge" style="border:1px solid rgba(168,85,247,0.55); color:#e9d5ff; font-size:0.68rem;" title="${escapeHtml(f.title)}">📜 ${escapeHtml(f.title.split('&')[0].trim().slice(0, 14))}</span>`).join('')}
                                ${sc.durationSec ? `<span class="badge">⏱️ ${sc.durationSec}s</span>` : ''}
                                ${typeof renderSceneLinkPillHtml === 'function' ? renderSceneLinkPillHtml(st.id, sc) : ''}
                            </div>
                            <div style="display:flex; gap:5px; align-items:center;">
                                <select class="ws-cork-move-sel" onclick="event.stopPropagation()" onchange="event.stopPropagation(); wsMoveSceneToStep(${st.id}, ${sc.id}, parseInt(this.value,10))" title="Déplacer cette fiche vers une autre étape">
                                    <option value="0" ${st.id === 0 ? 'selected' : ''}>📥 Non cl.</option>
                                    ${HERO_STEPS.map(s => `<option value="${s.id}" ${s.id === st.id ? 'selected' : ''}>Ét.${s.id}</option>`).join('')}
                                </select>
                                <button type="button" class="btn-mini" onclick="event.stopPropagation(); wsSelectScene(${st.id}, ${sc.id}, true)">✍️ Écrire</button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('') : `<div style="font-size:0.78rem; color:var(--text-muted); font-style:italic; padding:8px 4px;">Déposez une fiche ici ou cliquez sur « + Scène ».</div>`;

            return `
                <div class="ws-cork-section"
                     ondragover="event.preventDefault(); this.classList.add('drag-over');"
                     ondragleave="this.classList.remove('drag-over');"
                     ondrop="wsCorkDropOnStep(event, ${st.id}, this)">
                    <div class="ws-cork-sec-head">
                        <strong style="color:${actColors[st.act]}; font-size:0.86rem;">${st.id === 0 ? st.title : st.id + '. ' + st.title.replace(/^\d+\.\s*/, '')} <span class="badge">${list.length}</span></strong>
                        <button type="button" class="btn-mini" onclick="wsAddSceneInStep(${st.id})">+ Scène</button>
                    </div>
                    <div class="ws-cork-grid">${cardsHtml}</div>
                </div>
            `;
        }).join('');
    }

    function wsCorkDragStart(e, fromStepId, sceneId) {
        wsDragCardPayload = { fromStepId, sceneId };
        e.currentTarget.classList.add('dragging');
        if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
    }

    function wsCorkDropOnStep(e, toStepId, el) {
        e.preventDefault();
        if (el) el.classList.remove('drag-over');
        if (!wsDragCardPayload) return;
        const { fromStepId, sceneId } = wsDragCardPayload;
        wsDragCardPayload = null;
        if (fromStepId === toStepId) return;
        const srcArr = appState.scenes[fromStepId] || [];
        const idx = srcArr.findIndex(s => s.id === sceneId);
        if (idx === -1) return;
        const [moved] = srcArr.splice(idx, 1);
        if (!appState.scenes[toStepId]) appState.scenes[toStepId] = [];
        appState.scenes[toStepId].push(moved);
        wsActiveStepId = toStepId;
        wsActiveSceneId = moved.id;
        saveData();
        renderWsBinder();
        renderWsCorkboard();
        renderWsInspector();
        showToast(toStepId === 0 ? '📥 Scène déplacée dans Non classé !' : `📌 Scène classée dans l'Étape ${toStepId} !`);
    }

    // ---------- SOUS-VUE 3 : FRISE VISUELLE (PLOTTR) ----------
    function renderWsTimeline() {
        const container = document.getElementById('wsTimelineContent');
        if (!container) return;
        const actColors = { 1: 'var(--act1)', 2: 'var(--act2)', 3: 'var(--act3)' };

        let thead = `<tr><th class="sticky-col">Fil / Personnage</th>` +
            HERO_STEPS.map(st => `<th style="border-top:3px solid ${actColors[st.act]};">${st.id}. ${st.short.replace(/^\d+\.\s*/, '')}</th>`).join('') +
            `</tr>`;

        // Row 1: Main plot (all scenes)
        let mainRow = `<tr><td class="sticky-col"><strong style="color:var(--accent); font-size:0.8rem;">🎬 Fil Principal</strong><div style="font-size:0.7rem; color:var(--text-muted);">Toutes les scènes</div></td>`;
        HERO_STEPS.forEach(st => {
            const list = appState.scenes[st.id] || [];
            mainRow += `<td class="ws-plottr-cell">
                ${list.map(sc => `<button type="button" class="ws-plottr-pill" style="border-left-color:${actColors[st.act]};" onclick="wsSelectScene(${st.id}, ${sc.id}, true)">${escapeHtml(sc.heading || 'Scène')}</button>`).join('')}
                <button type="button" class="ws-plottr-add" onclick="wsAddSceneInStep(${st.id})">+ Scène</button>
            </td>`;
        });
        mainRow += `</tr>`;

        // Rows per Character
        let charRows = appState.characters.map(ch => {
            let r = `<tr><td class="sticky-col">
                <div style="display:flex; align-items:center; gap:7px; cursor:pointer;" onclick="openWsCharPeek(${ch.id})" title="Voir la fiche rapide de ${escapeHtml(ch.name)}">
                    ${ch.image ? `<img src="${ch.image}" class="avatar-sm" style="width:28px; height:28px;">` : `<div class="avatar-placeholder" style="width:28px; height:28px;">👤</div>`}
                    <div style="min-width:0;">
                        <div style="font-size:0.78rem; font-weight:700; color:var(--text-main); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(ch.name)}</div>
                        <div style="font-size:0.68rem; color:var(--accent);">${escapeHtml(ch.archetype || '')}</div>
                    </div>
                </div>
            </td>`;
            HERO_STEPS.forEach(st => {
                const list = (appState.scenes[st.id] || []).filter(sc => (sc.characterIds || []).includes(ch.id));
                r += `<td class="ws-plottr-cell">
                    ${list.map(sc => `<button type="button" class="ws-plottr-pill" onclick="wsSelectScene(${st.id}, ${sc.id}, true)">${escapeHtml(sc.heading || 'Scène')}</button>`).join('')}
                    <button type="button" class="ws-plottr-add" onclick="wsAddSceneInStep(${st.id}, ${ch.id})" title="Ajouter une scène avec ${escapeHtml(ch.name)} à l'étape ${st.id}">+ ${escapeHtml(ch.name.split(' ')[0])}</button>
                </td>`;
            });
            r += `</tr>`;
            return r;
        }).join('');

        container.innerHTML = `<table class="ws-plottr-table"><thead>${thead}</thead><tbody>${mainRow}${charRows}</tbody></table>`;
    }

