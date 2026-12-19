// HappyScenar — writing/script-sheet.js : classeur Scrivener + feuille scénario Final Draft/WriterSolo (ex-07 §5)
    // ---------- VOLET GAUCHE : CLASSEUR SCRIVENER ----------
    function renderWsBinder() {
        const tree = document.getElementById('wsBinderTree');
        if (!tree) return;
        const q = (document.getElementById('wsBinderSearch')?.value || '').trim().toLowerCase();
        const acts = [
            { num: 1, title: 'Acte I — Le Départ', cls: 'act-1' },
            { num: 2, title: 'Acte II — L\'Initiation', cls: 'act-2' },
            { num: 3, title: 'Acte III — Le Retour', cls: 'act-3' }
        ];
        let out = '';
        // Bac à vrac : Scènes non classées (stepId = 0)
        const inboxScenes = (appState.scenes[0] || []).filter(sc => {
            if (!q) return true;
            return (sc.heading || '').toLowerCase().includes(q) || (sc.synopsis || '').toLowerCase().includes(q) || (sc.dialogue || '').toLowerCase().includes(q);
        });
        out += `
            <div class="ws-binder-inbox ${wsActiveStepId === 0 ? 'active-step' : ''}" ondragover="event.preventDefault(); this.classList.add('drag-over');" ondragleave="this.classList.remove('drag-over');" ondrop="wsBinderDropOnStep(event, 0, this)">
                <div class="ws-binder-step-row" onclick="wsActiveStepId=0; renderWsBinder();">
                    <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">📥 Non classé (Vrac)</span>
                    <div style="display:flex; align-items:center; gap:4px;">
                        <span style="font-size:0.68rem; color:#67e8f9;">${(appState.scenes[0] || []).length}</span>
                        <button type="button" class="ws-binder-add-btn" onclick="event.stopPropagation(); wsAddSceneInStep(0);" title="Ajouter une scène en vrac (Non classée)">+</button>
                    </div>
                </div>
                ${inboxScenes.length > 0 ? `<div class="ws-binder-scenes">${inboxScenes.map((sc, i) => `
                    <div class="ws-binder-scene ${sc.id === wsActiveSceneId ? 'active' : ''}" onclick="wsSelectScene(0, ${sc.id}, true)">
                        <span class="ws-binder-scene-title">${i + 1}. ${escapeHtml(sc.heading || 'Scène en vrac')}</span>
                        ${sc.image ? '<span title="Visuel attaché">🖼️</span>' : ''}
                    </div>
                `).join('')}</div>` : `<div style="font-size:0.69rem; color:var(--text-muted); padding:2px 8px 4px 8px; font-style:italic;">Scènes extraites de la Feuille Blanche</div>`}
            </div>
        `;
        acts.forEach(a => {
            out += `<div class="ws-binder-act ${a.cls}">${a.title}</div>`;
            HERO_STEPS.filter(s => s.act === a.num).forEach(st => {
                const scenes = (appState.scenes[st.id] || []).filter(sc => {
                    if (!q) return true;
                    return (sc.heading || '').toLowerCase().includes(q) || (sc.synopsis || '').toLowerCase().includes(q) || (sc.dialogue || '').toLowerCase().includes(q);
                });
                const isActiveStep = st.id === wsActiveStepId;
                out += `
                    <div class="ws-binder-step ${isActiveStep ? 'active-step' : ''}" data-step-id="${st.id}" ondragover="event.preventDefault(); this.classList.add('drag-over');" ondragleave="this.classList.remove('drag-over');" ondrop="wsBinderDropOnStep(event, ${st.id}, this)">
                        <div class="ws-binder-step-row" onclick="wsActiveStepId=${st.id}; appState.currentStepId=${st.id}; renderWsBinder();">
                            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${st.id}. ${st.title.replace(/^\d+\.\s*/, '')}</span>
                            <div style="display:flex; align-items:center; gap:4px;">
                                <span style="font-size:0.68rem; color:var(--text-muted);">${(appState.scenes[st.id] || []).length}</span>
                                <button type="button" class="ws-binder-add-btn" onclick="event.stopPropagation(); wsAddSceneInStep(${st.id});" title="Ajouter une scène dans l'étape ${st.id}">+</button>
                            </div>
                        </div>
                        ${scenes.length > 0 ? `<div class="ws-binder-scenes">${scenes.map((sc, i) => `
                            <div class="ws-binder-scene ${sc.id === wsActiveSceneId ? 'active' : ''}" onclick="wsSelectScene(${st.id}, ${sc.id}, false)">
                                <span class="ws-binder-scene-title">${i + 1}. ${escapeHtml(sc.heading || 'Scène sans titre')}</span>
                                ${sc.image ? '<span title="Visuel attaché">🖼️</span>' : ''}
                            </div>
                        `).join('')}</div>` : ''}
                    </div>
                `;
            });
        });
        tree.innerHTML = out;
    }

    // ---------- SOUS-VUE 1 : FEUILLE SCÉNARIO FINAL DRAFT / WRITERSOLO ----------
    function wsSceneToBlocks(sc) {
        // Ordre exact des blocs : conservé tant que synopsis/dialogue n'ont pas été modifiés ailleurs (Studio Dialogue, import…)
        if (Array.isArray(sc.wsBlocks) && sc.wsBlocks.length > 0 && sc.wsSig === wsSceneSig(sc)) {
            const copy = sc.wsBlocks.map(b => ({ type: b.type, text: b.text }));
            if (copy[0] && copy[0].type === 'heading' && sc.heading) copy[0].text = sc.heading;
            return copy;
        }
        const blocks = [];
        blocks.push({ type: 'heading', text: sc.heading || 'INT. LIEU - JOUR' });
        const synLines = (sc.synopsis || '').split('\n').map(l => l.trim()).filter(Boolean);
        if (synLines.length > 0) {
            synLines.forEach(line => blocks.push({ type: 'action', text: line }));
        } else if (!(sc.dialogue || '').trim()) {
            blocks.push({ type: 'action', text: '' });
        }

        const dlgLines = (sc.dialogue || '').split('\n').map(l => l.trim()).filter(Boolean);
        dlgLines.forEach(line => {
            if (line.startsWith('(') && line.endsWith(')')) {
                blocks.push({ type: 'action', text: line });
                return;
            }
            const m = line.match(/^([^:]{1,45}?)\s*(?:\(([^)]+)\))?\s*:\s*(.*)$/);
            if (m) {
                const spk = m[1].replace(/^@/, '').trim();
                const dir = (m[2] || '').trim();
                const speech = (m[3] || '').trim();
                blocks.push({ type: 'character', text: spk });
                if (dir) blocks.push({ type: 'parenthetical', text: `(${dir})` });
                blocks.push({ type: 'dialogue', text: speech });
            } else {
                blocks.push({ type: 'dialogue', text: line });
            }
        });
        return blocks;
    }

    function wsSceneSig(sc) { return (sc.synopsis || '') + '\u0001' + (sc.dialogue || ''); }

    function wsCommitBlocksToActiveScene(doSave = true) {
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (!sc) return;

        let heading = sc.heading || 'INT. LIEU - JOUR';
        const actionParts = [];
        const dlgLines = [];
        const mentionedCharIds = new Set(sc.characterIds || []);

        let i = 0;
        while (i < wsCurrentBlocks.length) {
            const b = wsCurrentBlocks[i];
            const txt = (b.text || '').trim();
            if (b.type === 'heading') {
                if (txt) heading = txt.toUpperCase();
                i++;
            } else if (b.type === 'action') {
                if (txt) actionParts.push(txt);
                i++;
            } else if (b.type === 'character') {
                const spk = txt.replace(/^@/, '').trim();
                let dir = '';
                const speeches = [];
                let j = i + 1;
                while (j < wsCurrentBlocks.length && (wsCurrentBlocks[j].type === 'parenthetical' || wsCurrentBlocks[j].type === 'dialogue')) {
                    const sub = (wsCurrentBlocks[j].text || '').trim();
                    if (wsCurrentBlocks[j].type === 'parenthetical' && sub) {
                        dir = sub.replace(/^\(/, '').replace(/\)$/, '').trim();
                    } else if (wsCurrentBlocks[j].type === 'dialogue' && sub) {
                        speeches.push(sub);
                    }
                    j++;
                }
                if (spk) {
                    const ch = wsFindOrCreateCharacterByName(spk);
                    if (ch) mentionedCharIds.add(ch.id);
                    const prefix = dir ? `${spk} (${dir})` : spk;
                    if (speeches.length > 0) {
                        dlgLines.push(`${prefix} : ${speeches.join(' ')}`);
                    } else {
                        dlgLines.push(`${prefix} : `);
                    }
                }
                i = j;
            } else if (b.type === 'parenthetical') {
                if (txt) dlgLines.push(txt.startsWith('(') ? txt : `(${txt})`);
                i++;
            } else if (b.type === 'dialogue') {
                if (txt) dlgLines.push(txt);
                i++;
            } else {
                i++;
            }
        }

        sc.heading = heading;
        sc.synopsis = actionParts.join('\n');
        sc.dialogue = dlgLines.join('\n');
        sc.characterIds = Array.from(mentionedCharIds);
        sc.wsBlocks = wsCurrentBlocks.map(b => ({ type: b.type, text: b.text }));
        sc.wsSig = wsSceneSig(sc);

        updateWsLiveStats();
        if (doSave) saveData();
    }

    function wsFindOrCreateCharacterByName(rawName) {
        const clean = (rawName || '').trim();
        if (!clean || clean.length < 2) return null;
        const lower = clean.toLowerCase();
        let ch = appState.characters.find(c => c.name.toLowerCase() === lower || c.name.toLowerCase().startsWith(lower + ' '));
        if (!ch) {
            // Auto-create only when name looks intentional (>= 3 chars and user finished typing)
            return null;
        }
        return ch;
    }

    function renderWsScriptSheet() {
        const page = document.getElementById('wsScriptPage');
        if (!page) return;
        wsEnsureValidSelection();

        // Render quick character strip in toolbar
        const qStrip = document.getElementById('wsQuickCharStrip');
        if (qStrip) {
            qStrip.innerHTML = appState.characters.slice(0, 6).map(c =>
                `<button type="button" class="dlg-quick-chip" onclick="wsInsertCharacterBlock('${escapeHtml(c.name).replace(/'/g, "\\'")}')" title="Insérer une réplique de ${escapeHtml(c.name)}">👤 ${escapeHtml(c.name.split(' ')[0])}</button>`
            ).join('');
        }

        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        const wsViewScriptEl = document.getElementById('wsViewScript');
        if (wsViewScriptEl) wsViewScriptEl.classList.toggle('ws-no-scene', !sc);
        if (!sc) {
            wsCurrentBlocks = [];
            page.innerHTML = `
                <div class="ws-empty-state" style="text-align:center; padding:64px 24px; color:var(--text-muted);">
                    <div style="font-size:2.4rem; margin-bottom:12px;">🎬</div>
                    <h3 style="color:var(--text-main); font-size:1.12rem; font-weight:700; margin-bottom:6px; letter-spacing:-0.015em;">Aucune scène sélectionnée</h3>
                    <p style="font-size:0.86rem; margin-bottom:20px; max-width:380px; margin-left:auto; margin-right:auto; line-height:1.5;">Créez votre première scène ou choisissez-en une dans le panneau <strong>Plan &amp; Scènes</strong> à gauche.</p>
                    <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
                        <button type="button" class="btn" onclick="wsAddSceneInStep(appState.currentStepId || 1)">+ Créer la Scène 1</button>
                        <button type="button" class="btn btn-secondary" onclick="openSceneStudioModal(appState.currentStepId || 1)">✨ Depuis un modèle (12 types)</button>
                    </div>
                </div>
            `;
            return;
        }

        wsCurrentBlocks = wsSceneToBlocks(sc);
        const flat = wsGetAllScenesFlat();
        const curPos = flat.findIndex(x => x.step.id === wsActiveStepId && x.scene.id === wsActiveSceneId);
        const prevItem = curPos > 0 ? flat[curPos - 1] : null;
        const nextItem = (curPos >= 0 && curPos < flat.length - 1) ? flat[curPos + 1] : null;
        const stepObj = wsGetStepMeta(wsActiveStepId);
        const stepLabelHtml = stepObj.id === 0
            ? `<strong style="color:#67e8f9;">📥 Non classé</strong> — Brouillon`
            : `<strong style="color:var(--accent);">Étape ${stepObj.id}</strong> — ${stepObj.title.replace(/^\d+\.\s*/, '')}`;
        const reclassOpts = `<option value="0" ${wsActiveStepId === 0 ? 'selected' : ''}>📥 Non classé</option>` +
            HERO_STEPS.map(s => `<option value="${s.id}" ${wsActiveStepId === s.id ? 'selected' : ''}>${s.id}. ${s.title.replace(/^\d+\.\s*/, '')}</option>`).join('');

        let htmlOut = `
            <div class="ws-page-scene-nav">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <span>${stepLabelHtml}</span>
                    <span style="color:var(--text-muted);">(Scène ${curPos + 1} / ${flat.length})</span>
                    <select class="ws-reclassify-select" onchange="wsMoveActiveSceneToStep(parseInt(this.value, 10))" title="Classer ou déplacer cette scène vers une étape">${reclassOpts}</select>
                </div>
                <div style="display:flex; gap:5px; flex-wrap:wrap;">
                    ${typeof renderWsVariantControlHtml === 'function' ? renderWsVariantControlHtml(sc) : ''}
                    <button type="button" class="btn-mini" style="border-color:var(--accent); color:#fde68a;" onclick="openWhatIfForActiveScene()" title="Débloqueur Et si…? &amp; Conflit à Deux basés sur votre Bible">⚡ Et si…?</button>
                    <button type="button" class="btn-mini" ${prevItem ? `onclick="wsSelectScene(${prevItem.step.id}, ${prevItem.scene.id}, true)"` : 'disabled style="opacity:0.4;"'}>◀ Préc.</button>
                    <button type="button" class="btn-mini" ${nextItem ? `onclick="wsSelectScene(${nextItem.step.id}, ${nextItem.scene.id}, true)"` : 'disabled style="opacity:0.4;"'}>Suiv. ▶</button>
                    <button type="button" class="btn-mini" style="border-color:var(--accent); color:#fde68a;" onclick="wsAddSceneInStep(${wsActiveStepId})">+ Nouvelle scène</button>
                </div>
            </div>
            <div id="wsBlocksContainer"></div>
            <div class="ws-fd-add-bar">
                <span style="font-size:0.74rem; color:var(--text-muted);">Ajouter :</span>
                <button type="button" class="btn-mini" onclick="wsAppendBlock('action')">+ Action</button>
                <button type="button" class="btn-mini" onclick="wsAppendBlock('character')">+ Personnage</button>
                <button type="button" class="btn-mini" onclick="wsAppendBlock('parenthetical')">+ (Didascalie)</button>
                <button type="button" class="btn-mini" onclick="wsAppendBlock('dialogue')">+ Dialogue</button>
            </div>
        `;
        page.innerHTML = htmlOut;
        wsRenderBlocksDOM();
    }

    function wsBlockPlaceholder(type) {
        if (type === 'heading') return 'INT. LIEU - JOUR';
        if (type === 'action') return 'Décrivez ce que l\'on voit et entend à l\'écran...';
        if (type === 'character') return 'NOM DU PERSONNAGE';
        if (type === 'parenthetical') return '(hésitant, à voix basse)';
        return 'Réplique du personnage...';
    }

    function wsBlockIcon(type) {
        if (type === 'heading') return '🎬 Lieu';
        if (type === 'action') return '¶ Action';
        if (type === 'character') return '👤 Perso';
        if (type === 'parenthetical') return '🎭 Ton';
        return '💬 Réplique';
    }

    function wsRenderBlocksDOM(focusIdx = null, caretAtEnd = true) {
        const container = document.getElementById('wsBlocksContainer');
        if (!container) return;
        container.innerHTML = wsCurrentBlocks.map((b, idx) => {
            const matchedChar = b.type === 'character' ? wsFindOrCreateCharacterByName(b.text) : null;
            const charAvatarHtml = (b.type === 'character' && matchedChar && typeof safeImageSrc === 'function' && safeImageSrc(matchedChar.image))
                ? `<img src="${safeImageAttr(matchedChar.image)}" alt="${escapeHtml(matchedChar.name)}" class="ws-fd-char-avatar" style="cursor:pointer;" onclick="openWsCharPeek(${matchedChar.id})" title="Cliquer pour ouvrir la fiche de ${escapeHtml(matchedChar.name)}">`
                : '';
            return `
                <div class="ws-fd-row type-${b.type}" data-bidx="${idx}">
                    <span class="ws-fd-gutter" onclick="wsCycleBlockType(${idx})" title="Changer le type de bloc : Action (¶) → Personnage → (Didascalie) → Dialogue (ou touche Tab)">${wsBlockIcon(b.type)}</span>
                    <span class="ws-fd-avatar-slot">${charAvatarHtml}</span>
                    <textarea class="ws-fd-input" rows="1" data-bidx="${idx}" placeholder="${wsBlockPlaceholder(b.type)}"
                        onfocus="wsOnBlockFocus(${idx})"
                        oninput="wsOnBlockInput(${idx}, this)"
                        onkeydown="wsOnBlockKeydown(event, ${idx})">${escapeHtml(b.text || '')}</textarea>
                    <span class="ws-fd-link-slot">${matchedChar ? `<button type="button" class="ws-fd-char-link" onclick="openWsCharPeek(${matchedChar.id})" title="Voir la fiche rapide de ${escapeHtml(matchedChar.name)} (Obsidian)">Fiche</button>` : ''}</span>
                </div>
            `;
        }).join('');

        container.querySelectorAll('.ws-fd-input').forEach(ta => wsAutoResizeTa(ta));
        if (focusIdx !== null && focusIdx >= 0 && focusIdx < wsCurrentBlocks.length) {
            const ta = container.querySelector(`.ws-fd-input[data-bidx="${focusIdx}"]`);
            if (ta) {
                ta.focus();
                if (caretAtEnd) {
                    const len = ta.value.length;
                    ta.setSelectionRange(len, len);
                }
            }
        }
        wsHighlightBlockToolbar();
    }

    function wsAutoResizeTa(ta) {
        if (!ta) return;
        ta.style.height = 'auto';
        ta.style.height = Math.max(30, ta.scrollHeight) + 'px';
    }

    function wsOnBlockFocus(idx) {
        wsFocusedBlockIdx = idx;
        wsHighlightBlockToolbar();
    }

    function wsHighlightBlockToolbar() {
        const cur = wsCurrentBlocks[wsFocusedBlockIdx];
        ['heading', 'action', 'character', 'parenthetical', 'dialogue'].forEach(t => {
            const btn = document.getElementById('wsBlkBtn_' + t);
            if (btn) btn.classList.toggle('active', cur && cur.type === t);
        });
    }

    function wsSetFocusedBlockType(newType) {
        if (!wsActiveSceneId) { wsAddSceneInStep(appState.currentStepId || 1); return; }
        if (!wsCurrentBlocks[wsFocusedBlockIdx]) {
            wsAppendBlock(newType);
            return;
        }
        if (wsFocusedBlockIdx === 0 && newType !== 'heading') {
            wsCurrentBlocks.splice(1, 0, { type: newType, text: '' });
            wsFocusedBlockIdx = 1;
            wsCommitBlocksToActiveScene(true);
            wsRenderBlocksDOM(1, true);
            return;
        }
        wsCurrentBlocks[wsFocusedBlockIdx].type = newType;
        if (newType === 'parenthetical' && wsCurrentBlocks[wsFocusedBlockIdx].text && !wsCurrentBlocks[wsFocusedBlockIdx].text.startsWith('(')) {
            wsCurrentBlocks[wsFocusedBlockIdx].text = `(${wsCurrentBlocks[wsFocusedBlockIdx].text})`;
        }
        wsCommitBlocksToActiveScene(true);
        wsRenderBlocksDOM(wsFocusedBlockIdx, true);
    }

    function wsCycleBlockType(idx) {
        if (idx === 0) return;
        const order = ['action', 'character', 'parenthetical', 'dialogue'];
        const cur = wsCurrentBlocks[idx]?.type || 'action';
        const next = order[(order.indexOf(cur) + 1) % order.length];
        wsCurrentBlocks[idx].type = next;
        wsFocusedBlockIdx = idx;
        wsCommitBlocksToActiveScene(true);
        wsRenderBlocksDOM(idx, true);
    }

    function wsAppendBlock(type, presetText = '') {
        if (!wsActiveSceneId) return;
        wsCurrentBlocks.push({ type, text: presetText });
        const newIdx = wsCurrentBlocks.length - 1;
        wsFocusedBlockIdx = newIdx;
        wsCommitBlocksToActiveScene(true);
        wsRenderBlocksDOM(newIdx, true);
    }

    function wsInsertCharacterBlock(charName) {
        if (!wsActiveSceneId) { wsAddSceneInStep(appState.currentStepId || 1); }
        wsCurrentBlocks.push({ type: 'character', text: charName });
        wsCurrentBlocks.push({ type: 'dialogue', text: '' });
        const dlgIdx = wsCurrentBlocks.length - 1;
        wsFocusedBlockIdx = dlgIdx;
        wsCommitBlocksToActiveScene(true);
        wsRenderBlocksDOM(dlgIdx, true);
    }

    function wsOnBlockInput(idx, ta) {
        if (!wsCurrentBlocks[idx]) return;
        wsCurrentBlocks[idx].text = ta.value;
        wsAutoResizeTa(ta);
        if (wsCurrentBlocks[idx].type === 'character') {
            const row = ta.closest('.ws-fd-row');
            if (row) {
                const matchedChar = wsFindOrCreateCharacterByName(ta.value);
                const avSlot = row.querySelector('.ws-fd-avatar-slot');
                const lkSlot = row.querySelector('.ws-fd-link-slot');
                if (avSlot) avSlot.innerHTML = (matchedChar && typeof safeImageSrc === 'function' && safeImageSrc(matchedChar.image)) ? `<img src="${safeImageAttr(matchedChar.image)}" alt="${escapeHtml(matchedChar.name)}" class="ws-fd-char-avatar">` : '';
                if (lkSlot) lkSlot.innerHTML = matchedChar ? `<button type="button" class="ws-fd-char-link" onclick="openWsCharPeek(${matchedChar.id})" title="Voir la fiche rapide de ${escapeHtml(matchedChar.name)} (Obsidian)">Fiche</button>` : '';
            }
        }
        wsCommitBlocksToActiveScene(true);
        if (idx === 0) renderWsBinder();
        wsCheckBlockAutocomplete(idx, ta);
    }

    function wsOnBlockKeydown(e, idx) {
        const menu = document.getElementById('zenAutocompleteMenu');
        const menuOpen = menu && !menu.classList.contains('hidden');
        if (menuOpen) {
            if (e.key === 'ArrowDown') { e.preventDefault(); wsAcSelected = (wsAcSelected + 1) % wsAcItems.length; wsRenderAcMenu(); return; }
            if (e.key === 'ArrowUp') { e.preventDefault(); wsAcSelected = (wsAcSelected - 1 + wsAcItems.length) % wsAcItems.length; wsRenderAcMenu(); return; }
            if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); wsApplyAcItem(wsAcSelected); return; }
            if (e.key === 'Escape') { e.preventDefault(); wsCloseAcMenu(); return; }
        }

        if (e.key === 'Tab') {
            e.preventDefault();
            wsCycleBlockType(idx);
            return;
        }
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            const cur = wsCurrentBlocks[idx];
            if (!cur) return;
            // Enter on empty dialogue/character/parenthetical -> convert to action
            if (idx > 0 && !(cur.text || '').trim() && cur.type !== 'action') {
                cur.type = 'action';
                wsCommitBlocksToActiveScene(true);
                wsRenderBlocksDOM(idx, true);
                return;
            }
            let nextType = 'action';
            if (cur.type === 'heading') nextType = 'action';
            else if (cur.type === 'character') nextType = 'dialogue';
            else if (cur.type === 'parenthetical') nextType = 'dialogue';
            else if (cur.type === 'dialogue') nextType = 'character';
            else nextType = 'action';

            wsCurrentBlocks.splice(idx + 1, 0, { type: nextType, text: '' });
            wsFocusedBlockIdx = idx + 1;
            wsCommitBlocksToActiveScene(true);
            wsRenderBlocksDOM(idx + 1, true);
            return;
        }
        if (e.key === 'Backspace' && idx > 0 && !(wsCurrentBlocks[idx].text || '')) {
            e.preventDefault();
            wsCurrentBlocks.splice(idx, 1);
            wsFocusedBlockIdx = idx - 1;
            wsCommitBlocksToActiveScene(true);
            wsRenderBlocksDOM(idx - 1, true);
            return;
        }
        if (e.key === 'ArrowUp' && idx > 0 && e.target.selectionStart === 0) {
            e.preventDefault();
            wsFocusedBlockIdx = idx - 1;
            const prevTa = document.querySelector(`#wsBlocksContainer .ws-fd-input[data-bidx="${idx - 1}"]`);
            if (prevTa) prevTa.focus();
            return;
        }
        if (e.key === 'ArrowDown' && idx < wsCurrentBlocks.length - 1 && e.target.selectionStart === e.target.value.length) {
            e.preventDefault();
            wsFocusedBlockIdx = idx + 1;
            const nextTa = document.querySelector(`#wsBlocksContainer .ws-fd-input[data-bidx="${idx + 1}"]`);
            if (nextTa) nextTa.focus();
        }
    }

    function wsCheckBlockAutocomplete(idx, ta) {
        const b = wsCurrentBlocks[idx];
        if (!b || (b.type !== 'character' && b.type !== 'heading')) { wsCloseAcMenu(); return; }
        const val = (ta.value || '').trim().toLowerCase();
        if (b.type === 'character') {
            wsAcItems = appState.characters
                .filter(c => !val || c.name.toLowerCase().includes(val))
                .slice(0, 7)
                .map(c => ({ label: c.name, sub: c.archetype || 'Personnage', value: c.name, avatar: c.image || '' }));
        } else {
            const presets = ['INT. ', 'EXT. ', 'INT./EXT. '];
            if (val.length > 5) { wsCloseAcMenu(); return; }
            wsAcItems = presets.filter(p => !val || p.toLowerCase().startsWith(val)).map(p => ({ label: p + 'LIEU - JOUR', sub: 'Lieu', value: p }));
        }
        if (wsAcItems.length === 0 || (wsAcItems.length === 1 && wsAcItems[0].value.toLowerCase() === val)) {
            wsCloseAcMenu();
            return;
        }
        wsAcBlockIdx = idx;
        wsAcSelected = 0;
        const rect = ta.getBoundingClientRect();
        const menu = document.getElementById('zenAutocompleteMenu');
        if (!menu) return;
        menu.style.left = Math.min(rect.left, window.innerWidth - 260) + 'px';
        menu.style.top = Math.min(rect.bottom + 4, window.innerHeight - 240) + 'px';
        menu.classList.remove('hidden');
        wsRenderAcMenu();
    }

    function wsRenderAcMenu() {
        const menu = document.getElementById('zenAutocompleteMenu');
        if (!menu) return;
        menu.innerHTML = wsAcItems.map((it, i) => `
            <div class="zen-ac-item ${i === wsAcSelected ? 'active' : ''}" onmousedown="event.preventDefault(); wsApplyAcItem(${i});">
                <div class="zen-ac-left">
                    ${it.avatar ? `<img src="${it.avatar}" class="avatar-xs" style="border-radius:50%;">` : ''}
                    <span class="zen-ac-label">${escapeHtml(it.label)}</span>
                </div>
                <span class="zen-ac-sub">${escapeHtml(it.sub)}</span>
            </div>
        `).join('');
    }

    function wsApplyAcItem(i) {
        const item = wsAcItems[i];
        if (!item || wsAcBlockIdx < 0 || !wsCurrentBlocks[wsAcBlockIdx]) { wsCloseAcMenu(); return; }
        wsCurrentBlocks[wsAcBlockIdx].text = item.value;
        wsCloseAcMenu();
        wsCommitBlocksToActiveScene(true);
        wsRenderBlocksDOM(wsAcBlockIdx, true);
    }

    function wsCloseAcMenu() {
        const menu = document.getElementById('zenAutocompleteMenu');
        if (menu) menu.classList.add('hidden');
        wsAcItems = [];
        wsAcBlockIdx = -1;
    }

