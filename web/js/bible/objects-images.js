// HappyScenar — bible/objects-images.js : images complètes pour objets/artefacts & faits canoniques (ex-08b §8)
    // =========================================================================
    // V75 : IMAGES COMPLÈTES POUR OBJETS/ARTEFACTS & FAITS CANONIQUES
    // =========================================================================
    function buildFactStudioCardSVG(title, category, certainty) {
        const iconMap = {
            "Règle de l'univers": "✨",
            "Événement passé": "⏳",
            "Secret / Révélation": "🗝️",
            "Chronologie": "📅",
            "Relation / Pacte": "🤝"
        };
        const colorMap = {
            "Canon établi": "#a855f7",
            "À confirmer": "#f59e0b",
            "Fausse piste": "#ef4444"
        };
        const ico = iconMap[category] || "📜";
        const col = colorMap[certainty] || "#a855f7";
        const safeTitle = String(title || "Fait Canonique").replace(/[<>&"]/g, '').slice(0, 30);
        const safeSub = `${category || 'Règle'} • ${certainty || 'Canon établi'}`.replace(/[<>&"]/g, '');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">
            <defs><linearGradient id="fg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#1a122b"/><stop offset="100%" stop-color="#0b0d14"/>
            </linearGradient></defs>
            <rect width="320" height="180" fill="url(#fg)"/>
            <circle cx="160" cy="66" r="36" fill="${col}" opacity="0.18"/>
            <rect x="10" y="10" width="300" height="160" rx="10" fill="none" stroke="${col}" stroke-width="2" opacity="0.78"/>
            <text x="160" y="77" text-anchor="middle" font-size="34">${ico}</text>
            <text x="160" y="120" text-anchor="middle" font-family="Georgia, serif" font-size="15" font-weight="bold" fill="#f8fafc">${safeTitle}</text>
            <text x="160" y="142" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="11" fill="${col}">${safeSub}</text>
        </svg>`;
        return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    }

    function uploadItemImage(event) {
        const file = event.target.files[0];
        if (!file) return;
        compressImageFile(file, 720, (dataUrl) => {
            updateItemField('image', dataUrl);
            renderItemEditor();
            showToast("🎒 Image de l'objet importée !");
        });
    }

    function setItemImageUrl() {
        const it = getActiveItem();
        if (!it) return;
        const url = prompt("Collez l'URL de l'image de l'objet (https://...) :", it.image && it.image.startsWith('http') ? it.image : '');
        if (url !== null && url.trim()) {
            updateItemField('image', url.trim());
            renderItemEditor();
            showToast("🔗 URL image enregistrée !");
        }
    }

    function resetItemImageDefault() {
        const it = getActiveItem();
        if (!it) return;
        const svg = buildItemStudioCardSVG(it.name, it.category || 'Objet', it.status || 'Intact', '#f59e0b');
        updateItemField('image', svg);
        renderItemEditor();
        showToast("🔄 Carte visuelle par défaut restaurée.");
    }

    function uploadFactImage(event) {
        const file = event.target.files[0];
        if (!file) return;
        compressImageFile(file, 720, (dataUrl) => {
            updateCanonFactField('image', dataUrl);
            renderFactEditor();
            showToast("📜 Image du fait canonique importée !");
        });
    }

    function setFactImageUrl() {
        const f = getActiveCanonFact();
        if (!f) return;
        const url = prompt("Collez l'URL de l'image d'illustration (https://...) :", f.image && f.image.startsWith('http') ? f.image : '');
        if (url !== null && url.trim()) {
            updateCanonFactField('image', url.trim());
            renderFactEditor();
            showToast("🔗 URL image enregistrée !");
        }
    }

    function resetFactImageDefault() {
        const f = getActiveCanonFact();
        if (!f) return;
        const svg = buildFactStudioCardSVG(f.title, f.category || "Règle de l'univers", f.certainty || 'Canon établi');
        updateCanonFactField('image', svg);
        renderFactEditor();
        showToast("🔄 Carte visuelle par défaut restaurée.");
    }

    function downloadFactStudioPNG() {
        const img = document.getElementById('fsLivePreviewImg');
        if (!img || !img.src) return;
        const canvas = document.createElement('canvas');
        canvas.width = 960; canvas.height = 540;
        const ctx = canvas.getContext('2d');
        const loader = new Image();
        loader.onload = () => {
            ctx.drawImage(loader, 0, 0, 960, 540);
            const a = document.createElement('a');
            a.href = canvas.toDataURL('image/png');
            a.download = `${slugAscii(document.getElementById('fsTitle').value || 'fait', 'fait')}.png`;
            a.click();
        };
        loader.src = img.src;
    }

    // Surcharge des sidebars Objets & Faits pour afficher la miniature à gauche (comme Lieux & Persos)
    renderItemsSidebar = function() {
        const el = document.getElementById('itemsSidebarList');
        if (!el) return;
        const list = appState.items || [];
        if (list.length === 0) {
            el.innerHTML = `<div style="font-size:0.8rem; color:var(--text-muted); padding:8px 4px; font-style:italic;">Aucun objet clé catalogué (artefact, indice, arme, talisman…).</div>`;
            return;
        }
        el.innerHTML = list.map(it => {
            const thumb = it.image || buildItemStudioCardSVG(it.name, it.category || 'Objet', it.status || 'Intact', '#f59e0b');
            return `
                <div class="list-item ${it.id === appState.selectedItemId ? 'active' : ''}" onclick="selectItem(${it.id})">
                    <div style="display:flex; align-items:center; gap:9px; min-width:0;">
                        <img src="${safeImageAttr(thumb)}" class="loc-thumb-sm" style="border-color:#f59e0b;" alt="">
                        <div style="min-width:0;">
                            <div style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(it.name)}</div>
                            <span class="char-archetype-tag" style="color:#fbbf24;">${escapeHtml(it.category)} • ${escapeHtml(it.status)}</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    };

    renderFactsSidebar = function() {
        const el = document.getElementById('factsSidebarList');
        if (!el) return;
        const list = appState.canonFacts || [];
        if (list.length === 0) {
            el.innerHTML = `<div style="font-size:0.8rem; color:var(--text-muted); padding:8px 4px; font-style:italic;">Aucun fait canonique enregistré (règles du monde, passé, secrets, chronologie).</div>`;
            return;
        }
        el.innerHTML = list.map(f => {
            const thumb = f.image || buildFactStudioCardSVG(f.title, f.category || "Règle de l'univers", f.certainty || 'Canon établi');
            return `
                <div class="list-item ${f.id === appState.selectedFactId ? 'active' : ''}" onclick="selectCanonFact(${f.id})">
                    <div style="display:flex; align-items:flex-start; gap:9px; min-width:0; width:100%;">
                        <img src="${safeImageAttr(thumb)}" class="loc-thumb-sm" style="border-color:#a855f7; flex-shrink:0; margin-top:2px;" alt="">
                        <div style="min-width:0; flex:1;">
                            <div style="white-space:normal; line-height:1.32; word-break:break-word; margin-bottom:2px;">${escapeHtml(f.title)}</div>
                            <span class="char-archetype-tag" style="color:#d8b4fe;">${escapeHtml(f.category)} • ${escapeHtml(f.certainty)}</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    };

    // Surcharge de renderItemEditor avec zone visuelle 16:9 complète (comme Lieux)
    renderItemEditor = function() {
        const area = document.getElementById('itemEditorArea');
        if (!area) return;
        const it = getActiveItem();
        if (!it) {
            area.innerHTML = `
                <div class="card" style="text-align:center; padding:40px 20px;">
                    <div style="font-size:2.3rem; margin-bottom:8px;">🎒</div>
                    <h3 style="color:#fbbf24; margin-bottom:8px;">Aucun Objet / Artefact catalogué</h3>
                    <p style="font-size:0.85rem; color:var(--text-muted); max-width:500px; margin:0 auto 16px auto; line-height:1.5;">
                        Suivez vos objets narratifs clés (clé, lettre, arme, artefact, talisman), leur visuel, leur porteur actuel et leur rôle dans l'intrigue.
                    </p>
                    <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
                        <button type="button" class="btn" style="background:#f59e0b; color:#121417;" onclick="openItemStudioModal()">🎒 Ouvrir le Studio Objet</button>
                        <button type="button" class="btn btn-secondary" onclick="createNewItem()">+ Fiche vierge</button>
                    </div>
                </div>`;
            return;
        }
        const cats = ["Artefact / MacGuffin", "Indice / Document", "Arme / Outil", "Souvenir / Symbole", "Technologie", "Autre"];
        const statuses = ["Intact", "Caché", "Perdu", "Volé", "Détruit"];
        const imgSrc = it.image || buildItemStudioCardSVG(it.name, it.category || 'Objet', it.status || 'Intact', '#f59e0b');
        area.innerHTML = `
            <div class="card">
                <div class="char-profile-header" style="margin-bottom:16px;">
                    <div class="loc-visual-box">
                        <div class="loc-visual-preview" id="itemDropZone" style="border-color:#f59e0b;" onclick="openLightbox('${safeImageAttr(imgSrc)}')" title="Cliquer pour agrandir ou glisser une image">
                            <img src="${safeImageAttr(imgSrc)}" alt="${escapeHtml(it.name)}">
                        </div>
                        <input type="file" id="itemImgUpload" accept="image/*" style="display:none" onchange="uploadItemImage(event)">
                        <div style="display:flex; gap:5px; flex-wrap:wrap; justify-content:center;">
                            <button type="button" class="btn-mini" onclick="document.getElementById('itemImgUpload').click()">📁 Image</button>
                            <button type="button" class="btn-mini" onclick="openAssetPicker('item', ${it.id})">🖼️ Biblio</button>
                            <button type="button" class="btn-mini" onclick="setItemImageUrl()">🔗 URL</button>
                            <button type="button" class="btn-mini" style="border-color:#f59e0b; color:#fde68a;" onclick="openItemStudioModal()">🎒 Studio</button>
                            <button type="button" class="btn-mini" style="border-color:#facc15; color:#fde047;" onclick="runItemNanoBanana(${it.id})" title="Générer le visuel de l'objet via API Gemini Nano Banana (ou copier le prompt &amp; ouvrir Gemini)">🍌 Banana</button>
                            <button type="button" class="btn-mini" onclick="resetItemImageDefault()" title="Réinitialiser la carte visuelle">🔄</button>
                        </div>
                    </div>
                    <div style="flex:1; min-width:0;">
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
                            <div class="form-group" style="grid-column: 1 / -1; margin-bottom:0;">
                                <label>📍 Lieu d'origine / Cachette</label>
                                <select onchange="updateItemField('originLocId', this.value ? Number(this.value) : null)">
                                    <option value="">— Lieu non précisé —</option>
                                    ${(appState.locations || []).map(l => `<option value="${l.id}" ${it.originLocId === l.id ? 'selected' : ''}>${escapeHtml((l.prefix || 'INT.') + ' ' + l.name)}</option>`).join('')}
                                </select>
                            </div>
                        </div>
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
        const dz = document.getElementById('itemDropZone');
        if (dz && typeof makeDropZone === 'function') {
            makeDropZone(dz, (src) => { updateItemField('image', src); renderItemEditor(); showToast("🎒 Image déposée !"); });
        }
    };

    // Surcharge de renderFactEditor avec zone visuelle 16:9 complète (comme Lieux)
    renderFactEditor = function() {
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
                    <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
                        <button type="button" class="btn" style="background:#a855f7; color:#ffffff;" onclick="openFactStudioModal()">📜 Ouvrir le Studio Faits</button>
                        <button type="button" class="btn btn-secondary" onclick="createNewCanonFact()">+ Fiche vierge</button>
                    </div>
                </div>`;
            return;
        }
        const cats = ["Règle de l'univers", "Événement passé", "Secret / Révélation", "Chronologie", "Relation / Pacte"];
        const certs = ["Canon établi", "À confirmer", "Fausse piste"];
        const imgSrc = f.image || buildFactStudioCardSVG(f.title, f.category || "Règle de l'univers", f.certainty || 'Canon établi');
        area.innerHTML = `
            <div class="card">
                <div class="char-profile-header" style="margin-bottom:16px;">
                    <div class="loc-visual-box">
                        <div class="loc-visual-preview" id="factDropZone" style="border-color:#a855f7;" onclick="openLightbox('${safeImageAttr(imgSrc)}')" title="Cliquer pour agrandir ou glisser une image">
                            <img src="${safeImageAttr(imgSrc)}" alt="${escapeHtml(f.title)}">
                        </div>
                        <input type="file" id="factImgUpload" accept="image/*" style="display:none" onchange="uploadFactImage(event)">
                        <div style="display:flex; gap:5px; flex-wrap:wrap; justify-content:center;">
                            <button type="button" class="btn-mini" onclick="document.getElementById('factImgUpload').click()">📁 Image</button>
                            <button type="button" class="btn-mini" onclick="openAssetPicker('fact', ${f.id})">🖼️ Biblio</button>
                            <button type="button" class="btn-mini" onclick="setFactImageUrl()">🔗 URL</button>
                            <button type="button" class="btn-mini" style="border-color:#a855f7; color:#e9d5ff;" onclick="openFactStudioModal()">📜 Studio</button>
                            <button type="button" class="btn-mini" style="border-color:#facc15; color:#fde047;" onclick="runFactNanoBanana(${f.id})" title="Générer l'illustration du fait via API Gemini Nano Banana (ou copier le prompt &amp; ouvrir Gemini)">🍌 Banana</button>
                            <button type="button" class="btn-mini" onclick="resetFactImageDefault()" title="Réinitialiser la carte visuelle">🔄</button>
                        </div>
                    </div>
                    <div style="flex:1; min-width:0;">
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
        const dz = document.getElementById('factDropZone');
        if (dz && typeof makeDropZone === 'function') {
            makeDropZone(dz, (src) => { updateCanonFactField('image', src); renderFactEditor(); showToast("📜 Image déposée !"); });
        }
    };

    // Enrichir updateFactStudioPreview & collectFactStudioPayload avec la carte visuelle live
    const _v75PrevUpdateFactStudioPreview = updateFactStudioPreview;
    updateFactStudioPreview = function() {
        _v75PrevUpdateFactStudioPreview();
        const title = (document.getElementById('fsTitle').value || '').trim() || 'Fait Canonique';
        const category = document.getElementById('fsCategory').value;
        const certainty = document.getElementById('fsCertainty').value;
        const prev = document.getElementById('fsLivePreviewImg');
        if (prev) prev.src = buildFactStudioCardSVG(title, category, certainty);
    };

    const _v75PrevCollectFactStudioPayload = collectFactStudioPayload;
    collectFactStudioPayload = function() {
        const p = _v75PrevCollectFactStudioPayload();
        p.image = buildFactStudioCardSVG(p.title, p.category, p.certainty);
        return p;
    };

    // Étendre autoLinkImportedVisuals pour doter aussi tous les Faits Canoniques de leur visuel par défaut
    const _v75PrevAutoLink = autoLinkImportedVisuals;
    autoLinkImportedVisuals = function(st) {
        let changed = _v75PrevAutoLink(st);
        if (st && Array.isArray(st.canonFacts)) {
            st.canonFacts.forEach(f => {
                if (!f.image || !String(f.image).trim()) {
                    f.image = buildFactStudioCardSVG(f.title, f.category || "Règle de l'univers", f.certainty || 'Canon établi');
                    changed = true;
                }
            });
        }
        return changed;
    };

    // Assure la mise à jour au démarrage sur le projet en cours
    setTimeout(() => {
        if (typeof appState === 'object') {
            if (autoLinkImportedVisuals(appState)) saveData();
            if (typeof renderItemsSidebar === 'function') renderItemsSidebar();
            if (typeof renderFactsSidebar === 'function') renderFactsSidebar();
            if (typeof renderItemEditor === 'function') renderItemEditor();
            if (typeof renderFactEditor === 'function') renderFactEditor();
        }
    }, 320);


