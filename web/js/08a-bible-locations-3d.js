// HappyScenar — 08a-bible-locations-3d.js : Bible Lieux, Studio Lieu Pro, Feuille Blanche Live, Story Doctor V2, Objets/Faits & Correctifs V141

    // =========================================================================
    // V69 : BIBLE DES LIEUX, ÉDITEUR DE LIEU, STUDIO LIEU & INTÉGRATION 3D/SCÈNES
    // =========================================================================
    var bibleActiveSection = 'characters'; // 'characters' | 'locations'

    function getLocationDefaultSVG(name, role) {
        const safeName = encodeURIComponent(String(name || 'NOUVEAU LIEU').slice(0, 28).toUpperCase());
        const safeRole = encodeURIComponent(String(role || 'DÉCOR').toUpperCase());
        return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 225'><defs><linearGradient id='lg' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='%23102030'/><stop offset='100%' stop-color='%230b0f17'/></linearGradient></defs><rect width='400' height='225' fill='url(%23lg)'/><path d='M0,185 L85,118 L160,152 L245,92 L335,148 L400,115 L400,225 L0,225 Z' fill='%2306b6d4' opacity='0.18'/><circle cx='320' cy='58' r='22' fill='%23d4af37' opacity='0.28'/><text x='24' y='44' fill='%2367e8f9' font-family='sans-serif' font-size='12' font-weight='bold'>${safeRole}</text><text x='24' y='198' fill='%23f8fafc' font-family='sans-serif' font-size='17' font-weight='bold'>${safeName}</text></svg>`;
    }

    function setBibleSection(section) {
        bibleActiveSection = section === 'locations' ? 'locations' : 'characters';
        const isLoc = bibleActiveSection === 'locations';
        document.getElementById('bibleTab_chars')?.classList.toggle('active', !isLoc);
        document.getElementById('bibleTab_locs')?.classList.toggle('active', isLoc);
        document.getElementById('bibleCharsSidebarControls')?.classList.toggle('hidden', isLoc);
        document.getElementById('bibleLocsSidebarControls')?.classList.toggle('hidden', !isLoc);
        document.getElementById('bibleCharsMainPane')?.classList.toggle('hidden', isLoc);
        document.getElementById('bibleLocsMainPane')?.classList.toggle('hidden', !isLoc);
        if (isLoc) {
            renderLocationsSidebar();
            renderLocationEditor();
        } else {
            renderCharactersSidebar();
            renderCharacterEditor();
        }
    }

    function createNewLocation(preset = null) {
        if (!Array.isArray(appState.locations)) appState.locations = [];
        const name = (preset && preset.name) ? preset.name : `Lieu ${appState.locations.length + 1}`;
        const role = (preset && preset.narrativeRole) ? preset.narrativeRole : "Monde Ordinaire";
        const loc = {
            id: createUID(),
            name,
            prefix: (preset && preset.prefix) || "INT.",
            narrativeRole: role,
            description: (preset && preset.description) || "",
            atmosphere: (preset && preset.atmosphere) || "",
            soundAmbience: (preset && preset.soundAmbience) || "",
            props: (preset && preset.props) || "",
            image: (preset && preset.image) || getLocationDefaultSVG(name, role),
            imagePrompt: (preset && preset.imagePrompt) || "",
            videoPrompt: (preset && preset.videoPrompt) || "",
            s3dPreset: (preset && preset.s3dPreset) || { env: getDefaultEnvForGenre(appState.genre), light: getDefaultLightForGenre(appState.genre), prop: 'none', focal: 35 }
        };
        appState.locations.push(loc);
        appState.selectedLocId = loc.id;
        saveData();
        renderLocationsSidebar();
        renderLocationEditor();
        if (wsSubView !== 'freewrite') renderWsInspector();
        return loc;
    }

    function fwCreateLocationHelper(rawTitle, extraNote = "") {
        if (!Array.isArray(appState.locations)) appState.locations = [];
        let prefix = "INT.";
        let clean = String(rawTitle || '').trim();
        const pm = clean.match(/^(INT\.\/EXT\.|INT\/EXT\.|EXT\.|INT\.)\s*/i);
        if (pm) {
            prefix = pm[1].toUpperCase().replace('INT/EXT.', 'INT./EXT.');
            clean = clean.slice(pm[0].length).trim();
        }
        clean = clean.replace(/\s*-\s*(JOUR|NUIT|SOIR|MATIN|AUBE|CRÉPUSCULE)$/i, '').trim();
        if (!clean) clean = "Nouveau Lieu";
        const existing = appState.locations.find(l => l.name.toLowerCase() === clean.toLowerCase());
        if (existing) return { loc: existing, created: false };
        const loc = createNewLocation({
            name: clean,
            prefix,
            description: extraNote || ""
        });
        return { loc, created: true };
    }

    function fwClassifySelectionAsLocation() {
        const sel = fwLastSelection.text;
        if (!sel) return;
        const firstLine = sel.split(/\r?\n/)[0].trim();
        const title = firstLine.length <= 50 ? firstLine : firstLine.slice(0, 47) + '…';
        const res = fwCreateLocationHelper(title, sel.length > firstLine.length ? sel : '');
        if (!res) return;
        fwRecordExtract('loc', res.loc.name, res.loc.id, 0);
        saveData();
        hideFwSelectionBar();
        showToast(res.created ? `📍 Lieu « ${res.loc.name} » ajouté à la Bible !` : `📍 « ${res.loc.name} » existe déjà dans la Bible.`);
    }

    function selectLocation(id) {
        appState.selectedLocId = id;
        renderLocationsSidebar();
        renderLocationEditor();
    }

    function getActiveLocation() {
        if (!Array.isArray(appState.locations) || appState.locations.length === 0) return null;
        let loc = appState.locations.find(l => l.id === appState.selectedLocId);
        if (!loc) {
            loc = appState.locations[0];
            appState.selectedLocId = loc.id;
        }
        return loc;
    }

    function updateLocationField(field, value) {
        const loc = getActiveLocation();
        if (!loc) return;
        loc[field] = value;
        if ((field === 'name' || field === 'narrativeRole') && loc.image && loc.image.startsWith('data:image/svg+xml')) {
            loc.image = getLocationDefaultSVG(loc.name, loc.narrativeRole);
        }
        saveData();
        if (field === 'name' || field === 'prefix' || field === 'narrativeRole' || field === 'image') {
            renderLocationsSidebar();
        }
        if (field === 'image') renderLocationEditor();
    }

    function deleteActiveLocation() {
        const loc = getActiveLocation();
        if (!loc) return;
        if (!confirm(`Supprimer le lieu « ${loc.name} » de la Bible ? (Les scènes associées seront conservées.)`)) return;
        appState.locations = appState.locations.filter(l => l.id !== loc.id);
        Object.values(appState.scenes || {}).forEach(list => {
            (list || []).forEach(s => { if (s.locationId === loc.id) s.locationId = null; });
        });
        appState.selectedLocId = appState.locations[0] ? appState.locations[0].id : null;
        saveData();
        renderLocationsSidebar();
        renderLocationEditor();
        renderWsInspector();
        showToast("🗑️ Lieu supprimé de la Bible.");
    }

    function getScenesForLocation(locId) {
        const matches = [];
        const checkList = (stepId, arr) => {
            (arr || []).forEach(sc => {
                if (sc.locationId === locId) matches.push({ stepId, scene: sc });
            });
        };
        checkList(0, appState.scenes[0]);
        HERO_STEPS.forEach(st => checkList(st.id, appState.scenes[st.id]));
        return matches;
    }

    function createSceneInLocation(locId, momentOverride = null) {
        const loc = (appState.locations || []).find(l => l.id === locId) || getActiveLocation();
        if (!loc) return;
        const allowedMoments = ['JOUR', 'NUIT', 'AUBE', 'SOIR'];
        const rawMoment = String(momentOverride || document.getElementById(`locNewSceneMoment_${loc.id}`)?.value || 'JOUR').trim().toUpperCase();
        const moment = allowedMoments.includes(rawMoment) ? rawMoment : 'JOUR';
        const targetStepId = (typeof wsActiveStepId === 'number' && wsActiveStepId >= 0)
            ? wsActiveStepId
            : (appState.currentStepId || 1);
        if (!Array.isArray(appState.scenes[targetStepId])) {
            appState.scenes[targetStepId] = [];
        }
        const prefix = (loc.prefix || 'INT.').trim();
        const cleanName = (loc.name || 'LIEU').trim().toUpperCase();
        const newScene = {
            id: createUID(),
            heading: `${prefix} ${cleanName} - ${moment}`,
            synopsis: '',
            dialogue: '',
            soundAmbience: loc.soundAmbience || '',
            conflict: '',
            durationSec: 20,
            characterIds: [],
            itemIds: [],
            factIds: [],
            locationId: loc.id,
            image: loc.image || '',
            imagePrompt: loc.imagePrompt || '',
            videoPrompt: loc.videoPrompt || '',
            lockCharStyle: true
        };
        appState.scenes[targetStepId].push(newScene);
        appState.currentStepId = targetStepId;
        saveData();
        if (typeof renderScenes === 'function') renderScenes();
        if (typeof renderWsBinder === 'function') renderWsBinder();
        if (typeof renderWsInspector === 'function') renderWsInspector();
        switchView('write');
        if (typeof setWsSubView === 'function') setWsSubView('script');
        if (typeof wsSelectScene === 'function') {
            wsSelectScene(targetStepId, newScene.id, true);
        }
        showToast(`🎬 Nouvelle scène (${moment}) créée dans « ${loc.name} » !`);
    }

    function syncLocationHeadingToLinkedScenes(locId) {
        const loc = (appState.locations || []).find(l => l.id === locId);
        if (!loc) return;
        const linked = getScenesForLocation(locId);
        if (linked.length === 0) { showToast("Aucune scène liée à ce lieu."); return; }
        linked.forEach(({ scene }) => {
            const timeMatch = (scene.heading || '').match(/\s*-\s*([^-]+)$/);
            const timePart = timeMatch ? timeMatch[1].trim() : 'JOUR';
            scene.heading = `${loc.prefix || 'INT.'} ${loc.name.toUpperCase()} - ${timePart}`;
            if (Array.isArray(scene.wsBlocks) && scene.wsBlocks[0] && scene.wsBlocks[0].type === 'heading') {
                scene.wsBlocks[0].text = scene.heading;
            }
        });
        saveData();
        renderLocationEditor();
        renderWsBinder();
        showToast(`🔄 Intitulé synchronisé sur ${linked.length} scène${linked.length > 1 ? 's' : ''} !`);
    }

    function autoGenerateLocationPrompts(langOverride = null) {
        const loc = getActiveLocation();
        if (!loc) return;
        const lang = langOverride || getPromptLang();
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const styleSuffix = lang === 'fr'
            ? translatePromptTextOffline(appState.aiStyle || genreProfile.aiStyle, 'fr')
            : (appState.aiStyle || genreProfile.aiStyle);
        const desc = loc.description || loc.name;
        const atm = loc.atmosphere || (lang === 'fr' ? 'éclairage cinématographique atmosphérique' : 'atmospheric cinematic lighting');
        const props = loc.props ? (lang === 'fr' ? ` Détails clés : ${loc.props}.` : ` Key details: ${loc.props}.`) : '';

        if (lang === 'fr') {
            loc.imagePrompt = `[${genreProfile.label}] Plan large d'établissement, ${loc.prefix} ${loc.name}. ${desc}. ${atm}.${props} Sans personnage au premier plan, composition architecturale cinéma, ${styleSuffix}`;
            loc.videoPrompt = `[${genreProfile.label}] Lent travelling cinématographique découvrant ${loc.prefix} ${loc.name}. ${desc}. ${atm}.${props} Mouvement atmosphérique subtil, 24 ips.`;
        } else {
            loc.imagePrompt = `[${genreProfile.label}] Wide establishing shot of ${loc.prefix} ${loc.name}. ${desc}. ${atm}.${props} Empty cinematic environment plate, strong architectural depth, ${styleSuffix}`;
            loc.videoPrompt = `[${genreProfile.label}] Slow cinematic establishing tracking shot through ${loc.prefix} ${loc.name}. ${desc}. ${atm}.${props} Subtle ambient motion, 24fps film look.`;
        }
        saveData();
        renderLocationEditor();
        showToast(`✨ Prompts Décor (${lang.toUpperCase()}) générés !`);
    }

    function uploadLocationImage(event) {
        const file = event.target.files[0];
        if (!file) return;
        compressImageFile(file, 720, (dataUrl) => {
            updateLocationField('image', dataUrl);
            showToast("📍 Image du lieu importée !");
        });
    }

    function renderLocationsSidebar() {
        const container = document.getElementById('locationsSidebarList');
        if (!container) return;
        const locs = appState.locations || [];
        if (locs.length === 0) {
            container.innerHTML = `<div style="font-size:0.8rem; color:var(--text-muted); padding:8px 4px; font-style:italic;">Aucun lieu catalogué. Cliquez sur « + Nouveau Lieu » ou « 📍 Studio Lieu ».</div>`;
            return;
        }
        container.innerHTML = locs.map(l => {
            const count = getScenesForLocation(l.id).length;
            return `
                <div class="list-item ${l.id === appState.selectedLocId ? 'active' : ''}" onclick="selectLocation(${l.id})">
                    <div style="display:flex; align-items:center; gap:9px; min-width:0;">
                        <img src="${safeImageAttr(l.image || getLocationDefaultSVG(l.name, l.narrativeRole))}" class="loc-thumb-sm" alt="">
                        <div style="min-width:0;">
                            <div style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(l.name)}</div>
                            <span class="char-archetype-tag" style="color:#67e8f9;">${escapeHtml(l.prefix || 'INT.')} • ${escapeHtml(l.narrativeRole || 'Décor')}</span>
                        </div>
                    </div>
                    <span class="badge" title="Scènes situées ici">${count}</span>
                </div>
            `;
        }).join('');
    }

    function renderLocationEditor() {
        const area = document.getElementById('locationEditorArea');
        if (!area) return;
        const loc = getActiveLocation();
        if (!loc) {
            area.innerHTML = `
                <div class="card" style="text-align:center; padding:42px 20px;">
                    <div style="font-size:2.4rem; margin-bottom:10px;">📍</div>
                    <h3 style="color:#67e8f9; margin-bottom:8px;">Votre Bible des Lieux est vide</h3>
                    <p style="font-size:0.86rem; color:var(--text-muted); max-width:520px; margin:0 auto 18px auto; line-height:1.5;">
                        Cataloguer vos décors récurrents permet de verrouiller leur style IA, d'hériter de leur ambiance sonore et de réutiliser leurs réglages 3D sur toutes vos scènes.
                    </p>
                    <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
                        <button type="button" class="btn" style="background:var(--ai-cyan); color:#07131c;" onclick="openLocStudioModal()">🏗️ Ouvrir le Studio Lieu</button>
                        <button type="button" class="btn btn-secondary" onclick="createNewLocation()">+ Fiche Lieu vierge</button>
                    </div>
                </div>
            `;
            return;
        }

        const linkedScenes = getScenesForLocation(loc.id);
        const roles = ["Monde Ordinaire", "Seuil", "Refuge", "Lieu d'Épreuves", "Caverne", "Territoire de l'Ombre", "Lieu Symbolique"];

        area.innerHTML = `
            <div class="card">
                <div class="char-profile-header">
                    <div class="loc-visual-box">
                        <div class="loc-visual-preview" id="locDropZone" onclick="document.getElementById('locImgUpload').click()" title="Cliquer ou glisser une image de décor">
                            <img src="${safeImageAttr(loc.image || getLocationDefaultSVG(loc.name, loc.narrativeRole))}" alt="">
                        </div>
                        <input type="file" id="locImgUpload" accept="image/*" style="display:none" onchange="uploadLocationImage(event)">
                        <div style="display:flex; gap:5px; flex-wrap:wrap; justify-content:center;">
                            <button type="button" class="btn-mini" onclick="document.getElementById('locImgUpload').click()">📁 Image</button>
                            <button type="button" class="btn-mini" onclick="openAssetPicker('location', ${loc.id})">🖼️ Biblio</button>
                            <button type="button" class="btn-mini pro-only-field" style="border-color:var(--ai-cyan); color:#a5f3fc;" onclick="openShot3DStudioForLocation(${loc.id})">🎥 Studio 3D</button>
                            <button type="button" class="btn-mini pro-only-field" style="border-color:#facc15; color:#fde047;" onclick="runLocationNanoBanana(${loc.id})" title="Générer le décor via API Gemini Nano Banana (ou copier le prompt &amp; ouvrir Gemini)">🍌 Banana</button>
                        </div>
                    </div>

                    <div style="flex:1; min-width:0;">
                        <div class="grid-2">
                            <div class="form-group">
                                <label>Nom du Lieu / Décor</label>
                                <input type="text" value="${escapeHtml(loc.name)}" oninput="updateLocationField('name', this.value)">
                            </div>
                            <div class="form-group">
                                <label>Préfixe &amp; Rôle Dramaturgique</label>
                                <div style="display:grid; grid-template-columns:110px 1fr; gap:8px;">
                                    <select onchange="updateLocationField('prefix', this.value)">
                                        <option value="INT." ${loc.prefix === 'INT.' ? 'selected' : ''}>INT.</option>
                                        <option value="EXT." ${loc.prefix === 'EXT.' ? 'selected' : ''}>EXT.</option>
                                        <option value="INT./EXT." ${loc.prefix === 'INT./EXT.' ? 'selected' : ''}>INT./EXT.</option>
                                    </select>
                                    <select onchange="updateLocationField('narrativeRole', this.value)">
                                        ${roles.map(r => `<option value="${r}" ${loc.narrativeRole === r ? 'selected' : ''}>${r}</option>`).join('')}
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div class="form-group" style="margin-bottom:0;">
                            <label>Architecture, Matières &amp; Repères Visuels (verrouillé pour les prompts de scènes)</label>
                            <textarea rows="3" placeholder="Ex : Grand atelier industriel sous verrière rouillée, tables encombrées de maquettes, murs en briques rouges..." oninput="updateLocationField('description', this.value)">${escapeHtml(loc.description || '')}</textarea>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card grid-2">
                <div class="form-group" style="margin-bottom:0;">
                    <label>💡 Atmosphère, Lumière &amp; Palette</label>
                    <textarea rows="2" placeholder="Ex : Lumière rasante bleutée, néon chaud au fond, brume légère..." oninput="updateLocationField('atmosphere', this.value)">${escapeHtml(loc.atmosphere || '')}</textarea>
                </div>
                <div class="form-group pro-only-field" style="margin-bottom:0;">
                    <label>🔊 Ambiance Sonore par défaut (héritée par les scènes)</label>
                    <textarea rows="2" class="sound-textarea" placeholder="Ex : Pluie sur la verrière, bourdonnement de néon, sirène lointaine..." oninput="updateLocationField('soundAmbience', this.value)">${escapeHtml(loc.soundAmbience || '')}</textarea>
                </div>
                <div class="form-group pro-only-field" style="grid-column: 1 / -1; margin-bottom:0;">
                    <label>📦 Accessoires Clés &amp; Détails Récurrents</label>
                    <input type="text" placeholder="Ex : Horloge arrêtée à 4h12, vieille radio à lampes, carte punaisée au mur..." value="${escapeHtml(loc.props || '')}" oninput="updateLocationField('props', this.value)">
                </div>
            </div>

            <div class="card pro-only-field">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
                    <strong style="color:#c4b5fd; font-size:0.9rem;">✨ Prompts IA du Décor (Establishing Shot &amp; Ambiance)</strong>
                    <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button type="button" class="btn-ai" onclick="autoGenerateLocationPrompts()">✨ Générer les prompts du lieu</button>
                        <button type="button" class="btn-ai" style="border-color:var(--accent); color:#fde68a;" onclick="openPromptStudioModal('location', '${loc.id}')" title="Ouvrir le Studio Prompts IA Pro pré-rempli avec ce lieu">🎬 Studio Prompts</button>
                    </div>
                </div>
                <div class="ai-prompts-panel" style="margin-top:8px; padding-top:10px;">
                    <div class="prompt-box img-prompt">
                        <div class="prompt-header">
                            <span class="prompt-title-img">🎨 Prompt Décor (Image)</span>
                            <button type="button" class="btn-copy" onclick="copyTextToClipboard(getActiveLocation().imagePrompt || '', 'Prompt Décor')">📋 Copier</button>
                        </div>
                        <textarea id="locImgPrompt" rows="3" oninput="updateLocationField('imagePrompt', this.value)">${escapeHtml(loc.imagePrompt || '')}</textarea>
                    </div>
                    <div class="prompt-box vid-prompt">
                        <div class="prompt-header">
                            <span class="prompt-title-vid">🎬 Prompt Vidéo (Plan d'établissement)</span>
                            <button type="button" class="btn-copy" onclick="copyTextToClipboard(getActiveLocation().videoPrompt || '', 'Prompt Vidéo Décor')">📋 Copier</button>
                        </div>
                        <textarea id="locVidPrompt" rows="3" oninput="updateLocationField('videoPrompt', this.value)">${escapeHtml(loc.videoPrompt || '')}</textarea>
                    </div>
                </div>
            </div>

            <div class="card">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
                    <strong style="color:#67e8f9; font-size:0.9rem;">🔗 Scènes situées dans ce lieu (${linkedScenes.length})</strong>
                    <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                        <span style="display:inline-flex; align-items:center; gap:4px; background:var(--bg-dark); border:1px solid rgba(212,175,55,0.5); border-radius:6px; padding:2px 4px;">
                            <select id="locNewSceneMoment_${loc.id}" title="Choisir le moment de la journée pour la nouvelle scène" style="width:auto; padding:3px 6px; font-size:0.75rem; font-weight:700; color:#fde68a; background:transparent; border:none; cursor:pointer;">
                                <option value="JOUR">☀️ JOUR</option>
                                <option value="NUIT">🌙 NUIT</option>
                                <option value="AUBE">🌅 AUBE</option>
                                <option value="SOIR">🌇 SOIR</option>
                            </select>
                            <button type="button" class="btn" style="padding:4px 10px; font-size:0.76rem; background:var(--accent); color:#121417;" onclick="createSceneInLocation(${loc.id}, document.getElementById('locNewSceneMoment_${loc.id}')?.value)" title="Créer une nouvelle scène dans ce lieu au moment sélectionné et ouvrir la Feuille Scénario">+ Nouvelle scène ici</button>
                        </span>
                        ${linkedScenes.length > 0 ? `<button type="button" class="btn-mini" onclick="syncLocationHeadingToLinkedScenes(${loc.id})" title="Mettre à jour l'intitulé de toutes les scènes liées avec le nom actuel du lieu">🔄 Synchroniser l'intitulé</button>` : ''}
                        <button type="button" class="btn-danger" onclick="deleteActiveLocation()">🗑️ Supprimer ce lieu</button>
                    </div>
                </div>
                ${linkedScenes.length === 0
                    ? `<div style="font-size:0.82rem; color:var(--text-muted); font-style:italic;">Aucune scène liée pour l'instant. Associez ce lieu depuis l'Inspecteur en Mode Écriture.</div>`
                    : `<div style="display:flex; flex-direction:column; gap:7px;">${linkedScenes.map(({ stepId, scene }) => {
                        const stObj = (typeof HERO_STEPS !== 'undefined') ? HERO_STEPS.find(s => s.id === stepId) : null;
                        const stLabel = stepId === 0 ? '📥 Non classé' : (stObj ? `Étape ${stepId} • ${stObj.short || stObj.title}` : `Étape ${stepId}`);
                        const sumTxt = (scene.synopsis || scene.dialogue || '').trim();
                        return `<div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:8px 11px; border-radius:7px; background:var(--bg-dark); border:1px solid var(--border); border-left:3px solid var(--ai-cyan); cursor:pointer;" onclick="switchView('write'); wsSelectScene(${stepId}, ${scene.id}, true);" title="Ouvrir cette scène dans la Feuille Scénario">
                            <div style="min-width:0; flex:1;">
                                <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
                                    <span class="badge" style="color:#67e8f9; border:1px solid rgba(6,182,212,0.35);">${escapeHtml(stLabel)}</span>
                                    <strong style="color:#f8fafc; font-size:0.85rem;">${escapeHtml(scene.heading || 'Scène')}</strong>
                                </div>
                                ${sumTxt ? `<div style="font-size:0.76rem; color:var(--text-muted); margin-top:3px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(sumTxt.slice(0, 120))}${sumTxt.length > 120 ? '…' : ''}</div>` : ''}
                            </div>
                            <span class="btn-mini" style="border-color:var(--accent); color:#fde68a; flex-shrink:0;">Écrire ▸</span>
                        </div>`;
                    }).join('')}</div>`
                }
            </div>
        `;

        const dz = document.getElementById('locDropZone');
        if (dz && typeof makeDropZone === 'function') {
            makeDropZone(dz, (src) => {
                updateLocationField('image', src);
                showToast("📍 Image du lieu mise à jour !");
            });
        }
    }

    // ---------- LIEN LIEU ↔ SCÈNE DANS L'INSPECTEUR ----------
    function wsLinkSceneLocation(locId) {
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (!sc) return;
        sc.locationId = locId || null;
        if (locId) {
            const loc = (appState.locations || []).find(l => l.id === locId);
            if (loc) {
                if (!sc.heading || /^INT\. NOUVEAU LIEU/i.test(sc.heading.trim()) || /^INT\. SCÈNE/i.test(sc.heading.trim())) {
                    sc.heading = `${loc.prefix || 'INT.'} ${loc.name.toUpperCase()} - JOUR`;
                    if (Array.isArray(sc.wsBlocks) && sc.wsBlocks[0] && sc.wsBlocks[0].type === 'heading') {
                        sc.wsBlocks[0].text = sc.heading;
                    }
                }
                if (!sc.soundAmbience && loc.soundAmbience) sc.soundAmbience = loc.soundAmbience;
                showToast(`📍 Lieu « ${loc.name} » associé (son & style IA liés) !`);
            }
        }
        saveData();
        renderWsBinder();
        if (wsSubView === 'script') renderWsScriptSheet();
        renderWsInspector();
    }

    function wsSaveCurrentHeadingAsLocation() {
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (!sc) return;
        const res = fwCreateLocationHelper(sc.heading || 'Nouveau Lieu', '');
        if (!res) return;
        if (sc.soundAmbience && !res.loc.soundAmbience) res.loc.soundAmbience = sc.soundAmbience;
        if (sc.image && res.loc.image.startsWith('data:image/svg+xml')) res.loc.image = sc.image;
        sc.locationId = res.loc.id;
        saveData();
        renderWsInspector();
        showToast(res.created ? `📍 « ${res.loc.name} » catalogué dans la Bible des Lieux !` : `📍 Lié au lieu existant « ${res.loc.name} ».`);
    }

    // ---------- STUDIO 3D POUR UN LIEU ----------
    async function openShot3DStudioForLocation(locId) {
        const loc = (appState.locations || []).find(l => l.id === locId) || getActiveLocation();
        if (!loc) { showToast("⚠️ Créez d'abord un lieu."); return; }
        await openShot3DStudio(null);
        s3d.targetLocationId = loc.id;
        document.getElementById('shot3dSceneLabel').textContent = `📍 Décor 3D du lieu : ${loc.prefix} ${loc.name}`;
        const p = loc.s3dPreset || {};
        if (p.env && document.getElementById('s3dEnv')) document.getElementById('s3dEnv').value = p.env;
        if (p.light && document.getElementById('s3dLight')) document.getElementById('s3dLight').value = p.light;
        if (p.prop && document.getElementById('s3dProp')) document.getElementById('s3dProp').value = p.prop;
        if (p.focal && document.getElementById('s3dFocal')) document.getElementById('s3dFocal').value = String(p.focal);
        rebuildShot3DEnvironment();
        rebuildShot3DProps();
        applyShot3DLighting();
        updateShot3DFocal();
    }

    // ---------- MODALE STUDIO LIEU (LISTES DÉROULANTES) ----------
    function openLocStudioModal() {
        const loc = getActiveLocation();
        if (loc && document.getElementById('lsName') && !document.getElementById('lsName').value) {
            document.getElementById('lsName').value = loc.name || '';
        }
        document.getElementById('locStudioModal').classList.remove('hidden');
        updateLocStudioPreview();
    }

    function closeLocStudioModal() {
        document.getElementById('locStudioModal').classList.add('hidden');
    }

    function randomizeLocStudio() {
        ['lsPrefix', 'lsRole', 'ls3dEnv', 'lsArch', 'lsEra', 'lsState', 'lsLight', 'lsWeather', 'lsShot'].forEach(id => {
            const el = document.getElementById(id);
            if (el && el.options.length > 0) el.selectedIndex = Math.floor(Math.random() * el.options.length);
        });
        updateLocStudioPreview();
    }

    function buildLocStudioData() {
        const name = (document.getElementById('lsName')?.value || '').trim() || 'Nouveau Lieu';
        const prefix = document.getElementById('lsPrefix')?.value || 'INT.';
        const role = document.getElementById('lsRole')?.value || 'Monde Ordinaire';
        const s3dEnv = document.getElementById('ls3dEnv')?.value || 'interior';
        const [archEn, archFr] = (document.getElementById('lsArch')?.value || '|').split('|');
        const [eraEn, eraFr] = (document.getElementById('lsEra')?.value || '|').split('|');
        const [stateEn, stateFr] = (document.getElementById('lsState')?.value || '|').split('|');
        const [lightEn, lightFr, s3dLight] = (document.getElementById('lsLight')?.value || '||noir').split('|');
        const [weathEn, weathFr, soundFr] = (document.getElementById('lsWeather')?.value || '||').split('|');
        const [shotEn, shotFr] = (document.getElementById('lsShot')?.value || '|').split('|');

        const lang = getPromptLang();
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const styleSuffix = lang === 'fr'
            ? translatePromptTextOffline(appState.aiStyle || genreProfile.aiStyle, 'fr')
            : (appState.aiStyle || genreProfile.aiStyle);

        const descFr = `${archFr.charAt(0).toUpperCase() + archFr.slice(1)}, ${eraFr}, ${stateFr}.`;
        const atmFr = `${lightFr.charAt(0).toUpperCase() + lightFr.slice(1)}, ${weathFr}.`;

        const imgPrompt = lang === 'fr'
            ? `[${genreProfile.label}] ${shotFr}, ${prefix} ${name}. ${descFr} ${atmFr} Décor sans personnage au premier plan, composition cinéma, ${styleSuffix}`
            : `[${genreProfile.label}] ${shotEn} of ${prefix} ${name}, ${archEn}, ${eraEn}, ${stateEn}, ${lightEn}, ${weathEn}, empty environment plate, cinematic depth, ${styleSuffix}`;

        const vidPrompt = lang === 'fr'
            ? `[${genreProfile.label}] Lent travelling cinématographique découvrant ${prefix} ${name} (${archFr}, ${lightFr}, ${weathFr}). Mouvement atmosphérique subtil, 24 ips.`
            : `[${genreProfile.label}] Slow cinematic establishing dolly shot through ${prefix} ${name} (${archEn}, ${lightEn}, ${weathEn}). Subtle ambient motion, 24fps film look.`;

        return {
            name, prefix, narrativeRole: role,
            description: descFr, atmosphere: atmFr, soundAmbience: soundFr || '',
            imagePrompt: imgPrompt, videoPrompt: vidPrompt,
            s3dPreset: { env: s3dEnv, light: s3dLight || 'noir', prop: 'none', focal: 35 }
        };
    }

    function updateLocStudioPreview() {
        const d = buildLocStudioData();
        const sum = document.getElementById('lsSummaryBox');
        if (sum) sum.innerHTML = `<strong>${escapeHtml(d.prefix)} ${escapeHtml(d.name)}</strong> <em>(${escapeHtml(d.narrativeRole)})</em><br>${escapeHtml(d.description)} ${escapeHtml(d.atmosphere)}<br><span style="color:#67e8f9;">🔊 ${escapeHtml(d.soundAmbience)}</span>`;
        const outImg = document.getElementById('lsOutImage');
        const outVid = document.getElementById('lsOutVideo');
        if (outImg) outImg.value = d.imagePrompt;
        if (outVid) outVid.value = d.videoPrompt;
    }

    function applyLocStudioToCurrent() {
        const loc = getActiveLocation();
        if (!loc) { createLocFromStudio(); return; }
        const d = buildLocStudioData();
        Object.assign(loc, d, {
            imagePrompt: document.getElementById('lsOutImage')?.value || d.imagePrompt,
            videoPrompt: document.getElementById('lsOutVideo')?.value || d.videoPrompt
        });
        if (loc.image && loc.image.startsWith('data:image/svg+xml')) {
            loc.image = getLocationDefaultSVG(loc.name, loc.narrativeRole);
        }
        saveData();
        closeLocStudioModal();
        switchView('characters');
        setBibleSection('locations');
        showToast(`📍 Lieu « ${loc.name} » mis à jour !`);
    }

    function createLocFromStudio() {
        const d = buildLocStudioData();
        d.imagePrompt = document.getElementById('lsOutImage')?.value || d.imagePrompt;
        d.videoPrompt = document.getElementById('lsOutVideo')?.value || d.videoPrompt;
        const loc = createNewLocation(d);
        closeLocStudioModal();
        switchView('characters');
        setBibleSection('locations');
        showToast(`📍 Nouveau lieu « ${loc.name} » créé dans la Bible !`);
    }

    // =========================================================================
    // V70 : STUDIO 3D TEXTURÉ & FILTRES CINÉMA + STUDIO LIEU PRO + FEUILLE BLANCHE LIVE
    // =========================================================================
    var fwRecDrawerOpen = false;
    var fwLastSelectionMatch = { char: null, loc: null, scene: null };
    var lsLastRenderedDataUrl = '';

    // ---------- 1. TEXTURES PROCÉDURALES RÉALISTES & CIEL DÉGRADÉ POUR STUDIO 3D (OPTION 4) ----------
    function makeProcedural3DTexture(kind, repeatX = 12, repeatY = 12) {
        const c = document.createElement('canvas');
        c.width = 512; c.height = 512;
        const ctx = c.getContext('2d');

        if (kind === 'wet_asphalt') {
            ctx.fillStyle = '#181c24';
            ctx.fillRect(0, 0, 512, 512);
            // Asphalt grain
            for (let i = 0; i < 6500; i++) {
                const v = 18 + Math.floor(Math.random() * 26);
                ctx.fillStyle = `rgb(${v},${v+2},${v+6})`;
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
            }
            // Reflective wet puddles
            for (let p = 0; p < 14; p++) {
                const x = Math.random() * 512, y = Math.random() * 512;
                const rx = 24 + Math.random() * 68, ry = 14 + Math.random() * 44;
                const g = ctx.createRadialGradient(x, y, 4, x, y, rx);
                g.addColorStop(0, 'rgba(120, 185, 235, 0.24)');
                g.addColorStop(0.65, 'rgba(30, 52, 78, 0.18)');
                g.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.ellipse(x, y, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2); ctx.fill();
            }
            // Subtle road line
            ctx.fillStyle = 'rgba(212, 175, 55, 0.14)';
            ctx.fillRect(248, 0, 16, 512);
        } else if (kind === 'brick_wall') {
            ctx.fillStyle = '#251d1c';
            ctx.fillRect(0, 0, 512, 512);
            const bw = 64, bh = 28;
            for (let row = 0; row < 20; row++) {
                const offset = (row % 2) * (bw / 2);
                for (let col = -1; col < 10; col++) {
                    const shade = 38 + Math.floor(Math.random() * 28);
                    ctx.fillStyle = `rgb(${shade + 22},${shade + 4},${shade})`;
                    ctx.fillRect(col * bw + offset + 2, row * bh + 2, bw - 4, bh - 4);
                }
            }
        } else if (kind === 'wood_floor') {
            ctx.fillStyle = '#332318';
            ctx.fillRect(0, 0, 512, 512);
            const plankH = 32;
            for (let y = 0; y < 512; y += plankH) {
                const base = 42 + Math.floor(Math.random() * 22);
                ctx.fillStyle = `rgb(${base + 22},${base + 6},${base - 8})`;
                ctx.fillRect(0, y, 512, plankH - 2);
                for (let g = 0; g < 16; g++) {
                    ctx.fillStyle = 'rgba(0,0,0,0.08)';
                    ctx.fillRect(0, y + Math.random() * plankH, 512, 1);
                }
                ctx.fillStyle = 'rgba(0,0,0,0.45)';
                ctx.fillRect(0, y + plankH - 2, 512, 2);
                const joint = (y * 7) % 512;
                ctx.fillRect(joint, y, 2, plankH);
            }
        } else if (kind === 'plaster_wall') {
            ctx.fillStyle = '#2c313b';
            ctx.fillRect(0, 0, 512, 512);
            for (let i = 0; i < 3200; i++) {
                ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.045)';
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 4 + Math.random() * 14, 4 + Math.random() * 14);
            }
        } else if (kind === 'scifi_metal') {
            ctx.fillStyle = '#1b2430';
            ctx.fillRect(0, 0, 512, 512);
            for (let y = 0; y < 512; y += 2) {
                ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.035)';
                ctx.fillRect(0, y, 512, 1);
            }
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
            ctx.lineWidth = 2;
            for (let p = 0; p < 512; p += 128) {
                ctx.strokeRect(p + 4, 4, 120, 120);
                ctx.strokeRect(p + 4, 132, 120, 120);
                ctx.strokeRect(p + 4, 260, 120, 120);
                ctx.strokeRect(p + 4, 388, 120, 120);
            }
        } else if (kind === 'desert_sand') {
            ctx.fillStyle = '#8b5e3c';
            ctx.fillRect(0, 0, 512, 512);
            for (let y = 0; y < 512; y += 12) {
                ctx.strokeStyle = y % 24 === 0 ? 'rgba(253, 224, 171, 0.16)' : 'rgba(58, 32, 14, 0.18)';
                ctx.lineWidth = 5;
                ctx.beginPath();
                for (let x = 0; x <= 512; x += 32) {
                    const dy = Math.sin(x * 0.03 + y * 0.05) * 6;
                    if (x === 0) ctx.moveTo(x, y + dy); else ctx.lineTo(x, y + dy);
                }
                ctx.stroke();
            }
            for (let i = 0; i < 3000; i++) {
                ctx.fillStyle = i % 2 === 0 ? 'rgba(255,235,200,0.06)' : 'rgba(40,20,8,0.07)';
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
            }
        } else if (kind === 'forest_moss') {
            ctx.fillStyle = '#1b2b1e';
            ctx.fillRect(0, 0, 512, 512);
            for (let i = 0; i < 4500; i++) {
                const pick = i % 3;
                ctx.fillStyle = pick === 0 ? 'rgba(45, 90, 52, 0.25)' : (pick === 1 ? 'rgba(72, 54, 34, 0.22)' : 'rgba(14, 26, 16, 0.3)');
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 7, 3 + Math.random() * 7);
            }
        } else {
            ctx.fillStyle = '#252a33';
            ctx.fillRect(0, 0, 512, 512);
            for (let i = 0; i < 2500; i++) {
                ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.03)';
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 4, 4);
            }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
        return tex;
    }

    function makeSkyGradientTexture(mode) {
        const c = document.createElement('canvas');
        c.width = 512; c.height = 512;
        const ctx = c.getContext('2d');
        const schemes = {
            noir:   ['#04070d', '#0f172a', '#1e293b'],
            golden: ['#1e1b4b', '#9a3412', '#fbbf24'],
            cyber:  ['#030712', '#0e2a47', '#0891b2'],
            moon:   ['#030816', '#0f2547', '#335c85'],
            day:    ['#1d4ed8', '#60a5fa', '#dbeafe'],
            bw1942: ['#090a0d', '#24272e', '#4b515e']
        };
        const [top, mid, hor] = schemes[mode] || schemes.noir;
        const g = ctx.createLinearGradient(0, 0, 0, 512);
        g.addColorStop(0, top);
        g.addColorStop(0.55, mid);
        g.addColorStop(1, hor);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 512);

        if (mode === 'noir' || mode === 'moon' || mode === 'cyber') {
            for (let i = 0; i < 160; i++) {
                ctx.fillStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.65})`;
                const r = Math.random() * 1.4;
                ctx.fillRect(Math.random() * 512, Math.random() * 270, r, r);
            }
        }
        if (mode === 'golden') {
            const sg = ctx.createRadialGradient(256, 390, 12, 256, 390, 180);
            sg.addColorStop(0, 'rgba(254, 243, 199, 0.85)');
            sg.addColorStop(0.4, 'rgba(251, 146, 60, 0.35)');
            sg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = sg;
            ctx.fillRect(0, 0, 512, 512);
        } else if (mode === 'day') {
            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            for (let cl = 0; cl < 9; cl++) {
                ctx.beginPath();
                ctx.ellipse(Math.random() * 512, 110 + Math.random() * 140, 40 + Math.random() * 70, 14 + Math.random() * 20, 0, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        return new THREE.CanvasTexture(c);
    }

    // Override rebuildShot3DEnvironment with realistic procedural materials
    rebuildShot3DEnvironment = function() {
        if (s3d.mode !== 'webgl' || !s3d.envGroup) return;
        clearThreeGroup(s3d.envGroup);
        const env = document.getElementById('s3dEnv').value;

        let texKind = 'wet_asphalt', rough = 0.28, metal = 0.25;
        if (env === 'desert') { texKind = 'desert_sand'; rough = 0.92; metal = 0.04; }
        else if (env === 'mars') { texKind = 'scifi_metal'; rough = 0.42; metal = 0.55; }
        else if (env === 'forest') { texKind = 'forest_moss'; rough = 0.94; metal = 0.02; }
        else if (env === 'interior') { texKind = 'wood_floor'; rough = 0.52; metal = 0.08; }
        else if (env === 'studio') { texKind = 'studio'; rough = 0.78; metal = 0.06; }

        const floorMat = new THREE.MeshStandardMaterial({
            map: makeProcedural3DTexture(texKind, 14, 14),
            roughness: rough,
            metalness: metal
        });
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        s3d.envGroup.add(floor);

        if (env === 'street') {
            const bMat = new THREE.MeshStandardMaterial({ map: makeProcedural3DTexture('brick_wall', 2, 3), roughness: 0.82 });
            const winMat = new THREE.MeshStandardMaterial({ color: '#fde68a', emissive: '#f59e0b', emissiveIntensity: 0.95 });
            const positions = [[-8.5, -4], [-8.5, 4], [8.5, -4], [8.5, 4], [-5, -13], [5, -13]];
            positions.forEach(([x, z], idx) => {
                const h = 6 + (idx % 3) * 3;
                const b = new THREE.Mesh(new THREE.BoxGeometry(5.5, h, 5.5), bMat);
                b.position.set(x, h / 2, z);
                b.castShadow = true; b.receiveShadow = true;
                s3d.envGroup.add(b);
                for (let wy = 2.6; wy < h - 1; wy += 2.2) {
                    const w = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.1), winMat);
                    w.position.set(x > 0 ? x - 2.76 : x + 2.76, wy, z);
                    w.rotation.y = Math.PI / 2;
                    s3d.envGroup.add(w);
                }
            });
            const poleMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.7, roughness: 0.32 });
            const lampMat = new THREE.MeshStandardMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 1.7 });
            [[-4.8, -1.5], [4.8, -6]].forEach(([x, z]) => {
                const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 8), poleMat);
                pole.position.set(x, 2.6, z); pole.castShadow = true;
                const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), lampMat);
                bulb.position.set(x, 5.25, z);
                s3d.envGroup.add(pole, bulb);
            });
        } else if (env === 'interior') {
            const wallMat = new THREE.MeshStandardMaterial({ map: makeProcedural3DTexture('plaster_wall', 3, 2), roughness: 0.85 });
            const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 0.3), wallMat);
            backWall.position.set(0, 3, -5.5); backWall.receiveShadow = true;
            const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, 12), wallMat);
            leftWall.position.set(-7.5, 3, 0); leftWall.receiveShadow = true;
            const winFrame = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), new THREE.MeshBasicMaterial({ color: '#bae6fd' }));
            winFrame.position.set(0, 3.1, -5.33);
            s3d.envGroup.add(backWall, leftWall, winFrame);
        } else if (env === 'mars') {
            const towerMat = new THREE.MeshStandardMaterial({ map: makeProcedural3DTexture('scifi_metal', 2, 4), metalness: 0.58, roughness: 0.38 });
            const neonMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#06b6d4', emissiveIntensity: 1.6 });
            [[-7, -7, 10], [7.5, -8, 13], [0, -14, 16], [-11, -12, 8]].forEach(([x, z, h]) => {
                const t = new THREE.Mesh(new THREE.BoxGeometry(3.2, h, 3.2), towerMat);
                t.position.set(x, h / 2, z); t.castShadow = true;
                const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, h * 0.8, 0.18), neonMat);
                strip.position.set(x, h / 2, z + 1.65);
                s3d.envGroup.add(t, strip);
            });
            const dome = new THREE.Mesh(
                new THREE.SphereGeometry(5.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
                new THREE.MeshStandardMaterial({ color: '#0e7490', transparent: true, opacity: 0.38, roughness: 0.15, metalness: 0.4 })
            );
            dome.position.set(8, 0, -14);
            s3d.envGroup.add(dome);
        } else if (env === 'desert') {
            const rockMat = new THREE.MeshStandardMaterial({ map: makeProcedural3DTexture('desert_sand', 3, 2), color: '#b47448', roughness: 0.94 });
            [[-8, -9, 4.5], [9, -11, 5.5], [-2, -16, 7], [12, -5, 3]].forEach(([x, z, s]) => {
                const mesa = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.65, s, s * 1.1, 7), rockMat);
                mesa.position.set(x, s * 0.55, z); mesa.castShadow = true; mesa.receiveShadow = true;
                s3d.envGroup.add(mesa);
            });
        } else if (env === 'forest') {
            const trunkMat = new THREE.MeshStandardMaterial({ map: makeProcedural3DTexture('wood_floor', 1, 3), color: '#5c4033', roughness: 0.95 });
            const leafMat = new THREE.MeshStandardMaterial({ color: '#143824', roughness: 0.88 });
            [[-6, -4], [-4, -9], [5, -6], [7, -10], [0, -11], [-9, -8], [9, -4], [-7, 2], [7, 2]].forEach(([x, z], i) => {
                const h = 4.5 + (i % 3) * 1.4;
                const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, h, 8), trunkMat);
                trunk.position.set(x, h / 2, z); trunk.castShadow = true;
                const crown = new THREE.Mesh(new THREE.ConeGeometry(1.75, 4.2, 8), leafMat);
                crown.position.set(x, h + 1.4, z); crown.castShadow = true;
                s3d.envGroup.add(trunk, crown);
            });
        }
    };

    function getActiveShot3DFilterKey() {
        const sel = document.getElementById('s3dFilter')?.value || 'auto';
        if (sel !== 'auto') return sel;
        const mode = document.getElementById('s3dLight')?.value || 'noir';
        if (mode === 'bw1942') return 'bw1942';
        if (mode === 'golden') return 'cinema35';
        if (mode === 'cyber') return 'tealorange';
        if (mode === 'moon') return 'coldmist';
        if (mode === 'noir') return 'neonoir';
        return 'none';
    }

    function getShot3DCssFilterString(key) {
        const map = {
            cinema35:   'contrast(1.12) saturate(1.18) sepia(0.14)',
            neonoir:    'contrast(1.28) saturate(0.72) brightness(0.92)',
            tealorange: 'contrast(1.18) saturate(1.28) hue-rotate(-6deg)',
            coldmist:   'contrast(1.06) saturate(0.78) brightness(1.02) hue-rotate(12deg)',
            bw1942:     'grayscale(100%) contrast(1.26) brightness(0.96)',
            none:       'none'
        };
        return map[key] || 'none';
    }

    function applyShot3DFilterUI() {
        const wrap = document.getElementById('shot3dViewport');
        if (!wrap) return;
        const key = getActiveShot3DFilterKey();
        ['filter-cinema35', 'filter-neonoir', 'filter-tealorange', 'filter-coldmist', 'filter-bw1942', 'bw-filter'].forEach(c => wrap.classList.remove(c));
        if (key && key !== 'none') wrap.classList.add('filter-' + key);
    }

    // Wrap applyShot3DLighting to inject realistic sky gradient texture + cinema filter
    const _v69_applyShot3DLighting = applyShot3DLighting;
    applyShot3DLighting = function() {
        _v69_applyShot3DLighting();
        const mode = document.getElementById('s3dLight')?.value || 'noir';
        if (s3d.mode === 'webgl' && s3d.scene && window.THREE) {
            s3d.scene.background = makeSkyGradientTexture(mode);
        }
        applyShot3DFilterUI();
    };

    // Upgrade renderShot3DDataURL to bake cinema filter + subtle 35mm film grain into capture
    renderShot3DDataURL = function(mime = 'image/jpeg', quality = 0.90) {
        const out = document.createElement('canvas');
        out.width = 1280; out.height = 720;
        const ctx = out.getContext('2d');
        const filterKey = getActiveShot3DFilterKey();
        const cssFilter = getShot3DCssFilterString(filterKey);

        if (s3d.mode === 'webgl' && s3d.renderer) {
            const prevW = s3d.renderer.domElement.width;
            const prevH = s3d.renderer.domElement.height;
            const prevPR = s3d.renderer.getPixelRatio();
            s3d.renderer.setPixelRatio(1);
            s3d.renderer.setSize(1280, 720, false);
            s3d.camera.aspect = 16 / 9;
            s3d.camera.updateProjectionMatrix();
            s3d.renderer.render(s3d.scene, s3d.camera);

            ctx.filter = cssFilter;
            ctx.drawImage(s3d.renderer.domElement, 0, 0, 1280, 720);
            ctx.filter = 'none';

            s3d.renderer.setPixelRatio(prevPR);
            s3d.renderer.setSize(prevW / prevPR, prevH / prevPR, false);
        } else if (s3d.mode === 'canvas3d') {
            ctx.filter = cssFilter;
            renderCanvas3DFrame(ctx, 1280, 720);
            ctx.filter = 'none';
        } else {
            return '';
        }

        // Subtle 35mm cinema vignette + fine grain
        const grad = ctx.createRadialGradient(640, 360, 250, 640, 360, 760);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.46)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1280, 720);

        ctx.fillStyle = 'rgba(255,255,255,0.03)';
        for (let g = 0; g < 1600; g++) {
            ctx.fillRect(Math.random() * 1280, Math.random() * 720, 2, 2);
        }
        return out.toDataURL(mime, quality);
    };

    // ---------- 2. STUDIO LIEU PRO : PRÉRÉGLAGES, SAISIE LIBRE & RENDU CINÉMA HORS-LIGNE ----------
    const LOC_STUDIO_PRESETS = {
        atelier_pluie:   { name: "Atelier d'Artiste", prefix: "INT.", role: "Monde Ordinaire", s3dEnv: "interior", archIdx: 0, era: 0, state: 0, light: 0, weather: 1, filter: "cinema35" },
        bar_noir:        { name: "Bar Néo-Noir", prefix: "INT.", role: "Lieu d'Épreuves", s3dEnv: "interior", archIdx: 11, era: 3, state: 0, light: 0, weather: 0, filter: "neonoir" },
        ruelle_neon:     { name: "Ruelle aux Néons", prefix: "EXT.", role: "Seuil", s3dEnv: "street", archIdx: 10, era: 2, state: 5, light: 2, weather: 1, filter: "tealorange" },
        station_orbitale:{ name: "Station Orbitale", prefix: "INT.", role: "Caverne", s3dEnv: "mars", archIdx: 29, era: 6, state: 2, light: 2, weather: 3, filter: "tealorange" },
        phare_brume:     { name: "Phare du Cap", prefix: "EXT.", role: "Seuil", s3dEnv: "street", archIdx: 23, era: 0, state: 5, light: 4, weather: 0, filter: "coldmist" },
        friche_beton:    { name: "Friche Industrielle", prefix: "INT./EXT.", role: "Territoire de l'Ombre", s3dEnv: "street", archIdx: 18, era: 0, state: 1, light: 3, weather: 2, filter: "coldmist" },
        cabane_foret:    { name: "Cabane en Forêt", prefix: "EXT.", role: "Refuge", s3dEnv: "forest", archIdx: 21, era: 0, state: 3, light: 1, weather: 0, filter: "cinema35" },
        saloon_ouest:    { name: "Saloon de la Frontière", prefix: "INT.", role: "Lieu d'Épreuves", s3dEnv: "desert", archIdx: 38, era: 5, state: 0, light: 1, weather: 2, filter: "cinema35" },
        gare_nuit:       { name: "Quai de Gare", prefix: "EXT.", role: "Seuil", s3dEnv: "street", archIdx: 12, era: 1, state: 0, light: 0, weather: 0, filter: "neonoir" },
        biblio_ancienne: { name: "Bibliothèque des Archives", prefix: "INT.", role: "Refuge", s3dEnv: "interior", archIdx: 8, era: 3, state: 3, light: 1, weather: 2, filter: "cinema35" },
        labo_secret:     { name: "Laboratoire Souterrain", prefix: "INT.", role: "Caverne", s3dEnv: "mars", archIdx: 31, era: 2, state: 2, light: 2, weather: 3, filter: "coldmist" },
        toit_ville:      { name: "Toit de la Tour", prefix: "EXT.", role: "Lieu Symbolique", s3dEnv: "street", archIdx: 15, era: 0, state: 0, light: 1, weather: 4, filter: "tealorange" },
        plage_tempête:   { name: "Falaise & Plage", prefix: "EXT.", role: "Seuil", s3dEnv: "desert", archIdx: 22, era: 0, state: 5, light: 3, weather: 4, filter: "coldmist" },
        chateau_ruine:   { name: "Forteresse en Ruines", prefix: "EXT.", role: "Territoire de l'Ombre", s3dEnv: "forest", archIdx: 35, era: 4, state: 1, light: 4, weather: 0, filter: "coldmist" },
        hopital_couloir: { name: "Couloir d'Hôpital", prefix: "INT.", role: "Lieu d'Épreuves", s3dEnv: "interior", archIdx: 6, era: 0, state: 2, light: 3, weather: 3, filter: "coldmist" },
        salon_famille:   { name: "Salon Familial", prefix: "INT.", role: "Monde Ordinaire", s3dEnv: "interior", archIdx: 1, era: 0, state: 3, light: 1, weather: 3, filter: "cinema35" }
    };

    function toggleLocCustomInput(inputId) {
        const el = document.getElementById(inputId);
        if (!el) return;
        el.classList.toggle('hidden');
        if (!el.classList.contains('hidden')) el.focus();
        else { el.value = ''; updateLocStudioPreview(); }
    }

    function applyLocStudioPreset(key) {
        const p = LOC_STUDIO_PRESETS[key];
        if (!p) return;
        document.getElementById('lsName').value = p.name;
        document.getElementById('lsPrefix').value = p.prefix;
        document.getElementById('lsRole').value = p.role;
        document.getElementById('ls3dEnv').value = p.s3dEnv;
        const setIdx = (id, idx) => { const el = document.getElementById(id); if (el && el.options[idx]) el.selectedIndex = idx; };
        setIdx('lsArch', p.archIdx);
        setIdx('lsEra', p.era);
        setIdx('lsState', p.state);
        setIdx('lsLight', p.light);
        setIdx('lsWeather', p.weather);
        if (document.getElementById('lsFilter')) document.getElementById('lsFilter').value = p.filter;
        updateLocStudioPreview();
    }

    // Procedural cinematic 16:9 atmospheric concept artwork (100% offline, realistic lighting & textures)
    function renderLocRealisticCanvas(d, width = 800, height = 450) {
        const c = document.createElement('canvas');
        c.width = width; c.height = height;
        const ctx = c.getContext('2d');

        const lightKey = (d.s3dPreset && d.s3dPreset.light) || 'noir';
        const envKey = (d.s3dPreset && d.s3dPreset.env) || 'interior';
        const weatherKey = d.weatherKey || 'mist';
        const filterKey = document.getElementById('lsFilter')?.value || 'cinema35';

        const palettes = {
            noir:   { sky1: '#050811', sky2: '#131d2e', hor: '#27364f', ground: '#0b0f17', glow: '#f59e0b', accent: '#38bdf8' },
            golden: { sky1: '#1c1836', sky2: '#8a3919', hor: '#f59e0b', ground: '#24140c', glow: '#fde68a', accent: '#fb923c' },
            cyber:  { sky1: '#040914', sky2: '#0c2742', hor: '#0891b2', ground: '#070d17', glow: '#06b6d4', accent: '#f59e0b' },
            moon:   { sky1: '#040a18', sky2: '#102442', hor: '#355c8a', ground: '#09111f', glow: '#bae6fd', accent: '#93c5fd' },
            day:    { sky1: '#284a75', sky2: '#6b94bd', hor: '#cbd5e1', ground: '#27303b', glow: '#f8fafc', accent: '#93c5fd' },
            bw1942: { sky1: '#08090b', sky2: '#23262c', hor: '#5b616e', ground: '#0d0f12', glow: '#f1f5f9', accent: '#cbd5e1' }
        };
        const pal = palettes[lightKey] || palettes.noir;
        const H = height, W = width, horY = Math.round(H * 0.62);

        // 1. Sky gradient
        const skyG = ctx.createLinearGradient(0, 0, 0, horY);
        skyG.addColorStop(0, pal.sky1);
        skyG.addColorStop(0.62, pal.sky2);
        skyG.addColorStop(1, pal.hor);
        ctx.fillStyle = skyG;
        ctx.fillRect(0, 0, W, horY);

        // Volumetric sun/moon/glow at horizon
        const glowX = envKey === 'interior' ? W * 0.5 : W * 0.62;
        const glowY = envKey === 'interior' ? H * 0.42 : horY - H * 0.08;
        const radG = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, W * 0.44);
        radG.addColorStop(0, pal.glow + 'aa');
        radG.addColorStop(0.35, pal.accent + '33');
        radG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = radG;
        ctx.fillRect(0, 0, W, H);

        // Stars / clouds
        if (lightKey === 'noir' || lightKey === 'moon' || lightKey === 'cyber') {
            for (let s = 0; s < 90; s++) {
                ctx.fillStyle = `rgba(255,255,255,${0.2 + ((s * 37) % 70) / 100})`;
                ctx.fillRect((s * 97) % W, (s * 53) % Math.round(horY * 0.65), 1.5, 1.5);
            }
        }

        // 2. Architectural / Landscape silhouettes by environment
        ctx.save();
        if (envKey === 'street') {
            // Distant skyline
            ctx.fillStyle = 'rgba(8, 12, 20, 0.72)';
            for (let i = 0; i < 16; i++) {
                const bw = W * (0.04 + ((i * 19) % 5) * 0.015);
                const bh = H * (0.14 + ((i * 29) % 7) * 0.045);
                ctx.fillRect(i * (W / 15), horY - bh, bw, bh);
            }
            // Perspective foreground buildings left & right
            ctx.fillStyle = '#0c1018';
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.34, H * 0.22); ctx.lineTo(W * 0.34, horY + 10); ctx.lineTo(0, H * 0.88); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W * 0.66, H * 0.20); ctx.lineTo(W * 0.66, horY + 10); ctx.lineTo(W, H * 0.88); ctx.closePath(); ctx.fill();
            // Lit windows
            for (let wy = 0; wy < 5; wy++) {
                for (let wx = 0; wx < 3; wx++) {
                    if ((wx + wy) % 2 === 0) {
                        ctx.fillStyle = (wx + wy) % 4 === 0 ? pal.glow + 'bb' : pal.accent + '88';
                        ctx.fillRect(W * (0.06 + wx * 0.08), H * (0.18 + wy * 0.085), W * 0.032, H * 0.045);
                        ctx.fillRect(W * (0.72 + wx * 0.08), H * (0.18 + wy * 0.085), W * 0.032, H * 0.045);
                    }
                }
            }
        } else if (envKey === 'interior') {
            // Room perspective: walls, ceiling, central tall window / doorway
            ctx.fillStyle = '#12161f';
            ctx.fillRect(0, 0, W, horY);
            // Back wall
            ctx.fillStyle = '#1b202b';
            ctx.fillRect(W * 0.18, H * 0.12, W * 0.64, horY - H * 0.12);
            // Tall industrial / cinema window pouring volumetric light
            const wx = W * 0.34, wy = H * 0.17, ww = W * 0.32, wh = horY - H * 0.24;
            const winG = ctx.createLinearGradient(wx, wy, wx, wy + wh);
            winG.addColorStop(0, pal.sky2);
            winG.addColorStop(1, pal.hor);
            ctx.fillStyle = winG;
            ctx.fillRect(wx, wy, ww, wh);
            // Window mullions
            ctx.strokeStyle = '#0c1017'; ctx.lineWidth = Math.max(3, W * 0.005);
            ctx.strokeRect(wx, wy, ww, wh);
            for (let m = 1; m <= 3; m++) {
                ctx.beginPath(); ctx.moveTo(wx + (ww / 4) * m, wy); ctx.lineTo(wx + (ww / 4) * m, wy + wh); ctx.stroke();
            }
            ctx.beginPath(); ctx.moveTo(wx, wy + wh * 0.5); ctx.lineTo(wx + ww, wy + wh * 0.5); ctx.stroke();
            // Volumetric light shafts onto floor
            const shaftG = ctx.createLinearGradient(W * 0.5, wy + wh, W * 0.5, H);
            shaftG.addColorStop(0, pal.glow + '3a');
            shaftG.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = shaftG;
            ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx + ww, wy + wh); ctx.lineTo(W * 0.84, H); ctx.lineTo(W * 0.16, H); ctx.closePath(); ctx.fill();
        } else if (envKey === 'mars') {
            // Sci-fi corridor / towers & neon strips
            ctx.fillStyle = '#0a101a';
            ctx.fillRect(0, 0, W, horY);
            for (let r = 0; r < 5; r++) {
                const insetX = r * (W * 0.08), insetY = r * (H * 0.06);
                ctx.strokeStyle = r % 2 === 0 ? pal.accent + '66' : 'rgba(148,163,184,0.22)';
                ctx.lineWidth = Math.max(2, 6 - r);
                ctx.strokeRect(insetX, insetY, W - insetX * 2, horY - insetY + (H - horY) * (1 - r * 0.18));
            }
            // Horizon dome silhouette
            ctx.fillStyle = 'rgba(6, 182, 212, 0.25)';
            ctx.beginPath(); ctx.arc(W * 0.5, horY, W * 0.14, Math.PI, 0); ctx.fill();
        } else if (envKey === 'forest') {
            // Layered misty ridges + pine silhouettes
            for (let layer = 0; layer < 3; layer++) {
                ctx.fillStyle = layer === 0 ? 'rgba(15, 28, 22, 0.45)' : (layer === 1 ? 'rgba(10, 22, 16, 0.72)' : '#07100c');
                ctx.beginPath(); ctx.moveTo(0, horY);
                const count = 18 + layer * 8;
                for (let i = 0; i <= count; i++) {
                    const tx = (i / count) * W;
                    const th = H * (0.08 + layer * 0.06 + ((i * 17 + layer * 13) % 5) * 0.025);
                    ctx.lineTo(tx, horY - th);
                    ctx.lineTo(tx + (W / count) * 0.5, horY - th * 0.35);
                }
                ctx.lineTo(W, horY); ctx.closePath(); ctx.fill();
            }
        } else {
            // Desert / Cliffs / Mesas
            ctx.fillStyle = 'rgba(42, 24, 15, 0.65)';
            ctx.beginPath();
            ctx.moveTo(0, horY); ctx.lineTo(W * 0.12, horY - H * 0.18); ctx.lineTo(W * 0.28, horY - H * 0.17);
            ctx.lineTo(W * 0.36, horY - H * 0.04); ctx.lineTo(W * 0.58, horY - H * 0.05); ctx.lineTo(W * 0.68, horY - H * 0.24);
            ctx.lineTo(W * 0.86, horY - H * 0.22); ctx.lineTo(W, horY - H * 0.06); ctx.lineTo(W, horY); ctx.closePath(); ctx.fill();
        }
        ctx.restore();

        // 3. Textured ground with perspective reflection
        const grdG = ctx.createLinearGradient(0, horY, 0, H);
        grdG.addColorStop(0, pal.hor + '44');
        grdG.addColorStop(0.18, pal.ground);
        grdG.addColorStop(1, '#05070a');
        ctx.fillStyle = grdG;
        ctx.fillRect(0, horY, W, H - horY);

        // Ground light reflection streak
        const refG = ctx.createLinearGradient(0, horY, 0, H);
        refG.addColorStop(0, pal.glow + '44');
        refG.addColorStop(0.5, pal.accent + '1a');
        refG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = refG;
        ctx.beginPath(); ctx.moveTo(W * 0.42, horY); ctx.lineTo(W * 0.58, horY); ctx.lineTo(W * 0.72, H); ctx.lineTo(W * 0.28, H); ctx.closePath(); ctx.fill();

        // 4. Weather effects (rain / mist / dust / snow)
        if (weatherKey === 'rain' || weatherKey === 'storm') {
            ctx.strokeStyle = 'rgba(200, 230, 255, 0.22)';
            ctx.lineWidth = 1;
            for (let r = 0; r < 140; r++) {
                const rx = (r * 73) % W, ry = (r * 41) % H;
                ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 26); ctx.stroke();
            }
        } else if (weatherKey === 'mist') {
            const mistG = ctx.createLinearGradient(0, horY - H * 0.14, 0, horY + H * 0.18);
            mistG.addColorStop(0, 'rgba(220,235,250,0)');
            mistG.addColorStop(0.5, 'rgba(210,228,245,0.22)');
            mistG.addColorStop(1, 'rgba(220,235,250,0)');
            ctx.fillStyle = mistG;
            ctx.fillRect(0, horY - H * 0.14, W, H * 0.32);
        } else if (weatherKey === 'dust' || weatherKey === 'snow') {
            ctx.fillStyle = weatherKey === 'snow' ? 'rgba(255,255,255,0.55)' : 'rgba(253,230,138,0.35)';
            for (let p = 0; p < 85; p++) {
                ctx.beginPath();
                ctx.arc((p * 89) % W, (p * 59) % H, weatherKey === 'snow' ? 1.8 : 1.2, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // 5. Post-process cinema filter + vignette + film grain + subtle title slate
        const out = document.createElement('canvas');
        out.width = width; out.height = height;
        const octx = out.getContext('2d');
        octx.filter = getShot3DCssFilterString(filterKey);
        octx.drawImage(c, 0, 0);
        octx.filter = 'none';

        const vig = octx.createRadialGradient(W / 2, H / 2, W * 0.22, W / 2, H / 2, W * 0.65);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(0,0,0,0.52)');
        octx.fillStyle = vig;
        octx.fillRect(0, 0, W, H);

        octx.fillStyle = 'rgba(255,255,255,0.032)';
        for (let g = 0; g < 1100; g++) {
            octx.fillRect((g * 131) % W, (g * 79) % H, 2, 2);
        }
        return out.toDataURL('image/jpeg', 0.90);
    }

    // Override buildLocStudioData & updateLocStudioPreview to support custom inputs, 42 locations & live realistic Canvas preview
    buildLocStudioData = function() {
        const name = (document.getElementById('lsName')?.value || '').trim() || 'Nouveau Lieu';
        const prefix = document.getElementById('lsPrefix')?.value || 'INT.';
        const role = document.getElementById('lsRole')?.value || 'Monde Ordinaire';
        const [archEnRaw, archFrRaw, archEnv] = (document.getElementById('lsArch')?.value || '||interior').split('|');
        const archCustom = (document.getElementById('lsArchCustom')?.value || '').trim();
        const archEn = archCustom || archEnRaw;
        const archFr = archCustom || archFrRaw;

        const [eraEnRaw, eraFrRaw] = (document.getElementById('lsEra')?.value || '|').split('|');
        const eraCustom = (document.getElementById('lsEraCustom')?.value || '').trim();
        const eraEn = eraCustom || eraEnRaw;
        const eraFr = eraCustom || eraFrRaw;

        const [stateEn, stateFr] = (document.getElementById('lsState')?.value || '|').split('|');
        const [lightEn, lightFr, s3dLight] = (document.getElementById('lsLight')?.value || '||noir').split('|');
        const [weathEnRaw, weathFrRaw, soundFr, weatherKey] = (document.getElementById('lsWeather')?.value || '|||mist').split('|');
        const weathCustom = (document.getElementById('lsWeatherCustom')?.value || '').trim();
        const weathEn = weathCustom || weathEnRaw;
        const weathFr = weathCustom || weathFrRaw;

        const [shotEn, shotFr] = (document.getElementById('lsShot')?.value || '|').split('|');
        const s3dEnv = document.getElementById('ls3dEnv')?.value || archEnv || 'interior';

        const lang = getPromptLang();
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const styleSuffix = lang === 'fr'
            ? translatePromptTextOffline(appState.aiStyle || genreProfile.aiStyle, 'fr')
            : (appState.aiStyle || genreProfile.aiStyle);

        const descFr = `${archFr.charAt(0).toUpperCase() + archFr.slice(1)}, ${eraFr}, ${stateFr}.`;
        const atmFr = `${lightFr.charAt(0).toUpperCase() + lightFr.slice(1)}, ${weathFr}.`;

        const imgPrompt = lang === 'fr'
            ? `[${genreProfile.label}] ${shotFr}, ${prefix} ${name}. ${descFr} ${atmFr} Décor sans personnage au premier plan, composition cinéma, ${styleSuffix}`
            : `[${genreProfile.label}] ${shotEn} of ${prefix} ${name}, ${archEn}, ${eraEn}, ${stateEn}, ${lightEn}, ${weathEn}, empty environment plate, cinematic depth, ${styleSuffix}`;

        const vidPrompt = lang === 'fr'
            ? `[${genreProfile.label}] Lent travelling cinématographique découvrant ${prefix} ${name} (${archFr}, ${lightFr}, ${weathFr}). Mouvement atmosphérique subtil, 24 ips.`
            : `[${genreProfile.label}] Slow cinematic establishing dolly shot through ${prefix} ${name} (${archEn}, ${lightEn}, ${weathEn}). Subtle ambient motion, 24fps film look.`;

        return {
            name, prefix, narrativeRole: role,
            description: descFr, atmosphere: atmFr, soundAmbience: soundFr || '',
            weatherKey: weatherKey || 'mist',
            imagePrompt: imgPrompt, videoPrompt: vidPrompt,
            s3dPreset: { env: s3dEnv, light: s3dLight || 'noir', prop: 'none', focal: 35 }
        };
    };

    updateLocStudioPreview = function() {
        try {
            // Synchronise automatiquement la base 3D avec le décor choisi dans la liste
            const archParts = (document.getElementById('lsArch')?.value || '').split('|');
            const envSel = document.getElementById('ls3dEnv');
            if (archParts[2] && envSel && document.activeElement === document.getElementById('lsArch')) {
                envSel.value = archParts[2];
            }
            const d = buildLocStudioData();
            const sum = document.getElementById('lsSummaryBox');
            if (sum) sum.innerHTML = `<strong>${escapeHtml(d.prefix)} ${escapeHtml(d.name)}</strong> <em>(${escapeHtml(d.narrativeRole)})</em><br>${escapeHtml(d.description)} ${escapeHtml(d.atmosphere)}<br><span style="color:#67e8f9;">🔊 ${escapeHtml(d.soundAmbience)}</span>`;
            const outImg = document.getElementById('lsOutImage');
            const outVid = document.getElementById('lsOutVideo');
            if (outImg) outImg.value = d.imagePrompt;
            if (outVid) outVid.value = d.videoPrompt;

            lsLastRenderedDataUrl = renderLocRealisticCanvas(d, 720, 405);
            const prevImg = document.getElementById('lsLivePreviewImg');
            if (prevImg && lsLastRenderedDataUrl) {
                prevImg.src = lsLastRenderedDataUrl;
                prevImg.style.display = 'block';
            }
        } catch (err) {
            console.error('Erreur aperçu Studio Lieu :', err);
        }
    };

    applyLocStudioToCurrent = function() {
        const loc = getActiveLocation();
        if (!loc) { createLocFromStudio(); return; }
        const d = buildLocStudioData();
        Object.assign(loc, d, {
            image: lsLastRenderedDataUrl || loc.image,
            imagePrompt: document.getElementById('lsOutImage')?.value || d.imagePrompt,
            videoPrompt: document.getElementById('lsOutVideo')?.value || d.videoPrompt
        });
        saveData();
        closeLocStudioModal();
        switchView('characters');
        setBibleSection('locations');
        showToast(`📍 Lieu « ${loc.name} » mis à jour avec son rendu réaliste !`);
    };

    createLocFromStudio = function() {
        const d = buildLocStudioData();
        d.image = lsLastRenderedDataUrl || '';
        d.imagePrompt = document.getElementById('lsOutImage')?.value || d.imagePrompt;
        d.videoPrompt = document.getElementById('lsOutVideo')?.value || d.videoPrompt;
        const loc = createNewLocation(d);
        closeLocStudioModal();
        switchView('characters');
        setBibleSection('locations');
        showToast(`📍 Nouveau lieu « ${loc.name} » créé dans la Bible !`);
    };

    function createAndOpenLocIn3D() {
        const d = buildLocStudioData();
        d.image = lsLastRenderedDataUrl || '';
        d.imagePrompt = document.getElementById('lsOutImage')?.value || d.imagePrompt;
        d.videoPrompt = document.getElementById('lsOutVideo')?.value || d.videoPrompt;
        const loc = createNewLocation(d);
        closeLocStudioModal();
        switchView('characters');
        setBibleSection('locations');
        openShot3DStudioForLocation(loc.id);
    }

    function downloadLocStudioPNG() {
        const d = buildLocStudioData();
        const hd = renderLocRealisticCanvas(d, 1280, 720);
        const a = document.createElement('a');
        a.href = hd;
        a.download = `${(d.name || 'lieu').toLowerCase().replace(/[^a-z0-9]+/gi, '_')}_decor.jpg`;
        a.click();
        showToast("⬇️ Rendu du lieu (1280×720) téléchargé !");
    }

    // ---------- 3. FEUILLE BLANCHE : RECONNAISSANCE VISUELLE LIVE (SURLIGNAGE + BADGES + STATUT) ----------
    function fwComputeLiveRecognition(text) {
        const raw = text || '';
        const lower = raw.toLowerCase();
        const matchedChars = [];
        const matchedLocs = [];
        const matchedScenes = [];

        (appState.characters || []).forEach(c => {
            const full = (c.name || '').trim();
            const first = full.split(/\s+/)[0];
            const terms = Array.from(new Set([full, first].filter(t => t && t.length >= 3)));
            const hit = terms.some(t => new RegExp('\\b' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(raw));
            if (hit) matchedChars.push({ char: c, terms });
        });

        (appState.locations || []).forEach(l => {
            const name = (l.name || '').trim();
            if (name.length >= 3 && new RegExp('\\b' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(raw)) {
                matchedLocs.push({ loc: l, term: name });
            }
        });

        // Match already-extracted scenes (by synopsis / dialogue snippet >= 18 chars)
        wsGetAllScenesFlat().forEach(({ step, scene }) => {
            const snip = (scene.synopsis || scene.dialogue || '').trim().split(/\r?\n/)[0].trim();
            if (snip.length >= 18 && lower.includes(snip.slice(0, 48).toLowerCase())) {
                matchedScenes.push({ stepId: step.id, scene, snippet: snip.slice(0, 48) });
            }
        });

        // Detect uncatalogued character candidates (dialogue speakers or recurring proper nouns not in Bible)
        const knownLower = new Set([
            ...(appState.characters || []).flatMap(c => [c.name.toLowerCase(), c.name.toLowerCase().split(/\s+/)[0]]),
            ...(appState.locations || []).map(l => l.name.toLowerCase())
        ]);
        const STOP = new Set(['le','la','les','un','une','des','du','de','au','aux','et','ou','mais','je','tu','il','elle','on','nous','vous','ils','elles','dans','sur','avec','sans','pour','par','int','ext','jour','nuit','soir','matin','scène','acte','étape','voix','off']);
        const candMap = new Map();
        raw.split(/\r?\n/).forEach(line => {
            const m = line.trim().match(/^@?([A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'\-]{2,22})\s*(?:\([^)]+\))?\s*:/);
            if (m && !knownLower.has(m[1].toLowerCase()) && !STOP.has(m[1].toLowerCase())) {
                candMap.set(m[1].toLowerCase(), m[1]);
            }
        });
        const uncataloguedChars = Array.from(candMap.values()).slice(0, 6);

        return { matchedChars, matchedLocs, matchedScenes, uncataloguedChars };
    }

    function updateFwHighlightBackdrop() {
        const ta = document.getElementById('freeDraftTextarea');
        const bd = document.getElementById('fwHighlightBackdrop');
        if (!ta || !bd) return;
        const text = ta.value || '';

        const rec = fwComputeLiveRecognition(text);

        // Update top recognition pill
        const pill = document.getElementById('fwRecSummaryPill');
        if (pill) {
            const cN = rec.matchedChars.length, lN = rec.matchedLocs.length, sN = rec.matchedScenes.length;
            const uN = rec.uncataloguedChars.length;
            pill.textContent = `✅ Reconnus : ${cN} perso${cN > 1 ? 's' : ''} • ${lN} lieu${lN > 1 ? 'x' : ''}${sN > 0 ? ' • ' + sN + ' scène' + (sN > 1 ? 's' : '') : ''}${uN > 0 ? ' • ⚠️ ' + uN + ' à classer' : ''}`;
        }
        if (fwRecDrawerOpen) renderFwRecDrawer(rec);

        // Build non-overlapping highlight spans on raw text
        const spans = [];
        const addMatches = (regex, cls, prio) => {
            let m;
            while ((m = regex.exec(text)) !== null) {
                if (m[0].length === 0) { regex.lastIndex++; continue; }
                spans.push({ start: m.index, end: m.index + m[0].length, cls, prio });
            }
        };

        rec.matchedChars.forEach(({ terms }) => {
            terms.forEach(t => {
                addMatches(new RegExp('\\b' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'), 'fw-hl-char', 3);
            });
        });
        rec.matchedLocs.forEach(({ term }) => {
            addMatches(new RegExp('\\b' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'), 'fw-hl-loc', 2);
        });
        rec.matchedScenes.forEach(({ snippet }) => {
            const idx = text.toLowerCase().indexOf(snippet.toLowerCase());
            if (idx !== -1) spans.push({ start: idx, end: idx + snippet.length, cls: 'fw-hl-scene', prio: 1 });
        });

        spans.sort((a, b) => a.start - b.start || b.prio - a.prio || (b.end - b.start) - (a.end - a.start));
        const cleanSpans = [];
        let cursor = 0;
        spans.forEach(sp => {
            if (sp.start >= cursor) {
                cleanSpans.push(sp);
                cursor = sp.end;
            }
        });

        let out = '';
        let pos = 0;
        cleanSpans.forEach(sp => {
            if (sp.start > pos) out += escapeHtml(text.slice(pos, sp.start));
            out += `<span class="${sp.cls}">${escapeHtml(text.slice(sp.start, sp.end))}</span>`;
            pos = sp.end;
        });
        if (pos < text.length) out += escapeHtml(text.slice(pos));
        if (text.endsWith('\n')) out += ' ';
        bd.innerHTML = out;
        bd.scrollTop = ta.scrollTop;
        const shell = ta.closest('.fw-editor-shell');
        if (shell) shell.classList.toggle('hl-ready', text.length > 0 && out.length > 0);
    }

    function toggleFwRecDrawer() {
        fwRecDrawerOpen = !fwRecDrawerOpen;
        const dr = document.getElementById('fwRecDrawer');
        if (dr) dr.classList.toggle('hidden', !fwRecDrawerOpen);
        if (fwRecDrawerOpen) renderFwRecDrawer(fwComputeLiveRecognition(appState.freeDraft || ''));
    }

    function renderFwRecDrawer(rec) {
        const dr = document.getElementById('fwRecDrawer');
        if (!dr) return;
        const charsRow = rec.matchedChars.length > 0
            ? rec.matchedChars.map(({ char }) => `<button type="button" class="fw-ext-chip type-char" onclick="appState.selectedCharId=${char.id}; switchView('characters'); setBibleSection('characters');">✅ 👤 ${escapeHtml(char.name)}</button>`).join('')
            : `<span style="color:var(--text-muted); font-style:italic;">Aucun personnage reconnu</span>`;
        const locsRow = rec.matchedLocs.length > 0
            ? rec.matchedLocs.map(({ loc }) => `<button type="button" class="fw-ext-chip type-scene" onclick="appState.selectedLocId=${loc.id}; switchView('characters'); setBibleSection('locations');">✅ 📍 ${escapeHtml(loc.name)}</button>`).join('')
            : `<span style="color:var(--text-muted); font-style:italic;">Aucun lieu reconnu</span>`;
        const itemsRow = (rec.matchedItems && rec.matchedItems.length > 0)
            ? rec.matchedItems.map(({ item }) => `<button type="button" class="fw-ext-chip type-item" onclick="appState.selectedItemId=${item.id}; switchView('characters'); setBibleSection('items');">✅ 🎒 ${escapeHtml(item.name)}</button>`).join('')
            : '';
        const factsRow = (rec.matchedFacts && rec.matchedFacts.length > 0)
            ? rec.matchedFacts.map(({ fact }) => `<button type="button" class="fw-ext-chip type-fact" onclick="appState.selectedFactId=${fact.id}; switchView('characters'); setBibleSection('facts');">✅ 📜 ${escapeHtml(fact.title)}</button>`).join('')
            : '';
        const scenesRow = rec.matchedScenes.length > 0
            ? rec.matchedScenes.map(({ stepId, scene }) => `<button type="button" class="fw-ext-chip" style="border-color:rgba(16,185,129,0.5); color:#6ee7b7;" onclick="wsSelectScene(${stepId}, ${scene.id}, true);">✅ 🎬 ${escapeHtml(scene.heading)}</button>`).join('')
            : `<span style="color:var(--text-muted); font-style:italic;">Aucun passage extrait en scène</span>`;
        const candsRow = rec.uncataloguedChars.length > 0
            ? `<div class="fw-rec-row"><strong style="color:#fbbf24;">⚠️ Détectés non catalogués :</strong> ${rec.uncataloguedChars.map(n => `<button type="button" class="fw-cand-chip" onclick="fwQuickAddCandidateChar('${escapeHtml(n).replace(/'/g, "\'")}')">+ 👤 ${escapeHtml(n)}</button>`).join('')}</div>`
            : '';

        dr.innerHTML = `
            <div class="fw-rec-row"><strong style="color:#fde68a;">Personnages reconnus :</strong> ${charsRow}</div>
            <div class="fw-rec-row"><strong style="color:#67e8f9;">Lieux reconnus :</strong> ${locsRow}</div>
            ${itemsRow ? `<div class="fw-rec-row"><strong style="color:#fbbf24;">Objets reconnus :</strong> ${itemsRow}</div>` : ''}
            ${factsRow ? `<div class="fw-rec-row"><strong style="color:#d8b4fe;">Faits reconnus :</strong> ${factsRow}</div>` : ''}
            <div class="fw-rec-row"><strong style="color:#6ee7b7;">Scènes déjà extraites :</strong> ${scenesRow}</div>
            ${candsRow}
        `;
    }

    function fwQuickAddCandidateChar(name) {
        const res = fwCreateCharacterHelper(name, 'Allié', '');
        if (!res) return;
        fwRecordExtract('char', res.char.name, res.char.id, 0);
        saveData();
        renderCharactersSidebar();
        updateFwHighlightBackdrop();
        showToast(`👤 « ${res.char.name} » ajouté à la Bible !`);
    }

    // Wrap renderWsFreeWrite & showFwSelectionBar to include live recognition & duplicate status badges
    const _v69_renderWsFreeWrite = renderWsFreeWrite;
    renderWsFreeWrite = function() {
        _v69_renderWsFreeWrite();
        updateFwHighlightBackdrop();
    };

    const _v69_showFwSelectionBar = showFwSelectionBar;
    showFwSelectionBar = function(clientX, clientY) {
        _v69_showFwSelectionBar(clientX, clientY);
        const sel = (fwLastSelection.text || '').trim();
        if (!sel) return;
        const low = sel.toLowerCase();

        const foundChar = (appState.characters || []).find(c =>
            c.name.toLowerCase() === low || c.name.toLowerCase().split(/\s+/)[0] === low
        ) || null;
        const foundLoc = (appState.locations || []).find(l =>
            l.name.toLowerCase() === low || `${l.prefix} ${l.name}`.toLowerCase() === low
        ) || null;
        const foundSceneObj = sel.length >= 16 ? wsGetAllScenesFlat().find(({ scene }) => {
            const combined = `${scene.synopsis || ''} ${scene.dialogue || ''}`.toLowerCase();
            return combined.includes(low.slice(0, 48));
        }) || null : null;

        fwLastSelectionMatch = { char: foundChar, loc: foundLoc, scene: foundSceneObj };

        const btnC = document.getElementById('fwSelBtnChar');
        if (btnC) {
            btnC.classList.toggle('already-known', !!foundChar);
            btnC.textContent = foundChar ? `✅ Perso (${foundChar.name.split(' ')[0]})` : '👤 Personnage';
        }
        const btnL = document.getElementById('fwSelBtnLoc');
        if (btnL) {
            btnL.classList.toggle('already-known', !!foundLoc);
            btnL.textContent = foundLoc ? `✅ Lieu (Ouvrir)` : '📍 Lieu (Bible)';
        }
        const btnS = document.getElementById('fwSelBtnScene');
        if (btnS) {
            btnS.classList.toggle('already-known', !!foundSceneObj);
            btnS.textContent = foundSceneObj ? '✅ Déjà extrait (Voir)' : '🎬 Scène';
        }
    };

    // Upgrade selection bar click actions: if already known, open it directly!
    const _v69_fwClassifyChar = fwClassifySelectionAsCharacter;
    fwClassifySelectionAsCharacter = function() {
        if (fwLastSelectionMatch.char) {
            appState.selectedCharId = fwLastSelectionMatch.char.id;
            hideFwSelectionBar();
            switchView('characters');
            setBibleSection('characters');
            showToast(`👤 Fiche de « ${fwLastSelectionMatch.char.name} » ouverte.`);
            return;
        }
        _v69_fwClassifyChar();
        updateFwHighlightBackdrop();
    };

    const _v69_fwClassifyLoc = fwClassifySelectionAsLocation;
    fwClassifySelectionAsLocation = function() {
        if (fwLastSelectionMatch.loc) {
            appState.selectedLocId = fwLastSelectionMatch.loc.id;
            hideFwSelectionBar();
            switchView('characters');
            setBibleSection('locations');
            showToast(`📍 Fiche du lieu « ${fwLastSelectionMatch.loc.name} » ouverte.`);
            return;
        }
        _v69_fwClassifyLoc();
        updateFwHighlightBackdrop();
    };

    const _v69_fwClassifyScene = fwClassifySelectionAsScene;
    fwClassifySelectionAsScene = function() {
        if (fwLastSelectionMatch.scene) {
            hideFwSelectionBar();
            wsSelectScene(fwLastSelectionMatch.scene.step.id, fwLastSelectionMatch.scene.scene.id, true);
            showToast(`🎬 Scène déjà extraite ouverte.`);
            return;
        }
        _v69_fwClassifyScene();
        updateFwHighlightBackdrop();
    };

    const _v69_commitFwAnalyzedSelection = commitFwAnalyzedSelection;
    commitFwAnalyzedSelection = function() {
        _v69_commitFwAnalyzedSelection();
        updateFwHighlightBackdrop();
    };

    // Sync scroll & live highlighting on #freeDraftTextarea
    (function initV70FreeWriteHighlight() {
        const ta = document.getElementById('freeDraftTextarea');
        const bd = document.getElementById('fwHighlightBackdrop');
        if (!ta || !bd) return;
        const safeUpdate = () => {
            try { updateFwHighlightBackdrop(); }
            catch (e) {
                console.warn('Highlight Feuille Blanche désactivé :', e);
                const sh = ta.closest('.fw-editor-shell');
                if (sh) sh.classList.remove('hl-ready');
            }
        };
        ta.addEventListener('input', safeUpdate);
        ta.addEventListener('focus', safeUpdate);
        ta.addEventListener('scroll', () => { bd.scrollTop = ta.scrollTop; });
        safeUpdate();
    })();

    // =========================================================================
    // V70.2 : CORRECTIF FIABILITÉ SURLIGNAGE & CLASSEMENT FEUILLE BLANCHE
    // =========================================================================
    function fwGetCurrentSelectedText() {
        const ta = document.getElementById('freeDraftTextarea');
        if (ta && ta.selectionEnd > ta.selectionStart) {
            const live = ta.value.slice(ta.selectionStart, ta.selectionEnd).trim();
            if (live) {
                fwLastSelection = { text: live, start: ta.selectionStart, end: ta.selectionEnd };
                return live;
            }
        }
        return (fwLastSelection && fwLastSelection.text) ? fwLastSelection.text.trim() : '';
    }

    function fwSyncSelectionStatusUI(selText) {
        const sel = (selText || '').trim();
        const prev = document.getElementById('fwInlineSelPreview');
        if (prev) {
            prev.textContent = sel
                ? `Sélection : « ${sel.length > 34 ? sel.slice(0, 34) + '…' : sel} »`
                : '🖱️ Surlignez un mot ou passage pour le classer :';
        }
        const low = sel.toLowerCase();
        const foundChar = sel ? ((appState.characters || []).find(c =>
            c.name.toLowerCase() === low || c.name.toLowerCase().split(/\s+/)[0] === low
        ) || null) : null;
        const foundLoc = sel ? ((appState.locations || []).find(l =>
            l.name.toLowerCase() === low || `${l.prefix} ${l.name}`.toLowerCase() === low
        ) || null) : null;
        const foundSceneObj = (sel && sel.length >= 14) ? (wsGetAllScenesFlat().find(({ scene }) => {
            const combined = `${scene.synopsis || ''} ${scene.dialogue || ''}`.toLowerCase();
            return combined.includes(low.slice(0, 48));
        }) || null) : null;

        fwLastSelectionMatch = { char: foundChar, loc: foundLoc, scene: foundSceneObj };

        ['fwSelBtnChar', 'fwInlineBtnChar'].forEach(id => {
            const b = document.getElementById(id);
            if (b) {
                b.classList.toggle('already-known', !!foundChar);
                b.textContent = foundChar ? `✅ Perso (${foundChar.name.split(' ')[0]})` : '👤 Personnage';
            }
        });
        ['fwSelBtnLoc', 'fwInlineBtnLoc'].forEach(id => {
            const b = document.getElementById(id);
            if (b) {
                b.classList.toggle('already-known', !!foundLoc);
                b.textContent = foundLoc ? '✅ Lieu (Ouvrir)' : (id === 'fwInlineBtnLoc' ? '📍 Lieu' : '📍 Lieu (Bible)');
            }
        });
        ['fwSelBtnScene', 'fwInlineBtnScene'].forEach(id => {
            const b = document.getElementById(id);
            if (b) {
                b.classList.toggle('already-known', !!foundSceneObj);
                b.textContent = foundSceneObj ? '✅ Déjà extrait (Voir)' : '🎬 Scène';
            }
        });
    }

    // Override showFwSelectionBar to always sync both floating bar & inline bar
    showFwSelectionBar = function(clientX, clientY) {
        const ta = document.getElementById('freeDraftTextarea');
        const bar = document.getElementById('fwSelectionBar');
        if (!ta) return;
        const start = ta.selectionStart, end = ta.selectionEnd;
        const selected = ta.value.slice(start, end).trim();
        if (!selected || selected.length < 2) {
            hideFwSelectionBar();
            fwSyncSelectionStatusUI('');
            return;
        }
        fwLastSelection = { text: selected, start, end };
        fwSyncSelectionStatusUI(selected);
        if (bar) {
            bar.classList.remove('hidden');
            const bw = bar.offsetWidth || 480;
            const bh = bar.offsetHeight || 44;
            const left = Math.max(10, Math.min(window.innerWidth - bw - 10, (clientX || window.innerWidth / 2) - bw / 2));
            const top = Math.max(60, Math.min(window.innerHeight - bh - 12, (clientY || 180) - bh - 14));
            bar.style.left = left + 'px';
            bar.style.top = top + 'px';
        }
    };

    // Override classification actions to ALWAYS fetch live selection & alert if empty
    fwClassifySelectionAsCharacter = function() {
        const sel = fwGetCurrentSelectedText();
        if (!sel) { showToast("⚠️ Surlignez d'abord le nom du personnage dans le texte."); return; }
        fwSyncSelectionStatusUI(sel);
        if (fwLastSelectionMatch.char) {
            appState.selectedCharId = fwLastSelectionMatch.char.id;
            hideFwSelectionBar();
            switchView('characters');
            setBibleSection('characters');
            showToast(`👤 Fiche de « ${fwLastSelectionMatch.char.name} » ouverte.`);
            return;
        }
        const nameGuess = sel.split(/[\n.,;:!?]/)[0].trim().slice(0, 40);
        const res = fwCreateCharacterHelper(nameGuess, "Allié", sel.length > nameGuess.length ? sel : "");
        if (!res) return;
        fwRecordExtract('char', res.char.name, res.char.id, 0);
        saveData();
        renderCharactersSidebar();
        renderWsInspector();
        hideFwSelectionBar();
        updateFwHighlightBackdrop();
        fwSyncSelectionStatusUI(sel);
        showToast(res.created ? `👤 Personnage « ${res.char.name} » créé !` : `👤 « ${res.char.name} » existe déjà.`);
    };

    fwClassifySelectionAsLocation = function() {
        const sel = fwGetCurrentSelectedText();
        if (!sel) { showToast("⚠️ Surlignez d'abord un lieu dans le texte."); return; }
        fwSyncSelectionStatusUI(sel);
        if (fwLastSelectionMatch.loc) {
            appState.selectedLocId = fwLastSelectionMatch.loc.id;
            hideFwSelectionBar();
            switchView('characters');
            setBibleSection('locations');
            showToast(`📍 Fiche du lieu « ${fwLastSelectionMatch.loc.name} » ouverte.`);
            return;
        }
        const firstLine = sel.split(/\r?\n/)[0].trim();
        const title = firstLine.length <= 50 ? firstLine : firstLine.slice(0, 47) + '…';
        const res = fwCreateLocationHelper(title, sel.length > firstLine.length ? sel : '');
        if (!res) return;
        fwRecordExtract('loc', res.loc.name, res.loc.id, 0);
        saveData();
        renderLocationsSidebar();
        renderWsInspector();
        hideFwSelectionBar();
        updateFwHighlightBackdrop();
        fwSyncSelectionStatusUI(sel);
        showToast(res.created ? `📍 Lieu « ${res.loc.name} » ajouté à la Bible !` : `📍 « ${res.loc.name} » existe déjà.`);
    };

    var _fwPendingSceneSelection = '';

    function closeFwSceneStepPickerModal() {
        const modal = document.getElementById('fwSceneStepPickerModal');
        if (modal) modal.classList.add('hidden');
        _fwPendingSceneSelection = '';
    }

    function fwCommitSceneToStep(targetStep) {
        const sel = String(_fwPendingSceneSelection || '').trim();
        closeFwSceneStepPickerModal();
        if (!sel) {
            showToast("⚠️ Aucun passage sélectionné pour créer la scène.");
            return;
        }
        const stepId = parseInt(targetStep, 10) || 0;
        if (!appState.scenes[stepId]) appState.scenes[stepId] = [];
        const parsed = fwParseChunkToSceneData(sel, appState.scenes[stepId].length + 1);
        const sc = {
            id: createUID(),
            heading: parsed.heading,
            synopsis: parsed.synopsis,
            dialogue: parsed.dialogue,
            soundAmbience: '', conflict: '', durationSec: 15,
            characterIds: parsed.characterIds,
            image: '', imagePrompt: '', videoPrompt: '', lockCharStyle: true
        };
        appState.scenes[stepId].push(sc);
        fwRecordExtract('scene', sc.heading, sc.id, stepId);
        saveData();
        renderWsBinder();
        updateWsLiveStats();
        hideFwSelectionBar();
        updateFwHighlightBackdrop();
        fwSyncSelectionStatusUI(sel);
        const dest = stepId === 0 ? '📥 Garder de côté (Non classé)' : `Étape ${stepId}`;
        const prev = document.getElementById('fwInlineSelPreview');
        if (prev) prev.innerHTML = `<span style="color:#6ee7b7; font-weight:700;">✅ Scène rangée dans ${escapeHtml(dest)} !</span>`;
        showToast(`🎬 Scène extraite dans ${dest} !`);
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const modal = document.getElementById('fwSceneStepPickerModal');
            if (modal && !modal.classList.contains('hidden')) closeFwSceneStepPickerModal();
        }
    });

    fwClassifySelectionAsScene = function() {
        const sel = fwGetCurrentSelectedText();
        if (!sel) { showToast("⚠️ Surlignez d'abord le passage à extraire en scène (ou posez le curseur dessus)."); return; }
        fwSyncSelectionStatusUI(sel);
        if (fwLastSelectionMatch.scene) {
            hideFwSelectionBar();
            wsSelectScene(fwLastSelectionMatch.scene.step.id, fwLastSelectionMatch.scene.scene.id, true);
            showToast("🎬 Scène déjà extraite ouverte.");
            return;
        }
        const modal = document.getElementById('fwSceneStepPickerModal');
        if (!modal) {
            _fwPendingSceneSelection = sel;
            fwCommitSceneToStep(0);
            return;
        }
        _fwPendingSceneSelection = sel;
        hideFwSelectionBar();
        const pv = document.getElementById('fwSceneStepPickerPreview');
        if (pv) {
            const clean = sel.replace(/\s+/g, ' ').trim();
            pv.textContent = `« ${clean.length > 150 ? clean.slice(0, 150) + '…' : clean} »`;
        }
        modal.classList.remove('hidden');
    };

    const _v70_fwClassifyDialogue = fwClassifySelectionAsDialogue;
    fwClassifySelectionAsDialogue = function() {
        const sel = fwGetCurrentSelectedText();
        if (!sel) { showToast("⚠️ Surlignez d'abord un dialogue dans le texte."); return; }
        fwLastSelection.text = sel;
        _v70_fwClassifyDialogue();
        updateFwHighlightBackdrop();
    };

    const _v70_fwClassifyMood = fwClassifySelectionAsMood;
    fwClassifySelectionAsMood = function() {
        const sel = fwGetCurrentSelectedText();
        if (!sel) { showToast("⚠️ Surlignez d'abord une note d'ambiance dans le texte."); return; }
        fwLastSelection.text = sel;
        _v70_fwClassifyMood();
    };

    // Always sync textarea into appState.freeDraft before opening Analyze modal & improve detection sensitivity
    openFwAnalyzeModal = function(mode = 'offline') {
        const ta = document.getElementById('freeDraftTextarea');
        if (ta) appState.freeDraft = ta.value;
        const txt = (appState.freeDraft || '').trim();
        if (!txt) {
            showToast("⚠️ Écrivez d'abord quelques lignes dans la Feuille Blanche.");
            return;
        }
        document.getElementById('fwAnalyzeModal').classList.remove('hidden');
        if (mode === 'ai') runFwGeminiAnalysis();
        else runFwOfflineAnalysis();
    };

    const _v70_runFwOfflineAnalysis = runFwOfflineAnalysis;
    runFwOfflineAnalysis = function() {
        const ta = document.getElementById('freeDraftTextarea');
        if (ta) appState.freeDraft = ta.value;
        _v70_runFwOfflineAnalysis();
        // If strict count>=2 found 0 characters on a short draft, also detect single mid-sentence proper nouns & pre-check detected locations
        const txt = (appState.freeDraft || '').trim();
        if (fwAnalyzedData.characters.length === 0 && txt) {
            const STOP = new Set(['le','la','les','un','une','des','du','de','au','aux','et','ou','mais','donc','or','ni','car','ce','cet','cette','ces','mon','ton','son','ma','ta','sa','mes','tes','ses','notre','votre','leur','je','tu','il','elle','on','nous','vous','ils','elles','qui','que','quoi','dont','où','quand','comme','dans','sur','sous','avec','sans','pour','par','vers','chez','entre','devant','derrière','après','avant','alors','puis','tout','tous','très','plus','moins','bien','mal','ici','là','oui','non','pas','int','ext','jour','nuit','soir','matin','scène','acte','étape','voix','off','paris','france','terre','monde']);
            const existing = new Set((appState.characters || []).map(c => c.name.toLowerCase()));
            const seen = new Map();
            const mid = txt.matchAll(/(?:[^.!?\n]\s+)([A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ'\-]{2,20})\b/g);
            for (const m of mid) {
                const w = m[1].trim();
                if (!STOP.has(w.toLowerCase()) && !seen.has(w.toLowerCase())) {
                    seen.set(w.toLowerCase(), { name: w, archetype: 'Allié', note: 'Nom propre détecté', exists: existing.has(w.toLowerCase()), checked: !existing.has(w.toLowerCase()) });
                }
            }
            if (seen.size > 0) {
                fwAnalyzedData.characters = Array.from(seen.values()).slice(0, 10);
            }
        }
        // Check detected locations by default so 1-click import actually classifies them
        fwAnalyzedData.locations.forEach(l => { l.checked = true; });
        const statusEl = document.getElementById('fwAnalyzeStatus');
        if (statusEl) statusEl.textContent = `${fwAnalyzedData.characters.length} perso(s) • ${fwAnalyzedData.locations.length} lieu(x) • ${fwAnalyzedData.scenes.length} scène(s) détecté(s)`;
        renderFwAnalyzeResults();
    };

    // Listen reliably to selection events on #freeDraftTextarea (mouse, keyboard, double-click, touch)
    (function initV702SelectionListeners() {
        const ta = document.getElementById('freeDraftTextarea');
        if (!ta) return;
        const onSelCheck = (ev) => {
            const r = ta.getBoundingClientRect();
            const cx = (ev && typeof ev.clientX === 'number' && ev.clientX > 0) ? ev.clientX : (r.left + r.width / 2);
            const cy = (ev && typeof ev.clientY === 'number' && ev.clientY > 0) ? ev.clientY : (r.top + 80);
            showFwSelectionBar(cx, cy);
        };
        ta.addEventListener('select', onSelCheck);
        ta.addEventListener('dblclick', (e) => setTimeout(() => onSelCheck(e), 10));
        ta.addEventListener('touchend', (e) => setTimeout(() => onSelCheck(e), 30));
    })();

    // =========================================================================
    // V70.3 : CORRECTIF COMPLET CLASSEMENT PERSONNAGE / LIEU & ACCENTS FRANÇAIS
    // =========================================================================
    function fwEscapeRegex(s) {
        return String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    // Unicode-safe French word matching (works with É, é, è, à, ç, ô, î, etc.)
    function fwFindWordMatches(text, term) {
        const res = [];
        const clean = String(term || '').trim();
        if (!text || clean.length < 2) return res;
        const re = new RegExp('(^|[^A-Za-zÀ-ÖØ-öø-ÿ0-9_])(' + fwEscapeRegex(clean) + ')(?![A-Za-zÀ-ÖØ-öø-ÿ0-9_])', 'gi');
        let m;
        while ((m = re.exec(text)) !== null) {
            const start = m.index + m[1].length;
            const end = start + m[2].length;
            res.push({ start, end });
            if (m[0].length === 0) re.lastIndex++;
        }
        return res;
    }

    // Null-safe & accent-safe live recognition
    fwComputeLiveRecognition = function(text) {
        const raw = String(text || '');
        const lower = raw.toLowerCase();
        const matchedChars = [];
        const matchedLocs = [];
        const matchedItems = [];
        const matchedFacts = [];
        const matchedScenes = [];

        (appState.characters || []).forEach(c => {
            if (!c) return;
            const full = String(c.name || '').trim();
            if (full.length < 2) return;
            const first = full.split(/\s+/)[0];
            const terms = Array.from(new Set([full, first].filter(t => t && t.length >= 2)));
            const hit = terms.some(t => fwFindWordMatches(raw, t).length > 0);
            if (hit) matchedChars.push({ char: c, terms });
        });

        (appState.locations || []).forEach(l => {
            if (!l) return;
            const name = String(l.name || '').trim();
            if (name.length >= 2 && fwFindWordMatches(raw, name).length > 0) {
                matchedLocs.push({ loc: l, term: name });
            }
        });

        (appState.items || []).forEach(it => {
            if (!it) return;
            const name = String(it.name || '').trim();
            if (name.length >= 2 && fwFindWordMatches(raw, name).length > 0) {
                matchedItems.push({ item: it, term: name });
            }
        });

        (appState.canonFacts || []).forEach(f => {
            if (!f) return;
            const title = String(f.title || '').trim();
            if (title.length >= 2) {
                const probe = title.replace(/…$/, '').trim();
                if (probe.length >= 2 && (fwFindWordMatches(raw, probe).length > 0 || (probe.length >= 12 && lower.includes(probe.slice(0, 42).toLowerCase())))) {
                    matchedFacts.push({ fact: f, term: probe });
                }
            }
        });

        wsGetAllScenesFlat().forEach(({ step, scene }) => {
            if (!scene) return;
            const snip = String(scene.synopsis || scene.dialogue || '').trim().split(/\r?\n/)[0].trim();
            if (snip.length >= 16 && lower.includes(snip.slice(0, 48).toLowerCase())) {
                matchedScenes.push({ stepId: step.id, scene, snippet: snip.slice(0, 48) });
            }
        });

        const knownLower = new Set([
            ...(appState.characters || []).filter(Boolean).flatMap(c => {
                const n = String(c.name || '').trim().toLowerCase();
                return n ? [n, n.split(/\s+/)[0]] : [];
            }),
            ...(appState.locations || []).filter(Boolean).map(l => String(l.name || '').trim().toLowerCase()).filter(Boolean),
            ...(appState.items || []).filter(Boolean).map(it => String(it.name || '').trim().toLowerCase()).filter(Boolean),
            ...(appState.canonFacts || []).filter(Boolean).map(f => String(f.title || '').trim().toLowerCase()).filter(Boolean)
        ]);
        const STOP = new Set(['le','la','les','un','une','des','du','de','au','aux','et','ou','mais','je','tu','il','elle','on','nous','vous','ils','elles','dans','sur','avec','sans','pour','par','int','ext','jour','nuit','soir','matin','scène','acte','étape','voix','off']);
        const candMap = new Map();
        raw.split(/\r?\n/).forEach(line => {
            const m = line.trim().match(/^@?([A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'\-]{2,22})\s*(?:\([^)]+\))?\s*:/);
            if (m && !knownLower.has(m[1].toLowerCase()) && !STOP.has(m[1].toLowerCase())) {
                candMap.set(m[1].toLowerCase(), m[1]);
            }
        });
        const uncataloguedChars = Array.from(candMap.values()).slice(0, 6);

        return { matchedChars, matchedLocs, matchedItems, matchedFacts, matchedScenes, uncataloguedChars };
    };

    // Accent-safe highlight backdrop (never hides textarea text!)
    updateFwHighlightBackdrop = function() {
        const ta = document.getElementById('freeDraftTextarea');
        const bd = document.getElementById('fwHighlightBackdrop');
        if (!ta || !bd) return;
        const text = ta.value || '';
        const rec = fwComputeLiveRecognition(text);

        const pill = document.getElementById('fwRecSummaryPill');
        if (pill) {
            const cN = rec.matchedChars.length, lN = rec.matchedLocs.length;
            const iN = (rec.matchedItems || []).length, fN = (rec.matchedFacts || []).length;
            const sN = rec.matchedScenes.length, uN = rec.uncataloguedChars.length;
            pill.textContent = `✅ Reconnus : ${cN} perso${cN > 1 ? 's' : ''} • ${lN} lieu${lN > 1 ? 'x' : ''}${iN > 0 ? ' • ' + iN + ' objet' + (iN > 1 ? 's' : '') : ''}${fN > 0 ? ' • ' + fN + ' fait' + (fN > 1 ? 's' : '') : ''}${sN > 0 ? ' • ' + sN + ' scène' + (sN > 1 ? 's' : '') : ''}${uN > 0 ? ' • ⚠️ ' + uN + ' à classer' : ''}`;
        }
        if (fwRecDrawerOpen) renderFwRecDrawer(rec);

        const spans = [];
        rec.matchedChars.forEach(({ terms }) => {
            terms.forEach(t => {
                fwFindWordMatches(text, t).forEach(pos => spans.push({ start: pos.start, end: pos.end, cls: 'fw-hl-char', prio: 5 }));
            });
        });
        rec.matchedLocs.forEach(({ term }) => {
            fwFindWordMatches(text, term).forEach(pos => spans.push({ start: pos.start, end: pos.end, cls: 'fw-hl-loc', prio: 4 }));
        });
        (rec.matchedItems || []).forEach(({ term }) => {
            fwFindWordMatches(text, term).forEach(pos => spans.push({ start: pos.start, end: pos.end, cls: 'fw-hl-item', prio: 3 }));
        });
        (rec.matchedFacts || []).forEach(({ term }) => {
            const wordHits = fwFindWordMatches(text, term);
            if (wordHits.length > 0) {
                wordHits.forEach(pos => spans.push({ start: pos.start, end: pos.end, cls: 'fw-hl-fact', prio: 2 }));
            } else if (term.length >= 12) {
                const idx = text.toLowerCase().indexOf(term.slice(0, 42).toLowerCase());
                if (idx !== -1) spans.push({ start: idx, end: idx + Math.min(term.length, text.length - idx), cls: 'fw-hl-fact', prio: 2 });
            }
        });
        rec.matchedScenes.forEach(({ snippet }) => {
            const idx = text.toLowerCase().indexOf(snippet.toLowerCase());
            if (idx !== -1) spans.push({ start: idx, end: idx + snippet.length, cls: 'fw-hl-scene', prio: 1 });
        });

        spans.sort((a, b) => a.start - b.start || b.prio - a.prio || (b.end - b.start) - (a.end - a.start));
        const cleanSpans = [];
        let cursor = 0;
        spans.forEach(sp => {
            if (sp.start >= cursor) {
                cleanSpans.push(sp);
                cursor = sp.end;
            }
        });

        let out = '';
        let pos = 0;
        cleanSpans.forEach(sp => {
            if (sp.start > pos) out += escapeHtml(text.slice(pos, sp.start));
            out += `<span class="${sp.cls}">${escapeHtml(text.slice(sp.start, sp.end))}</span>`;
            pos = sp.end;
        });
        if (pos < text.length) out += escapeHtml(text.slice(pos));
        if (text.endsWith('\n')) out += ' ';
        bd.innerHTML = out;
        bd.scrollTop = ta.scrollTop;
    };

    // Null-safe status UI sync
    fwSyncSelectionStatusUI = function(selText) {
        const sel = String(selText || '').trim();
        const prev = document.getElementById('fwInlineSelPreview');
        if (prev) {
            prev.textContent = sel
                ? `Sélection : « ${sel.length > 34 ? sel.slice(0, 34) + '…' : sel} »`
                : '🖱️ Surlignez un mot ou passage pour le classer :';
        }
        const low = sel.toLowerCase();
        const foundChar = sel ? ((appState.characters || []).find(c => {
            const n = String(c && c.name || '').trim().toLowerCase();
            return n && (n === low || n.split(/\s+/)[0] === low);
        }) || null) : null;
        const foundLoc = sel ? ((appState.locations || []).find(l => {
            const n = String(l && l.name || '').trim().toLowerCase();
            const p = String(l && l.prefix || 'INT.').trim().toLowerCase();
            return n && (n === low || `${p} ${n}` === low);
        }) || null) : null;
        const foundItem = sel ? ((appState.items || []).find(it => {
            const n = String(it && it.name || '').trim().toLowerCase();
            return n && n === low;
        }) || null) : null;
        const foundFact = sel ? ((appState.canonFacts || []).find(f => {
            const t = String(f && f.title || '').trim().toLowerCase().replace(/…$/, '');
            const d = String(f && f.details || '').trim().toLowerCase();
            return (t && (t === low || (low.length >= 12 && t.includes(low.slice(0, 42))))) ||
                (d && low.length >= 14 && d.includes(low.slice(0, 48)));
        }) || null) : null;
        const foundSceneObj = (sel && sel.length >= 14) ? (wsGetAllScenesFlat().find(({ scene }) => {
            const combined = `${scene && scene.synopsis || ''} ${scene && scene.dialogue || ''}`.toLowerCase();
            return combined.includes(low.slice(0, 48));
        }) || null) : null;

        fwLastSelectionMatch = { char: foundChar, loc: foundLoc, item: foundItem, fact: foundFact, scene: foundSceneObj };

        ['fwSelBtnChar', 'fwInlineBtnChar'].forEach(id => {
            const b = document.getElementById(id);
            if (b) {
                b.classList.toggle('already-known', !!foundChar);
                b.textContent = foundChar ? `✅ Perso (${String(foundChar.name).split(' ')[0]})` : '👤 Personnage';
            }
        });
        ['fwSelBtnLoc', 'fwInlineBtnLoc'].forEach(id => {
            const b = document.getElementById(id);
            if (b) {
                b.classList.toggle('already-known', !!foundLoc);
                b.textContent = foundLoc ? '✅ Lieu (Ouvrir)' : (id === 'fwInlineBtnLoc' ? '📍 Lieu' : '📍 Lieu (Bible)');
            }
        });
        ['fwSelBtnItem', 'fwInlineBtnItem'].forEach(id => {
            const b = document.getElementById(id);
            if (b) {
                b.classList.toggle('already-known', !!foundItem);
                b.textContent = foundItem ? '✅ Objet (Ouvrir)' : '🎒 Objet';
            }
        });
        ['fwSelBtnFact', 'fwInlineBtnFact'].forEach(id => {
            const b = document.getElementById(id);
            if (b) {
                b.classList.toggle('already-known', !!foundFact);
                b.textContent = foundFact ? '✅ Fait (Ouvrir)' : '📜 Fait';
            }
        });
        ['fwSelBtnScene', 'fwInlineBtnScene'].forEach(id => {
            const b = document.getElementById(id);
            if (b) {
                b.classList.toggle('already-known', !!foundSceneObj);
                b.textContent = foundSceneObj ? '✅ Déjà extrait (Voir)' : '🎬 Scène';
            }
        });
    };

    // Bulletproof Character classification with try/catch + clear inline feedback
    fwClassifySelectionAsCharacter = function() {
        try {
            const sel = fwGetCurrentSelectedText();
            if (!sel) {
                showToast("⚠️ Surlignez d'abord le nom du personnage dans le texte.");
                return;
            }
            fwSyncSelectionStatusUI(sel);
            if (fwLastSelectionMatch.char) {
                appState.selectedCharId = fwLastSelectionMatch.char.id;
                hideFwSelectionBar();
                switchView('characters');
                setBibleSection('characters');
                showToast(`👤 Fiche de « ${fwLastSelectionMatch.char.name} » ouverte.`);
                return;
            }
            const nameGuess = sel.split(/[\n.,;:!?]/)[0].trim().slice(0, 40);
            const res = fwCreateCharacterHelper(nameGuess, "Allié", sel.length > nameGuess.length ? sel : "");
            if (!res) {
                showToast("⚠️ Sélection invalide pour un nom de personnage.");
                return;
            }
            fwRecordExtract('char', res.char.name, res.char.id, 0);
            saveData();
            renderCharactersSidebar();
            renderWsInspector();
            hideFwSelectionBar();
            updateFwHighlightBackdrop();
            fwSyncSelectionStatusUI(sel);
            const prev = document.getElementById('fwInlineSelPreview');
            if (prev) prev.innerHTML = `<span style="color:#6ee7b7; font-weight:700;">✅ Personnage « ${escapeHtml(res.char.name)} » créé !</span>`;
            showToast(res.created ? `✅ Personnage « ${res.char.name} » ajouté à la Bible !` : `👤 « ${res.char.name} » existe déjà.`);
        } catch (err) {
            console.error('Erreur classement Personnage :', err);
            showToast('⚠️ Erreur classement Personnage : ' + err.message);
        }
    };

    // Bulletproof Location classification with try/catch + clear inline feedback
    fwClassifySelectionAsLocation = function() {
        try {
            const sel = fwGetCurrentSelectedText();
            if (!sel) {
                showToast("⚠️ Surlignez d'abord un lieu dans le texte.");
                return;
            }
            fwSyncSelectionStatusUI(sel);
            if (fwLastSelectionMatch.loc) {
                appState.selectedLocId = fwLastSelectionMatch.loc.id;
                hideFwSelectionBar();
                switchView('characters');
                setBibleSection('locations');
                showToast(`📍 Fiche du lieu « ${fwLastSelectionMatch.loc.name} » ouverte.`);
                return;
            }
            const firstLine = sel.split(/\r?\n/)[0].trim();
            const title = firstLine.length <= 50 ? firstLine : firstLine.slice(0, 47) + '…';
            const res = fwCreateLocationHelper(title, sel.length > firstLine.length ? sel : '');
            if (!res) {
                showToast("⚠️ Sélection invalide pour un lieu.");
                return;
            }
            fwRecordExtract('loc', res.loc.name, res.loc.id, 0);
            saveData();
            renderLocationsSidebar();
            renderWsInspector();
            hideFwSelectionBar();
            updateFwHighlightBackdrop();
            fwSyncSelectionStatusUI(sel);
            const prev = document.getElementById('fwInlineSelPreview');
            if (prev) prev.innerHTML = `<span style="color:#67e8f9; font-weight:700;">✅ Lieu « ${escapeHtml(res.loc.name)} » ajouté à la Bible !</span>`;
            showToast(res.created ? `📍 Lieu « ${res.loc.name} » ajouté à la Bible !` : `📍 « ${res.loc.name} » existe déjà.`);
        } catch (err) {
            console.error('Erreur classement Lieu :', err);
            showToast('⚠️ Erreur classement Lieu : ' + err.message);
        }
    };

    // Helper & classification : Objet / Artefact (Bible Objets)
    function fwCreateItemHelper(rawName, extraDesc = "") {
        const name = String(rawName || '').replace(/^[-*•\d.)\s]+/, '').trim().slice(0, 60);
        if (!name || name.length < 2) return null;
        if (!Array.isArray(appState.items)) appState.items = [];
        const existing = appState.items.find(it => String(it.name || '').trim().toLowerCase() === name.toLowerCase());
        if (existing) {
            appState.selectedItemId = existing.id;
            return { item: existing, created: false };
        }
        const it = {
            id: createUID(),
            name,
            category: "Artefact / MacGuffin",
            status: "Intact",
            ownerCharId: null,
            originLocId: null,
            significance: "",
            description: String(extraDesc || '').trim(),
            image: "",
            imagePrompt: "",
            videoPrompt: ""
        };
        appState.items.push(it);
        appState.selectedItemId = it.id;
        return { item: it, created: true };
    }

    function fwClassifySelectionAsItem() {
        try {
            const sel = fwGetCurrentSelectedText();
            if (!sel) {
                showToast("⚠️ Surlignez d'abord un objet ou posez le curseur dessus.");
                return;
            }
            fwSyncSelectionStatusUI(sel);
            if (fwLastSelectionMatch.item) {
                appState.selectedItemId = fwLastSelectionMatch.item.id;
                hideFwSelectionBar();
                switchView('characters');
                setBibleSection('items');
                showToast(`🎒 Fiche de l'objet « ${fwLastSelectionMatch.item.name} » ouverte.`);
                return;
            }
            const firstChunk = sel.split(/[\n.,;:!?]/)[0].trim().slice(0, 50);
            const res = fwCreateItemHelper(firstChunk, sel.length > firstChunk.length ? sel : '');
            if (!res) {
                showToast("⚠️ Sélection invalide pour un objet.");
                return;
            }
            fwRecordExtract('item', res.item.name, res.item.id, 0);
            saveData();
            if (typeof renderItemsSidebar === 'function') renderItemsSidebar();
            if (typeof renderWsInspector === 'function') renderWsInspector();
            hideFwSelectionBar();
            updateFwHighlightBackdrop();
            fwSyncSelectionStatusUI(sel);
            const prev = document.getElementById('fwInlineSelPreview');
            if (prev) prev.innerHTML = `<span style="color:#fbbf24; font-weight:700;">✅ Objet « ${escapeHtml(res.item.name)} » ajouté à la Bible !</span>`;
            showToast(res.created ? `🎒 Objet « ${res.item.name} » ajouté à la Bible !` : `🎒 « ${res.item.name} » existe déjà.`);
        } catch (err) {
            console.error('Erreur classement Objet :', err);
            showToast('⚠️ Erreur classement Objet : ' + err.message);
        }
    }

    // Helper & classification : Fait canonique / Règle d'univers (Bible Faits)
    function fwCreateFactHelper(rawTitle, extraDetails = "") {
        const title = String(rawTitle || '').replace(/^[-*•\d.)\s]+/, '').trim().slice(0, 80);
        if (!title || title.length < 2) return null;
        if (!Array.isArray(appState.canonFacts)) appState.canonFacts = [];
        const existing = appState.canonFacts.find(f => String(f.title || '').trim().toLowerCase() === title.toLowerCase());
        if (existing) {
            appState.selectedFactId = existing.id;
            return { fact: existing, created: false };
        }
        const f = {
            id: createUID(),
            title,
            category: "Règle de l'univers",
            certainty: "Canon établi",
            timeframe: "",
            details: String(extraDetails || '').trim(),
            image: "",
            imagePrompt: "",
            videoPrompt: ""
        };
        appState.canonFacts.push(f);
        appState.selectedFactId = f.id;
        return { fact: f, created: true };
    }

    function fwClassifySelectionAsFact() {
        try {
            const sel = fwGetCurrentSelectedText();
            if (!sel) {
                showToast("⚠️ Surlignez d'abord un fait ou un passage dans le texte.");
                return;
            }
            fwSyncSelectionStatusUI(sel);
            if (fwLastSelectionMatch.fact) {
                appState.selectedFactId = fwLastSelectionMatch.fact.id;
                hideFwSelectionBar();
                switchView('characters');
                setBibleSection('facts');
                showToast(`📜 Fait « ${fwLastSelectionMatch.fact.title} » ouvert dans la Bible.`);
                return;
            }
            const firstLine = sel.split(/\r?\n/)[0].trim();
            const title = firstLine.length <= 64 ? firstLine : firstLine.slice(0, 61) + '…';
            const details = sel.length > title.length ? sel : '';
            const res = fwCreateFactHelper(title, details);
            if (!res) {
                showToast("⚠️ Sélection invalide pour un fait.");
                return;
            }
            fwRecordExtract('fact', res.fact.title, res.fact.id, 0);
            saveData();
            if (typeof renderFactsSidebar === 'function') renderFactsSidebar();
            if (typeof renderWsFactsBoard === 'function') renderWsFactsBoard();
            if (typeof renderFwFactsDrawer === 'function') renderFwFactsDrawer();
            if (typeof renderWsInspector === 'function') renderWsInspector();
            hideFwSelectionBar();
            updateFwHighlightBackdrop();
            fwSyncSelectionStatusUI(sel);
            const prev = document.getElementById('fwInlineSelPreview');
            if (prev) prev.innerHTML = `<span style="color:#d8b4fe; font-weight:700;">✅ Fait « ${escapeHtml(res.fact.title)} » ajouté à la Bible !</span>`;
            showToast(res.created ? `📜 Fait « ${res.fact.title} » ajouté à la Bible !` : `📜 « ${res.fact.title} » existe déjà.`);
        } catch (err) {
            console.error('Erreur classement Fait :', err);
            showToast('⚠️ Erreur classement Fait : ' + err.message);
        }
    }

    // Prevent mouseup on the classification bars from immediately re-opening the floating bar
    const _v702_showFwSelectionBar = showFwSelectionBar;
    showFwSelectionBar = function(clientX, clientY) {
        _v702_showFwSelectionBar(clientX, clientY);
    };

    // Replace window mouseup behavior by guarding clicks inside classification bars
    (function initV703Guard() {
        const ta = document.getElementById('freeDraftTextarea');
        if (!ta) return;
        document.addEventListener('mouseup', (e) => {
            const bar = document.getElementById('fwSelectionBar');
            const inlineBar = document.getElementById('fwInlineClassifyBar');
            if ((bar && bar.contains(e.target)) || (inlineBar && inlineBar.contains(e.target))) {
                return; // Ne pas relancer showFwSelectionBar quand on clique sur un bouton de classement
            }
            if (e.target === ta) {
                setTimeout(() => showFwSelectionBar(e.clientX, e.clientY), 15);
            }
        }, true);
    })();

    // =========================================================================
    // V71 : STORY DOCTOR V2 (SCORE /100 & 3 GRAVITÉS) + AUTO-TESTS INTÉGRÉS
    // =========================================================================
    const _v70_renderAnalytics = renderAnalytics;
    renderAnalytics = function() {
        _v70_renderAnalytics();
        const alertsBox = document.getElementById('diagnosticAlerts');
        if (!alertsBox) return;

        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        let totalScenes = 0, totalDurationSec = 0;
        let actCounts = { 1: 0, 2: 0, 3: 0 };
        let emptyContentScenes = 0, unlinkedLocScenes = 0;

        HERO_STEPS.forEach(step => {
            const list = appState.scenes[step.id] || [];
            totalScenes += list.length;
            actCounts[step.act] += list.length;
            list.forEach(sc => {
                totalDurationSec += Number(sc.durationSec) || 15;
                if (!(sc.synopsis || '').trim() && !(sc.dialogue || '').trim()) emptyContentScenes++;
                if (!sc.locationId) unlinkedLocScenes++;
            });
        });
        const inboxCount = (appState.scenes[0] || []).length;

        const items = [];
        let score = 100;
        const addItem = (sev, text, penalty = 0) => {
            items.push({ sev, text });
            score = Math.max(0, score - penalty);
        };

        // Critiques
        if (totalScenes === 0) {
            addItem('crit', "Aucune scène classée dans les 12 étapes du Voyage du Héros.", 40);
        } else {
            if (actCounts[2] === 0) addItem('crit', "L'Acte II (L'Initiation) ne contient aucune scène.", 18);
            if ((appState.scenes[8] || []).length === 0) addItem('crit', "L'Étape 8 (L'Épreuve Suprême / Point Médian) est vide : c'est le pivot central du récit.", 15);
        }
        const hasHero = (appState.characters || []).some(c => c.archetype === "Héros");
        if (!hasHero) addItem('crit', "Aucun personnage « Héros » n'est défini dans la Bible.", 15);

        // Avertissements
        const hasShadow = (appState.characters || []).some(c => c.archetype === "Ombre");
        const hasMentor = (appState.characters || []).some(c => c.archetype === "Mentor");
        if (!hasShadow) addItem('warn', "Archétype manquant : aucune « Ombre » (antagoniste ou blocage majeur).", 8);
        if (!hasMentor) addItem('warn', "Archétype manquant : aucun « Mentor » (guide ou déclencheur).", 6);

        const mentorIds = (appState.characters || []).filter(c => c.archetype === "Mentor").map(c => c.id);
        const mentorInStep8 = (appState.scenes[8] || []).some(s => (s.characterIds || []).some(id => mentorIds.includes(id)));
        if (mentorInStep8) {
            addItem('warn', "Étape 8 : un « Mentor » intervient dans l'Épreuve Suprême. Vérifiez qu'il ne résout pas la crise à la place du Héros.", 6);
        }
        if (inboxCount > 0) {
            addItem('warn', `${inboxCount} scène(s) restent dans « 📥 Non classé (Brouillon) » : pensez à les glisser vers vos 12 étapes.`, 5);
        }
        if (emptyContentScenes > 0) {
            addItem('warn', `${emptyContentScenes} scène(s) n'ont encore ni action/synopsis ni dialogue.`, 5);
        }

        // Personnages et Lieux inutilisés
        const usedCharIds = new Set();
        const usedLocIds = new Set();
        HERO_STEPS.forEach(st => (appState.scenes[st.id] || []).forEach(sc => {
            (sc.characterIds || []).forEach(id => usedCharIds.add(id));
            if (sc.locationId) usedLocIds.add(sc.locationId);
        }));
        const unusedChars = (appState.characters || []).filter(c => !usedCharIds.has(c.id));
        if (unusedChars.length > 0) {
            addItem('warn', `Personnage(s) non utilisé(s) dans les scènes : ${unusedChars.map(c => escapeHtml(c.name)).join(', ')}.`, Math.min(10, unusedChars.length * 3));
        }
        const unusedLocs = (appState.locations || []).filter(l => !usedLocIds.has(l.id));
        if (unusedLocs.length > 0) {
            addItem('info', `Lieu(x) catalogué(s) mais non lié(s) à une scène : ${unusedLocs.map(l => escapeHtml(l.name)).join(', ')}.`, 2);
        }

        // Suggestions
        if (!(appState.logline || '').trim()) addItem('info', "Logline non renseignée (onglet Moodboard).", 4);
        if (!(appState.theme || '').trim()) addItem('info', "Thème & Direction Artistique non renseignés.", 3);
        if (totalScenes > 0 && unlinkedLocScenes > 0 && (appState.locations || []).length > 0) {
            addItem('info', `${unlinkedLocScenes} scène(s) utilisent un lieu libre au lieu d'un lieu de votre Bible.`, 2);
        }
        if (totalScenes > 0) {
            const p1 = Math.round((actCounts[1] / totalScenes) * 100);
            const p2 = Math.round((actCounts[2] / totalScenes) * 100);
            const p3 = Math.round((actCounts[3] / totalScenes) * 100);
            const mins = Math.floor(totalDurationSec / 60), secs = totalDurationSec % 60;
            items.push({ sev: 'ok', text: `${genreProfile.icon} ${genreProfile.label} • Équilibre : Acte I ${p1}% (~25%), Acte II ${p2}% (~50%), Acte III ${p3}% (~25%) • Durée estimée : ${mins}m${String(secs).padStart(2, '0')}s.` });
        }

        const nCrit = items.filter(i => i.sev === 'crit').length;
        const nWarn = items.filter(i => i.sev === 'warn').length;
        const nInfo = items.filter(i => i.sev === 'info').length;
        const scoreColor = score >= 80 ? '#34d399' : (score >= 55 ? '#fbbf24' : '#f87171');

        const headerHtml = `
            <div class="sd-score-card">
                <div>
                    <div style="font-size:0.78rem; text-transform:uppercase; letter-spacing:0.8px; color:var(--text-muted); font-weight:700;">Score de Cohérence Story Doctor</div>
                    <div class="sd-score-ring" style="color:${scoreColor};">${score}<small>/100</small></div>
                    <div class="sd-severity-badges">
                        <span class="sd-sev-pill sd-sev-crit">🔴 ${nCrit} Critique${nCrit > 1 ? 's' : ''}</span>
                        <span class="sd-sev-pill sd-sev-warn">🟠 ${nWarn} Avertissement${nWarn > 1 ? 's' : ''}</span>
                        <span class="sd-sev-pill sd-sev-info">🔵 ${nInfo} Suggestion${nInfo > 1 ? 's' : ''}</span>
                    </div>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-secondary" onclick="runManualStateRepair()" title="Vérifier les doublons d'IDs et nettoyer les références orphelines">🔧 Vérifier &amp; Réparer l'intégrité</button>
                    <button type="button" class="btn btn-secondary" style="border-color:var(--ai-cyan); color:#a5f3fc;" onclick="openSelfTestsModal()">🧪 Auto-Tests</button>
                </div>
            </div>
        `;

        const clsMap = { crit: 'alert-crit', warn: 'alert-warn', info: 'alert-info', ok: 'alert-ok' };
        const icoMap = { crit: '🔴', warn: '🟠', info: '🔵', ok: '✅' };
        alertsBox.innerHTML = headerHtml + items.map(a =>
            `<div class="alert-item ${clsMap[a.sev] || 'alert-ok'}">${icoMap[a.sev] || ''} ${a.text}</div>`
        ).join('');
    };

    function runManualStateRepair() {
        const rep = validateAndRepairState(appState);
        saveData();
        renderCharactersSidebar();
        renderLocationsSidebar();
        renderWsBinder();
        if (!document.getElementById('viewAnalytics').classList.contains('hidden')) renderAnalytics();
        if (rep.fixedCount === 0) {
            showToast("✅ Intégrité vérifiée : aucune anomalie détectée !");
        } else {
            showToast(`🔧 ${rep.fixedCount} anomalie(s) réparée(s) automatiquement !`, 3500);
        }
    }

    function openSelfTestsModal() {
        document.getElementById('selfTestsModal').classList.remove('hidden');
        runSelfTestsSuite();
    }

    function closeSelfTestsModal() {
        document.getElementById('selfTestsModal').classList.add('hidden');
    }

    function runSelfTestsSuite() {
        const results = [];
        const test = (name, fn) => {
            try {
                const detail = fn();
                results.push({ name, ok: true, detail: detail || 'OK' });
            } catch (err) {
                results.push({ name, ok: false, detail: err.message || String(err) });
            }
        };

        // Test 1: ID uniqueness (500 IDs in tight loop)
        test("Unicité des identifiants (createUID × 500)", () => {
            const set = new Set();
            for (let i = 0; i < 500; i++) set.add(createUID());
            if (set.size !== 500) throw new Error(`Collision détectée (${set.size}/500)`);
            return "500/500 IDs uniques sans collision";
        });

        // Test 2: UUID format
        test("Génération UUID projet (createUUID)", () => {
            const u1 = createUUID(), u2 = createUUID();
            if (!u1 || u1 === u2 || u1.length < 12) throw new Error("UUID invalide");
            return `Valide (${u1.slice(0, 14)}…)`;
        });

        // Test 3: State validation & orphan cleanup on a synthetic corrupted clone
        test("Validation & réparation appState (liens orphelins & doublons)", () => {
            const dummy = {
                title: "", genre: "inexistant",
                characters: [{ id: 1, name: "A" }, { id: 1, name: "B" }],
                locations: [{ id: 10, name: "Gare" }, { id: 10, name: "Port" }],
                scenes: { 1: [{ id: 99, heading: "INT. TEST", characterIds: [1, 999999], locationId: 888888 }] },
                moodboard: [{ id: 5 }, { id: 5 }]
            };
            const rep = validateAndRepairState(dummy);
            if (rep.fixedCount < 5) throw new Error(`Trop peu de réparations (${rep.fixedCount})`);
            if (dummy.scenes[1][0].characterIds.includes(999999)) throw new Error("Perso orphelin non nettoyé");
            if (dummy.scenes[1][0].locationId !== null) throw new Error("Lieu orphelin non nettoyé");
            return `${rep.fixedCount} anomalies réparées sur clone test`;
        });

        // Test 4: French accented word recognition (Feuille Blanche)
        test("Reconnaissance mots accentués (Élodie, Café, Hôtel)", () => {
            const m1 = fwFindWordMatches("Élodie entre dans le Café de l'Hôtel.", "Élodie");
            const m2 = fwFindWordMatches("Élodie entre dans le Café de l'Hôtel.", "Café");
            const m3 = fwFindWordMatches("Élodie entre dans le Café de l'Hôtel.", "Hôtel");
            if (m1.length !== 1 || m2.length !== 1 || m3.length !== 1) throw new Error("Échec détection accents");
            return "3/3 correspondances exactes";
        });

        // Test 5: Markdown export integrity
        test("Export Markdown complet (buildMarkdownContent)", () => {
            const md = buildMarkdownContent();
            if (!md || !md.includes("# ")) throw new Error("Markdown vide ou mal formé");
            return `${md.length} caractères générés`;
        });

        // Test 6: Studio Lieu Canvas rendering
        test("Rendu atmosphérique hors-ligne Studio Lieu (Canvas 16:9)", () => {
            const dataUrl = renderLocRealisticCanvas({ name: "Test", s3dPreset: { env: "street", light: "noir" }, weatherKey: "rain" }, 320, 180);
            if (!dataUrl || !dataUrl.startsWith("data:image/jpeg")) throw new Error("Échec rendu Canvas");
            return "Image JPEG 16:9 générée";
        });

        // Test 7: Step 0 (Non classé) scene lookup
        test("Recherche scène étape 0 Non classé (getSceneByIdAnyStep)", () => {
            if (typeof getSceneByIdAnyStep !== "function") throw new Error("getSceneByIdAnyStep absente");
            const prev0 = Array.isArray(appState.scenes[0]) ? appState.scenes[0] : null;
            const probeId = -999991;
            appState.scenes[0] = prev0 ? prev0.concat([{ id: probeId, heading: "INT. TEST INBOX" }]) : [{ id: probeId, heading: "INT. TEST INBOX" }];
            try {
                const found = getSceneByIdAnyStep(probeId);
                if (!found || found.id !== probeId) throw new Error("Scène étape 0 introuvable");
                return "Scène étape 0 résolue correctement";
            } finally {
                if (prev0) appState.scenes[0] = prev0;
                else delete appState.scenes[0];
            }
        });

        // Test 8: Security sanitization (XSS / protocol blocking)
        test("Assainissement HTML & URLs médias (escapeHtml / safe*Src)", () => {
            if (escapeHtml(`<img onerror="x">`).includes("<img")) throw new Error("escapeHtml incomplet");
            if (safeImageSrc("javascript:alert(1)") !== "") throw new Error("safeImageSrc autorise javascript:");
            if (safeAudioSrc("javascript:alert(1)") !== "") throw new Error("safeAudioSrc autorise javascript:");
            if (safeVideoSrc("data:text/html,<script>") !== "") throw new Error("safeVideoSrc autorise data:text/html");
            return "Protocoles dangereux bloqués (4/4)";
        });

        // Test 9: HJStore persistence API surface
        test("API Persistance HJStore (Blob natif + KV)", () => {
            if (!window.HJStore) throw new Error("HJStore absent");
            if (typeof HJStore.saveBlob !== "function" || typeof HJStore.getKV !== "function") {
                throw new Error("Méthodes saveBlob/getKV manquantes");
            }
            return HJStore.ok ? "IndexedDB active (Blob + KV prêts)" : "Repli localStorage actif";
        });

        // Test 10: V147 Author Readability (Lecture continue, Menu Outils, Fil d'Ariane)
        test("Lisibilité Auteur V147 (Lecture continue, Outils, Fil d'Ariane)", () => {
            if (!document.getElementById("wsViewRead") || !document.getElementById("wsToolsDropdown") || !document.getElementById("wsScriptBreadcrumb")) {
                throw new Error("Conteneurs V147 manquants dans le DOM");
            }
            if (typeof window.renderWsReadView !== "function" || typeof window.toggleWsToolsMenu !== "function") {
                throw new Error("Fonctions V147 absentes");
            }
            return "Lecture continue, Outils & Fil d'Ariane prêts";
        });

        // Test 11: V148 Author Themes (Auto macOS, Atelier Clair, Jour/Nuit 1-clic & Largeur)
        test("Thèmes Auteur V148 (Auto macOS, Atelier Clair, Jour/Nuit, Largeur)", () => {
            if (typeof window.toggleQuickDayNightTheme !== "function" || typeof window.setEditorPageWidth !== "function") {
                throw new Error("Fonctions thèmes V148 absentes");
            }
            if (!document.getElementById("btnQuickDayNight") || !document.getElementById("selEditorPageWidth")) {
                throw new Error("Contrôles thèmes V148 absents du DOM");
            }
            return "Auto macOS, Atelier Clair & Jour/Nuit prêts";
        });

        // Test 12: V149 Precision Prompts & 1-Click Copy
        test("Prompts IA Précis V149 (Sans bruit narratif & Copie 1-clic)", () => {
            if (typeof window.buildPrecisionPromptsForScene !== "function" || typeof window.copyActiveScenePrecisionPrompt !== "function") {
                throw new Error("Moteur V149 absent");
            }
            const sample = { id: -1, heading: "INT. CAFÉ PARISIEN - NUIT", synopsis: "Léo observe la lettre posée sur le comptoir.", soundAmbience: "Pluie sur la vitre" };
            const res = window.buildPrecisionPromptsForScene(sample, 1, { lang: "fr", engine: "banana" });
            if (!res.imagePrompt || !res.videoPrompt || !res.negativePrompt || !res.audioPrompt) throw new Error("Un des 4 prompts est vide");
            if (res.imagePrompt.includes("Pluie sur la vitre") || res.imagePrompt.includes("Le Monde Ordinaire")) {
                throw new Error("Bruit audio ou étape présent dans le prompt Image");
            }
            return `4 prompts générés proprement (précision ${res.precisionScore}%)`;
        });

        // Test 13: V150 Bible Prompts (Persos, Lieux, Objets, Faits) & Hub Fin de Chaîne
        test("Prompts Bible & Hub Fin de Chaîne V150 (Persos/Lieux/Objets/Faits)", () => {
            if (typeof window.buildPrecisionPromptsForCharacter !== "function" || typeof window.buildPrecisionPromptsForLocation !== "function" || typeof window.openEndOfChainPromptsHub !== "function") {
                throw new Error("Fonctions Bible Prompts V150 absentes");
            }
            const cp = window.buildPrecisionPromptsForCharacter({ id: -2, name: "Léo", appearance: "35 ans, manteau sombre" }, { lang: "fr", engine: "midjourney" });
            const lp = window.buildPrecisionPromptsForLocation({ id: -3, prefix: "EXT.", name: "Quai de Seine", atmosphere: "Brume matinale" }, { lang: "fr", engine: "banana" });
            const ip = window.buildPrecisionPromptsForItem({ id: -4, name: "Clé en laiton", description: "Usée et gravée" }, { lang: "fr" });
            const fp = window.buildPrecisionPromptsForFact({ id: -5, title: "L'horloge s'est arrêtée en 1999", description: "Ville figée" }, { lang: "fr" });
            if (!cp.imagePrompt.includes("--v 6.1") || !lp.imagePrompt || !ip.imagePrompt || !fp.imagePrompt) {
                throw new Error("Un prompt Bible généré est incomplet");
            }
            if (!document.getElementById("endOfChainPromptsModal")) throw new Error("Modale Hub Fin de Chaîne absente");
            return "Persos, Lieux, Objets, Faits & Hub Fin de Chaîne OK";
        });

        const passed = results.filter(r => r.ok).length;
        const sumEl = document.getElementById('selfTestsSummary');
        if (sumEl) {
            sumEl.style.color = passed === results.length ? '#34d399' : '#f87171';
            sumEl.textContent = passed === results.length
                ? `✅ Tous les tests sont passés (${passed}/${results.length})`
                : `⚠️ ${passed}/${results.length} tests réussis`;
        }
        const listEl = document.getElementById('selfTestsList');
        if (listEl) {
            listEl.innerHTML = results.map(r => `
                <div class="selftest-row">
                    <div>
                        <strong>${escapeHtml(r.name)}</strong>
                        <div style="font-size:0.76rem; color:var(--text-muted);">${escapeHtml(r.detail)}</div>
                    </div>
                    <span class="${r.ok ? 'selftest-pass' : 'selftest-fail'}">${r.ok ? '✅ PASS' : '❌ FAIL'}</span>
                </div>
            `).join('');
        }
    }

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

    
    // =========================================================================
    // V141 : RÉPARATION SYNTAXIQUE & CONSOLIDATION RUNFWOFFLINEANALYSIS / COMMIT
    // =========================================================================
    function v141CleanPlace(raw) {
        let s = String(raw || '').trim();
        if (!s) return '';
        s = s.replace(/^(INT\.\/EXT\.|INT\/EXT\.|EXT\/INT\.|EXT\.|INT\.|I\/E\.)\s*/i, '').trim();
        s = s.replace(/\s*-\s*(JOUR|NUIT|SOIR|MATIN|AUBE|CRÉPUSCULE|CREPUSCULE|MIDI|MINUIT)$/i, '').trim();
        if (/^SCÈNE\s+\d+$/i.test(s)) return '';
        if (!s) return '';
        const minors = new Set(['de','du','des','la','le','les','l','au','aux','en','et','ou','à','sur','sous','dans']);
        return s.toLowerCase().split(/(\s+|'+)/).map((part, idx) => {
            if (!part || /^(\s+|'+)$/.test(part)) return part;
            if (idx > 0 && minors.has(part)) return part;
            return part.charAt(0).toUpperCase() + part.slice(1);
        }).join('');
    }

    function v141Moment(raw) {
        const m = String(raw || '').match(/\b(JOUR|NUIT|SOIR|MATIN|AUBE|CRÉPUSCULE|CREPUSCULE)\b/i);
        return m ? m[1].toUpperCase() : 'JOUR';
    }

    runFwOfflineAnalysis = function() {
        try {
            if (typeof setFwAnalyzeTabUI === 'function') setFwAnalyzeTabUI('offline');
            const ta = document.getElementById('freeDraftTextarea');
            if (ta && typeof ta.value === 'string') appState.freeDraft = ta.value;
            const txt = String(appState.freeDraft || '').trim();
            const statusEl = document.getElementById('fwAnalyzeStatus');

            if (!txt) {
                fwAnalyzedData = { characters: [], locations: [], scenes: [] };
                if (statusEl) statusEl.textContent = "Feuille blanche vide.";
                if (typeof renderFwAnalyzeResults === 'function') renderFwAnalyzeResults();
                return;
            }

            const NOISE = new Set([
                'le','la','les','un','une','des','du','de','au','aux','et','ou','mais','donc','or','ni','car',
                'ce','cet','cette','ces','mon','ton','son','ma','ta','sa','mes','tes','ses','notre','votre','leur',
                'je','tu','il','elle','on','nous','vous','ils','elles','qui','que','quoi','dont','où','quand','comme',
                'dans','sur','sous','avec','sans','pour','par','vers','chez','entre','devant','derrière','après','avant',
                'alors','puis','ensuite','enfin','tout','tous','toute','toutes','très','plus','moins','bien','mal',
                'ici','là','oui','non','pas','ne','est','sont','était','être','avoir','fait','dit','va',
                'int','ext','jour','nuit','soir','matin','aube','crépuscule','scène','acte','étape','chapitre','voix','off',
                'suite','fin','début','regarde','regarder','regardez','regardent','observe','observer','observez','observent',
                'lumière','lumières','ombre','ombres','pluie','brouillard','brume','console','coupole','fenêtre','porte',
                'table','chaise','coffre','sacoche','lampe','ordinateur','écran','signal','carte','monde','terre'
            ]);

            const existingChars = new Set((appState.characters || []).map(c => String(c.name || '').trim().toLowerCase()));
            const charMap = new Map();
            const addChar = (raw, reason, conf, note) => {
                const c = String(raw || '').trim().replace(/^@+/, '').replace(/[:\s]+$/, '');
                if (!c || c.length < 2 || c.length > 26 || NOISE.has(c.toLowerCase()) || /^(INT\.|EXT\.)/i.test(c)) return;
                const pretty = c.charAt(0).toUpperCase() + c.slice(1).toLowerCase();
                const key = pretty.toLowerCase();
                const prev = charMap.get(key);
                if (!prev || conf > prev.confidence) {
                    charMap.set(key, {
                        name: pretty,
                        archetype: prev ? prev.archetype : 'Allié',
                        note: note,
                        reason: reason,
                        confidence: conf,
                        exists: existingChars.has(key),
                        checked: prev ? prev.checked : !existingChars.has(key)
                    });
                }
            };

            const lines = txt.split(/\r?\n/);
            for (const line of lines) {
                const t = line.trim();
                if (!t || t === '---' || /^(INT\.|EXT\.)/i.test(t)) continue;
                const mCaps = t.match(/^@?([A-ZÀ-ÖØ-Þ][A-ZÀ-ÖØ-Þ'\-\s]{1,22})(?:\s*\([^)]+\))?$/);
                if (mCaps && !/\b(JOUR|NUIT|SOIR|MATIN|AUBE|CRÉPUSCULE)\b/i.test(mCaps[1])) {
                    addChar(mCaps[1], 'Personnage en majuscules détecté', 92, 'Personnage');
                }
                const mColon = t.match(/^@?([A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'\-]{1,22})(?:\s*\([^)]+\))?\s*:/);
                if (mColon) {
                    addChar(mColon[1], 'Locuteur de dialogue détecté', 90, 'Dialogue');
                }
            }

            const counts = new Map();
            for (const wm of txt.matchAll(/(?:^|[.!?:;\n]\s*|\s+)([A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ'\-]{2,20})\b/g)) {
                const w = wm[1].trim();
                const low = w.toLowerCase();
                if (NOISE.has(low)) continue;
                counts.set(low, { name: w, count: (counts.get(low)?.count || 0) + 1 });
            }
            counts.forEach((info, low) => {
                if (info.count >= 2 || charMap.has(low)) {
                    addChar(info.name, `Cité ${info.count} fois`, info.count >= 2 ? 86 : 92, `${info.count}x`);
                }
            });
            if (charMap.size === 0) {
                for (const mm of txt.matchAll(/(?:[^.!?\n]\s+)([A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ'\-]{2,20})\b/g)) {
                    if (!NOISE.has(mm[1].toLowerCase())) {
                        addChar(mm[1], 'Nom propre repéré', 62, '1x');
                        if (charMap.size >= 5) break;
                    }
                }
            }

            let chunks = txt.split(/\n\s*---\s*\n/).map(c => c.trim()).filter(Boolean);
            if (chunks.length <= 1) {
                const byH = txt.split(/(?=^(?:INT\.|EXT\.|INT\/EXT\.))/im).map(c => c.trim()).filter(Boolean);
                chunks = byH.length > 1 ? byH : txt.split(/\n\s*\n/).map(c => c.trim()).filter(Boolean);
            }
            if (chunks.length === 0) chunks = [txt];

            const scenes = chunks.map((ch, idx) => {
                const p = (typeof fwParseChunkToSceneData === 'function')
                    ? fwParseChunkToSceneData(ch, idx + 1)
                    : { heading: `INT. SCÈNE ${idx + 1} - JOUR`, synopsis: ch, dialogue: '', characterIds: [] };
                const placeName = v141CleanPlace(p.heading) || `Décor ${idx + 1}`;
                const moment = v141Moment(p.heading);
                const firstLine = (p.synopsis || p.dialogue || ch).split(/\r?\n/)[0].trim();
                return {
                    heading: p.heading || `INT. SCÈNE ${idx + 1} - JOUR`,
                    sceneLabel: firstLine ? `Scène ${idx + 1} — ${firstLine.slice(0, 68)}` : `Scène ${idx + 1}`,
                    placeName,
                    timeOfDay: moment,
                    synopsis: p.synopsis || '',
                    dialogue: p.dialogue || '',
                    characterIds: p.characterIds || [],
                    dlgCount: p.dialogue ? p.dialogue.split('\n').filter(Boolean).length : 0,
                    stepId: 0,
                    confidence: 82,
                    reason: `${placeName} • ${moment}`,
                    checked: true
                };
            });

            const placeMap = new Map();
            const addPlace = (raw, note, conf) => {
                const clean = v141CleanPlace(raw);
                if (!clean || clean.length < 2) return;
                const key = clean.toLowerCase();
                if (!placeMap.has(key)) {
                    const exists = (appState.locations || []).some(l => String(l.name || '').trim().toLowerCase() === key);
                    placeMap.set(key, { title: clean, note, reason: note, confidence: conf, exists, checked: !exists });
                }
            };
            lines.forEach(l => { if (/^(INT\.|EXT\.)/i.test(l.trim())) addPlace(l.trim(), 'En-tête de scène', 95); });
            scenes.forEach(s => { if (s.placeName && !/^Décor \d+$/i.test(s.placeName)) addPlace(s.placeName, 'Lieu de scène', 85); });

            fwAnalyzedData = {
                characters: Array.from(charMap.values()).slice(0, 12),
                locations: Array.from(placeMap.values()).slice(0, 10),
                scenes
            };

            if (statusEl) {
                statusEl.textContent = `${fwAnalyzedData.characters.length} perso(s) • ${fwAnalyzedData.locations.length} lieu(x) • ${fwAnalyzedData.scenes.length} scène(s)`;
            }
            if (typeof renderFwAnalyzeResults === 'function') renderFwAnalyzeResults();
        } catch (e) {
            console.error(e);
        }
    };

    commitFwAnalyzedSelection = function() {
        try {
            if (!appState.scenes || typeof appState.scenes !== 'object') appState.scenes = { 0: [] };
            const locByKey = new Map();
            (appState.locations || []).forEach(l => { if (l && l.name) locByKey.set(String(l.name).trim().toLowerCase(), l); });

            let addedChars = 0, addedLocs = 0, addedScenes = 0;

            (fwAnalyzedData.characters || []).filter(c => c && c.checked).forEach(c => {
                if (typeof fwCreateCharacterHelper === 'function') {
                    const r = fwCreateCharacterHelper(c.name, c.archetype || 'Allié', c.note || '');
                    if (r && r.created) addedChars++;
                }
            });

            (fwAnalyzedData.locations || []).filter(l => l && l.checked).forEach(l => {
                const clean = v141CleanPlace(l.title) || String(l.title || '').trim();
                if (clean && typeof fwCreateLocationHelper === 'function') {
                    const r = fwCreateLocationHelper(clean, l.note || '');
                    if (r && r.loc) {
                        locByKey.set(String(r.loc.name).trim().toLowerCase(), r.loc);
                        if (r.created) addedLocs++;
                    }
                }
            });

            (fwAnalyzedData.scenes || []).filter(s => s && s.checked).forEach(s => {
                const stId = Number.isFinite(Number(s.stepId)) ? Number(s.stepId) : 0;
                if (!Array.isArray(appState.scenes[stId])) appState.scenes[stId] = [];
                const pName = v141CleanPlace(s.placeName || s.heading);
                let linkedLoc = pName ? locByKey.get(pName.toLowerCase()) : null;
                if (!linkedLoc && pName && typeof fwCreateLocationHelper === 'function') {
                    const r = fwCreateLocationHelper(pName, 'Lieu lié automatiquement');
                    if (r && r.loc) { linkedLoc = r.loc; locByKey.set(pName.toLowerCase(), r.loc); if (r.created) addedLocs++; }
                }
                const newSc = {
                    id: typeof createUID === 'function' ? createUID() : (Date.now() + Math.floor(Math.random() * 100000)),
                    heading: String(s.heading || '').trim() || `INT. ${String(pName || 'SCÈNE').toUpperCase()} - ${v141Moment(s.heading)}`,
                    synopsis: String(s.synopsis || ''),
                    dialogue: String(s.dialogue || ''),
                    soundAmbience: '',
                    conflict: '',
                    durationSec: 15,
                    characterIds: Array.isArray(s.characterIds) ? s.characterIds : [],
                    itemIds: [],
                    factIds: [],
                    locationId: linkedLoc ? linkedLoc.id : null,
                    image: '',
                    imagePrompt: '',
                    videoPrompt: '',
                    lockCharStyle: true
                };
                appState.scenes[stId].push(newSc);
                addedScenes++;
            });

            if (addedChars + addedLocs + addedScenes === 0) {
                if (typeof showToast === 'function') showToast("Aucun nouvel élément à importer.");
                return;
            }
            if (typeof saveData === 'function') saveData();
            if (typeof renderCharactersSidebar === 'function') renderCharactersSidebar();
            if (typeof renderLocationsSidebar === 'function') renderLocationsSidebar();
            if (typeof renderWsBinder === 'function') renderWsBinder();
            if (typeof renderWsInspector === 'function') renderWsInspector();
            if (typeof closeFwAnalyzeModal === 'function') closeFwAnalyzeModal();
            if (typeof showToast === 'function') showToast(`✅ Importé : ${addedChars} perso(s), ${addedLocs} lieu(x), ${addedScenes} scène(s) !`);
        } catch (e) {
            console.error(e);
            if (typeof showToast === 'function') showToast(`⚠️ Erreur import : ${e.message}`);
        }
    };

    // ---------- 3. EXTENSION DES AUTO-TESTS V71.1 ----------
    const _v71_runSelfTestsSuite = runSelfTestsSuite;
    runSelfTestsSuite = function() {
        _v71_runSelfTestsSuite();
        const listEl = document.getElementById('selfTestsList');
        const sumEl = document.getElementById('selfTestsSummary');
        if (!listEl) return;

        const extra = [];
        try {
            const dummy = {
                characters: [{ id: 10, name: "Héros" }],
                locations: [{ id: 20, name: "Atelier" }],
                items: [{ id: 30, name: "Clé", ownerCharId: 9999, originLocId: 8888 }],
                canonFacts: [{ id: 40, title: "Loi 1" }, { id: 40, title: "Loi 2" }],
                scenes: {}
            };
            const rep = validateAndRepairState(dummy);
            if (dummy.items[0].ownerCharId !== null || dummy.items[0].originLocId !== null) throw new Error("Références objet orphelines non nettoyées");
            if (dummy.canonFacts[0].id === dummy.canonFacts[1].id) throw new Error("Doublon ID fait canonique non réparé");
            extra.push({ name: "Bible Centrale V71.1 (Objets & Faits canoniques)", ok: true, detail: `Références orphelines & doublons réparés (${rep.fixedCount})` });
        } catch (err) {
            extra.push({ name: "Bible Centrale V71.1 (Objets & Faits canoniques)", ok: false, detail: err.message });
        }

        try {
            const badge = fwFormatConfidenceBadge(91);
            if (!badge.includes('conf-high') || !badge.includes('91%')) throw new Error("Badge confiance invalide");
            extra.push({ name: "Confiance & Validation propositions IA", ok: true, detail: "Badges de confiance & Accepter/Refuser opérationnels" });
        } catch (err) {
            extra.push({ name: "Confiance & Validation propositions IA", ok: false, detail: err.message });
        }

        listEl.innerHTML += extra.map(r => `
            <div class="selftest-row">
                <div>
                    <strong>${escapeHtml(r.name)}</strong>
                    <div style="font-size:0.76rem; color:var(--text-muted);">${escapeHtml(r.detail)}</div>
                </div>
                <span class="${r.ok ? 'selftest-pass' : 'selftest-fail'}">${r.ok ? '✅ PASS' : '❌ FAIL'}</span>
            </div>
        `).join('');

        const totalRows = listEl.querySelectorAll('.selftest-row').length;
        const passRows = listEl.querySelectorAll('.selftest-pass').length;
        if (sumEl) {
            sumEl.style.color = passRows === totalRows ? '#34d399' : '#f87171';
            sumEl.textContent = passRows === totalRows
                ? `✅ Tous les tests sont passés (${passRows}/${totalRows})`
                : `⚠️ ${passRows}/${totalRows} tests réussis`;
        }
    };
