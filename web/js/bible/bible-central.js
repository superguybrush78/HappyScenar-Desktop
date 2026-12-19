// HappyScenar — bible/bible-central.js : Bible centrale (objets & artefacts, faits canoniques) & confiance propositions IA (ex-08a §6)
    // =========================================================================
    // V71.1 : BIBLE CENTRALE (OBJETS & FAITS CANONIQUES) + CONFIANCE PROPOSITIONS IA
    // =========================================================================

    // ---------- 1. EXTENSIONS DE LA BIBLE CENTRALE (4 ONGLETS) ----------
    setBibleSection = function(section) {
        const valid = ['characters', 'locations', 'items', 'facts'];
        bibleActiveSection = valid.includes(section) ? section : 'characters';
        const map = {
            characters: { tab: 'bibleTab_chars', side: 'bibleCharsSidebarControls', main: 'bibleCharsMainPane' },
            locations:  { tab: 'bibleTab_locs',  side: 'bibleLocsSidebarControls',  main: 'bibleLocsMainPane' },
            items:      { tab: 'bibleTab_items', side: 'bibleItemsSidebarControls', main: 'bibleItemsMainPane' },
            facts:      { tab: 'bibleTab_facts', side: 'bibleFactsSidebarControls', main: 'bibleFactsMainPane' }
        };
        valid.forEach(k => {
            const active = (k === bibleActiveSection);
            document.getElementById(map[k].tab)?.classList.toggle('active', active);
            document.getElementById(map[k].side)?.classList.toggle('hidden', !active);
            document.getElementById(map[k].main)?.classList.toggle('hidden', !active);
        });
        if (bibleActiveSection === 'characters') { renderCharactersSidebar(); renderCharacterEditor(); }
        else if (bibleActiveSection === 'locations') { renderLocationsSidebar(); renderLocationEditor(); }
        else if (bibleActiveSection === 'items') { renderItemsSidebar(); renderItemEditor(); }
        else if (bibleActiveSection === 'facts') { renderFactsSidebar(); renderFactEditor(); }
    };

    // --- OBJETS & ARTEFACTS ---
    function createNewItem(preset = null) {
        if (!Array.isArray(appState.items)) appState.items = [];
        const it = {
            id: createUID(),
            name: (preset && preset.name) || `Objet ${appState.items.length + 1}`,
            category: (preset && preset.category) || "Artefact / MacGuffin",
            status: (preset && preset.status) || "Intact",
            ownerCharId: (preset && preset.ownerCharId) || null,
            originLocId: (preset && preset.originLocId) || null,
            significance: (preset && preset.significance) || "",
            description: (preset && preset.description) || "",
            image: (preset && preset.image) || "",
            imagePrompt: (preset && preset.imagePrompt) || "",
            videoPrompt: (preset && preset.videoPrompt) || ""
        };
        appState.items.push(it);
        appState.selectedItemId = it.id;
        saveData();
        renderItemsSidebar();
        renderItemEditor();
        showToast(`🎒 Objet « ${it.name} » créé !`);
        return it;
    }

    function selectItem(id) {
        appState.selectedItemId = id;
        renderItemsSidebar();
        renderItemEditor();
    }

    function getActiveItem() {
        if (!Array.isArray(appState.items) || appState.items.length === 0) return null;
        let it = appState.items.find(x => x.id === appState.selectedItemId);
        if (!it) { it = appState.items[0]; appState.selectedItemId = it.id; }
        return it;
    }

    function updateItemField(field, value) {
        const it = getActiveItem();
        if (!it) return;
        it[field] = value;
        saveData();
        renderItemsSidebar();
    }

    function deleteActiveItem() {
        const it = getActiveItem();
        if (!it) return;
        if (!confirm(`Supprimer l'objet « ${it.name} » de la Bible ?`)) return;
        appState.items = (appState.items || []).filter(x => x.id !== it.id);
        Object.keys(appState.scenes || {}).forEach(k => {
            (appState.scenes[k] || []).forEach(sc => {
                if (Array.isArray(sc.itemIds)) sc.itemIds = sc.itemIds.filter(id => id !== it.id);
            });
        });
        appState.selectedItemId = appState.items[0] ? appState.items[0].id : null;
        saveData();
        renderItemsSidebar();
        renderItemEditor();
        showToast("🗑️ Objet supprimé.");
    }

    function renderItemsSidebar() {
        const el = document.getElementById('itemsSidebarList');
        if (!el) return;
        const list = appState.items || [];
        if (list.length === 0) {
            el.innerHTML = `<div style="font-size:0.8rem; color:var(--text-muted); padding:8px 4px; font-style:italic;">Aucun objet clé catalogué (artefact, indice, arme, talisman…).</div>`;
            return;
        }
        el.innerHTML = list.map(it => `
            <div class="list-item ${it.id === appState.selectedItemId ? 'active' : ''}" onclick="selectItem(${it.id})">
                <div style="min-width:0;">
                    <div style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">🎒 ${escapeHtml(it.name)}</div>
                    <span class="char-archetype-tag" style="color:#fbbf24;">${escapeHtml(it.category)} • ${escapeHtml(it.status)}</span>
                </div>
            </div>
        `).join('');
    }

    function renderItemEditor() {
        const area = document.getElementById('itemEditorArea');
        if (!area) return;
        const it = getActiveItem();
        if (!it) {
            area.innerHTML = `
                <div class="card" style="text-align:center; padding:40px 20px;">
                    <div style="font-size:2.3rem; margin-bottom:8px;">🎒</div>
                    <h3 style="color:#fbbf24; margin-bottom:8px;">Aucun Objet / Artefact catalogué</h3>
                    <p style="font-size:0.85rem; color:var(--text-muted); max-width:500px; margin:0 auto 16px auto; line-height:1.5;">
                        Suivez vos objets narratifs clés (clé, lettre, arme, artefact, talisman), leur porteur actuel et leur rôle dans l'intrigue.
                    </p>
                    <button type="button" class="btn" style="background:#f59e0b; color:#121417;" onclick="createNewItem()">+ Créer un premier objet</button>
                </div>`;
            return;
        }
        const cats = ["Artefact / MacGuffin", "Indice / Document", "Arme / Outil", "Souvenir / Symbole", "Technologie", "Autre"];
        const statuses = ["Intact", "Caché", "Perdu", "Volé", "Détruit"];
        area.innerHTML = `
            <div class="card">
                <div class="grid-2">
                    <div class="form-group">
                        <label>Nom de l'objet</label>
                        <input type="text" value="${escapeHtml(it.name)}" oninput="updateItemField('name', this.value)">
                    </div>
                    <div class="form-group">
                        <label>Catégorie</label>
                        <select onchange="updateItemField('category', this.value)">
                            ${cats.map(c => `<option value="${c}" ${it.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Statut narratif</label>
                        <select onchange="updateItemField('status', this.value)">
                            ${statuses.map(s => `<option value="${s}" ${it.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>👤 Porteur actuel</label>
                        <select onchange="updateItemField('ownerCharId', this.value ? Number(this.value) : null)">
                            <option value="">— Aucun / Non attribué —</option>
                            ${(appState.characters || []).map(c => `<option value="${c.id}" ${it.ownerCharId === c.id ? 'selected' : ''}>${escapeHtml(c.name)} (${escapeHtml(c.archetype)})</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group" style="grid-column: 1 / -1;">
                        <label>📍 Lieu d'origine / Cachette</label>
                        <select onchange="updateItemField('originLocId', this.value ? Number(this.value) : null)">
                            <option value="">— Lieu non précisé —</option>
                            ${(appState.locations || []).map(l => `<option value="${l.id}" ${it.originLocId === l.id ? 'selected' : ''}>${escapeHtml((l.prefix || 'INT.') + ' ' + l.name)}</option>`).join('')}
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label>🎯 Rôle dramaturgique / Pouvoir / Enjeu</label>
                    <textarea oninput="updateItemField('significance', this.value)" placeholder="Pourquoi cet objet est-il décisif pour la quête ou l'arc du héros ?">${escapeHtml(it.significance || '')}</textarea>
                </div>
                <div class="form-group">
                    <label>🔍 Description physique &amp; détails visuels</label>
                    <textarea oninput="updateItemField('description', this.value)" placeholder="Matière, usure, gravure, son particulier...">${escapeHtml(it.description || '')}</textarea>
                </div>
                <div class="ai-prompts-panel">
                    <div class="prompt-box img-prompt">
                        <div class="prompt-header">
                            <span class="prompt-title-img">🎨 Prompt Objet (Image)</span>
                            <div class="prompt-actions-group">
                                <button type="button" class="btn-mini" onclick="openItemStudioModal()">🎒 Studio</button>
                                <button type="button" class="btn-copy-icon" onclick="copyTextToClipboard((getActiveItem()||{}).imagePrompt||'', 'Prompt Image Objet', this)"><span>Copier</span></button>
                            </div>
                        </div>
                        <textarea rows="3" placeholder="Prompt de génération d'image pour cet objet..." oninput="updateItemField('imagePrompt', this.value)">${escapeHtml(it.imagePrompt || '')}</textarea>
                    </div>
                    <div class="prompt-box vid-prompt">
                        <div class="prompt-header">
                            <span class="prompt-title-vid">🎬 Prompt Vidéo (Insert)</span>
                            <div class="prompt-actions-group">
                                <button type="button" class="btn-copy-icon" onclick="copyTextToClipboard((getActiveItem()||{}).videoPrompt||'', 'Prompt Vidéo Objet', this)"><span>Copier</span></button>
                            </div>
                        </div>
                        <textarea rows="3" placeholder="Prompt vidéo (insert / gros plan cinéma)..." oninput="updateItemField('videoPrompt', this.value)">${escapeHtml(it.videoPrompt || '')}</textarea>
                    </div>
                </div>
                <div style="display:flex; justify-content:flex-end; margin-top:10px;">
                    <button type="button" class="btn-danger" onclick="deleteActiveItem()">🗑️ Supprimer cet objet</button>
                </div>
            </div>
        `;
    }

    // --- FAITS CANONIQUES & RÈGLES DU MONDE ---
    function createNewCanonFact(preset = null) {
        if (!Array.isArray(appState.canonFacts)) appState.canonFacts = [];
        const f = {
            id: createUID(),
            title: (preset && preset.title) || `Fait canonique ${appState.canonFacts.length + 1}`,
            category: (preset && preset.category) || "Règle de l'univers",
            certainty: (preset && preset.certainty) || "Canon établi",
            timeframe: (preset && preset.timeframe) || "",
            details: (preset && preset.details) || "",
            image: (preset && preset.image) || "",
            imagePrompt: (preset && preset.imagePrompt) || "",
            videoPrompt: (preset && preset.videoPrompt) || ""
        };
        appState.canonFacts.push(f);
        appState.selectedFactId = f.id;
        saveData();
        renderFactsSidebar();
        renderFactEditor();
        showToast(`📜 Fait « ${f.title} » ajouté à la Bible !`);
        return f;
    }

    function selectCanonFact(id) {
        appState.selectedFactId = id;
        renderFactsSidebar();
        renderFactEditor();
    }

    function getActiveCanonFact() {
        if (!Array.isArray(appState.canonFacts) || appState.canonFacts.length === 0) return null;
        let f = appState.canonFacts.find(x => x.id === appState.selectedFactId);
        if (!f) { f = appState.canonFacts[0]; appState.selectedFactId = f.id; }
        return f;
    }

    function updateCanonFactField(field, value) {
        const f = getActiveCanonFact();
        if (!f) return;
        f[field] = value;
        saveData();
        renderFactsSidebar();
    }

    function deleteActiveCanonFact() {
        const f = getActiveCanonFact();
        if (!f) return;
        if (!confirm(`Supprimer le fait canonique « ${f.title} » ?`)) return;
        appState.canonFacts = (appState.canonFacts || []).filter(x => x.id !== f.id);
        Object.keys(appState.scenes || {}).forEach(k => {
            (appState.scenes[k] || []).forEach(sc => {
                if (Array.isArray(sc.factIds)) sc.factIds = sc.factIds.filter(id => id !== f.id);
            });
        });
        appState.selectedFactId = appState.canonFacts[0] ? appState.canonFacts[0].id : null;
        saveData();
        renderFactsSidebar();
        renderFactEditor();
        showToast("🗑️ Fait canonique supprimé.");
    }

    function renderFactsSidebar() {
        const el = document.getElementById('factsSidebarList');
        if (!el) return;
        const list = appState.canonFacts || [];
        if (list.length === 0) {
            el.innerHTML = `<div style="font-size:0.8rem; color:var(--text-muted); padding:8px 4px; font-style:italic;">Aucun fait canonique enregistré (règles du monde, passé, secrets, chronologie).</div>`;
            return;
        }
        el.innerHTML = list.map(f => `
            <div class="list-item ${f.id === appState.selectedFactId ? 'active' : ''}" onclick="selectCanonFact(${f.id})">
                <div style="min-width:0; width:100%;">
                    <div style="white-space:normal; line-height:1.32; word-break:break-word; margin-bottom:2px;">📜 ${escapeHtml(f.title)}</div>
                    <span class="char-archetype-tag" style="color:#d8b4fe;">${escapeHtml(f.category)} • ${escapeHtml(f.certainty)}</span>
                </div>
            </div>
        `).join('');
    }

    function renderFactEditor() {
        const area = document.getElementById('factEditorArea');
        if (!area) return;
        const f = getActiveCanonFact();
        if (!f) {
            area.innerHTML = `
                <div class="card" style="text-align:center; padding:40px 20px;">
                    <div style="font-size:2.3rem; margin-bottom:8px;">📜</div>
                    <h3 style="color:#d8b4fe; margin-bottom:8px;">Aucun Fait Canonique enregistré</h3>
                    <p style="font-size:0.85rem; color:var(--text-muted); max-width:520px; margin:0 auto 16px auto; line-height:1.5;">
                        Consignez ici les vérités immuables de votre histoire : lois de la magie/science, événements du passé, secrets cachés et repères chronologiques.
                    </p>
                    <button type="button" class="btn" style="background:#a855f7; color:#ffffff;" onclick="createNewCanonFact()">+ Ajouter un fait canonique</button>
                </div>`;
            return;
        }
        const cats = ["Règle de l'univers", "Événement passé", "Secret / Révélation", "Chronologie", "Relation / Pacte"];
        const certs = ["Canon établi", "À confirmer", "Fausse piste"];
        area.innerHTML = `
            <div class="card">
                <div class="grid-2">
                    <div class="form-group" style="grid-column: 1 / -1;">
                        <label>Titre du fait / règle</label>
                        <textarea rows="2" style="min-height:48px; line-height:1.38; font-weight:700; resize:vertical;" oninput="updateCanonFactField('title', this.value)">${escapeHtml(f.title)}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Catégorie</label>
                        <select onchange="updateCanonFactField('category', this.value)">
                            ${cats.map(c => `<option value="${c}" ${f.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Statut de validation</label>
                        <select onchange="updateCanonFactField('certainty', this.value)">
                            ${certs.map(c => `<option value="${c}" ${f.certainty === c ? 'selected' : ''}>${c}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>⏳ Époque / Repère chronologique</label>
                        <input type="text" value="${escapeHtml(f.timeframe || '')}" oninput="updateCanonFactField('timeframe', this.value)" placeholder="Ex : 10 ans avant l'Acte I, Étape 4...">
                    </div>
                </div>
                <div class="form-group">
                    <label>📝 Détails &amp; implications narratives</label>
                    <textarea oninput="updateCanonFactField('details', this.value)" placeholder="Décrivez précisément ce fait et ses conséquences sur la cohérence du scénario...">${escapeHtml(f.details || '')}</textarea>
                </div>
                <div class="ai-prompts-panel">
                    <div class="prompt-box img-prompt">
                        <div class="prompt-header">
                            <span class="prompt-title-img">🎨 Prompt Illustration / Flashback (Image)</span>
                            <div class="prompt-actions-group">
                                <button type="button" class="btn-mini" onclick="openFactStudioModal()">📜 Studio</button>
                                <button type="button" class="btn-copy-icon" onclick="copyTextToClipboard((getActiveCanonFact()||{}).imagePrompt||'', 'Prompt Image Fait', this)"><span>Copier</span></button>
                            </div>
                        </div>
                        <textarea rows="3" placeholder="Prompt d'illustration ou flashback pour ce fait canonique..." oninput="updateCanonFactField('imagePrompt', this.value)">${escapeHtml(f.imagePrompt || '')}</textarea>
                    </div>
                    <div class="prompt-box vid-prompt">
                        <div class="prompt-header">
                            <span class="prompt-title-vid">🎬 Prompt Vidéo (Prologue / Flashback)</span>
                            <div class="prompt-actions-group">
                                <button type="button" class="btn-copy-icon" onclick="copyTextToClipboard((getActiveCanonFact()||{}).videoPrompt||'', 'Prompt Vidéo Fait', this)"><span>Copier</span></button>
                            </div>
                        </div>
                        <textarea rows="3" placeholder="Prompt vidéo (séquence flashback ou prologue)..." oninput="updateCanonFactField('videoPrompt', this.value)">${escapeHtml(f.videoPrompt || '')}</textarea>
                    </div>
                </div>
                <div style="display:flex; justify-content:flex-end; margin-top:10px;">
                    <button type="button" class="btn-danger" onclick="deleteActiveCanonFact()">🗑️ Supprimer ce fait</button>
                </div>
            </div>
        `;
    }

    // ---------- 2. CONFIANCE & VALIDATION EXPLICITE (ACCEPTER / REFUSER) DES PROPOSITIONS IA ----------
    function fwFormatConfidenceBadge(conf) {
        const val = Math.max(10, Math.min(99, Math.round(Number(conf) || 70)));
        if (val >= 80) return `<span class="conf-badge conf-high" title="Confiance élevée">🟢 ${val}%</span>`;
        if (val >= 55) return `<span class="conf-badge conf-med" title="Confiance moyenne — à vérifier">🟠 ${val}%</span>`;
        return `<span class="conf-badge conf-low" title="Confiance faible — proposition exploratoire">⚪ ${val}%</span>`;
    }

    function fwSetProposalDecision(group, idx, accept) {
        const arr = fwAnalyzedData[group];
        if (!arr || !arr[idx]) return;
        arr[idx].checked = !!accept;
        renderFwAnalyzeResults();
    }

    function fwSetAllProposalDecisions(group, accept) {
        const arr = fwAnalyzedData[group] || [];
        arr.forEach(item => { item.checked = !!accept; });
        renderFwAnalyzeResults();
    }

    // Enrich offline analysis items with explicit confidence score & reasoning
    const _v71_runFwOfflineAnalysis = runFwOfflineAnalysis;
    runFwOfflineAnalysis = function() {
        _v71_runFwOfflineAnalysis();
        (fwAnalyzedData.characters || []).forEach(c => {
            if (typeof c.confidence !== 'number') {
                const m = String(c.note || '').match(/(\d+)x/);
                const cnt = m ? parseInt(m[1], 10) : 1;
                c.confidence = cnt >= 4 ? 92 : (cnt >= 2 ? 78 : 56);
                if (!c.reason) c.reason = cnt >= 4 ? "Locuteur récurrent détecté dans les dialogues" : (cnt >= 2 ? "Nom propre récurrent dans le texte" : "Nom propre isolé détecté en milieu de phrase");
            }
        });
        (fwAnalyzedData.locations || []).forEach(l => {
            if (typeof l.confidence !== 'number') {
                const isHeader = /^(INT\.|EXT\.)/i.test(l.title || '');
                l.confidence = isHeader ? 94 : 64;
                if (!l.reason) l.reason = isHeader ? "En-tête scénario standard (INT./EXT.)" : "Expression spatiale repérée dans la narration";
            }
        });
        (fwAnalyzedData.scenes || []).forEach(s => {
            if (typeof s.confidence !== 'number') {
                const hasHead = /^(INT\.|EXT\.)/i.test(s.heading || '') && !/SCÈNE \d+/i.test(s.heading || '');
                s.confidence = hasHead ? 88 : (s.dlgCount > 0 ? 76 : 62);
                if (!s.reason) s.reason = hasHead ? "Bloc structuré avec lieu explicite" : (s.dlgCount > 0 ? "Paragraphe contenant des répliques" : "Découpage par paragraphe (à ajuster si besoin)");
            }
        });
        renderFwAnalyzeResults();
    };

    // Upgrade renderFwAnalyzeResults with confidence badges, reasoning & explicit Accepter / Refuser buttons
    renderFwAnalyzeResults = function() {
        const body = document.getElementById('fwAnalyzeBody');
        if (!body) return;
        const archList = ["Héros", "Mentor", "Ombre", "Métamorphe", "Gardien du Seuil", "Allié", "Messager", "Fripon"];

        const mkActions = (grp, i, checked) => `
            <div class="fw-prop-actions">
                <button type="button" class="fw-prop-btn accept ${checked ? 'active' : ''}" onclick="fwSetProposalDecision('${grp}', ${i}, true)" title="Accepter cette proposition">✅ Accepter</button>
                <button type="button" class="fw-prop-btn reject ${!checked ? 'active' : ''}" onclick="fwSetProposalDecision('${grp}', ${i}, false)" title="Refuser cette proposition">✕ Refuser</button>
            </div>
        `;

        const charsHtml = fwAnalyzedData.characters.length === 0
            ? `<div style="font-size:0.8rem; color:var(--text-muted); font-style:italic;">Aucun personnage détecté automatiquement.</div>`
            : fwAnalyzedData.characters.map((c, i) => `
                <div class="fw-analyze-item ${c.checked ? '' : 'rejected'}">
                    <div style="flex:1; min-width:0;">
                        <div>
                            <strong style="color:#fde68a;">${escapeHtml(c.name)}</strong>
                            ${fwFormatConfidenceBadge(c.confidence || 75)}
                            ${c.exists ? '<span class="badge" style="margin-left:6px; color:#6ee7b7;">Déjà dans la Bible</span>' : ''}
                        </div>
                        <div style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">💡 ${escapeHtml(c.reason || c.note || 'Proposition détectée')}</div>
                    </div>
                    <select onchange="fwAnalyzedData.characters[${i}].archetype=this.value">
                        ${archList.map(a => `<option value="${a}" ${c.archetype === a ? 'selected' : ''}>${a}</option>`).join('')}
                    </select>
                    ${mkActions('characters', i, c.checked)}
                </div>
            `).join('');

        const locsHtml = fwAnalyzedData.locations.length === 0
            ? `<div style="font-size:0.8rem; color:var(--text-muted); font-style:italic;">Aucun lieu spécifique détecté.</div>`
            : fwAnalyzedData.locations.map((l, i) => `
                <div class="fw-analyze-item ${l.checked ? '' : 'rejected'}">
                    <div style="flex:1; min-width:0;">
                        <div>
                            <strong style="color:#67e8f9;">${escapeHtml(l.title)}</strong>
                            ${fwFormatConfidenceBadge(l.confidence || 72)}
                        </div>
                        <div style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">💡 ${escapeHtml(l.reason || l.note || 'Lieu repéré')}</div>
                    </div>
                    ${mkActions('locations', i, l.checked)}
                </div>
            `).join('');

        const scenesHtml = fwAnalyzedData.scenes.length === 0
            ? `<div style="font-size:0.8rem; color:var(--text-muted); font-style:italic;">Aucune scène proposée.</div>`
            : fwAnalyzedData.scenes.map((s, i) => `
                <div class="fw-analyze-item ${s.checked ? '' : 'rejected'}">
                    <div style="min-width:0; flex:1;">
                        <div style="font-weight:700; color:#7dd3fc;">
                            ${escapeHtml(s.heading)}
                            ${fwFormatConfidenceBadge(s.confidence || 74)}
                            ${s.dlgCount > 0 ? `<span class="badge">💬 ${s.dlgCount}</span>` : ''}
                        </div>
                        <div style="font-size:0.77rem; color:var(--text-muted); margin-top:2px;">${escapeHtml((s.synopsis || s.dialogue || '').slice(0, 140))}${(s.synopsis || s.dialogue || '').length > 140 ? '…' : ''}</div>
                        <div style="font-size:0.73rem; color:#fde68a; margin-top:2px;">💡 ${escapeHtml(s.reason || 'Proposition de découpage')}</div>
                    </div>
                    <select onchange="fwAnalyzedData.scenes[${i}].stepId=parseInt(this.value,10)">
                        <option value="0" ${s.stepId === 0 ? 'selected' : ''}>📥 Non classé</option>
                        ${HERO_STEPS.map(st => `<option value="${st.id}" ${s.stepId === st.id ? 'selected' : ''}>${st.id}. ${st.short.replace(/^\d+\.\s*/, '')}</option>`).join('')}
                    </select>
                    ${mkActions('scenes', i, s.checked)}
                </div>
            `).join('');

        const accC = fwAnalyzedData.characters.filter(x => x.checked).length;
        const accS = fwAnalyzedData.scenes.filter(x => x.checked).length;
        const accL = fwAnalyzedData.locations.filter(x => x.checked).length;
        const commitBtn = document.getElementById('fwAnalyzeCommitBtn');
        if (commitBtn) commitBtn.textContent = `✅ Valider (${accC + accS + accL} accepté${accC + accS + accL > 1 ? 's' : ''})`;

        body.innerHTML = `
            <div class="fw-analyze-section">
                <div class="fw-analyze-sec-head">
                    <strong style="color:var(--accent); font-size:0.86rem;">👤 Personnages proposés (${accC}/${fwAnalyzedData.characters.length})</strong>
                    <div style="display:flex; gap:4px;">
                        <button type="button" class="btn-mini" onclick="fwSetAllProposalDecisions('characters', true)">Tout accepter</button>
                        <button type="button" class="btn-mini" onclick="fwSetAllProposalDecisions('characters', false)">Tout refuser</button>
                    </div>
                </div>
                ${charsHtml}
            </div>
            <div class="fw-analyze-section">
                <div class="fw-analyze-sec-head">
                    <strong style="color:#7dd3fc; font-size:0.86rem;">🎬 Scènes proposées (${accS}/${fwAnalyzedData.scenes.length})</strong>
                    <div style="display:flex; gap:4px;">
                        <button type="button" class="btn-mini" onclick="fwSetAllProposalDecisions('scenes', true)">Tout accepter</button>
                        <button type="button" class="btn-mini" onclick="fwSetAllProposalDecisions('scenes', false)">Tout refuser</button>
                    </div>
                </div>
                ${scenesHtml}
            </div>
            <div class="fw-analyze-section">
                <div class="fw-analyze-sec-head">
                    <strong style="color:#67e8f9; font-size:0.86rem;">📍 Lieux proposés → Bible (${accL}/${fwAnalyzedData.locations.length})</strong>
                    <div style="display:flex; gap:4px;">
                        <button type="button" class="btn-mini" onclick="fwSetAllProposalDecisions('locations', true)">Tout accepter</button>
                        <button type="button" class="btn-mini" onclick="fwSetAllProposalDecisions('locations', false)">Tout refuser</button>
                    </div>
                </div>
                ${locsHtml}
            </div>
        `;
    };

    
