// HappyScenar — bible/locations.js : Bible des lieux, éditeur de lieu, studio lieu & intégration 3D/scènes (ex-08a §1)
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

