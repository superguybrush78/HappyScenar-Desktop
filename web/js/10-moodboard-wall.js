// HappyScenar — 10-moodboard-wall.js : Moodboard Mur Visuel, Tuiles Audio/Vidéo, Dossiers & Bruitages génératifs hors-ligne

    // =========================================================================
    // V78.3 : CORRECTIF MOODBOARD (COMPATIBILITÉ IMPORT JSON/HOBBIT, VISUELS AUTO, NOTES)
    // =========================================================================
    function buildMoodboardPaletteArtSVG(item) {
        const title = String(item.caption || item.title || 'Ambiance & Référence').slice(0, 44);
        const notes = String(item.notes || '').slice(0, 88);
        const tag = String(item.tag || item.category || 'Ambiance & Référence').slice(0, 28);
        const rawPal = Array.isArray(item.palette) ? item.palette.filter(h => /^#[0-9a-f]{3,8}$/i.test(String(h))) : [];
        const pal = rawPal.length >= 2 ? rawPal : ['#1e293b', '#334155', '#d4af37', '#0f172a', '#64748b'];
        const c0 = pal[0], c1 = pal[1] || pal[0], c2 = pal[2] || pal[1] || '#d4af37';
        const bars = pal.slice(0, 5).map((hex, i) => {
            const w = 400 / Math.min(5, pal.length);
            return `<rect x="${(i * w).toFixed(1)}" y="196" width="${(w + 1).toFixed(1)}" height="29" fill="${hex}"/>`;
        }).join('');
        const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 225">
            <defs>
                <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="${c0}"/>
                    <stop offset="58%" stop-color="${c1}"/>
                    <stop offset="100%" stop-color="#0b0e14"/>
                </linearGradient>
                <radialGradient id="glow" cx="78%" cy="24%" r="55%">
                    <stop offset="0%" stop-color="${c2}" stop-opacity="0.48"/>
                    <stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
                </radialGradient>
            </defs>
            <rect width="400" height="225" fill="url(#bg)"/>
            <rect width="400" height="225" fill="url(#glow)"/>
            <rect x="0" y="0" width="400" height="225" fill="#070a10" fill-opacity="0.34"/>
            <rect x="20" y="18" width="150" height="22" rx="11" fill="#0b0e14" fill-opacity="0.65" stroke="${c2}" stroke-opacity="0.6"/>
            <text x="32" y="33" fill="#fde68a" font-family="Segoe UI,sans-serif" font-size="11" font-weight="700">${esc(tag)}</text>
            <text x="20" y="96" fill="#ffffff" font-family="Georgia,serif" font-size="19" font-weight="700">${esc(title)}</text>
            <text x="20" y="124" fill="#e2e8f0" font-family="Segoe UI,sans-serif" font-size="12" opacity="0.9">${esc(notes.slice(0, 48))}</text>
            <text x="20" y="142" fill="#e2e8f0" font-family="Segoe UI,sans-serif" font-size="12" opacity="0.85">${esc(notes.slice(48))}</text>
            <text x="20" y="180" fill="#cbd5e1" font-family="Segoe UI,sans-serif" font-size="10" opacity="0.72">Cliquez « 🖼️ Remplacer » ou glissez une image pour illustrer</text>
            ${bars}
        </svg>`;
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }

    function mapImportedMoodTag(raw) {
        const s = String(raw || '').toLowerCase();
        if (!s) return 'Ambiance & Référence';
        if (s.includes('décor') || s.includes('decor') || s.includes('lieu') || s.includes('lumière') || s.includes('lumiere')) return 'Décors & Lumière';
        if (s.includes('palette') || s.includes('couleur') || s.includes('climax')) return 'Palette / Couleurs';
        if (s.includes('perso') || s.includes('costume')) return 'Personnages & Costumes';
        return 'Ambiance & Référence';
    }

    function normalizeMoodboardItems(st) {
        if (!st || !Array.isArray(st.moodboard)) return;
        st.moodboard = st.moodboard.filter(m => m && typeof m === 'object').map(m => {
            const caption = (m.caption && String(m.caption).trim()) ? m.caption : (m.title || 'Référence Film');
            const tag = m.tag && MOOD_TAGS.includes(m.tag) ? m.tag : mapImportedMoodTag(m.tag || m.category);
            const notes = typeof m.notes === 'string' ? m.notes : '';
            const palette = Array.isArray(m.palette) ? m.palette : [];
            const item = {
                ...m,
                id: m.id || createUID(),
                caption,
                tag,
                notes,
                palette,
                prompt: typeof m.prompt === 'string' ? m.prompt : ''
            };
            if (!item.image || !String(item.image).trim()) {
                item.image = buildMoodboardPaletteArtSVG(item);
                item._autoArt = true;
            }
            return item;
        });
    }

    function replaceMoodboardItemImage(itemId) {
        const inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = 'image/*';
        inp.onchange = (ev) => {
            const file = ev.target.files && ev.target.files[0];
            if (!file) return;
            compressImageFile(file, 720, (dataUrl) => {
                const it = (appState.moodboard || []).find(m => m.id === itemId);
                if (!it) return;
                it.image = dataUrl;
                it._autoArt = false;
                saveData();
                renderMoodboard();
                showToast("🖼️ Visuel du Moodboard mis à jour !");
            });
        };
        inp.click();
    }

    // Hook validateAndRepairState pour normaliser automatiquement tout import JSON (dont Le Hobbit)
    const _v783PrevValidate = validateAndRepairState;
    validateAndRepairState = function(st) {
        const rep = _v783PrevValidate(st);
        normalizeMoodboardItems(st);
        return rep;
    };

    // Hook applyImportedState pour réinitialiser le filtre Moodboard sur "Tous" et rafraîchir
    const _v783PrevApplyImported = applyImportedState;
    applyImportedState = function(newState) {
        activeMoodTag = "Tous";
        const res = _v783PrevApplyImported(newState);
        normalizeMoodboardItems(appState);
        if (!document.getElementById('viewMoodboard').classList.contains('hidden')) renderMoodboard();
        return res;
    };

    // Remplace renderMoodboard pour afficher les notes, gérer les cartes sans image & éviter le doublon drop
    const _v783PrevRenderMoodboard = renderMoodboard;
    renderMoodboard = function() {
        normalizeMoodboardItems(appState);
        setTimeout(updatePromptLangButtonsUI, 0);
        const logEl = document.getElementById('projectLogline');
        const thmEl = document.getElementById('projectTheme');
        const styEl = document.getElementById('projectAiStyle');
        if (logEl) logEl.value = appState.logline || '';
        if (thmEl) thmEl.value = appState.theme || '';
        if (styEl) styEl.value = appState.aiStyle || '';

        const grid = document.getElementById('moodboardGrid');
        const filterBar = document.getElementById('moodFilterBar');
        const items = appState.moodboard || [];

        if (items.length === 0) {
            if (filterBar) filterBar.innerHTML = '';
            grid.innerHTML = `<div id="moodDropEmpty" style="grid-column:1/-1; border:2px dashed var(--border); border-radius:8px; padding:40px; text-align:center; color:var(--text-muted);">
                🎨 <strong>Glissez une image de film ici</strong> ou appuyez sur <strong>Ctrl+V</strong> pour ajouter votre première référence visuelle.
            </div>`;
            return;
        }

        if (filterBar) {
            filterBar.innerHTML = `<span style="font-size:0.78rem; color:var(--text-muted);">Filtrer (${items.length}) :</span>` +
                MOOD_TAGS.map(t => `<button class="filter-pill ${activeMoodTag === t ? 'active' : ''}" onclick="activeMoodTag='${t}'; renderMoodboard();">${t}</button>`).join('');
        }
        const filteredItems = activeMoodTag === "Tous" ? items : items.filter(m => (m.tag || "Ambiance & Référence") === activeMoodTag);

        if (filteredItems.length === 0) {
            grid.innerHTML = `<div style="grid-column:1/-1; border:1px dashed var(--border); border-radius:8px; padding:26px; text-align:center; color:var(--text-muted);">
                Aucune carte dans la catégorie « ${escapeHtml(activeMoodTag)} ». <button type="button" class="btn-mini" style="margin-left:8px;" onclick="activeMoodTag='Tous'; renderMoodboard();">Afficher tout (${items.length})</button>
            </div>`;
            return;
        }

        grid.innerHTML = filteredItems.map(item => {
            const curTag = item.tag || "Ambiance & Référence";
            const imgSrc = item.image || buildMoodboardPaletteArtSVG(item);
            const swatchesHtml = (item.palette && item.palette.length > 0)
                ? `<div class="palette-swatches"><span style="font-size:0.74rem; color:var(--text-muted);">Palette :</span>` +
                  item.palette.filter(hex => /^#[0-9a-f]{3,8}$/i.test(String(hex))).map(hex => `<span class="swatch" style="background:${hex};" title="${hex}"></span>`).join('') +
                  `</div>`
                : '';

            return `
            <div class="mood-card">
                <img src="${safeImageAttr(imgSrc)}" alt="Moodboard" onclick="openLightbox(this.src)">
                <div class="mood-card-body">
                    <input type="text" value="${escapeHtml(item.caption || '')}" placeholder="Nom du film / Note d'ambiance..." onchange="updateMoodField(${item.id}, 'caption', this.value)" style="margin-bottom:6px; font-size:0.86rem; font-weight:bold;">
                    <select onchange="updateMoodField(${item.id}, 'tag', this.value); renderMoodboard();" style="margin-bottom:6px; padding:5px 8px; font-size:0.78rem;">
                        ${MOOD_TAGS.filter(t => t !== "Tous").map(t => `<option value="${t}" ${curTag === t ? 'selected' : ''}>🏷️ ${t}</option>`).join('')}
                    </select>
                    <textarea placeholder="Notes de lumière, texture, direction artistique..." onchange="updateMoodField(${item.id}, 'notes', this.value)" style="min-height:46px; font-size:0.8rem; margin-bottom:8px;">${escapeHtml(item.notes || '')}</textarea>
                    ${swatchesHtml}
                    <div style="display:flex; gap:6px; margin-bottom:10px;">
                        <button type="button" class="btn-ai-vision" style="margin-top:0; flex:1;" onclick="analyzeMoodboardImage(${item.id})">🔍 Analyser &amp; Appliquer style</button>
                        <button type="button" class="btn-mini" onclick="replaceMoodboardItemImage(${item.id})" title="Remplacer par une image locale">🖼️ Remplacer</button>
                    </div>
                    <div class="prompt-box img-prompt" style="margin-bottom:8px;">
                        <div class="prompt-header">
                            <span class="prompt-title-img">🎨 Prompt extrait de l'image</span>
                            <div class="prompt-actions-group">
                                <div class="lang-pill-group" title="Basculer ce prompt en Français ou en Anglais">
                                    <button type="button" class="btn-lang-icon sync-lang-fr" onclick="switchFieldPromptLang('moodboard', ${item.id}, 'prompt', 'fr')" title="Basculer en Français">🇫🇷</button>
                                    <button type="button" class="btn-lang-icon sync-lang-en" onclick="switchFieldPromptLang('moodboard', ${item.id}, 'prompt', 'en')" title="Basculer en Anglais">🇬🇧</button>
                                </div>
                                <button class="btn-copy-icon" onclick="copyTextToClipboard(document.getElementById('moodPrompt_${item.id}').value, 'Prompt Moodboard', this)" title="Copier le prompt Moodboard"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg><span>Copier</span></button>
                            </div>
                        </div>
                        <textarea id="moodPrompt_${item.id}" placeholder="Cliquez sur Analyser pour extraire le style..." onchange="updateMoodField(${item.id}, 'prompt', this.value)" style="min-height:55px;">${escapeHtml(item.prompt || '')}</textarea>
                    </div>
                    <div style="text-align:right;">
                        <button class="btn-danger" onclick="deleteMoodItem(${item.id})">Retirer</button>
                    </div>
                </div>
            </div>`;
        }).join('');
    };

    // Normaliser immédiatement le projet déjà ouvert si nécessaire
    setTimeout(() => {
        if (typeof appState === 'object' && Array.isArray(appState.moodboard) && appState.moodboard.length > 0) {
            normalizeMoodboardItems(appState);
            if (!document.getElementById('viewMoodboard').classList.contains('hidden')) renderMoodboard();
        }
    }, 500);


    // =========================================================================
    // V78.4 : COMPTEURS PAR FILTRE MOODBOARD + IMPORT PERSOS/COSTUMES DEPUIS LA BIBLE
    // =========================================================================
    function importBibleCharsToMoodboard() {
        const chars = appState.characters || [];
        if (chars.length === 0) {
            showToast("⚠️ Aucun personnage dans votre Bible Centrale.");
            return;
        }
        if (!Array.isArray(appState.moodboard)) appState.moodboard = [];
        let added = 0;
        chars.forEach(c => {
            const exists = appState.moodboard.some(m =>
                (m._sourceCharId && m._sourceCharId === c.id) ||
                ((m.caption || '').trim().toLowerCase() === (c.name || '').trim().toLowerCase() && m.tag === 'Personnages & Costumes')
            );
            if (exists) return;
            const img = (c.image && String(c.image).trim())
                ? c.image
                : (typeof getArchetypeAvatarSVG === 'function' ? getArchetypeAvatarSVG(c.archetype || 'Allié') : '');
            const notes = [c.archetype ? `Archétype : ${c.archetype}` : '', c.appearance || ''].filter(Boolean).join(' — ');
            appState.moodboard.push({
                id: createUID(),
                _sourceCharId: c.id,
                caption: c.name || 'Personnage',
                tag: 'Personnages & Costumes',
                notes,
                image: img,
                prompt: c.imagePrompt || '',
                palette: []
            });
            added++;
        });
        activeMoodTag = 'Personnages & Costumes';
        saveData();
        renderMoodboard();
        if (added > 0) showToast(`🎭 ${added} personnage(s) ajouté(s) dans « Personnages & Costumes » !`);
        else showToast("✅ Tous les personnages de la Bible sont déjà dans « Personnages & Costumes ».");
    }

    const _v784PrevRenderMoodboard = renderMoodboard;
    renderMoodboard = function() {
        _v784PrevRenderMoodboard();
        const items = appState.moodboard || [];
        const filterBar = document.getElementById('moodFilterBar');
        if (filterBar && items.length > 0) {
            filterBar.innerHTML = `<span style="font-size:0.78rem; color:var(--text-muted);">Filtrer :</span>` +
                MOOD_TAGS.map(t => {
                    const cnt = t === 'Tous' ? items.length : items.filter(m => (m.tag || 'Ambiance & Référence') === t).length;
                    return `<button class="filter-pill ${activeMoodTag === t ? 'active' : ''}" onclick="activeMoodTag='${t}'; renderMoodboard();">${t} (${cnt})</button>`;
                }).join('');
        }
        // Si le filtre "Personnages & Costumes" est vide, proposer le bouton 1-clic directement dans la zone vide
        const grid = document.getElementById('moodboardGrid');
        if (grid && activeMoodTag === 'Personnages & Costumes') {
            const cnt = items.filter(m => (m.tag || 'Ambiance & Référence') === 'Personnages & Costumes').length;
            if (cnt === 0) {
                grid.innerHTML = `<div style="grid-column:1/-1; border:1.5px dashed rgba(212,175,55,0.45); border-radius:8px; padding:28px; text-align:center; color:var(--text-muted); display:flex; flex-direction:column; align-items:center; gap:10px;">
                    <div>Aucune carte dans « <strong>Personnages &amp; Costumes</strong> » pour l'instant.</div>
                    <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
                        <button type="button" class="btn" onclick="importBibleCharsToMoodboard()">🎭 Importer mes ${(appState.characters || []).length} personnage(s) de la Bible</button>
                        <button type="button" class="btn btn-secondary" onclick="activeMoodTag='Tous'; renderMoodboard();">Voir toutes les cartes (${items.length})</button>
                    </div>
                </div>`;
            }
        }
    };


    // =========================================================================
    // V78.5 : SYNCHRONISATION COMPLÈTE BIBLE -> TOUTES CATÉGORIES DU MOODBOARD
    // =========================================================================
    function _mbPickLocPalette(loc) {
        const txt = ((loc.name || '') + ' ' + (loc.atmosphere || '') + ' ' + (loc.description || '')).toLowerCase();
        if (txt.includes('forêt') || txt.includes('foret') || txt.includes('comté') || txt.includes('colline') || txt.includes('vert'))
            return ['#15803d', '#365314', '#fbbf24', '#fef3c7', '#1e293b'];
        if (txt.includes('caverne') || txt.includes('grotte') || txt.includes('nuit') || txt.includes('sombre') || txt.includes('gobelin'))
            return ['#0f172a', '#1e293b', '#38bdf8', '#475569', '#fbbf24'];
        if (txt.includes('feu') || txt.includes('flamme') || txt.includes('dragon') || txt.includes('brasier') || txt.includes('désert'))
            return ['#7c2d12', '#ea580c', '#fbbf24', '#0f172a', '#fde68a'];
        if (txt.includes('elf') || txt.includes('fondcombe') || txt.includes('lune') || txt.includes('cascade') || txt.includes('neige'))
            return ['#1e3a8a', '#065f46', '#cbd5e1', '#d97706', '#fde68a'];
        if (txt.includes('montagne') || txt.includes('orage') || txt.includes('falaise') || txt.includes('roche'))
            return ['#1e293b', '#475569', '#94a3b8', '#38bdf8', '#0f172a'];
        return ['#1e293b', '#334155', '#d4af37', '#64748b', '#0f172a'];
    }

    function importBibleLocsToMoodboard(silent = false) {
        const locs = appState.locations || [];
        if (locs.length === 0) {
            if (!silent) showToast("⚠️ Aucun lieu dans votre Bible Centrale.");
            return 0;
        }
        if (!Array.isArray(appState.moodboard)) appState.moodboard = [];
        let added = 0;
        locs.forEach(l => {
            const nameLow = (l.name || '').trim().toLowerCase();
            const exists = appState.moodboard.some(m =>
                (m._sourceLocId && m._sourceLocId === l.id) ||
                ((m.caption || '').trim().toLowerCase() === nameLow && m.tag === 'Décors & Lumière')
            );
            if (exists) return;
            const palette = _mbPickLocPalette(l);
            const notes = [l.narrativeRole ? `Rôle : ${l.narrativeRole}` : '', l.atmosphere || l.description || ''].filter(Boolean).join(' — ');
            const card = {
                id: createUID(),
                _sourceLocId: l.id,
                caption: (l.prefix ? `${l.prefix} ` : '') + (l.name || 'Lieu'),
                tag: 'Décors & Lumière',
                notes,
                image: (l.image && String(l.image).trim()) ? l.image : '',
                prompt: l.imagePrompt || '',
                palette
            };
            if (!card.image) {
                card.image = buildMoodboardPaletteArtSVG(card);
                card._autoArt = true;
            }
            appState.moodboard.push(card);
            added++;
        });
        if (!silent) {
            activeMoodTag = 'Décors & Lumière';
            saveData();
            renderMoodboard();
            if (added > 0) showToast(`📍 ${added} lieu(x) ajouté(s) dans « Décors & Lumière » !`);
            else showToast("✅ Tous les lieux de la Bible sont déjà dans « Décors & Lumière ».");
        }
        return added;
    }

    function importBibleItemsAndFactsToMoodboard(silent = false) {
        const items = appState.items || [];
        const facts = appState.canonFacts || [];
        if (items.length === 0 && facts.length === 0) {
            if (!silent) showToast("⚠️ Aucun objet ni fait canonique dans votre Bible Centrale.");
            return 0;
        }
        if (!Array.isArray(appState.moodboard)) appState.moodboard = [];
        let added = 0;

        items.forEach(it => {
            const nameLow = (it.name || '').trim().toLowerCase();
            const exists = appState.moodboard.some(m =>
                (m._sourceItemId && m._sourceItemId === it.id) ||
                ((m.caption || '').trim().toLowerCase() === nameLow && m.tag === 'Ambiance & Référence')
            );
            if (exists) return;
            const notes = [it.category ? `Objet (${it.category})` : 'Objet', it.description || it.significance || ''].filter(Boolean).join(' — ');
            const card = {
                id: createUID(),
                _sourceItemId: it.id,
                caption: `🎒 ${it.name || 'Objet'}`,
                tag: 'Ambiance & Référence',
                notes,
                image: (it.image && String(it.image).trim()) ? it.image : '',
                prompt: it.imagePrompt || '',
                palette: ['#78350f', '#d97706', '#fbbf24', '#1e293b', '#fef3c7']
            };
            if (!card.image) {
                card.image = buildMoodboardPaletteArtSVG(card);
                card._autoArt = true;
            }
            appState.moodboard.push(card);
            added++;
        });

        facts.forEach(f => {
            const titleLow = (f.title || '').trim().toLowerCase();
            const exists = appState.moodboard.some(m =>
                (m._sourceFactId && m._sourceFactId === f.id) ||
                ((m.caption || '').trim().toLowerCase().includes(titleLow) && titleLow && m.tag === 'Ambiance & Référence')
            );
            if (exists) return;
            const notes = [f.category ? `Fait (${f.category})` : 'Règle / Lore', f.details || ''].filter(Boolean).join(' — ');
            const card = {
                id: createUID(),
                _sourceFactId: f.id,
                caption: `📜 ${f.title || 'Fait canonique'}`,
                tag: 'Ambiance & Référence',
                notes,
                image: (f.image && String(f.image).trim()) ? f.image : '',
                prompt: f.imagePrompt || '',
                palette: ['#4c1d95', '#7c3aed', '#c4b5fd', '#0f172a', '#fde68a']
            };
            if (!card.image) {
                card.image = buildMoodboardPaletteArtSVG(card);
                card._autoArt = true;
            }
            appState.moodboard.push(card);
            added++;
        });

        if (!silent) {
            activeMoodTag = 'Ambiance & Référence';
            saveData();
            renderMoodboard();
            if (added > 0) showToast(`✨ ${added} objet(s) & fait(s) ajouté(s) dans « Ambiance & Référence » !`);
            else showToast("✅ Tous les objets et faits de la Bible sont déjà dans « Ambiance & Référence ».");
        }
        return added;
    }

    function importActPalettesToMoodboard(silent = false) {
        if (!Array.isArray(appState.moodboard)) appState.moodboard = [];
        const actDefs = [
            {
                key: 'act1',
                caption: 'Palette Acte I — Monde Ordinaire & Départ',
                notes: 'Tons chaleureux, naturels et accueillants posant le quotidien avant la bascule.',
                palette: ['#15803d', '#ca8a04', '#fef3c7', '#78350f', '#1e293b']
            },
            {
                key: 'act2',
                caption: 'Palette Acte II — Épreuves & Caverne',
                notes: 'Montée en tension : contrastes froids, clair-obscur, ombres profondes et accents dramatiques.',
                palette: ['#0f172a', '#1e3a8a', '#38bdf8', '#475569', '#d97706']
            },
            {
                key: 'act3',
                caption: 'Palette Acte III — Climax & Résolution',
                notes: 'Contraste maximal entre l\'intensité du climax et la lumière apaisée du retour.',
                palette: ['#991b1b', '#f97316', '#fde047', '#0f172a', '#10b981']
            }
        ];
        let added = 0;
        actDefs.forEach(a => {
            const exists = appState.moodboard.some(m => m._sourceActPalette === a.key);
            if (exists) return;
            const card = {
                id: createUID(),
                _sourceActPalette: a.key,
                caption: a.caption,
                tag: 'Palette / Couleurs',
                notes: a.notes,
                image: '',
                prompt: appState.aiStyle ? `${a.caption}, color script, ${appState.aiStyle}` : `${a.caption}, cinematic color script`,
                palette: a.palette
            };
            card.image = buildMoodboardPaletteArtSVG(card);
            card._autoArt = true;
            appState.moodboard.push(card);
            added++;
        });
        if (!silent) {
            activeMoodTag = 'Palette / Couleurs';
            saveData();
            renderMoodboard();
            if (added > 0) showToast(`🎨 ${added} palette(s) d'Actes ajoutée(s) dans « Palette / Couleurs » !`);
            else showToast("✅ Les palettes des 3 Actes sont déjà présentes.");
        }
        return added;
    }

    function syncAllBibleToMoodboard() {
        const beforeCount = (appState.moodboard || []).length;
        // Persos
        const chars = appState.characters || [];
        if (!Array.isArray(appState.moodboard)) appState.moodboard = [];
        let cAdded = 0;
        chars.forEach(c => {
            const exists = appState.moodboard.some(m =>
                (m._sourceCharId && m._sourceCharId === c.id) ||
                ((m.caption || '').trim().toLowerCase() === (c.name || '').trim().toLowerCase() && m.tag === 'Personnages & Costumes')
            );
            if (exists) return;
            const img = (c.image && String(c.image).trim())
                ? c.image
                : (typeof getArchetypeAvatarSVG === 'function' ? getArchetypeAvatarSVG(c.archetype || 'Allié') : '');
            const notes = [c.archetype ? `Archétype : ${c.archetype}` : '', c.appearance || ''].filter(Boolean).join(' — ');
            appState.moodboard.push({
                id: createUID(),
                _sourceCharId: c.id,
                caption: c.name || 'Personnage',
                tag: 'Personnages & Costumes',
                notes,
                image: img,
                prompt: c.imagePrompt || '',
                palette: []
            });
            cAdded++;
        });
        const lAdded = importBibleLocsToMoodboard(true);
        const ifAdded = importBibleItemsAndFactsToMoodboard(true);
        const pAdded = importActPalettesToMoodboard(true);
        const total = cAdded + lAdded + ifAdded + pAdded;

        activeMoodTag = 'Tous';
        saveData();
        renderMoodboard();
        if (total > 0) {
            showToast(`🔄 Moodboard synchronisé : +${cAdded} persos, +${lAdded} lieux, +${ifAdded} objets/faits, +${pAdded} palettes !`, 5000);
        } else {
            showToast(`✅ Le Moodboard est déjà synchronisé avec toute la Bible (${beforeCount} cartes).`);
        }
    }

    // Enrichir la barre de filtres avec des boutons rapides par catégorie de la Bible
    const _v785PrevRenderMoodboard = renderMoodboard;
    renderMoodboard = function() {
        _v785PrevRenderMoodboard();
        const filterBar = document.getElementById('moodFilterBar');
        if (!filterBar) return;
        const cLen = (appState.characters || []).length;
        const lLen = (appState.locations || []).length;
        const ifLen = (appState.items || []).length + (appState.canonFacts || []).length;
        const syncStrip = document.createElement('div');
        syncStrip.style.cssText = 'width:100%; display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-top:6px; padding-top:8px; border-top:1px dashed var(--border); font-size:0.76rem; color:var(--text-muted);';
        syncStrip.innerHTML = `
            <span>Importer depuis la Bible :</span>
            <button type="button" class="btn-mini" onclick="importBibleCharsToMoodboard()">🎭 Persos &amp; Costumes (${cLen})</button>
            <button type="button" class="btn-mini" onclick="importBibleLocsToMoodboard()">📍 Lieux → Décors (${lLen})</button>
            <button type="button" class="btn-mini" onclick="importBibleItemsAndFactsToMoodboard()">🎒 Objets &amp; 📜 Faits → Ambiance (${ifLen})</button>
            <button type="button" class="btn-mini" onclick="importActPalettesToMoodboard()">🎨 Palettes 3 Actes</button>
        `;
        filterBar.appendChild(syncStrip);
    };


    // =========================================================================
    // V78.6 : ANALYSE MOODBOARD NON-DESTRUCTIVE (NE PERD PLUS NOM, PROMPT NI STYLE GLOBAL)
    // =========================================================================
    function _v786MergeStyleIntoPrompt(existingPrompt, styleAddition) {
        const base = String(existingPrompt || '').trim();
        const add = String(styleAddition || '').trim();
        if (!base) return add;
        if (!add) return base;
        // Retire un éventuel ancien bloc [Analyse visuelle : ...] avant de réinjecter le nouveau
        const cleanedBase = base.replace(/\s*\|\s*Style analysé\s*:.*$/i, '').trim();
        // Extrait les flags type --ar 2.39:1 en fin de prompt pour les garder à la fin
        const flagMatch = cleanedBase.match(/(\s--[a-z0-9_-]+(?:\s+[^\s]+)?)+$/i);
        const flags = flagMatch ? flagMatch[0].trim() : '';
        const core = flags ? cleanedBase.slice(0, cleanedBase.length - flagMatch[0].length).trim() : cleanedBase;
        // Évite les doublons si le texte additionnel est déjà contenu
        if (core.toLowerCase().includes(add.toLowerCase())) return cleanedBase;
        return `${core}, ${add}${flags ? ' ' + flags : ''}`;
    }

    function _v786IsDefaultMoodCaption(cap) {
        const c = String(cap || '').trim().toLowerCase();
        return !c || c === 'référence film' || c === 'référence film / décor' || c === 'image collée';
    }

    analyzeMoodboardImage = async function(itemId) {
        const item = (appState.moodboard || []).find(m => m.id === itemId);
        if (!item || !item.image) return;
        if (typeof recordHistorySnapshot === 'function') recordHistorySnapshot(true);

        const isCharCard = (item.tag === 'Personnages & Costumes') || !!item._sourceCharId;
        showToast(isCharCard ? "🔍 Extraction palette & lumière du personnage..." : "🔍 Analyse visuelle non-destructive en cours...");

        const offlineData = await analyzeImageOfflineCanvas(item.image);
        if (offlineData && Array.isArray(offlineData.palette) && offlineData.palette.length > 0) {
            item.palette = offlineData.palette;
        }
        const palSummary = (item.palette && item.palette.length) ? `palette (${item.palette.join(', ')})` : '';
        const offlineEnrich = [offlineData.lighting, palSummary].filter(Boolean).join(', ');

        if (getGeminiKey()) {
            try {
                const visionPrompt = isCharCard
                    ? `Tu es un chef costumier et directeur de la photographie. Analyse ce portrait/costume de personnage. Réponds en JSON avec 3 clés : "filmStyleSummary" (courte note costume/lumière en français, max 12 mots), "globalStyleSuffix" (court ajout lumière/colorimétrie en anglais, max 15 mots), "referencePrompt" (détails visuels complémentaires de costume et d'éclairage en anglais).`
                    : `Tu es un directeur de la photographie. Analyse cette image de référence. Réponds en JSON avec 3 clés : "filmStyleSummary" (résumé en français max 15 mots), "globalStyleSuffix" (suffixe technique en anglais résumant lumière, optique, colorimétrie), "referencePrompt" (description visuelle complète en anglais).`;
                const aiResult = await callGeminiVision(item.image, visionPrompt);
                if (aiResult) {
                    // Ne jamais écraser le nom d'un personnage ou un titre déjà personnalisé
                    if (_v786IsDefaultMoodCaption(item.caption) && aiResult.filmStyleSummary) {
                        item.caption = aiResult.filmStyleSummary;
                    } else if (aiResult.filmStyleSummary && !(item.notes || '').includes(aiResult.filmStyleSummary)) {
                        item.notes = item.notes ? `${item.notes}\nAnalyse : ${aiResult.filmStyleSummary}` : aiResult.filmStyleSummary;
                    }
                    // Fusion non-destructive dans le prompt existant
                    const addition = aiResult.globalStyleSuffix || aiResult.referencePrompt || offlineEnrich;
                    item.prompt = _v786MergeStyleIntoPrompt(item.prompt, addition);

                    // Ne jamais écraser le style global du film depuis une fiche personnage
                    if (!isCharCard && aiResult.globalStyleSuffix) {
                        const curGlobal = String(appState.aiStyle || '').trim();
                        if (!curGlobal) {
                            appState.aiStyle = aiResult.globalStyleSuffix;
                        } else if (!curGlobal.toLowerCase().includes(aiResult.globalStyleSuffix.toLowerCase())) {
                            appState.aiStyle = _v786MergeStyleIntoPrompt(curGlobal, aiResult.globalStyleSuffix);
                        }
                        const styEl = document.getElementById('projectAiStyle');
                        if (styEl) styEl.value = appState.aiStyle;
                    }
                    saveData();
                    renderMoodboard();
                    showToast(isCharCard
                        ? "✨ Palette & éclairage ajoutés au personnage (prompt & nom préservés) !"
                        : "✨ Style extrait et fusionné sans écraser vos éléments !");
                    return;
                }
            } catch (e) { console.warn(e); }
        }

        // Mode hors-ligne : fusion non-destructive (ne détruit plus item.prompt ni appState.aiStyle)
        item.prompt = _v786MergeStyleIntoPrompt(item.prompt, offlineEnrich || offlineData.styleTags);
        if (!isCharCard) {
            const curGlobal = String(appState.aiStyle || '').trim();
            if (!curGlobal) {
                appState.aiStyle = offlineData.styleTags;
            } else if (offlineEnrich && !curGlobal.toLowerCase().includes(offlineData.lighting.toLowerCase())) {
                appState.aiStyle = _v786MergeStyleIntoPrompt(curGlobal, offlineEnrich);
            }
            const styEl = document.getElementById('projectAiStyle');
            if (styEl) styEl.value = appState.aiStyle;
        }
        saveData();
        renderMoodboard();
        showToast(isCharCard
            ? "🎨 Palette & lumière ajoutées au personnage (prompt existant préservé) !"
            : "🎨 Palette & éclairage fusionnés sans écraser votre prompt !");
    };

    // Clarifier le libellé du bouton sur les cartes Personnages & Costumes
    const _v786PrevRenderMoodboard = renderMoodboard;
    renderMoodboard = function() {
        _v786PrevRenderMoodboard();
        const grid = document.getElementById('moodboardGrid');
        if (!grid) return;
        grid.querySelectorAll('.mood-card').forEach(card => {
            const sel = card.querySelector('select');
            const btn = card.querySelector('.btn-ai-vision');
            if (sel && btn && sel.value === 'Personnages & Costumes') {
                btn.textContent = '🔍 Extraire palette & enrichir';
                btn.title = 'Extrait la palette de couleurs et enrichit le prompt sans effacer le nom, les notes ni le style global du film';
            }
        });
    };


    // =========================================================================
    // V79 : MOODBOARD MUR VISUEL / GALERIE PUREREF (ZERO FORMULAIRE SUR LES CARTES)
    // =========================================================================
    let mbWallCategory = 'all';
    let mbWallDensity = localStorage.getItem('hj_mb_density_v79') || 'm';
    let mbWallItemsCache = [];
    let mbWallLbIndex = -1;

    function toggleMoodIdentityDrawer() {
        const dr = document.getElementById('mbIdentityDrawer');
        const lbl = document.getElementById('mbIdentityToggleLabel');
        if (!dr) return;
        const hidden = dr.classList.toggle('hidden');
        if (lbl) lbl.textContent = hidden ? 'Modifier ▾' : 'Replier ▴';
    }

    function updateMbIdentitySummary() {
        const el = document.getElementById('mbIdentitySummaryText');
        if (!el) return;
        const log = (appState.logline || '').trim();
        const thm = (appState.theme || '').trim();
        const sty = (appState.aiStyle || '').trim();
        const parts = [];
        if (log) parts.push(`« ${log.slice(0, 72)}${log.length > 72 ? '…' : ''} »`);
        else if (thm) parts.push(thm.slice(0, 72));
        if (sty) parts.push(`✨ ${sty.slice(0, 56)}${sty.length > 56 ? '…' : ''}`);
        el.textContent = parts.length ? `🎨 ${parts.join('  •  ')}` : '🎨 Identité visuelle, Logline & Style IA Global (cliquer pour éditer)';
    }

    function setMoodboardDensity(dens) {
        mbWallDensity = ['s', 'm', 'l'].includes(dens) ? dens : 'm';
        try { localStorage.setItem('hj_mb_density_v79', mbWallDensity); } catch (_) {}
        ['s', 'm', 'l'].forEach(k => {
            const b = document.getElementById('mbDens_' + k);
            if (b) b.classList.toggle('active', k === mbWallDensity);
        });
        const grid = document.getElementById('moodboardGrid');
        if (grid) {
            grid.classList.remove('density-s', 'density-m', 'density-l');
            grid.classList.add('density-' + mbWallDensity);
        }
    }

    function toggleMoodboardFullscreen(force) {
        const next = typeof force === 'boolean' ? force : !document.body.classList.contains('mb-wall-fullscreen');
        document.body.classList.toggle('mb-wall-fullscreen', next);
        const btn = document.getElementById('mbWallFsBtn');
        if (btn) btn.textContent = next ? '↙️ Quitter' : '⛶ Plein écran';
    }

    function buildMoodboardWallCatalog() {
        normalizeMoodboardItems(appState);
        const list = [];

        // 1. Références Moodboard manuelles (on ignore les copies auto-synchronisées si la source Bible existe déjà)
        const charIds = new Set((appState.characters || []).map(c => c.id));
        const locIds = new Set((appState.locations || []).map(l => l.id));
        const itemIds = new Set((appState.items || []).map(it => it.id));
        const factIds = new Set((appState.canonFacts || []).map(f => f.id));

        (appState.moodboard || []).forEach(m => {
            if (!m) return;
            if (m._sourceCharId && charIds.has(m._sourceCharId)) return;
            if (m._sourceLocId && locIds.has(m._sourceLocId)) return;
            if (m._sourceItemId && itemIds.has(m._sourceItemId)) return;
            if (m._sourceFactId && factIds.has(m._sourceFactId)) return;
            list.push({
                uid: `ref_${m.id}`,
                kind: 'ref',
                sourceId: m.id,
                badge: m.tag || '🖼️ Référence',
                title: m.caption || m.title || 'Référence visuelle',
                notes: m.notes || m.prompt || '',
                image: m.image || buildMoodboardPaletteArtSVG(m),
                palette: Array.isArray(m.palette) ? m.palette : []
            });
        });

        // 2. Personnages de la Bible (reflet direct en temps réel)
        (appState.characters || []).forEach(c => {
            const img = (c.image && String(c.image).trim())
                ? c.image
                : (typeof getArchetypeAvatarSVG === 'function' ? getArchetypeAvatarSVG(c.archetype || 'Allié') : '');
            if (!img) return;
            list.push({
                uid: `char_${c.id}`,
                kind: 'char',
                sourceId: c.id,
                badge: `👤 ${c.archetype || 'Personnage'}`,
                title: c.name || 'Personnage',
                notes: c.appearance || c.want || '',
                image: img,
                palette: []
            });
        });

        // 3. Lieux de la Bible
        (appState.locations || []).forEach(l => {
            const pal = typeof _mbPickLocPalette === 'function' ? _mbPickLocPalette(l) : ['#1e293b', '#334155', '#d4af37'];
            const fakeCard = { caption: l.name || 'Lieu', tag: l.narrativeRole || '📍 Lieu', notes: l.atmosphere || l.description || '', palette: pal };
            const img = (l.image && String(l.image).trim()) ? l.image : buildMoodboardPaletteArtSVG(fakeCard);
            list.push({
                uid: `loc_${l.id}`,
                kind: 'loc',
                sourceId: l.id,
                badge: `📍 ${l.prefix || 'Lieu'}`,
                title: l.name || 'Lieu',
                notes: l.atmosphere || l.description || '',
                image: img,
                palette: pal
            });
        });

        // 4. Scènes illustrées du séquencier
        const addStepScenes = (stepId, label) => {
            (appState.scenes && appState.scenes[stepId] || []).forEach(sc => {
                const effImg = typeof getSceneEffectiveImage === 'function' ? getSceneEffectiveImage(sc) : sc.image;
                if (!effImg) return;
                list.push({
                    uid: `scene_${stepId}_${sc.id}`,
                    kind: 'scene',
                    sourceId: sc.id,
                    stepId,
                    badge: `🎬 ${label}`,
                    title: sc.heading || 'Scène',
                    notes: sc.synopsis || sc.conflict || '',
                    image: effImg,
                    palette: []
                });
            });
        };
        addStepScenes(0, 'Non classé');
        HERO_STEPS.forEach(st => addStepScenes(st.id, `Ét. ${st.id}`));

        // 5. Objets & Faits de la Bible
        (appState.items || []).forEach(it => {
            const pal = ['#78350f', '#d97706', '#fbbf24', '#1e293b'];
            const img = (it.image && String(it.image).trim())
                ? it.image
                : buildMoodboardPaletteArtSVG({ caption: it.name, tag: `🎒 ${it.category || 'Objet'}`, notes: it.description || it.significance || '', palette: pal });
            list.push({
                uid: `item_${it.id}`,
                kind: 'lore',
                subKind: 'item',
                sourceId: it.id,
                badge: '🎒 Objet',
                title: it.name || 'Objet',
                notes: it.description || it.significance || '',
                image: img,
                palette: pal
            });
        });
        (appState.canonFacts || []).forEach(f => {
            const pal = ['#4c1d95', '#7c3aed', '#c4b5fd', '#0f172a'];
            const img = (f.image && String(f.image).trim())
                ? f.image
                : buildMoodboardPaletteArtSVG({ caption: f.title, tag: `📜 ${f.category || 'Fait'}`, notes: f.details || '', palette: pal });
            list.push({
                uid: `fact_${f.id}`,
                kind: 'lore',
                subKind: 'fact',
                sourceId: f.id,
                badge: '📜 Fait',
                title: f.title || 'Fait canonique',
                notes: f.details || '',
                image: img,
                palette: pal
            });
        });

        return list;
    }

    function openMbSourceEditor(item) {
        if (!item) return;
        closeMbWallLightbox();
        toggleMoodboardFullscreen(false);
        if (item.kind === 'char') {
            appState.selectedCharId = item.sourceId;
            switchView('characters');
            if (typeof setBibleSection === 'function') setBibleSection('characters');
            renderCharactersSidebar();
            renderCharacterEditor();
        } else if (item.kind === 'loc') {
            appState.selectedLocId = item.sourceId;
            switchView('characters');
            if (typeof setBibleSection === 'function') setBibleSection('locations');
            renderLocationsSidebar();
            renderLocationEditor();
        } else if (item.kind === 'scene') {
            switchView('write');
            if (typeof wsSelectScene === 'function') wsSelectScene(item.stepId, item.sourceId, true);
        } else if (item.subKind === 'item') {
            jumpToBibleItem(item.sourceId);
        } else if (item.subKind === 'fact') {
            jumpToBibleFact(item.sourceId);
        }
    }

    function pinMbTileToPureRef(idx) {
        const item = mbWallItemsCache[idx];
        if (!item || !item.image) return;
        if (typeof openPureRefPin === 'function') {
            openPureRefPin();
            if (typeof pureRefImages !== 'undefined' && Array.isArray(pureRefImages)) {
                const pos = pureRefImages.findIndex(p => p.src === item.image);
                if (pos === -1) {
                    pureRefImages.unshift({ src: item.image, label: item.title });
                    pureRefIdx = 0;
                } else {
                    pureRefIdx = pos;
                }
                if (typeof renderPureRefCurrent === 'function') renderPureRefCurrent();
            }
            showToast(`📌 « ${item.title} » épinglé en PureRef !`);
        }
    }

    function renameMoodboardRef(itemId) {
        const m = (appState.moodboard || []).find(x => x.id === itemId);
        if (!m) return;
        const next = prompt("Titre de cette référence visuelle :", m.caption || '');
        if (next === null) return;
        m.caption = next.trim() || 'Référence visuelle';
        saveData();
        renderMoodboard();
        if (mbWallLbIndex >= 0) openMbWallLightbox(mbWallLbIndex);
    }

    function openMbWallLightbox(idx) {
        const lb = document.getElementById('mbWallLightbox');
        if (!lb || !mbWallItemsCache.length) return;
        mbWallLbIndex = ((idx % mbWallItemsCache.length) + mbWallItemsCache.length) % mbWallItemsCache.length;
        const item = mbWallItemsCache[mbWallLbIndex];

        document.getElementById('mbLbBadge').textContent = item.badge || '';
        document.getElementById('mbLbTitle').textContent = item.title || '';
        document.getElementById('mbLbCounter').textContent = `${mbWallLbIndex + 1} / ${mbWallItemsCache.length}`;
        document.getElementById('mbLbImg').src = safeImageSrc(item.image) || '';
        document.getElementById('mbLbNotes').textContent = item.notes || '';

        const palEl = document.getElementById('mbLbPalette');
        const validPal = (item.palette || []).filter(h => /^#[0-9a-f]{3,8}$/i.test(String(h)));
        palEl.innerHTML = validPal.length
            ? `<span style="font-size:0.74rem; color:var(--text-muted);">Palette :</span>` +
              validPal.map(h => `<span class="swatch" style="background:${h};" title="${h}"></span>`).join('')
            : '';

        const footAct = document.getElementById('mbLbFootActions');
        let btns = `<button type="button" class="btn-mini" style="border-color:var(--ai-cyan); color:#a5f3fc;" onclick="pinMbTileToPureRef(${mbWallLbIndex})">📌 Épingler PureRef</button>`;
        if (item.kind === 'ref') {
            btns += `<button type="button" class="btn-mini" onclick="renameMoodboardRef(${item.sourceId})">✏️ Renommer</button>`;
            btns += `<button type="button" class="btn-mini" onclick="replaceMoodboardItemImage(${item.sourceId})">🖼️ Remplacer</button>`;
            btns += `<button type="button" class="btn-mini" style="color:#fca5a5; border-color:rgba(239,68,68,0.4);" onclick="deleteMoodItem(${item.sourceId}); closeMbWallLightbox();">🗑️ Retirer</button>`;
        } else {
            btns += `<button type="button" class="btn" style="padding:5px 11px; font-size:0.78rem;" onclick="openMbSourceEditor(mbWallItemsCache[${mbWallLbIndex}])">✏️ Ouvrir dans la Bible / Scène</button>`;
        }
        footAct.innerHTML = btns;

        lb.classList.remove('hidden');
    }

    function closeMbWallLightbox() {
        const lb = document.getElementById('mbWallLightbox');
        if (lb) lb.classList.add('hidden');
        mbWallLbIndex = -1;
    }

    function stepMbWallLightbox(delta) {
        if (mbWallLbIndex < 0 || !mbWallItemsCache.length) return;
        openMbWallLightbox(mbWallLbIndex + delta);
    }

    renderMoodboard = function() {
        const logEl = document.getElementById('projectLogline');
        const thmEl = document.getElementById('projectTheme');
        const styEl = document.getElementById('projectAiStyle');
        if (logEl) logEl.value = appState.logline || '';
        if (thmEl) thmEl.value = appState.theme || '';
        if (styEl) styEl.value = appState.aiStyle || '';
        updateMbIdentitySummary();
        setMoodboardDensity(mbWallDensity);

        const allItems = buildMoodboardWallCatalog();
        const counts = {
            all: allItems.length,
            ref: allItems.filter(x => x.kind === 'ref').length,
            char: allItems.filter(x => x.kind === 'char').length,
            loc: allItems.filter(x => x.kind === 'loc').length,
            scene: allItems.filter(x => x.kind === 'scene').length,
            lore: allItems.filter(x => x.kind === 'lore').length
        };

        const cats = [
            { id: 'all', label: `Tout (${counts.all})` },
            { id: 'ref', label: `🖼️ Références (${counts.ref})` },
            { id: 'char', label: `👤 Personnages (${counts.char})` },
            { id: 'loc', label: `📍 Lieux (${counts.loc})` },
            { id: 'scene', label: `🎬 Scènes (${counts.scene})` },
            { id: 'lore', label: `🎒 Objets & Faits (${counts.lore})` }
        ];

        const filterBar = document.getElementById('moodFilterBar');
        if (filterBar) {
            filterBar.innerHTML = cats.map(c =>
                `<button type="button" class="filter-pill ${mbWallCategory === c.id ? 'active' : ''}" onclick="mbWallCategory='${c.id}'; renderMoodboard();">${c.label}</button>`
            ).join('');
        }

        const filtered = mbWallCategory === 'all' ? allItems : allItems.filter(x => x.kind === mbWallCategory);
        mbWallItemsCache = filtered;

        const grid = document.getElementById('moodboardGrid');
        if (!grid) return;

        if (filtered.length === 0) {
            grid.innerHTML = `<div style="grid-column:1/-1; border:2px dashed var(--border); border-radius:10px; padding:44px 20px; text-align:center; color:var(--text-muted);">
                🎨 <strong>Glissez une image d'inspiration ici</strong>, appuyez sur <strong>Ctrl+V</strong> ou cliquez sur <strong>+ Image</strong>.
                ${mbWallCategory !== 'all' && allItems.length > 0 ? `<div style="margin-top:10px;"><button type="button" class="btn-mini" onclick="mbWallCategory='all'; renderMoodboard();">Afficher tout le mur (${allItems.length})</button></div>` : ''}
            </div>`;
            return;
        }

        grid.innerHTML = filtered.map((item, idx) => {
            const pal = (item.palette || []).filter(h => /^#[0-9a-f]{3,8}$/i.test(String(h)));
            const palStrip = pal.length
                ? `<div class="mb-tile-palette-strip">${pal.slice(0, 5).map(h => `<span style="background:${h};"></span>`).join('')}</div>`
                : '';
            const rightAct = item.kind === 'ref'
                ? `<button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); deleteMoodItem(${item.sourceId});" title="Retirer du Moodboard">✕</button>`
                : `<button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); openMbSourceEditor(mbWallItemsCache[${idx}]);" title="Modifier dans la Bible / Scène">✏️</button>`;

            return `
            <div class="mb-tile" onclick="openMbWallLightbox(${idx})" title="${escapeHtml(item.title)} — Cliquer pour agrandir">
                <img src="${safeImageAttr(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy">
                <span class="mb-tile-badge">${escapeHtml(item.badge)}</span>
                <div class="mb-tile-actions">
                    <button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); pinMbTileToPureRef(${idx});" title="Épingler en fenêtre flottante PureRef">📌</button>
                    ${rightAct}
                </div>
                <div class="mb-tile-overlay">
                    <div class="mb-tile-title">${escapeHtml(item.title)}</div>
                    ${item.notes ? `<div class="mb-tile-sub">${escapeHtml(item.notes.slice(0, 80))}</div>` : ''}
                    ${palStrip}
                </div>
            </div>`;
        }).join('');
    };

    // Quitter le plein écran Moodboard si on change de vue
    const _v79PrevSwitchView = switchView;
    switchView = function(viewName) {
        if (viewName !== 'moodboard' && document.body.classList.contains('mb-wall-fullscreen')) {
            toggleMoodboardFullscreen(false);
        }
        return _v79PrevSwitchView(viewName);
    };

    // Navigation clavier dans la Lightbox galerie & Échap plein écran
    document.addEventListener('keydown', (e) => {
        const lb = document.getElementById('mbWallLightbox');
        if (lb && !lb.classList.contains('hidden')) {
            if (e.key === 'ArrowRight') { e.preventDefault(); stepMbWallLightbox(1); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); stepMbWallLightbox(-1); }
            else if (e.key === 'Escape') { e.preventDefault(); closeMbWallLightbox(); }
            return;
        }
        if (e.key === 'Escape' && document.body.classList.contains('mb-wall-fullscreen')) {
            e.preventDefault();
            toggleMoodboardFullscreen(false);
        }
    });


    // =========================================================================
    // V80 : MOODBOARD SENSORIEL — MUSIQUES, SONS & AMBIANCES CINÉMA
    // =========================================================================
    let mbPlayingUid = null;

    function buildMoodboardAudioArtSVG(title, subtitle, accentHex) {
        const c = accentHex || '#a855f7';
        const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250">
            <defs>
                <radialGradient id="g1" cx="50%" cy="42%" r="60%">
                    <stop offset="0%" stop-color="${c}" stop-opacity="0.38"/>
                    <stop offset="100%" stop-color="#0a0d14" stop-opacity="1"/>
                </radialGradient>
            </defs>
            <rect width="400" height="250" fill="#0a0d14"/>
            <rect width="400" height="250" fill="url(#g1)"/>
            <circle cx="200" cy="108" r="62" fill="none" stroke="${c}" stroke-opacity="0.22" stroke-width="2"/>
            <circle cx="200" cy="108" r="88" fill="none" stroke="${c}" stroke-opacity="0.12" stroke-width="1.5"/>
            <text x="200" y="34" text-anchor="middle" fill="#cbd5e1" font-family="Segoe UI,sans-serif" font-size="11" opacity="0.72">${esc(subtitle || 'Ambiance sonore')}</text>
        </svg>`;
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }

    function openMbAddAudioModal() {
        const modal = document.getElementById('mbAddAudioModal');
        const grid = document.getElementById('mbAudioPresetsGrid');
        if (grid && typeof SCENE_MUSIC_PRESETS !== 'undefined') {
            grid.innerHTML = SCENE_MUSIC_PRESETS.map(p =>
                `<button type="button" class="mb-preset-chip" onclick="addMoodboardSynthPreset('${p.id}')">${p.icon || '🎵'} ${escapeHtml(p.label)}</button>`
            ).join('');
        }
        if (modal) modal.classList.remove('hidden');
    }

    function closeMbAddAudioModal() {
        const modal = document.getElementById('mbAddAudioModal');
        if (modal) modal.classList.add('hidden');
    }

    function addMoodboardSynthPreset(presetId) {
        const preset = (typeof SCENE_MUSIC_PRESETS !== 'undefined' ? SCENE_MUSIC_PRESETS : []).find(p => p.id === presetId);
        if (!preset) return;
        if (!Array.isArray(appState.moodboard)) appState.moodboard = [];
        appState.moodboard.push({
            id: createUID(),
            mediaType: 'audio',
            caption: `${preset.icon || '🎵'} ${preset.label}`,
            tag: 'Musiques & Sons',
            notes: preset.moodFr || 'Ambiance musicale synthétique hors-ligne',
            audio: { sourceType: 'synth', preset: preset.id, title: preset.label, volume: 0.6, loop: true, fade: true },
            image: '',
            palette: ['#4c1d95', '#a855f7', '#d4af37']
        });
        closeMbAddAudioModal();
        saveData();
        renderMoodboard();
        showToast(`🎵 Ambiance « ${preset.label} » ajoutée au Moodboard !`);
    }

    function handleMoodboardAudioFileObj(file) {
        if (!file || !file.type.startsWith('audio/')) {
            showToast("⚠️ Sélectionnez un fichier audio (.mp3, .wav, .ogg, .m4a…).");
            return;
        }
        const cleanTitle = file.name.replace(/\.[^.]+$/, '') || 'Piste audio';
        const maxEmbedBytes = 5 * 1024 * 1024;
        const finishAdd = (srcUrl, noteInfo) => {
            if (!Array.isArray(appState.moodboard)) appState.moodboard = [];
            appState.moodboard.push({
                id: createUID(),
                mediaType: 'audio',
                caption: cleanTitle,
                tag: 'Musiques & Sons',
                notes: noteInfo,
                audio: { sourceType: 'file', src: srcUrl, title: cleanTitle, volume: 0.7, loop: true, fade: true },
                image: '',
                palette: ['#312e81', '#a855f7', '#38bdf8']
            });
            saveData();
            renderMoodboard();
            showToast(`🎵 « ${cleanTitle} » ajouté au Moodboard !`);
        };
        if (file.size > maxEmbedBytes) {
            const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
            if (window.HJStore && HJStore.ok && typeof HJStore.saveBlob === 'function') {
                HJStore.saveBlob(file).then(blobUrl => {
                    finishAdd(blobUrl, `Fichier audio local (${sizeMb} Mo — stocké en IndexedDB)`);
                }).catch(() => {
                    const blobUrl = URL.createObjectURL(file);
                    finishAdd(blobUrl, `Fichier audio local (${sizeMb} Mo — session courante)`);
                });
                return;
            }
            const blobUrl = URL.createObjectURL(file);
            finishAdd(blobUrl, `Fichier audio local (${sizeMb} Mo — session courante)`);
            return;
        }
        const reader = new FileReader();
        reader.onload = (ev) => {
            finishAdd(ev.target.result, `Fichier audio local (${Math.max(1, Math.round(file.size / 1024))} Ko)`);
        };
        reader.readAsDataURL(file);
    }

    function handleMoodboardAudioUpload(event) {
        const file = event.target.files && event.target.files[0];
        if (file) handleMoodboardAudioFileObj(file);
        event.target.value = '';
    }

    function addMoodboardAudioByUrl() {
        const url = prompt("Collez l'URL directe d'un fichier audio (.mp3, .wav, .ogg) :");
        if (!url || !url.trim()) return;
        const clean = typeof safeAudioSrc === 'function' ? safeAudioSrc(url.trim()) : url.trim();
        if (!clean) { showToast("⚠️ URL audio non autorisée."); return; }
        const title = prompt("Nom de cette musique ou ambiance sonore :", "Référence musicale") || "Référence musicale";
        if (!Array.isArray(appState.moodboard)) appState.moodboard = [];
        appState.moodboard.push({
            id: createUID(),
            mediaType: 'audio',
            caption: title.trim(),
            tag: 'Musiques & Sons',
            notes: url.trim(),
            audio: { sourceType: 'url', src: clean, title: title.trim(), volume: 0.7, loop: true, fade: true },
            image: '',
            palette: ['#1e3a8a', '#8b5cf6', '#06b6d4']
        });
        saveData();
        renderMoodboard();
        showToast(`🎵 « ${title.trim()} » ajouté au Moodboard !`);
    }

    // Support glisser-déposer de fichiers audio directement sur le Moodboard
    const _v80MbArea = document.getElementById('moodboardMainArea');
    if (_v80MbArea) {
        _v80MbArea.addEventListener('drop', (e) => {
            if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                const f = e.dataTransfer.files[0];
                if (f && f.type && f.type.startsWith('audio/')) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    _v80MbArea.classList.remove('drop-zone-active');
                    handleMoodboardAudioFileObj(f);
                }
            }
        }, true);
    }

    function updateMbAudioPlayerBarUI() {
        const bar = document.getElementById('mbAudioPlayerBar');
        const titleEl = document.getElementById('mbPlayerTitle');
        const btn = document.getElementById('mbPlayerPlayBtn');
        if (!bar) return;
        if (!mbPlayingUid) {
            bar.classList.add('hidden');
            return;
        }
        const cur = mbWallItemsCache.find(x => x.uid === mbPlayingUid) || buildMoodboardWallCatalog().find(x => x.uid === mbPlayingUid);
        if (!cur) {
            bar.classList.add('hidden');
            return;
        }
        if (titleEl) titleEl.textContent = `🎵 ${cur.title}`;
        if (btn) btn.textContent = '⏸️';
        bar.classList.remove('hidden');
    }

    function toggleMbAudioPlay(idx) {
        const item = mbWallItemsCache[idx];
        if (!item || !item.audio) return;
        if (mbPlayingUid === item.uid) {
            stopMbAudioPlayback();
            return;
        }
        const volEl = document.getElementById('mbPlayerVolume');
        const vol = volEl ? parseFloat(volEl.value) : (item.audio.volume || 0.65);
        const cfg = Object.assign({}, item.audio, { volume: isNaN(vol) ? 0.65 : vol, loop: true });
        mbPlayingUid = item.uid;
        if (typeof playSceneMusicConfig === 'function') {
            playSceneMusicConfig(cfg, 'mb_' + item.uid);
        }
        updateMbAudioPlayerBarUI();
        renderMoodboard();
    }

    function toggleCurrentMbAudio() {
        if (mbPlayingUid) stopMbAudioPlayback();
    }

    function stopMbAudioPlayback() {
        mbPlayingUid = null;
        if (typeof stopSceneMusic === 'function') stopSceneMusic(true);
        updateMbAudioPlayerBarUI();
        if (!document.getElementById('viewMoodboard').classList.contains('hidden')) renderMoodboard();
    }

    function setMbAudioVolume(val) {
        const v = Math.max(0, Math.min(1, parseFloat(val) || 0.6));
        if (typeof hjMusicState !== 'undefined') {
            hjMusicState.baseVolume = v;
            if (hjMusicState.audioEl) hjMusicState.audioEl.volume = v;
            if (hjMusicState.synthGain && hjMusicState.audioCtx) {
                try { hjMusicState.synthGain.gain.setTargetAtTime(v * 0.25, hjMusicState.audioCtx.currentTime, 0.08); } catch (_) {}
            }
        }
    }

    // Étendre buildMoodboardWallCatalog pour inclure les pistes audio du Moodboard et des Scènes
    const _v80PrevBuildCatalog = buildMoodboardWallCatalog;
    buildMoodboardWallCatalog = function() {
        const base = _v80PrevBuildCatalog().filter(x => {
            if (x.kind === 'ref') {
                const raw = (appState.moodboard || []).find(m => m.id === x.sourceId);
                if (raw && (raw.mediaType === 'audio' || raw.audio)) return false;
            }
            return true;
        });

        const audioList = [];
        // 1. Pistes audio ajoutées directement au Moodboard
        (appState.moodboard || []).forEach(m => {
            if (!m || !(m.mediaType === 'audio' || m.audio)) return;
            const sub = (m.audio && m.audio.sourceType === 'synth') ? '🎹 Ambiance hors-ligne' : '🎵 Piste audio';
            audioList.push({
                uid: `mbaudio_${m.id}`,
                kind: 'audio',
                sourceId: m.id,
                isMoodAudio: true,
                badge: sub,
                title: m.caption || (m.audio && m.audio.title) || 'Piste audio',
                notes: m.notes || '',
                audio: m.audio,
                image: buildMoodboardAudioArtSVG(m.caption, sub, '#a855f7'),
                palette: Array.isArray(m.palette) && m.palette.length ? m.palette : ['#4c1d95', '#a855f7', '#d4af37']
            });
        });

        // 2. Musiques déjà configurées sur les scènes du séquencier (reflet automatique)
        const addSceneAudios = (stepId, label) => {
            (appState.scenes && appState.scenes[stepId] || []).forEach(sc => {
                if (!sc || !sc.music || !sc.music.sourceType || sc.music.sourceType === 'none') return;
                const mTitle = sc.music.title || (sc.music.sourceType === 'synth' ? `Ambiance ${sc.music.preset || ''}` : 'Musique de scène');
                audioList.push({
                    uid: `scaudio_${stepId}_${sc.id}`,
                    kind: 'audio',
                    sourceId: sc.id,
                    stepId,
                    isMoodAudio: false,
                    badge: `🎬 ${label} • Audio`,
                    title: mTitle,
                    notes: sc.heading || '',
                    audio: sc.music,
                    image: buildMoodboardAudioArtSVG(mTitle, sc.heading || label, '#06b6d4'),
                    palette: ['#0f172a', '#06b6d4', '#a855f7']
                });
            });
        };
        addSceneAudios(0, 'Non classé');
        HERO_STEPS.forEach(st => addSceneAudios(st.id, `Ét. ${st.id}`));

        return [...audioList, ...base];
    };

    // Étendre renderMoodboard pour afficher le filtre 🎵 Musiques & Sons et les tuiles audio jouables
    renderMoodboard = function() {
        const logEl = document.getElementById('projectLogline');
        const thmEl = document.getElementById('projectTheme');
        const styEl = document.getElementById('projectAiStyle');
        if (logEl) logEl.value = appState.logline || '';
        if (thmEl) thmEl.value = appState.theme || '';
        if (styEl) styEl.value = appState.aiStyle || '';
        updateMbIdentitySummary();
        setMoodboardDensity(mbWallDensity);

        const allItems = buildMoodboardWallCatalog();
        const counts = {
            all: allItems.length,
            ref: allItems.filter(x => x.kind === 'ref').length,
            audio: allItems.filter(x => x.kind === 'audio').length,
            char: allItems.filter(x => x.kind === 'char').length,
            loc: allItems.filter(x => x.kind === 'loc').length,
            scene: allItems.filter(x => x.kind === 'scene').length,
            lore: allItems.filter(x => x.kind === 'lore').length
        };

        const cats = [
            { id: 'all', label: `Tout (${counts.all})` },
            { id: 'audio', label: `🎵 Musiques & Sons (${counts.audio})` },
            { id: 'ref', label: `🖼️ Références (${counts.ref})` },
            { id: 'char', label: `👤 Personnages (${counts.char})` },
            { id: 'loc', label: `📍 Lieux (${counts.loc})` },
            { id: 'scene', label: `🎬 Scènes (${counts.scene})` },
            { id: 'lore', label: `🎒 Objets & Faits (${counts.lore})` }
        ];

        const filterBar = document.getElementById('moodFilterBar');
        if (filterBar) {
            filterBar.innerHTML = cats.map(c =>
                `<button type="button" class="filter-pill ${mbWallCategory === c.id ? 'active' : ''}" onclick="mbWallCategory='${c.id}'; renderMoodboard();">${c.label}</button>`
            ).join('');
        }

        const filtered = mbWallCategory === 'all' ? allItems : allItems.filter(x => x.kind === mbWallCategory);
        mbWallItemsCache = filtered;

        const grid = document.getElementById('moodboardGrid');
        if (!grid) return;

        if (filtered.length === 0) {
            grid.innerHTML = `<div style="grid-column:1/-1; border:2px dashed var(--border); border-radius:10px; padding:44px 20px; text-align:center; color:var(--text-muted);">
                ${mbWallCategory === 'audio'
                    ? `🎵 <strong>Aucune musique ou ambiance sonore pour l'instant.</strong><div style="margin-top:10px;"><button type="button" class="btn" style="background:#a855f7; color:#ffffff;" onclick="openMbAddAudioModal()">+ 🎵 Ajouter une musique ou ambiance</button></div>`
                    : `🎨 <strong>Glissez une image ou un fichier audio ici</strong>, appuyez sur <strong>Ctrl+V</strong> ou utilisez <strong>+ Image</strong> / <strong>+ 🎵 Audio</strong>.`}
                ${mbWallCategory !== 'all' && allItems.length > 0 ? `<div style="margin-top:10px;"><button type="button" class="btn-mini" onclick="mbWallCategory='all'; renderMoodboard();">Afficher tout le mur (${allItems.length})</button></div>` : ''}
            </div>`;
            updateMbAudioPlayerBarUI();
            return;
        }

        grid.innerHTML = filtered.map((item, idx) => {
            const pal = (item.palette || []).filter(h => /^#[0-9a-f]{3,8}$/i.test(String(h)));
            const palStrip = pal.length
                ? `<div class="mb-tile-palette-strip">${pal.slice(0, 5).map(h => `<span style="background:${h};"></span>`).join('')}</div>`
                : '';

            if (item.kind === 'audio') {
                const isPlaying = mbPlayingUid === item.uid;
                const audioActions = item.isMoodAudio
                    ? `<button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); renameMoodboardRef(${item.sourceId});" title="Renommer">✏️</button>
                       <button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); if(mbPlayingUid==='${item.uid}') stopMbAudioPlayback(); deleteMoodItem(${item.sourceId});" title="Retirer du Moodboard">✕</button>`
                    : `<button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); openMbSourceEditor({kind:'scene', stepId:${item.stepId}, sourceId:${item.sourceId}});" title="Ouvrir la scène">🎬</button>`;
                return `
                <div class="mb-tile is-audio ${isPlaying ? 'is-playing' : ''}" onclick="toggleMbAudioPlay(${idx})" title="${escapeHtml(item.title)} — Cliquer pour écouter / mettre en pause">
                    <img src="${safeImageAttr(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy">
                    <span class="mb-tile-badge">${escapeHtml(item.badge)}</span>
                    <div class="mb-tile-actions">${audioActions}</div>
                    <button type="button" class="mb-audio-center-btn" onclick="event.stopPropagation(); toggleMbAudioPlay(${idx});" aria-label="${isPlaying ? 'Pause' : 'Lire'}">${isPlaying ? '⏸️' : '▶'}</button>
                    <div class="mb-audio-bars"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
                    <div class="mb-tile-overlay">
                        <div class="mb-tile-title">${escapeHtml(item.title)}</div>
                        ${item.notes ? `<div class="mb-tile-sub">${escapeHtml(item.notes.slice(0, 80))}</div>` : ''}
                        ${palStrip}
                    </div>
                </div>`;
            }

            const rightAct = item.kind === 'ref'
                ? `<button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); deleteMoodItem(${item.sourceId});" title="Retirer du Moodboard">✕</button>`
                : `<button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); openMbSourceEditor(mbWallItemsCache[${idx}]);" title="Modifier dans la Bible / Scène">✏️</button>`;

            return `
            <div class="mb-tile" onclick="openMbWallLightbox(${idx})" title="${escapeHtml(item.title)} — Cliquer pour agrandir">
                <img src="${safeImageAttr(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy">
                <span class="mb-tile-badge">${escapeHtml(item.badge)}</span>
                <div class="mb-tile-actions">
                    <button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); pinMbTileToPureRef(${idx});" title="Épingler en fenêtre flottante PureRef">📌</button>
                    ${rightAct}
                </div>
                <div class="mb-tile-overlay">
                    <div class="mb-tile-title">${escapeHtml(item.title)}</div>
                    ${item.notes ? `<div class="mb-tile-sub">${escapeHtml(item.notes.slice(0, 80))}</div>` : ''}
                    ${palStrip}
                </div>
            </div>`;
        }).join('');

        updateMbAudioPlayerBarUI();
    };


    // =========================================================================
    // V81 : DOSSIERS MOODBOARD, VIDÉOS DE RÉFÉRENCE & BRUITAGES GÉNÉRATIFS HORS-LIGNE
    // =========================================================================
    let mbActiveFolderId = 'all';
    let mbPlayingFoleyUid = null;
    const hjFoleyEngine = { ctx: null, masterGain: null, nodes: [], timers: [] };

    const MB_FOLEY_PRESETS = [
        { id: 'rain', label: 'Pluie battante', icon: '🌧️', notes: 'Pluie continue sur vitre et feuillage (génératif hors-ligne)', palette: ['#0f172a', '#0284c7', '#94a3b8'] },
        { id: 'fire', label: 'Feu de cheminée', icon: '🔥', notes: 'Foyer chaleureux et crépitements de braises (génératif hors-ligne)', palette: ['#451a03', '#ea580c', '#fbbf24'] },
        { id: 'wind', label: 'Vent & Rafales', icon: '🌬️', notes: 'Souffle de vent modulé en plaine ou montagne (génératif hors-ligne)', palette: ['#1e293b', '#64748b', '#cbd5e1'] },
        { id: 'ocean', label: 'Mer & Vagues', icon: '🌊', notes: 'Ressac lent et régulier sur la côte (génératif hors-ligne)', palette: ['#082f49', '#0369a1', '#7dd3fc'] },
        { id: 'night', label: 'Forêt nocturne', icon: '🌙', notes: 'Nuit calme, brise légère et grillons lointains (génératif hors-ligne)', palette: ['#052e16', '#166534', '#fde68a'] },
        { id: 'storm', label: 'Orage lointain', icon: '⛈️', notes: 'Pluie soutenue et grondements de tonnerre graves (génératif hors-ligne)', palette: ['#090d16', '#334155', '#38bdf8'] }
    ];

    function ensureMoodboardFolders() {
        if (!Array.isArray(appState.moodboardFolders)) {
            appState.moodboardFolders = [
                { id: 'fld_ambiance', name: 'Ambiances & Lumières', icon: '🎨' },
                { id: 'fld_decors', name: 'Décors & Lieux', icon: '🏛️' },
                { id: 'fld_costumes', name: 'Costumes & Silhouettes', icon: '🧥' },
                { id: 'fld_son', name: 'Univers Sonore', icon: '🎧' }
            ];
        }
        return appState.moodboardFolders;
    }

    function getFolderObjById(folderId) {
        if (!folderId || folderId === 'all' || folderId === 'none') return null;
        return ensureMoodboardFolders().find(f => f.id === folderId) || null;
    }

    function createMoodboardFolder() {
        const name = prompt("Nom du nouveau dossier Moodboard (ex : Acte I, Palettes, Références Caméra) :");
        if (!name || !name.trim()) return;
        const folders = ensureMoodboardFolders();
        const id = 'fld_' + createUID();
        folders.push({ id, name: name.trim().slice(0, 36), icon: '📁' });
        mbActiveFolderId = id;
        saveData();
        renderMoodboard();
        showToast(`📁 Dossier « ${name.trim()} » créé !`);
    }

    function renameActiveMoodboardFolder() {
        const fld = getFolderObjById(mbActiveFolderId);
        if (!fld) return;
        const next = prompt("Renommer ce dossier :", fld.name);
        if (!next || !next.trim()) return;
        fld.name = next.trim().slice(0, 36);
        saveData();
        renderMoodboard();
        showToast(`✏️ Dossier renommé en « ${fld.name} ».`);
    }

    function deleteActiveMoodboardFolder() {
        const fld = getFolderObjById(mbActiveFolderId);
        if (!fld) return;
        if (!confirm(`Supprimer le dossier « ${fld.name} » ?\nLes médias à l'intérieur seront conservés dans « Sans dossier ».`)) return;
        (appState.moodboard || []).forEach(m => {
            if (m && m.folderId === fld.id) delete m.folderId;
        });
        appState.moodboardFolders = ensureMoodboardFolders().filter(f => f.id !== fld.id);
        mbActiveFolderId = 'all';
        saveData();
        renderMoodboard();
        showToast(`🗑️ Dossier « ${fld.name} » supprimé (médias conservés).`);
    }

    function assignMoodboardItemToFolder(moodId, folderId) {
        const m = (appState.moodboard || []).find(x => x.id === moodId);
        if (!m) return;
        if (!folderId || folderId === 'none' || folderId === 'all') {
            delete m.folderId;
        } else {
            m.folderId = folderId;
        }
        saveData();
        renderMoodboard();
        const fld = getFolderObjById(m.folderId);
        showToast(fld ? `📁 Rangé dans « ${fld.name} »` : "📁 Retiré du dossier (Sans dossier)");
    }

    function promptAssignMoodboardFolder(moodId) {
        const m = (appState.moodboard || []).find(x => x.id === moodId);
        if (!m) return;
        const folders = ensureMoodboardFolders();
        const lines = folders.map((f, i) => `${i + 1}. ${f.icon || '📁'} ${f.name}`).join('\n');
        const ans = prompt(`Ranger « ${m.caption || 'Média'} » dans quel dossier ?\nEntrez le numéro (0 = Sans dossier, ou un nouveau nom) :\n\n${lines}`, '');
        if (ans === null) return;
        const trimmed = ans.trim();
        if (trimmed === '0' || trimmed === '') {
            assignMoodboardItemToFolder(moodId, 'none');
            return;
        }
        const num = parseInt(trimmed, 10);
        if (!isNaN(num) && num >= 1 && num <= folders.length) {
            assignMoodboardItemToFolder(moodId, folders[num - 1].id);
            return;
        }
        // Crée un nouveau dossier si texte libre
        const newId = 'fld_' + createUID();
        folders.push({ id: newId, name: trimmed.slice(0, 36), icon: '📁' });
        assignMoodboardItemToFolder(moodId, newId);
    }

    function _v81CurrentTargetFolderId() {
        return (mbActiveFolderId && mbActiveFolderId !== 'all' && mbActiveFolderId !== 'none') ? mbActiveFolderId : undefined;
    }

    // --- VIDÉOS DE RÉFÉRENCE ---
    function openMbAddVideoModal() {
        const m = document.getElementById('mbAddVideoModal');
        if (m) m.classList.remove('hidden');
    }
    function closeMbAddVideoModal() {
        const m = document.getElementById('mbAddVideoModal');
        if (m) m.classList.add('hidden');
    }

    function handleMoodboardVideoFileObj(file) {
        if (!file || !file.type.startsWith('video/')) {
            showToast("⚠️ Sélectionnez un fichier vidéo (.mp4, .webm, .mov…).");
            return;
        }
        const cleanTitle = file.name.replace(/\.[^.]+$/, '') || 'Extrait vidéo';
        const maxEmbedBytes = 4 * 1024 * 1024;
        const finishAdd = (srcUrl, noteInfo) => {
            if (!Array.isArray(appState.moodboard)) appState.moodboard = [];
            appState.moodboard.push({
                id: createUID(),
                mediaType: 'video',
                folderId: _v81CurrentTargetFolderId(),
                caption: cleanTitle,
                tag: 'Vidéos',
                notes: noteInfo,
                videoSrc: srcUrl,
                image: '',
                palette: ['#082f49', '#06b6d4', '#d4af37']
            });
            saveData();
            renderMoodboard();
            showToast(`🎬 Vidéo « ${cleanTitle} » ajoutée au Moodboard !`);
        };
        if (file.size > maxEmbedBytes) {
            const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
            if (window.HJStore && HJStore.ok && typeof HJStore.saveBlob === 'function') {
                HJStore.saveBlob(file).then(blobUrl => {
                    finishAdd(blobUrl, `Vidéo locale (${sizeMb} Mo — stockée en IndexedDB)`);
                }).catch(() => {
                    const blobUrl = URL.createObjectURL(file);
                    finishAdd(blobUrl, `Vidéo locale (${sizeMb} Mo — session courante)`);
                });
                return;
            }
            const blobUrl = URL.createObjectURL(file);
            finishAdd(blobUrl, `Vidéo locale (${sizeMb} Mo — session courante)`);
            return;
        }
        const reader = new FileReader();
        reader.onload = (ev) => {
            finishAdd(ev.target.result, `Vidéo locale (${(file.size / (1024 * 1024)).toFixed(1)} Mo)`);
        };
        reader.readAsDataURL(file);
    }

    function handleMoodboardVideoUpload(event) {
        const file = event.target.files && event.target.files[0];
        if (file) handleMoodboardVideoFileObj(file);
        event.target.value = '';
    }

    function addMoodboardVideoByUrl() {
        const url = prompt("Collez l'URL directe d'une vidéo (.mp4, .webm, .ogg) :");
        if (!url || !url.trim()) return;
        const clean = typeof safeVideoSrc === 'function' ? safeVideoSrc(url.trim()) : url.trim();
        if (!clean) { showToast("⚠️ URL vidéo non autorisée."); return; }
        const title = prompt("Titre de cet extrait vidéo :", "Référence vidéo") || "Référence vidéo";
        if (!Array.isArray(appState.moodboard)) appState.moodboard = [];
        appState.moodboard.push({
            id: createUID(),
            mediaType: 'video',
            folderId: _v81CurrentTargetFolderId(),
            caption: title.trim(),
            tag: 'Vidéos',
            notes: url.trim(),
            videoSrc: clean,
            image: '',
            palette: ['#082f49', '#38bdf8', '#d4af37']
        });
        saveData();
        renderMoodboard();
        showToast(`🎬 Vidéo « ${title.trim()} » ajoutée !`);
    }

    // Glisser-déposer de vidéos sur le Moodboard
    const _v81MbArea = document.getElementById('moodboardMainArea');
    if (_v81MbArea) {
        _v81MbArea.addEventListener('drop', (e) => {
            if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                const f = e.dataTransfer.files[0];
                if (f && f.type && f.type.startsWith('video/')) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    _v81MbArea.classList.remove('drop-zone-active');
                    handleMoodboardVideoFileObj(f);
                }
            }
        }, true);
    }

    // Affecter automatiquement le dossier actif aux nouvelles images/audios importées
    const _v81PrevHandleUpload = handleMoodboardUpload;
    handleMoodboardUpload = function(event) {
        const beforeLen = (appState.moodboard || []).length;
        _v81PrevHandleUpload(event);
        const fld = _v81CurrentTargetFolderId();
        if (fld) {
            setTimeout(() => {
                if ((appState.moodboard || []).length > beforeLen) {
                    appState.moodboard[appState.moodboard.length - 1].folderId = fld;
                    saveData();
                    renderMoodboard();
                }
            }, 350);
        }
    };

    const _v81PrevAddSynth = addMoodboardSynthPreset;
    addMoodboardSynthPreset = function(presetId) {
        _v81PrevAddSynth(presetId);
        const fld = _v81CurrentTargetFolderId();
        if (fld && appState.moodboard && appState.moodboard.length) {
            appState.moodboard[appState.moodboard.length - 1].folderId = fld;
            saveData();
            renderMoodboard();
        }
    };

    // --- MOTEUR WEB AUDIO DE BRUITAGES GÉNÉRATIFS HORS-LIGNE ---
    function stopMbFoleyPlayback() {
        hjFoleyEngine.timers.forEach(t => clearInterval(t));
        hjFoleyEngine.timers = [];
        hjFoleyEngine.nodes.forEach(n => {
            try { if (typeof n.stop === 'function') n.stop(); } catch (_) {}
            try { n.disconnect(); } catch (_) {}
        });
        hjFoleyEngine.nodes = [];
        mbPlayingFoleyUid = null;
        updateMbAudioPlayerBarUI();
    }

    function _v81CreateNoiseBuffer(ctx, colorType) {
        const len = ctx.sampleRate * 3;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, lastOut = 0;
        for (let i = 0; i < len; i++) {
            const white = Math.random() * 2 - 1;
            if (colorType === 'pink') {
                b0 = 0.99765 * b0 + white * 0.0990460;
                b1 = 0.96300 * b1 + white * 0.2965164;
                b2 = 0.57000 * b2 + white * 1.0526913;
                data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.11;
            } else if (colorType === 'brown') {
                lastOut = (lastOut + (0.02 * white)) / 1.02;
                data[i] = lastOut * 3.2;
            } else {
                data[i] = white * 0.35;
            }
        }
        return buf;
    }

    function startMbFoleySynth(foleyId, volume = 0.6) {
        stopMbFoleyPlayback();
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) { showToast("⚠️ Web Audio non supporté par ce navigateur."); return false; }
        if (!hjFoleyEngine.ctx) hjFoleyEngine.ctx = new AudioCtx();
        const ctx = hjFoleyEngine.ctx;
        if (ctx.state === 'suspended') { try { ctx.resume(); } catch (_) {} }

        const master = ctx.createGain();
        master.gain.setValueAtTime(0.001, ctx.currentTime);
        master.gain.linearRampToValueAtTime(Math.max(0.05, Math.min(1, volume)) * 0.45, ctx.currentTime + 0.6);
        master.connect(ctx.destination);
        hjFoleyEngine.masterGain = master;
        hjFoleyEngine.nodes.push(master);

        const spawnLoopNoise = (type, filterType, freq, q, gainVal) => {
            const src = ctx.createBufferSource();
            src.buffer = _v81CreateNoiseBuffer(ctx, type);
            src.loop = true;
            const flt = ctx.createBiquadFilter();
            flt.type = filterType;
            flt.frequency.value = freq;
            if (q) flt.Q.value = q;
            const g = ctx.createGain();
            g.gain.value = gainVal;
            src.connect(flt);
            flt.connect(g);
            g.connect(master);
            src.start();
            hjFoleyEngine.nodes.push(src, flt, g);
            return { src, flt, g };
        };

        if (foleyId === 'rain') {
            spawnLoopNoise('pink', 'bandpass', 1100, 0.7, 0.75);
            spawnLoopNoise('white', 'highpass', 3200, 0.5, 0.16);
        } else if (foleyId === 'wind') {
            const w = spawnLoopNoise('pink', 'bandpass', 420, 3.2, 0.9);
            const lfo = ctx.createOscillator();
            const lfoGain = ctx.createGain();
            lfo.frequency.value = 0.14;
            lfoGain.gain.value = 260;
            lfo.connect(lfoGain);
            lfoGain.connect(w.flt.frequency);
            lfo.start();
            hjFoleyEngine.nodes.push(lfo, lfoGain);
        } else if (foleyId === 'ocean') {
            const o = spawnLoopNoise('brown', 'lowpass', 520, 0.8, 0.85);
            const lfo = ctx.createOscillator();
            const lfoGain = ctx.createGain();
            lfo.frequency.value = 0.11;
            lfoGain.gain.value = 0.35;
            lfo.connect(lfoGain);
            lfoGain.connect(o.g.gain);
            lfo.start();
            hjFoleyEngine.nodes.push(lfo, lfoGain);
        } else if (foleyId === 'fire') {
            spawnLoopNoise('brown', 'lowpass', 180, 0.7, 0.85);
            const timer = setInterval(() => {
                if (!hjFoleyEngine.masterGain) return;
                if (Math.random() > 0.55) return;
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.value = 900 + Math.random() * 2400;
                const now = ctx.currentTime;
                g.gain.setValueAtTime(0.001, now);
                g.gain.exponentialRampToValueAtTime(0.18 + Math.random() * 0.25, now + 0.005);
                g.gain.exponentialRampToValueAtTime(0.001, now + 0.03 + Math.random() * 0.03);
                osc.connect(g);
                g.connect(master);
                osc.start(now);
                osc.stop(now + 0.07);
            }, 140);
            hjFoleyEngine.timers.push(timer);
        } else if (foleyId === 'night') {
            spawnLoopNoise('brown', 'lowpass', 240, 0.5, 0.32);
            const timer = setInterval(() => {
                if (!hjFoleyEngine.masterGain) return;
                if (Math.random() > 0.55) return;
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.value = 4100 + Math.random() * 350;
                const now = ctx.currentTime;
                g.gain.setValueAtTime(0.0001, now);
                g.gain.linearRampToValueAtTime(0.045, now + 0.04);
                g.gain.linearRampToValueAtTime(0.0001, now + 0.14);
                osc.connect(g);
                g.connect(master);
                osc.start(now);
                osc.stop(now + 0.16);
            }, 420);
            hjFoleyEngine.timers.push(timer);
        } else if (foleyId === 'storm') {
            spawnLoopNoise('pink', 'bandpass', 950, 0.7, 0.62);
            const timer = setInterval(() => {
                if (!hjFoleyEngine.masterGain) return;
                if (Math.random() > 0.45) return;
                const src = ctx.createBufferSource();
                src.buffer = _v81CreateNoiseBuffer(ctx, 'brown');
                const flt = ctx.createBiquadFilter();
                flt.type = 'lowpass';
                flt.frequency.value = 115;
                const g = ctx.createGain();
                const now = ctx.currentTime;
                g.gain.setValueAtTime(0.001, now);
                g.gain.linearRampToValueAtTime(0.95, now + 0.35);
                g.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
                src.connect(flt);
                flt.connect(g);
                g.connect(master);
                src.start(now);
                src.stop(now + 2.8);
            }, 3400);
            hjFoleyEngine.timers.push(timer);
        }
        return true;
    }

    function addMoodboardFoleyPreset(foleyId) {
        const preset = MB_FOLEY_PRESETS.find(p => p.id === foleyId);
        if (!preset) return;
        if (!Array.isArray(appState.moodboard)) appState.moodboard = [];
        appState.moodboard.push({
            id: createUID(),
            mediaType: 'audio',
            folderId: _v81CurrentTargetFolderId(),
            caption: `${preset.icon} ${preset.label}`,
            tag: 'Bruitages & Sons',
            notes: preset.notes,
            audio: { sourceType: 'foley', preset: preset.id, title: preset.label, volume: 0.65, loop: true },
            image: '',
            palette: preset.palette
        });
        closeMbAddAudioModal();
        saveData();
        renderMoodboard();
        showToast(`${preset.icon} Bruitage « ${preset.label} » ajouté au Moodboard !`);
    }

    // Peupler aussi la grille des bruitages dans #mbAddAudioModal
    const _v81PrevOpenAudioModal = openMbAddAudioModal;
    openMbAddAudioModal = function() {
        _v81PrevOpenAudioModal();
        const fGrid = document.getElementById('mbFoleyPresetsGrid');
        if (fGrid) {
            fGrid.innerHTML = MB_FOLEY_PRESETS.map(p =>
                `<button type="button" class="mb-preset-chip" style="border-color:rgba(16,185,129,0.4);" onclick="addMoodboardFoleyPreset('${p.id}')">${p.icon} ${escapeHtml(p.label)}</button>`
            ).join('');
        }
    };

    // Étendre la lecture audio pour supporter les bruitages en parallèle (ou solo)
    const _v81PrevToggleMbAudioPlay = toggleMbAudioPlay;
    toggleMbAudioPlay = function(idx) {
        const item = mbWallItemsCache[idx];
        if (!item || !item.audio) return;
        if (item.audio.sourceType === 'foley') {
            if (mbPlayingFoleyUid === item.uid) {
                stopMbFoleyPlayback();
                renderMoodboard();
                return;
            }
            const volEl = document.getElementById('mbPlayerVolume');
            const vol = volEl ? parseFloat(volEl.value) : 0.65;
            if (startMbFoleySynth(item.audio.preset, isNaN(vol) ? 0.65 : vol)) {
                mbPlayingFoleyUid = item.uid;
                updateMbAudioPlayerBarUI();
                renderMoodboard();
            }
            return;
        }
        _v81PrevToggleMbAudioPlay(idx);
    };

    const _v81PrevStopAudio = stopMbAudioPlayback;
    stopMbAudioPlayback = function() {
        stopMbFoleyPlayback();
        _v81PrevStopAudio();
    };

    const _v81PrevSetVol = setMbAudioVolume;
    setMbAudioVolume = function(val) {
        _v81PrevSetVol(val);
        const v = Math.max(0, Math.min(1, parseFloat(val) || 0.6));
        if (hjFoleyEngine.masterGain && hjFoleyEngine.ctx) {
            try { hjFoleyEngine.masterGain.gain.setTargetAtTime(v * 0.45, hjFoleyEngine.ctx.currentTime, 0.08); } catch (_) {}
        }
    };

    const _v81PrevUpdateBar = updateMbAudioPlayerBarUI;
    updateMbAudioPlayerBarUI = function() {
        const bar = document.getElementById('mbAudioPlayerBar');
        const titleEl = document.getElementById('mbPlayerTitle');
        const btn = document.getElementById('mbPlayerPlayBtn');
        if (!bar) return;
        if (!mbPlayingUid && !mbPlayingFoleyUid) {
            bar.classList.add('hidden');
            return;
        }
        const all = buildMoodboardWallCatalog();
        const mCur = mbPlayingUid ? all.find(x => x.uid === mbPlayingUid) : null;
        const fCur = mbPlayingFoleyUid ? all.find(x => x.uid === mbPlayingFoleyUid) : null;
        const labels = [];
        if (mCur) labels.push(`🎵 ${mCur.title}`);
        if (fCur) labels.push(`${fCur.title}`);
        if (titleEl) titleEl.textContent = labels.join('  +  ') || 'Ambiance active';
        if (btn) btn.textContent = '⏸️';
        bar.classList.remove('hidden');
    };

    // --- CATALOGUE & RENDU V81 (DOSSIERS + VIDÉOS + BRUITAGES) ---
    buildMoodboardWallCatalog = function() {
        normalizeMoodboardItems(appState);
        const list = [];

        const charIds = new Set((appState.characters || []).map(c => c.id));
        const locIds = new Set((appState.locations || []).map(l => l.id));
        const itemIds = new Set((appState.items || []).map(it => it.id));
        const factIds = new Set((appState.canonFacts || []).map(f => f.id));

        // 1. Médias stockés dans le Moodboard (Vidéos, Audios/Bruitages, Images)
        (appState.moodboard || []).forEach(m => {
            if (!m) return;
            if (m._sourceCharId && charIds.has(m._sourceCharId)) return;
            if (m._sourceLocId && locIds.has(m._sourceLocId)) return;
            if (m._sourceItemId && itemIds.has(m._sourceItemId)) return;
            if (m._sourceFactId && factIds.has(m._sourceFactId)) return;

            if (m.mediaType === 'video' || m.videoSrc) {
                list.push({
                    uid: `mbvid_${m.id}`,
                    kind: 'video',
                    sourceId: m.id,
                    isMoodOwned: true,
                    folderId: m.folderId || 'none',
                    badge: '🎬 Vidéo',
                    title: m.caption || 'Extrait vidéo',
                    notes: m.notes || '',
                    videoSrc: m.videoSrc || '',
                    image: m.image || '',
                    palette: Array.isArray(m.palette) ? m.palette : ['#082f49', '#38bdf8', '#d4af37']
                });
                return;
            }
            if (m.mediaType === 'audio' || m.audio) {
                const isFoley = m.audio && m.audio.sourceType === 'foley';
                const sub = isFoley ? '🌧️ Bruitage hors-ligne' : ((m.audio && m.audio.sourceType === 'synth') ? '🎹 Ambiance hors-ligne' : '🎵 Piste audio');
                list.push({
                    uid: `mbaudio_${m.id}`,
                    kind: 'audio',
                    sourceId: m.id,
                    isMoodOwned: true,
                    isMoodAudio: true,
                    isFoley,
                    folderId: m.folderId || 'none',
                    badge: sub,
                    title: m.caption || (m.audio && m.audio.title) || 'Piste audio',
                    notes: m.notes || '',
                    audio: m.audio,
                    image: buildMoodboardAudioArtSVG(m.caption, sub, isFoley ? '#10b981' : '#a855f7'),
                    palette: Array.isArray(m.palette) && m.palette.length ? m.palette : (isFoley ? ['#052e16', '#10b981', '#fde68a'] : ['#4c1d95', '#a855f7', '#d4af37'])
                });
                return;
            }
            list.push({
                uid: `ref_${m.id}`,
                kind: 'ref',
                sourceId: m.id,
                isMoodOwned: true,
                folderId: m.folderId || 'none',
                badge: '🖼️ Référence',
                title: m.caption || m.title || 'Référence visuelle',
                notes: m.notes || m.prompt || '',
                image: m.image || buildMoodboardPaletteArtSVG(m),
                palette: Array.isArray(m.palette) ? m.palette : []
            });
        });

        // 2. Reflet lecture seule des éléments de la Bible & Scènes (visibles quand dossier = 'all')
        (appState.characters || []).forEach(c => {
            const img = (c.image && String(c.image).trim())
                ? c.image
                : (typeof getArchetypeAvatarSVG === 'function' ? getArchetypeAvatarSVG(c.archetype || 'Allié') : '');
            if (!img) return;
            list.push({
                uid: `char_${c.id}`,
                kind: 'char',
                sourceId: c.id,
                isMoodOwned: false,
                folderId: 'bible',
                badge: `👤 ${c.archetype || 'Personnage'}`,
                title: c.name || 'Personnage',
                notes: c.appearance || c.want || '',
                image: img,
                palette: []
            });
        });

        (appState.locations || []).forEach(l => {
            const pal = typeof _mbPickLocPalette === 'function' ? _mbPickLocPalette(l) : ['#1e293b', '#334155', '#d4af37'];
            const fakeCard = { caption: l.name || 'Lieu', tag: l.narrativeRole || '📍 Lieu', notes: l.atmosphere || l.description || '', palette: pal };
            const img = (l.image && String(l.image).trim()) ? l.image : buildMoodboardPaletteArtSVG(fakeCard);
            list.push({
                uid: `loc_${l.id}`,
                kind: 'loc',
                sourceId: l.id,
                isMoodOwned: false,
                folderId: 'bible',
                badge: `📍 ${l.prefix || 'Lieu'}`,
                title: l.name || 'Lieu',
                notes: l.atmosphere || l.description || '',
                image: img,
                palette: pal
            });
        });

        const addStepScenes = (stepId, label) => {
            (appState.scenes && appState.scenes[stepId] || []).forEach(sc => {
                const effImg = typeof getSceneEffectiveImage === 'function' ? getSceneEffectiveImage(sc) : sc.image;
                if (effImg) {
                    list.push({
                        uid: `scene_${stepId}_${sc.id}`,
                        kind: 'scene',
                        sourceId: sc.id,
                        stepId,
                        isMoodOwned: false,
                        folderId: 'bible',
                        badge: `🎬 ${label}`,
                        title: sc.heading || 'Scène',
                        notes: sc.synopsis || sc.conflict || '',
                        image: effImg,
                        palette: []
                    });
                }
                if (sc && sc.music && sc.music.sourceType && sc.music.sourceType !== 'none') {
                    const mTitle = sc.music.title || `Musique ${label}`;
                    list.push({
                        uid: `scaudio_${stepId}_${sc.id}`,
                        kind: 'audio',
                        sourceId: sc.id,
                        stepId,
                        isMoodOwned: false,
                        isMoodAudio: false,
                        folderId: 'bible',
                        badge: `🎬 ${label} • Audio`,
                        title: mTitle,
                        notes: sc.heading || '',
                        audio: sc.music,
                        image: buildMoodboardAudioArtSVG(mTitle, sc.heading || label, '#06b6d4'),
                        palette: ['#0f172a', '#06b6d4', '#a855f7']
                    });
                }
            });
        };
        addStepScenes(0, 'Non classé');
        HERO_STEPS.forEach(st => addStepScenes(st.id, `Ét. ${st.id}`));

        (appState.items || []).forEach(it => {
            const pal = ['#78350f', '#d97706', '#fbbf24', '#1e293b'];
            const img = (it.image && String(it.image).trim())
                ? it.image
                : buildMoodboardPaletteArtSVG({ caption: it.name, tag: `🎒 ${it.category || 'Objet'}`, notes: it.description || it.significance || '', palette: pal });
            list.push({
                uid: `item_${it.id}`,
                kind: 'lore',
                subKind: 'item',
                sourceId: it.id,
                isMoodOwned: false,
                folderId: 'bible',
                badge: '🎒 Objet',
                title: it.name || 'Objet',
                notes: it.description || it.significance || '',
                image: img,
                palette: pal
            });
        });

        (appState.canonFacts || []).forEach(f => {
            const pal = ['#4c1d95', '#7c3aed', '#c4b5fd', '#0f172a'];
            const img = (f.image && String(f.image).trim())
                ? f.image
                : buildMoodboardPaletteArtSVG({ caption: f.title, tag: `📜 ${f.category || 'Fait'}`, notes: f.details || '', palette: pal });
            list.push({
                uid: `fact_${f.id}`,
                kind: 'lore',
                subKind: 'fact',
                sourceId: f.id,
                isMoodOwned: false,
                folderId: 'bible',
                badge: '📜 Fait',
                title: f.title || 'Fait canonique',
                notes: f.details || '',
                image: img,
                palette: pal
            });
        });

        return list;
    };

    // Lightbox v81 : gère Images ET Vidéos + sélecteur de dossier (sans modifier la Bible)
    openMbWallLightbox = function(idx) {
        const lb = document.getElementById('mbWallLightbox');
        if (!lb || !mbWallItemsCache.length) return;
        mbWallLbIndex = ((idx % mbWallItemsCache.length) + mbWallItemsCache.length) % mbWallItemsCache.length;
        const item = mbWallItemsCache[mbWallLbIndex];

        const imgEl = document.getElementById('mbLbImg');
        const vidEl = document.getElementById('mbLbVideo');
        if (vidEl) {
            try { vidEl.pause(); } catch (_) {}
        }

        if (item.kind === 'video' && item.videoSrc) {
            if (imgEl) imgEl.classList.add('hidden');
            if (vidEl) {
                vidEl.src = typeof safeVideoSrc === 'function' ? safeVideoSrc(item.videoSrc) : item.videoSrc;
                vidEl.classList.remove('hidden');
                try { vidEl.play().catch(() => {}); } catch (_) {}
            }
        } else {
            if (vidEl) { vidEl.classList.add('hidden'); vidEl.removeAttribute('src'); }
            if (imgEl) {
                imgEl.src = safeImageSrc(item.image) || '';
                imgEl.classList.remove('hidden');
            }
        }

        document.getElementById('mbLbBadge').textContent = item.badge || '';
        document.getElementById('mbLbTitle').textContent = item.title || '';
        document.getElementById('mbLbCounter').textContent = `${mbWallLbIndex + 1} / ${mbWallItemsCache.length}`;
        document.getElementById('mbLbNotes').textContent = item.notes || '';

        const palEl = document.getElementById('mbLbPalette');
        const validPal = (item.palette || []).filter(h => /^#[0-9a-f]{3,8}$/i.test(String(h)));
        palEl.innerHTML = validPal.length
            ? `<span style="font-size:0.74rem; color:var(--text-muted);">Palette :</span>` +
              validPal.map(h => `<span class="swatch" style="background:${h};" title="${h}"></span>`).join('')
            : '';

        const footAct = document.getElementById('mbLbFootActions');
        let btns = '';
        if (item.kind !== 'video' && item.kind !== 'audio') {
            btns += `<button type="button" class="btn-mini" style="border-color:var(--ai-cyan); color:#a5f3fc;" onclick="pinMbTileToPureRef(${mbWallLbIndex})">📌 Épingler PureRef</button>`;
        }
        if (item.isMoodOwned) {
            const folders = ensureMoodboardFolders();
            const curF = item.folderId || 'none';
            const opts = `<option value="none" ${curF === 'none' ? 'selected' : ''}>📂 Sans dossier</option>` +
                folders.map(f => `<option value="${f.id}" ${curF === f.id ? 'selected' : ''}>${f.icon || '📁'} ${escapeHtml(f.name)}</option>`).join('');
            btns += `<select class="mb-folder-select-inline" onchange="assignMoodboardItemToFolder(${item.sourceId}, this.value)" title="Dossier du Moodboard">${opts}</select>`;
            btns += `<button type="button" class="btn-mini" onclick="renameMoodboardRef(${item.sourceId})">✏️ Renommer</button>`;
            if (item.kind === 'ref') {
                btns += `<button type="button" class="btn-mini" onclick="replaceMoodboardItemImage(${item.sourceId})">🖼️ Remplacer</button>`;
            }
            btns += `<button type="button" class="btn-mini" style="color:#fca5a5; border-color:rgba(239,68,68,0.4);" onclick="deleteMoodItem(${item.sourceId}); closeMbWallLightbox();">🗑️ Retirer</button>`;
        } else {
            btns += `<span style="font-size:0.76rem; color:var(--text-muted);">Aperçu lecture seule (issu de votre Bible / Séquencier)</span>`;
        }
        footAct.innerHTML = btns;
        lb.classList.remove('hidden');
    };

    const _v81PrevCloseLb = closeMbWallLightbox;
    closeMbWallLightbox = function() {
        const vidEl = document.getElementById('mbLbVideo');
        if (vidEl) {
            try { vidEl.pause(); } catch (_) {}
            vidEl.removeAttribute('src');
        }
        _v81PrevCloseLb();
    };

    // Drag & Drop d'une tuile Moodboard vers une pilule de dossier
    let mbDragMoodId = null;
    function mbOnTileDragStart(e, moodId) {
        mbDragMoodId = moodId;
        if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move';
            try { e.dataTransfer.setData('text/plain', String(moodId)); } catch (_) {}
        }
    }
    function mbOnFolderDrop(e, targetFolderId) {
        e.preventDefault();
        if (e.currentTarget) e.currentTarget.classList.remove('drag-over');
        if (mbDragMoodId !== null) {
            assignMoodboardItemToFolder(mbDragMoodId, targetFolderId);
            mbDragMoodId = null;
        }
    }

    renderMoodboard = function() {
        const logEl = document.getElementById('projectLogline');
        const thmEl = document.getElementById('projectTheme');
        const styEl = document.getElementById('projectAiStyle');
        if (logEl) logEl.value = appState.logline || '';
        if (thmEl) thmEl.value = appState.theme || '';
        if (styEl) styEl.value = appState.aiStyle || '';
        updateMbIdentitySummary();
        setMoodboardDensity(mbWallDensity);

        const folders = ensureMoodboardFolders();
        const allItems = buildMoodboardWallCatalog();
        const ownedItems = allItems.filter(x => x.isMoodOwned);

        // 1. Barre des Dossiers
        const foldersBar = document.getElementById('mbFoldersBar');
        if (foldersBar) {
            const noneCount = ownedItems.filter(x => !x.folderId || x.folderId === 'none').length;
            const activeFld = getFolderObjById(mbActiveFolderId);
            let fHtml = `<span style="font-size:0.75rem; color:var(--text-muted); font-weight:600;">📁 Dossiers :</span>`;
            fHtml += `<button type="button" class="mb-folder-pill ${mbActiveFolderId === 'all' ? 'active' : ''}" onclick="mbActiveFolderId='all'; renderMoodboard();">Tous les dossiers (${allItems.length})</button>`;
            fHtml += `<button type="button" class="mb-folder-pill ${mbActiveFolderId === 'none' ? 'active' : ''}" ondragover="event.preventDefault(); this.classList.add('drag-over')" ondragleave="this.classList.remove('drag-over')" ondrop="mbOnFolderDrop(event, 'none')" onclick="mbActiveFolderId='none'; renderMoodboard();">📂 Sans dossier (${noneCount})</button>`;
            folders.forEach(f => {
                const cnt = ownedItems.filter(x => x.folderId === f.id).length;
                fHtml += `<button type="button" class="mb-folder-pill ${mbActiveFolderId === f.id ? 'active' : ''}" ondragover="event.preventDefault(); this.classList.add('drag-over')" ondragleave="this.classList.remove('drag-over')" ondrop="mbOnFolderDrop(event, '${f.id}')" onclick="mbActiveFolderId='${f.id}'; renderMoodboard();" title="Cliquer pour ouvrir ou glisser un média ici">${f.icon || '📁'} ${escapeHtml(f.name)} (${cnt})</button>`;
            });
            fHtml += `<button type="button" class="btn-mini" style="border-color:var(--accent); color:#fde68a;" onclick="createMoodboardFolder()" title="Créer un nouveau dossier Moodboard">+ 📁 Dossier</button>`;
            if (activeFld) {
                fHtml += `<button type="button" class="btn-mini" onclick="renameActiveMoodboardFolder()" title="Renommer ce dossier">✏️</button>`;
                fHtml += `<button type="button" class="btn-mini" style="color:#fca5a5;" onclick="deleteActiveMoodboardFolder()" title="Supprimer ce dossier (les médias sont conservés)">🗑️</button>`;
            }
            foldersBar.innerHTML = fHtml;
        }

        // Filtrage par dossier actif
        let folderFiltered = allItems;
        if (mbActiveFolderId === 'none') {
            folderFiltered = ownedItems.filter(x => !x.folderId || x.folderId === 'none');
        } else if (mbActiveFolderId !== 'all') {
            folderFiltered = ownedItems.filter(x => x.folderId === mbActiveFolderId);
        }

        // 2. Barre des filtres par type de média
        const counts = {
            all: folderFiltered.length,
            ref: folderFiltered.filter(x => x.kind === 'ref').length,
            video: folderFiltered.filter(x => x.kind === 'video').length,
            audio: folderFiltered.filter(x => x.kind === 'audio').length,
            char: folderFiltered.filter(x => x.kind === 'char').length,
            loc: folderFiltered.filter(x => x.kind === 'loc').length,
            scene: folderFiltered.filter(x => x.kind === 'scene').length,
            lore: folderFiltered.filter(x => x.kind === 'lore').length
        };

        const cats = [
            { id: 'all', label: `Tous (${counts.all})` },
            { id: 'ref', label: `🖼️ Images (${counts.ref})` },
            { id: 'video', label: `🎬 Vidéos (${counts.video})` },
            { id: 'audio', label: `🎵 Audio & Bruitages (${counts.audio})` }
        ];
        if (mbActiveFolderId === 'all') {
            cats.push(
                { id: 'char', label: `👤 Personnages (${counts.char})` },
                { id: 'loc', label: `📍 Lieux (${counts.loc})` },
                { id: 'scene', label: `🎞️ Scènes (${counts.scene})` },
                { id: 'lore', label: `🎒 Objets & Faits (${counts.lore})` }
            );
        }

        const filterBar = document.getElementById('moodFilterBar');
        if (filterBar) {
            if (!cats.some(c => c.id === mbWallCategory)) mbWallCategory = 'all';
            filterBar.innerHTML = `<span style="font-size:0.75rem; color:var(--text-muted); font-weight:600; margin-right:2px;">Type :</span>` + cats.map(c =>
                `<button type="button" class="filter-pill ${mbWallCategory === c.id ? 'active' : ''}" onclick="mbWallCategory='${c.id}'; renderMoodboard();">${c.label}</button>`
            ).join('');
        }

        const filtered = mbWallCategory === 'all' ? folderFiltered : folderFiltered.filter(x => x.kind === mbWallCategory);
        mbWallItemsCache = filtered;

        const grid = document.getElementById('moodboardGrid');
        if (!grid) return;

        if (filtered.length === 0) {
            const activeFld = getFolderObjById(mbActiveFolderId);
            grid.innerHTML = `<div style="grid-column:1/-1; border:2px dashed var(--border); border-radius:10px; padding:42px 20px; text-align:center; color:var(--text-muted);">
                ${activeFld
                    ? `📁 Le dossier <strong>« ${escapeHtml(activeFld.name)} »</strong> est vide. Importez une image, une vidéo ou un son (il s'y rangera automatiquement), ou glissez une carte sur ce dossier.`
                    : `🎨 <strong>Glissez une image, une vidéo ou un fichier audio ici</strong>, ou utilisez les boutons <strong>+ Image</strong>, <strong>+ 🎬 Vidéo</strong> et <strong>+ 🎵 Audio</strong>.`}
                ${(mbWallCategory !== 'all' || mbActiveFolderId !== 'all') && allItems.length > 0
                    ? `<div style="margin-top:10px;"><button type="button" class="btn-mini" onclick="mbActiveFolderId='all'; mbWallCategory='all'; renderMoodboard();">Afficher tout le mur (${allItems.length})</button></div>` : ''}
            </div>`;
            updateMbAudioPlayerBarUI();
            return;
        }

        grid.innerHTML = filtered.map((item, idx) => {
            const pal = (item.palette || []).filter(h => /^#[0-9a-f]{3,8}$/i.test(String(h)));
            const palStrip = pal.length
                ? `<div class="mb-tile-palette-strip">${pal.slice(0, 5).map(h => `<span style="background:${h};"></span>`).join('')}</div>`
                : '';
            const fldObj = item.isMoodOwned ? getFolderObjById(item.folderId) : null;
            const fldBadge = (fldObj && mbActiveFolderId === 'all')
                ? `<span class="mb-folder-chip-badge">${fldObj.icon || '📁'} ${escapeHtml(fldObj.name)}</span>`
                : '';
            const dragAttr = item.isMoodOwned ? `draggable="true" ondragstart="mbOnTileDragStart(event, ${item.sourceId})"` : '';

            if (item.kind === 'audio') {
                const isPlaying = item.isFoley ? (mbPlayingFoleyUid === item.uid) : (mbPlayingUid === item.uid);
                const audioActions = item.isMoodOwned
                    ? `<button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); promptAssignMoodboardFolder(${item.sourceId});" title="Ranger dans un dossier">📁</button>
                       <button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); renameMoodboardRef(${item.sourceId});" title="Renommer">✏️</button>
                       <button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); if(mbPlayingUid==='${item.uid}') stopMbAudioPlayback(); if(mbPlayingFoleyUid==='${item.uid}') stopMbFoleyPlayback(); deleteMoodItem(${item.sourceId});" title="Retirer">✕</button>`
                    : '';
                return `
                <div class="mb-tile is-audio ${item.isFoley ? 'is-foley' : ''} ${isPlaying ? 'is-playing' : ''}" ${dragAttr} onclick="toggleMbAudioPlay(${idx})" title="${escapeHtml(item.title)} — Cliquer pour écouter / mettre en pause">
                    <img src="${safeImageAttr(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy">
                    <span class="mb-tile-badge">${escapeHtml(item.badge)}</span>
                    ${fldBadge}
                    <div class="mb-tile-actions">${audioActions}</div>
                    <button type="button" class="mb-audio-center-btn" onclick="event.stopPropagation(); toggleMbAudioPlay(${idx});" aria-label="${isPlaying ? 'Pause' : 'Lire'}">${isPlaying ? '⏸️' : '▶'}</button>
                    <div class="mb-audio-bars"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
                    <div class="mb-tile-overlay">
                        <div class="mb-tile-title">${escapeHtml(item.title)}</div>
                        ${item.notes ? `<div class="mb-tile-sub">${escapeHtml(item.notes.slice(0, 80))}</div>` : ''}
                        ${palStrip}
                    </div>
                </div>`;
            }

            if (item.kind === 'video') {
                const safeVid = typeof safeVideoSrc === 'function' ? safeVideoSrc(item.videoSrc) : '';
                return `
                <div class="mb-tile is-video" ${dragAttr} onclick="openMbWallLightbox(${idx})" onmouseenter="const v=this.querySelector('video'); if(v) v.play().catch(()=>{});" onmouseleave="const v=this.querySelector('video'); if(v){ v.pause(); v.currentTime=0; }" title="${escapeHtml(item.title)} — Cliquer pour lire en grand">
                    <video src="${escapeHtml(safeVid)}" muted loop playsinline preload="metadata"></video>
                    <span class="mb-tile-badge">${escapeHtml(item.badge)}</span>
                    ${fldBadge}
                    <div class="mb-video-play-ico">▶</div>
                    <div class="mb-tile-actions">
                        <button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); promptAssignMoodboardFolder(${item.sourceId});" title="Ranger dans un dossier">📁</button>
                        <button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); deleteMoodItem(${item.sourceId});" title="Retirer">✕</button>
                    </div>
                    <div class="mb-tile-overlay">
                        <div class="mb-tile-title">${escapeHtml(item.title)}</div>
                        ${item.notes ? `<div class="mb-tile-sub">${escapeHtml(item.notes.slice(0, 80))}</div>` : ''}
                        ${palStrip}
                    </div>
                </div>`;
            }

            const ownedActs = item.isMoodOwned
                ? `<button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); promptAssignMoodboardFolder(${item.sourceId});" title="Ranger dans un dossier">📁</button>
                   <button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); deleteMoodItem(${item.sourceId});" title="Retirer du Moodboard">✕</button>`
                : '';

            return `
            <div class="mb-tile ${item.kind === 'char' ? 'is-char' : ''}" ${dragAttr} onclick="openMbWallLightbox(${idx})" title="${escapeHtml(item.title)} — Cliquer pour agrandir">
                <img src="${safeImageAttr(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy">
                <span class="mb-tile-badge">${escapeHtml(item.badge)}</span>
                ${fldBadge}
                <div class="mb-tile-actions">
                    <button type="button" class="mb-tile-act-btn" onclick="event.stopPropagation(); pinMbTileToPureRef(${idx});" title="Épingler en fenêtre flottante PureRef">📌</button>
                    ${ownedActs}
                </div>
                <div class="mb-tile-overlay">
                    <div class="mb-tile-title">${escapeHtml(item.title)}</div>
                    ${item.notes ? `<div class="mb-tile-sub">${escapeHtml(item.notes.slice(0, 80))}</div>` : ''}
                    ${palStrip}
                </div>
            </div>`;
        }).join('');

        updateMbAudioPlayerBarUI();
    };

