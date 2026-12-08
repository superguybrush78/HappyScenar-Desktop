// HappyScenar — 02-state-core.js : État applicatif (appState), persistance, vues Séquencier/Bible/Moodboard/Analytics, Markdown & Drive

    // =========================================================================
    // PERSISTANCE : IndexedDB (repli localStorage), écriture différée
    // =========================================================================
    let persistTimer = null, persistDirty = false, persistErrorShown = false, lsCleanupPending = !!(window.__HJ_BOOT_STATE__ === null || window.__HJ_BOOT_STATE__ === undefined) && HJStore.ok;
    function schedulePersist(delay = 400) {
        persistDirty = true;
        clearTimeout(persistTimer);
        persistTimer = setTimeout(flushPersist, delay);
    }
    function legacyLocalSave() {
        try {
            localStorage.setItem('herosJourneyDataV29', JSON.stringify(appState));
        } catch (e) {
            try {
                const liteState = JSON.parse(JSON.stringify(appState));
                const strip = o => { if (!o) return; if (typeof o.image === 'string' && o.image.startsWith('data:image/') && o.image.length > 1500) o.image = ''; if (typeof o.videoClip === 'string' && o.videoClip.startsWith('data:video/')) o.videoClip = ''; if (typeof o.voiceAudio === 'string' && o.voiceAudio.startsWith('data:audio/')) o.voiceAudio = ''; if (o.music && typeof o.music.src === 'string' && o.music.src.startsWith('data:audio/')) o.music.src = ''; };
                (liteState.characters || []).forEach(strip);
                Object.values(liteState.scenes || {}).forEach(list => list.forEach(strip));
                (liteState.moodboard || []).forEach(strip);
                localStorage.setItem('herosJourneyDataV29', JSON.stringify(liteState));
                showToast("⚠️ Stockage navigateur plein : texte sauvé, exportez en .json pour garder les images !", 7000);
            } catch (e2) {
                showToast("⚠️ Mémoire locale pleine : exportez votre projet en .json pour ne rien perdre.", 8000);
            }
        }
    }
    function flushPersist() {
        clearTimeout(persistTimer); persistTimer = null;
        if (!persistDirty) return Promise.resolve();
        persistDirty = false;
        if (!HJStore.ok) { legacyLocalSave(); return Promise.resolve(); }
        return HJStore.saveState(appState).then(() => {
            persistErrorShown = false;
            if (lsCleanupPending) { lsCleanupPending = false; cleanupLegacyStorage(); }
        }).catch(err => {
            console.warn('Sauvegarde IndexedDB échouée :', err);
            persistDirty = true;
            legacyLocalSave();
            if (!persistErrorShown) { persistErrorShown = true; showToast("⚠️ Sauvegarde locale impossible : exportez votre projet en .json.", 7000); }
        });
    }
    // Après migration réussie : libère le quota localStorage (copie lourde + .md + anciennes sauvegardes)
    async function cleanupLegacyStorage() {
        try {
            const raw = localStorage.getItem('hj_backups_v16');
            if (raw) {
                const old = JSON.parse(raw) || [];
                const existing = await HJStore.getBackups();
                if (existing.length === 0) { for (const b of old.slice().reverse()) await HJStore.addBackup(b); }
                localStorage.removeItem('hj_backups_v16');
            }
            localStorage.removeItem('herosJourneyCurrentMdV26');
            const lite = JSON.parse(JSON.stringify(appState));
            const strip = o => { if (!o) return; if (typeof o.image === 'string' && o.image.startsWith('data:image/') && o.image.length > 1500) o.image = ''; if (typeof o.videoClip === 'string' && o.videoClip.startsWith('data:video/')) o.videoClip = ''; if (typeof o.voiceAudio === 'string' && o.voiceAudio.startsWith('data:audio/')) o.voiceAudio = ''; if (o.music && typeof o.music.src === 'string' && o.music.src.startsWith('data:audio/')) o.music.src = ''; };
            (lite.characters || []).forEach(strip);
            Object.values(lite.scenes || {}).forEach(l => l.forEach(strip));
            (lite.moodboard || []).forEach(strip);
            localStorage.setItem('herosJourneyDataV29', JSON.stringify(lite));
        } catch (e) { console.warn('Nettoyage localStorage ignoré :', e); }
    }
    // Ne rien perdre quand l'onglet part en arrière-plan ou se ferme
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { if (persistDirty) { if (HJStore.ok) HJStore.emergencySave(appState); } flushPersist(); } });
    window.addEventListener('pagehide', () => { if (persistDirty && HJStore.ok) HJStore.emergencySave(appState); flushPersist(); });
    // Premier lancement après migration : écrit tout de suite dans IndexedDB
    if (HJStore.ok) schedulePersist(50);

    function copyTextToClipboard(text, label = "Prompt", btnEl = null) {
        if (!text || !text.trim()) { showToast("Le champ est vide."); return; }
        const onCopied = () => {
            showToast(`📋 ${label} copié !`);
            if (btnEl) {
                const origHtml = btnEl.dataset.origHtml || btnEl.innerHTML;
                btnEl.dataset.origHtml = origHtml;
                btnEl.classList.add('copied');
                btnEl.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg><span>Copié !</span>`;
                clearTimeout(btnEl._copyTimer);
                btnEl._copyTimer = setTimeout(() => {
                    btnEl.classList.remove('copied');
                    btnEl.innerHTML = origHtml;
                }, 1500);
            }
        };
        const fallbackCopy = () => {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.cssText = 'position:fixed; top:0; left:-9999px; width:1px; height:1px; opacity:0; pointer-events:none;';
            document.body.appendChild(ta);
            ta.focus({ preventScroll: true });
            ta.select();
            try { ta.setSelectionRange(0, text.length); } catch (_) {}
            document.execCommand('copy');
            document.body.removeChild(ta);
            onCopied();
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(onCopied).catch(fallbackCopy);
        } else {
            fallbackCopy();
        }
    }

    function compressImageFile(file, maxWidth, callback) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const img = new Image();
            img.onload = function() {
                const canvas = document.createElement('canvas');
                let width = img.width, height = img.height;
                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }
                canvas.width = width;
                canvas.height = height;
                canvas.getContext('2d').drawImage(img, 0, 0, width, height);
                callback(canvas.toDataURL('image/jpeg', 0.8));
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }

    // --- DRAG & DROP, CTRL+V ET BIBLIOTHÈQUE PROJET ---
    function makeDropZone(element, onImageReady) {
        if (!element) return;
        element.addEventListener('dragover', (e) => {
            e.preventDefault();
            element.classList.add('drop-zone-active');
        });
        element.addEventListener('dragleave', () => {
            element.classList.remove('drop-zone-active');
        });
        element.addEventListener('drop', (e) => {
            e.preventDefault();
            element.classList.remove('drop-zone-active');

            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                const file = e.dataTransfer.files[0];
                if (file.type.startsWith('image/')) {
                    compressImageFile(file, 640, onImageReady);
                }
                return;
            }

            const htmlData = e.dataTransfer.getData('text/html');
            if (htmlData) {
                const match = htmlData.match(/src=["']([^"']+)["']/);
                if (match && match[1]) {
                    onImageReady(match[1]);
                    return;
                }
            }
            const urlData = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
            if (urlData && urlData.startsWith('http')) {
                onImageReady(urlData.trim());
            }
        });
    }

    document.addEventListener('paste', (e) => {
        if (!e.clipboardData || !e.clipboardData.items) return;
        for (const item of e.clipboardData.items) {
            if (item.type.startsWith('image/')) {
                const file = item.getAsFile();
                compressImageFile(file, 640, (dataUrl) => {
                    if (currentAssetTarget) {
                        applyPickedAsset(dataUrl);
                        closeAssetPicker();
                    } else if (!document.getElementById('viewCharacters').classList.contains('hidden')) {
                        updateCharacterField('image', dataUrl);
                        showToast("📋 Portrait collé depuis le presse-papiers !");
                    } else if (!document.getElementById('viewMoodboard').classList.contains('hidden')) {
                        if (!appState.moodboard) appState.moodboard = [];
                        appState.moodboard.push({ id: createUID(), image: dataUrl, caption: "Image collée", prompt: "", palette: [] });
                        saveData();
                        renderMoodboard();
                        showToast("📋 Image collée dans le Moodboard !");
                    } else if (!document.getElementById('viewStructure').classList.contains('hidden')) {
                        const stepScenes = appState.scenes[appState.currentStepId] || [];
                        if (stepScenes.length > 0) {
                            stepScenes[stepScenes.length - 1].image = dataUrl;
                            saveData();
                            renderScenes();
                            showToast("📋 Image collée dans la dernière scène de l'étape !");
                        } else {
                            showToast("Créez d'abord une scène pour y coller une image.");
                        }
                    }
                });
                break;
            }
        }
    });

    function openAssetPicker(targetType, targetId) {
        currentAssetTarget = { type: targetType, id: targetId };
        const allImages = new Set();

        (appState.moodboard || []).forEach(m => { if (m.image) allImages.add(m.image); });
        (appState.characters || []).forEach(c => { if (c.image) allImages.add(c.image); });
        (appState.locations || []).forEach(l => { if (l.image) allImages.add(l.image); });
        (appState.items || []).forEach(it => { if (it.image) allImages.add(it.image); });
        (appState.canonFacts || []).forEach(f => { if (f.image) allImages.add(f.image); });
        Object.values(appState.scenes || {}).forEach(list => {
            list.forEach(s => { if (s.image) allImages.add(s.image); });
        });

        const grid = document.getElementById('assetPickerGrid');
        if (allImages.size === 0) {
            grid.innerHTML = `<p style="color:var(--text-muted); grid-column:1/-1;">Aucune image dans le projet. Faites un <strong>Ctrl+V</strong> pour coller une capture d'écran !</p>`;
        } else {
            grid.innerHTML = Array.from(allImages).map(src =>
                `<img src="${safeImageAttr(src)}" class="asset-thumb" onclick="applyPickedAsset(this.src); closeAssetPicker();">`
            ).join('');
        }
        document.getElementById('assetPickerModal').classList.remove('hidden');
    }

    function closeAssetPicker() {
        document.getElementById('assetPickerModal').classList.add('hidden');
        currentAssetTarget = null;
    }

    function applyPickedAsset(imageSrc) {
        if (!currentAssetTarget) return;
        if (currentAssetTarget.type === 'character') {
            updateCharacterField('image', imageSrc);
            showToast("🎭 Portrait mis à jour !");
        } else if (currentAssetTarget.type === 'location') {
            updateLocationField('image', imageSrc);
            showToast("📍 Visuel du lieu mis à jour !");
        } else if (currentAssetTarget.type === 'item') {
            updateItemField('image', imageSrc);
            renderItemEditor();
            showToast("🎒 Image de l'objet mise à jour !");
        } else if (currentAssetTarget.type === 'fact') {
            updateCanonFactField('image', imageSrc);
            renderFactEditor();
            showToast("📜 Image du fait canonique mise à jour !");
        } else if (currentAssetTarget.type === 'still_studio') {
            setStillStudioImage(imageSrc);
            showToast("🖼️ Image fixe chargée dans le Studio !");
        } else if (currentAssetTarget.type === 'scene') {
            const scene = (appState.scenes[appState.currentStepId] || []).find(s => s.id === currentAssetTarget.id);
            if (scene) {
                scene.image = imageSrc;
                saveData();
                renderScenes();
                showToast("🎬 Visuel de scène mis à jour !");
            }
        }
    }

    // --- ANALYSE VISUELLE (CANVAS & GEMINI) ---
    function analyzeImageOfflineCanvas(imageSrc) {
        return new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = "Anonymous";
            img.onload = function() {
                const canvas = document.createElement('canvas');
                canvas.width = 64; canvas.height = 64;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, 64, 64);
                try {
                    const data = ctx.getImageData(0, 0, 64, 64).data;
                    let totalLum = 0;
                    const colorBuckets = {};
                    for (let i = 0; i < data.length; i += 4) {
                        const r = data[i], g = data[i + 1], b = data[i + 2];
                        totalLum += (0.299 * r + 0.587 * g + 0.114 * b);
                        const qr = Math.round(r / 32) * 32, qg = Math.round(g / 32) * 32, qb = Math.round(b / 32) * 32;
                        const hex = "#" + [qr, qg, qb].map(v => Math.min(255, v).toString(16).padStart(2, '0')).join('');
                        colorBuckets[hex] = (colorBuckets[hex] || 0) + 1;
                    }
                    const avgLum = totalLum / (64 * 64);
                    const lightingDesc = avgLum < 75
                        ? "low-key chiaroscuro lighting, deep shadows, high contrast"
                        : (avgLum > 175 ? "high-key bright diffused lighting, airy highlights" : "balanced cinematic natural lighting, rich midtones");
                    const sortedColors = Object.entries(colorBuckets).sort((a, b) => b[1] - a[1]).slice(0, 4).map(e => e[0]);
                    resolve({
                        palette: sortedColors,
                        lighting: lightingDesc,
                        styleTags: `cinematic film still, ${lightingDesc}, color palette (${sortedColors.join(', ')}), 35mm lens, 8k --ar 16:9`
                    });
                } catch (err) {
                    resolve({ palette: ["#1e293b", "#d4af37"], lighting: "dramatic lighting", styleTags: "cinematic film still, 35mm lens --ar 16:9" });
                }
            };
            img.onerror = () => resolve({ palette: [], lighting: "cinematic lighting", styleTags: "cinematic film still, 35mm lens --ar 16:9" });
            img.src = imageSrc;
        });
    }

    async function callGeminiVision(imageDataUrl, instructionPrompt) {
        const apiKey = getGeminiKey();
        if (!apiKey) return null;
        let base64Data = "", mimeType = "image/jpeg";
        if (imageDataUrl.startsWith("data:")) {
            const parts = imageDataUrl.split(",");
            mimeType = parts[0].split(":")[1].split(";")[0];
            base64Data = parts[1];
        } else {
            base64Data = await new Promise((resolve) => {
                const img = new Image();
                img.crossOrigin = "Anonymous";
                img.onload = () => {
                    const c = document.createElement("canvas");
                    c.width = img.width; c.height = img.height;
                    c.getContext("2d").drawImage(img, 0, 0);
                    resolve(c.toDataURL("image/jpeg", 0.8).split(",")[1]);
                };
                img.onerror = () => resolve(null);
                img.src = imageDataUrl;
            });
        }
        if (!base64Data) return null;
        const response = await fetch(geminiEndpoint(), {
            method: "POST",
            headers: geminiHeaders(),
            body: JSON.stringify({
                contents: [{ parts: [{ text: instructionPrompt }, { inline_data: { mime_type: mimeType, data: base64Data } }] }],
                generationConfig: { responseMimeType: "application/json" }
            })
        });
        if (!response.ok) throw new Error("Erreur API Gemini (HTTP " + response.status + ")");
        const data = await response.json();
        return JSON.parse(data.candidates[0].content.parts[0].text);
    }

    async function analyzeMoodboardImage(itemId) {
        const item = (appState.moodboard || []).find(m => m.id === itemId);
        if (!item || !item.image) return;
        showToast("🔍 Analyse visuelle en cours...");
        const offlineData = await analyzeImageOfflineCanvas(item.image);
        item.palette = offlineData.palette;

        if (getGeminiKey()) {
            try {
                const prompt = `Tu es un directeur de la photographie. Analyse cette image de film de référence. Réponds en JSON avec 3 clés : "filmStyleSummary" (résumé en français max 15 mots), "globalStyleSuffix" (suffixe technique en anglais pour Midjourney/Flux résumant lumière, optique, colorimétrie), "referencePrompt" (prompt complet en anglais).`;
                const aiResult = await callGeminiVision(item.image, prompt);
                if (aiResult) {
                    item.caption = aiResult.filmStyleSummary || item.caption;
                    item.prompt = aiResult.referencePrompt || offlineData.styleTags;
                    if (aiResult.globalStyleSuffix) {
                        appState.aiStyle = aiResult.globalStyleSuffix;
                        document.getElementById('projectAiStyle').value = appState.aiStyle;
                    }
                    saveData(); renderMoodboard();
                    showToast("✨ Style du film extrait et appliqué !");
                    return;
                }
            } catch (e) { console.warn(e); }
        }
        item.prompt = offlineData.styleTags;
        appState.aiStyle = offlineData.styleTags;
        document.getElementById('projectAiStyle').value = appState.aiStyle;
        saveData(); renderMoodboard();
        showToast("🎨 Palette & éclairage extraits (hors-ligne) !");
    }

    async function analyzeSceneReferenceImage(sceneId) {
        const scene = (appState.scenes[appState.currentStepId] || []).find(s => s.id === sceneId);
        if (!scene || !scene.image) return;
        showToast("🔍 Analyse du plan de référence...");
        const offlineData = await analyzeImageOfflineCanvas(scene.image);
        const charsPresent = (scene.characterIds || []).map(id => appState.characters.find(c => c.id === id)).filter(Boolean);
        const charDesc = charsPresent.length > 0 ? charsPresent.map(c => `${c.name} (${c.appearance || c.archetype})`).join(", ") : "the protagonist";

        if (getGeminiKey()) {
            try {
                const prompt = `Transpose l'esthétique, le cadrage et la lumière de cette image de référence à la scène suivante : Lieu "${scene.heading}", Personnages "${charDesc}", Action "${scene.synopsis}". Réponds en JSON avec 2 clés en anglais : "imagePrompt" et "videoPrompt".`;
                const aiResult = await callGeminiVision(scene.image, prompt);
                if (aiResult) {
                    scene.imagePrompt = aiResult.imagePrompt;
                    scene.videoPrompt = aiResult.videoPrompt;
                    saveData(); renderScenes();
                    showToast("✨ Mise en scène transposée !");
                    return;
                }
            } catch (e) { console.warn(e); }
        }
        scene.imagePrompt = `Cinematic shot inspired by reference framing, ${scene.heading}. Featuring ${charDesc}. Action: ${scene.synopsis || 'dramatic scene'}. ${offlineData.lighting}, color palette ${offlineData.palette.join(', ')}, 35mm lens, 8k --ar 16:9`;
        scene.videoPrompt = `Cinematic camera movement matching reference mood, ${scene.heading}. ${charDesc} performing: ${scene.synopsis || 'subtle dramatic action'}. ${offlineData.lighting}, 24fps.`;
        saveData(); renderScenes();
        showToast("🎨 Ambiance appliquée aux prompts !");
    }

    function openLightbox(src) {
        const clean = safeImageSrc(src);
        if (!clean) return;
        document.getElementById('lightboxImg').src = clean;
        document.getElementById('lightbox').classList.remove('hidden');
    }
    function closeLightbox() { document.getElementById('lightbox').classList.add('hidden'); }

    function switchView(view) {
        const vw = document.getElementById('viewWrite');
        const wasInWrite = vw && !vw.classList.contains('hidden');
        if (wasInWrite && view !== 'write' && typeof syncZenTextToAppState === 'function') {
            syncZenTextToAppState(true);
            document.body.classList.remove('zen-fullscreen');
        }

        if (vw) vw.classList.toggle('hidden', view !== 'write');
        document.getElementById('viewStructure').classList.toggle('hidden', view !== 'structure');
        document.getElementById('viewCharacters').classList.toggle('hidden', view !== 'characters');
        document.getElementById('viewMoodboard').classList.toggle('hidden', view !== 'moodboard');
        document.getElementById('viewAnalytics').classList.toggle('hidden', view !== 'analytics');

        const tabW = document.getElementById('tabWrite');
        if (tabW) tabW.classList.toggle('active', view === 'write');
        document.getElementById('tabStructure').classList.toggle('active', view === 'structure');
        document.getElementById('tabCharacters').classList.toggle('active', view === 'characters');
        document.getElementById('tabMoodboard').classList.toggle('active', view === 'moodboard');
        document.getElementById('tabAnalytics').classList.toggle('active', view === 'analytics');
        ['Write', 'Structure', 'Characters', 'Moodboard', 'Analytics'].forEach(n => {
            const b = document.getElementById('tab' + n);
            if (b) b.setAttribute('aria-selected', String(b.classList.contains('active')));
        });

        const mobW = document.getElementById('mobTabWrite');
        if (mobW) mobW.classList.toggle('active', view === 'write');
        const mobS = document.getElementById('mobTabStructure');
        if (mobS) {
            mobS.classList.toggle('active', view === 'structure');
            document.getElementById('mobTabCharacters').classList.toggle('active', view === 'characters');
            document.getElementById('mobTabMoodboard').classList.toggle('active', view === 'moodboard');
            document.getElementById('mobTabAnalytics').classList.toggle('active', view === 'analytics');
        }

        if (view === 'write' && typeof openZenWriteView === 'function') {
            openZenWriteView();
        } else if (view === 'structure') {
            selectStep(appState.currentStepId);
            if (typeof renderCreativeProgressBar === 'function') renderCreativeProgressBar();
        }
        const drawer = document.getElementById('headerActionsDrawer');
        const toolsBtn = document.getElementById('mobileToolsBtn');
        if (drawer) drawer.classList.remove('mobile-open');
        if (toolsBtn) {
            toolsBtn.classList.remove('open');
            toolsBtn.setAttribute('aria-expanded', 'false');
            toolsBtn.textContent = '🎬 Studios ▾';
        }

        if (view === 'structure') { renderStepCoach(); renderScenes(); }
        if (view === 'characters') { renderCharactersSidebar(); renderCharacterEditor(); }
        if (view === 'moodboard') renderMoodboard();
        if (view === 'analytics') renderAnalytics();
    }

    // --- VUE 1 : ASSISTANT DRAMATURGIQUE, GENRE & STRUCTURE ---
    function renderStepsList() {
        const container = document.getElementById('stepsList');
        container.innerHTML = '';
        let currentAct = 0;

        HERO_STEPS.forEach(step => {
            if (step.act !== currentAct) {
                currentAct = step.act;
                const actHeader = document.createElement('div');
                actHeader.className = `act-title act-${step.act}`;
                actHeader.textContent = step.actName;
                container.appendChild(actHeader);
            }

            const scenes = appState.scenes[step.id] || [];
            const div = document.createElement('div');
            div.className = `list-item ${appState.currentStepId === step.id ? 'active' : ''}`;
            div.onclick = () => selectStep(step.id);
            div.innerHTML = `
                <span>${step.title}</span>
                <span class="badge">${scenes.length}</span>
            `;
            container.appendChild(div);
        });

        const mobStrip = document.getElementById('mobileStepsStrip');
        if (mobStrip) {
            mobStrip.innerHTML = HERO_STEPS.map(step => {
                const count = (appState.scenes[step.id] || []).length;
                const isAct = appState.currentStepId === step.id;
                return `<button class="mobile-step-chip ${isAct ? 'active' : ''}" id="mobChip_${step.id}" onclick="selectStep(${step.id})">
                    ${step.short} ${count > 0 ? `<span style="opacity:0.85;">(${count})</span>` : ''}
                </button>`;
            }).join('');
            const activeChip = document.getElementById(`mobChip_${appState.currentStepId}`);
            if (activeChip && activeChip.scrollIntoView) {
                activeChip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
        }
    }

    function toggleMobileHeaderTools() {
        const drawer = document.getElementById('headerActionsDrawer');
        const btn = document.getElementById('mobileToolsBtn');
        if (!drawer || !btn) return;
        const isOpen = drawer.classList.toggle('mobile-open');
        btn.classList.toggle('open', isOpen);
        btn.setAttribute('aria-expanded', String(isOpen));
        btn.textContent = isOpen ? '🎬 Studios ▴' : '🎬 Studios ▾';
    }

    function selectStep(stepId) {
        appState.currentStepId = stepId;
        const step = HERO_STEPS.find(s => s.id === stepId);

        document.getElementById('currentStepTitle').textContent = step.title;
        const stepDur = getStepTotalDurationSec(step.id); const filmDur = getTotalFilmDurationSec(); document.getElementById('currentStepMeta').textContent = `${step.actName} • Durée cible : ${step.target}` + (stepDur > 0 ? ` • Durée étape : ${stepDur}s` : '') + (filmDur > 0 ? ` • Film total : ${formatDurationMMSS(filmDur)}` : '');
        document.getElementById('currentStepDesc').textContent = step.desc;

        renderStepsList();
        renderHeroWheel();
        renderStepCoach();
        renderScenes();
    }

    function renderStepCoach() {
        const step = HERO_STEPS.find(s => s.id === appState.currentStepId);
        if (!step) return;

        // 0. Bannière du Genre Narratif actif
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const stepTip = genreProfile.stepTips[step.id]
            ? `<div class="genre-step-tip">💡 Conseil ${genreProfile.label} pour cette étape : ${genreProfile.stepTips[step.id]}</div>`
            : '';

        document.getElementById('genreContextBanner').innerHTML = `
            <div>
                <div class="genre-banner-title">${genreProfile.icon} Genre actif : ${genreProfile.label}</div>
                <div class="genre-banner-details">
                    <strong>Codes & Tropes :</strong> ${genreProfile.codes}<br>
                    <strong>Films repères :</strong> <em>${genreProfile.references}</em>
                </div>
                ${stepTip}
            </div>
        `;

        // 1. Archétypes recommandés
        const archContainer = document.getElementById('suggestedArchetypesContainer');
        archContainer.innerHTML = (step.suggestedArchetypes || []).map(sug => {
            const existingChars = appState.characters.filter(c => c.archetype === sug.archetype);
            const statusBadge = existingChars.length > 0
                ? `<span class="tag-present">✓ ${existingChars.map(c => escapeHtml(c.name)).join(', ')}</span>`
                : `<button class="btn-create-arch" onclick="quickCreateArchetype('${sug.archetype}')">+ Créer ${sug.archetype}</button>`;

            return `
            <div class="arch-suggestion-card">
                <div class="arch-sug-top">
                    <span class="arch-sug-name">${sug.archetype}</span>
                    <div style="display:flex; gap:5px; align-items:center;">
                        <button type="button" class="btn-mini" style="padding:2px 6px; font-size:0.7rem;" onclick="openArchetypeExamplesModal('${sug.archetype}')" title="Consulter 5 exemples célèbres de cet archétype">📖 5 ex.</button>
                        ${statusBadge}
                    </div>
                </div>
                <div class="arch-sug-role">${sug.reason}</div>
            </div>`;
        }).join('');

        // 2. Questions interactives
        const qContainer = document.getElementById('interactiveQuestionsContainer');
        const savedAnswers = appState.stepAnswers[step.id] || [];

        qContainer.innerHTML = step.questions.map((q, idx) => `
            <div class="brainstorm-q-item">
                <label class="brainstorm-q-label">${idx + 1}. ${q}</label>
                <textarea rows="1" placeholder="Votre réponse..."
                          oninput="updateStepAnswer(${step.id}, ${idx}, this.value)">${escapeHtml(savedAnswers[idx])}</textarea>
            </div>
        `).join('');

        // 3. Exemples concrets de films existants
        const filmBox = document.getElementById('stepFilmExamplesBox');
        const examples = STEP_FILM_EXAMPLES[step.id] || [];
        filmBox.innerHTML = `
            <h4 style="color:var(--accent); margin-bottom:10px; font-size:0.95rem;">🎬 Comment le cinéma illustre cette étape :</h4>
            <div class="film-examples-grid">
                ${examples.map(ex => `
                    <div class="film-example-card">
                        <span class="film-example-title">🎥 ${ex.film}</span>
                        <span class="film-example-desc">${ex.scene}</span>
                    </div>
                `).join('')}
            </div>
        `;
    }

    function updateStepAnswer(stepId, qIndex, value) {
        if (!appState.stepAnswers[stepId]) appState.stepAnswers[stepId] = [];
        appState.stepAnswers[stepId][qIndex] = value;
        saveData();
    }

    function quickCreateArchetype(archetypeName) {
        const vIdx = (appState.characters || []).length;
        const newChar = {
            id: createUID(),
            name: `Nouveau ${archetypeName}`,
            archetype: archetypeName,
            image: getArchetypeAvatarSVG(archetypeName, vIdx),
            spStudioConfig: getArchetypeSpConfig(archetypeName, vIdx),
            appearance: "",
            imagePrompt: "",
            videoPrompt: "",
            wound: "", lie: "", want: "", need: "",
            arcStart: "", arcEnd: "",
            q_arch_1: "", q_arch_2: ""
        };
        appState.characters.push(newChar);
        appState.selectedCharId = newChar.id;
        saveData();
        renderStepCoach();
        renderScenes();
        showToast(`🎭 Archétype « ${archetypeName} » ajouté avec son avatar !`);
    }

    function generateSceneFromBrainstorm() {
        const step = HERO_STEPS.find(s => s.id === appState.currentStepId);
        const answers = (appState.stepAnswers[step.id] || []).filter(a => a && a.trim() !== "");

        if (answers.length === 0) {
            showToast("Répondez à au moins une question-guide ci-dessus !");
            return;
        }

        const suggestedTypes = (step.suggestedArchetypes || []).map(s => s.archetype);
        const autoCharIds = appState.characters
            .filter(c => suggestedTypes.includes(c.archetype))
            .map(c => c.id);

        const synthesizedSynopsis = step.questions.map((q, i) => {
            const ans = (appState.stepAnswers[step.id] || [])[i];
            return ans && ans.trim() ? `• ${ans.trim()}` : null;
        }).filter(Boolean).join("\n");

        if (!appState.scenes[step.id]) appState.scenes[step.id] = [];
        appState.scenes[step.id].push({
            id: createUID(),
            heading: `INT./EXT. LIEU (${step.short.toUpperCase()}) - JOUR`,
            synopsis: synthesizedSynopsis,
            dialogue: "",
            conflict: `Enjeu de l'étape : ${step.title}`,
            image: "",
            imagePrompt: "",
            videoPrompt: "",
            characterIds: autoCharIds
        });

        saveData();
        renderScenes();
        showToast("⚡ Scène générée avec vos réponses et les archétypes clés !");
    }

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

    function renderScenes() {
        const vw = document.getElementById('viewWrite');
        if (vw && !vw.classList.contains('hidden') && typeof renderWsInspector === 'function') {
            renderWsBinder();
            renderWsInspector();
            if (wsSubView === 'corkboard') renderWsCorkboard();
            if (wsSubView === 'timeline') renderWsTimeline();
            if (wsSubView === 'script') renderWsScriptSheet();
        }
        const container = document.getElementById('scenesContainer');
        const stepScenes = appState.scenes[appState.currentStepId] || [];

        if (stepScenes.length === 0) {
            container.innerHTML = `<p style="color: var(--text-muted); font-style: italic;">Aucune scène rédigée pour cette étape. Ouvrez « 💡 Coach &amp; Aides » pour les questions-guides, ou cliquez sur « + Scène vierge ».</p>`;
            return;
        }

        container.innerHTML = stepScenes.map(scene => {
            const selectedIds = scene.characterIds || [];
            const charPills = appState.characters.map(c => {
                const isSelected = selectedIds.includes(c.id);
                const miniAvatar = safeImageSrc(c.image) ? `<img src="${safeImageAttr(c.image)}" class="avatar-xs">` : '';
                return `<span class="char-pill ${isSelected ? 'selected' : ''}" onclick="toggleSceneCharacter(${scene.id}, ${c.id})">
                    ${miniAvatar} ${isSelected ? '✓' : '+'} ${escapeHtml(c.name)} <span style="opacity:0.7; font-size:0.74rem;">(${escapeHtml(c.archetype)})</span>
                </span>`;
            }).join('');

            const effectiveSceneImg = (typeof getSceneEffectiveImage === 'function') ? getSceneEffectiveImage(scene) : (scene.image || '');
            const visualHtml = effectiveSceneImg
                ? `<img src="${safeImageAttr(effectiveSceneImg)}" alt="Référence / Storyboard" onclick="openLightbox(this.src)" title="Cliquer pour agrandir">`
                : `<div onclick="document.getElementById('sceneImgInput_${scene.id}').click()" style="text-align:center; padding:10px; color:var(--text-muted); font-size:0.8rem; line-height:1.4;">
                    🎬<br><strong>Glissez une image ici</strong><br>ou cliquez / Ctrl+V
                   </div>`;

            const sIdx = stepScenes.indexOf(scene);
            return `
            <div class="card scene-card-draggable" id="sceneCard_${sIdx}" draggable="true"
                 ondragstart="handleSceneDragStart(${sIdx})"
                 ondragover="handleSceneDragOver(event, ${sIdx})"
                 ondragleave="handleSceneDragLeave(${sIdx})"
                 ondrop="handleSceneDrop(event, ${sIdx})">
                <div class="scene-drag-header">
                    <span class="drag-handle" title="Glisser pour réorganiser l'ordre des plans">⋮⋮ Plan #${sIdx + 1}</span>
                    <span>Glissez-déposez la carte pour réordonner</span>
                </div>
                <div class="scene-layout">
                    <div>
                        <div class="scene-visual-slot" id="sceneDrop_${scene.id}">
                            ${visualHtml}
                        </div>
                        <input type="file" id="sceneImgInput_${scene.id}" accept="image/*" style="display:none" onchange="uploadSceneImage(${scene.id}, event)">
                        <div class="scene-visual-actions">
                            <button class="btn-mini" onclick="document.getElementById('sceneImgInput_${scene.id}').click()" title="Choisir un fichier">📁 Fichier</button>
                            <button class="btn-mini" onclick="openAssetPicker('scene', ${scene.id})" title="Choisir parmi les images déjà importées">🖼️ Projet</button>
                            <button class="btn-mini" style="border-color:var(--ai-cyan); color:#67e8f9;" onclick="openShot3DStudio(${scene.id})" title="Composer et capturer un plan 3D cinéma (Three.js)">🎥 3D</button>
                            <button class="btn-mini" style="border-color:var(--accent); color:#fde68a;" onclick="regenerateSceneAutoVisual(${scene.id})" title="Composer automatiquement le plan 16:9 (Décor du lieu + Personnages présents)">🎬 Auto-Plan</button>
                            <button class="btn-mini" onclick="setSceneImageUrl(${scene.id})" title="Coller une adresse web">🔗 URL</button>
                            ${scene.image ? `<button class="btn-mini" style="color:var(--danger);" onclick="updateScene(${scene.id}, 'image', ''); renderScenes();">✕</button>` : ''}
                        </div>
                        ${scene.image ? `<button class="btn-ai-vision scene-prod-only" onclick="analyzeSceneReferenceImage(${scene.id})">🔍 Analyser ce plan</button>` : ''}
                    </div>

                    <div>
                        <div class="form-group">
                            <input type="text" style="font-weight:bold; text-transform:uppercase;" value="${escapeHtml(scene.heading)}" onchange="updateScene(${scene.id}, 'heading', this.value)">
                        </div>
                        <div class="scene-chars-bar">${charPills}</div>
                        ${(typeof renderSceneItemsBarHtml === "function") ? renderSceneItemsBarHtml(scene) : ""}
                        ${(typeof renderSceneFactsBarHtml === "function") ? renderSceneFactsBarHtml(scene) : ""}
                        <div class="form-group" style="margin-bottom:10px;">
                            <textarea placeholder="Action, ambiance visuelle et déroulement de la scène..." onchange="updateScene(${scene.id}, 'synopsis', this.value)">${escapeHtml(scene.synopsis)}</textarea>
                        </div>
                        <div class="form-group" style="margin-bottom:10px;">
                            <div class="scene-dlg-toolbar">
                                <div class="scene-dlg-quick-speakers">
                                    <button type="button" class="btn-mini" style="border-color:var(--accent); color:#fde68a; font-weight:700;" onclick="openDialogueStudio(${scene.id})" title="Ouvrir l'éditeur de dialogue ergonomique (saisie rapide, alternance auto, voix, audio)">💬 Studio Dialogue</button>
                                    ${(charsForQuickDlg => charsForQuickDlg.map(c => {
                                        const av = safeImageSrc(c.image) ? `<img src="${safeImageAttr(c.image)}" class="avatar-xs" style="width:16px; height:16px; border:1px solid var(--accent);">` : '';
                                        return `<button type="button" class="dlg-quick-chip" onclick="quickInsertSpeakerInScene(${scene.id}, ${jsArg(c.name)}, false)" title="Insérer une réplique de ${escapeHtml(c.name)}">${av}+ ${escapeHtml(c.name)}</button>`;
                                    }).join(''))(
                                        selectedIds.length > 0
                                            ? appState.characters.filter(c => selectedIds.includes(c.id))
                                            : appState.characters.slice(0, 3)
                                    )}
                                    <button type="button" class="dlg-quick-chip" style="border-color:var(--ai-cyan); color:#67e8f9;" onclick="quickInsertSpeakerInScene(${scene.id}, 'VOIX OFF', true)" title="Insérer une Voix-Off">+ V.O.</button>
                                </div>
                                <div style="display:flex; align-items:center; gap:5px;">
                                    <span class="dlg-stat-pill" id="dlgStat_${scene.id}">${getDialogueQuickStats(scene.dialogue || '')}</span>
                                    ${(scene.dialogue || '').trim() ? `<button type="button" class="btn-mini" data-scene-speak="${scene.id}" onclick="speakSceneDialogue(${scene.id})" title="Écouter le dialogue à voix haute">${(window.hjSpeech && hjSpeech.kind === 'scene' && hjSpeech.sceneId === scene.id) ? '⏹️' : '🔊'}</button>` : ''}
                                </div>
                            </div>
                            <textarea id="sceneDlg_${scene.id}" class="dialogue-textarea" placeholder="💬 Dialogue / Voix-Off — cliquez sur un nom ci-dessus ou ouvrez 💬 Studio Dialogue" onchange="updateScene(${scene.id}, 'dialogue', this.value); const st=document.getElementById('dlgStat_${scene.id}'); if(st) st.textContent=getDialogueQuickStats(this.value);">${escapeHtml(scene.dialogue || '')}</textarea>
                        </div>
                        <div class="form-group scene-prod-only" style="margin-bottom:10px;">
                            <textarea class="sound-textarea" placeholder="🎧 Ambiance sonore / Foley (ex: pluie sur les vitres, bruissement de feuilles, pas sur gravier...)" onchange="updateScene(${scene.id}, 'soundAmbience', this.value)">${escapeHtml(scene.soundAmbience || '')}</textarea>
                        </div>
                        <div class="scene-prod-only">${renderSceneMusicHTML(scene)}</div>
                        <div class="scene-meta-row">
                            <input type="text" style="flex:1; min-width:170px;" placeholder="⚡ Enjeu dramatique" value="${escapeHtml(scene.conflict || '')}" onchange="updateScene(${scene.id}, 'conflict', this.value)">
                            <span class="duration-input-wrap" title="Durée estimée du plan en secondes">
                                ⏱️ <input type="number" min="0" max="3600" value="${scene.durationSec || ''}" placeholder="0" onchange="updateScene(${scene.id}, 'durationSec', this.value); renderPremiseWizard();
    selectStep(appState.currentStepId);">s
                            </span>
                            <select class="move-step-select" title="Déplacer la scène vers une autre étape" onchange="if(this.value) moveSceneToStep(${scene.id}, this.value)">
                                <option value="">↗️ Étape...</option>
                                ${HERO_STEPS.filter(st => st.id !== appState.currentStepId).map(st => `<option value="${st.id}">É.${st.id} ${st.short}</option>`).join('')}
                            </select>
                            <button class="btn-ai scene-prod-only" style="padding:8px 10px; white-space:nowrap;" onclick="autoGenerateScenePrompts(${scene.id})">✨ Prompts depuis texte</button>
                            <button type="button" class="btn-ai scene-prod-only" style="padding:8px 10px; white-space:nowrap; border-color:var(--accent); color:#fde68a;" onclick="openPromptStudioModal('scene', '${appState.currentStepId}::${scene.id}')" title="Ouvrir le Studio Prompts IA Pro pré-rempli avec cette scène">🎬 Studio Prompts</button>
                            <button class="btn-danger" style="white-space:nowrap;" onclick="deleteScene(${scene.id})">Supprimer</button>
                        </div>
                    </div>
                </div>

                <div class="scene-write-hint">
                    <span>✍️ <strong>Mode Écriture actif</strong> — Son, Musique, Prompts & IA déportées masqués pour garder le focus.</span>
                    <button type="button" class="btn-mini" onclick="setSceneWorkspaceMode('prod')">🎬 Afficher Production IA</button>
                </div>
                <div class="scene-prod-only">
                <div class="prompt-lock-bar">
                    <label title="Inclut automatiquement la description physique des personnages sélectionnés et le style du genre">
                        <input type="checkbox" id="lockCharStyle_${scene.id}" ${scene.lockCharStyle !== false ? 'checked' : ''} onchange="updateScene(${scene.id}, 'lockCharStyle', this.checked)">
                        🔒 Verrouiller Cohérence Personnages & Style
                    </label>
                    <span style="color:var(--text-muted); font-size:0.76rem;">Injecte les traits visuels des personnages cochés lors de la génération IA</span>
                </div>
                <div class="ai-prompts-panel">
                    <div class="prompt-box img-prompt">
                        <div class="prompt-header">
                            <span class="prompt-title-img">🎨 Prompt Création Image (Cadre / Storyboard)</span>
                            <div class="prompt-actions-group">
                                <div class="lang-pill-group" title="Basculer ce prompt en Français ou en Anglais">
                                    <button type="button" class="btn-lang-icon sync-lang-fr" onclick="switchFieldPromptLang('scene', ${scene.id}, 'imagePrompt', 'fr')" title="Basculer en Français">🇫🇷</button>
                                    <button type="button" class="btn-lang-icon sync-lang-en" onclick="switchFieldPromptLang('scene', ${scene.id}, 'imagePrompt', 'en')" title="Basculer en Anglais">🇬🇧</button>
                                </div>
                                <button class="btn-copy-icon" onclick="copyTextToClipboard(document.getElementById('imgPrompt_${scene.id}').value, 'Prompt Image', this)" title="Copier le prompt Image"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg><span>Copier</span></button>
                            </div>
                        </div>
                        <textarea id="imgPrompt_${scene.id}" placeholder="Prompt de génération image..." onchange="updateScene(${scene.id}, 'imagePrompt', this.value)">${escapeHtml(scene.imagePrompt || '')}</textarea>
                    </div>

                    <div class="prompt-box vid-prompt">
                        <div class="prompt-header">
                            <span class="prompt-title-vid">🎬 Prompt Création Vidéo (Caméra & Mouvement)</span>
                            <div class="prompt-actions-group">
                                <div class="lang-pill-group" title="Basculer ce prompt en Français ou en Anglais">
                                    <button type="button" class="btn-lang-icon sync-lang-fr" onclick="switchFieldPromptLang('scene', ${scene.id}, 'videoPrompt', 'fr')" title="Basculer en Français">🇫🇷</button>
                                    <button type="button" class="btn-lang-icon sync-lang-en" onclick="switchFieldPromptLang('scene', ${scene.id}, 'videoPrompt', 'en')" title="Basculer en Anglais">🇬🇧</button>
                                </div>
                                <button class="btn-copy-icon" onclick="copyTextToClipboard(document.getElementById('vidPrompt_${scene.id}').value, 'Prompt Vidéo', this)" title="Copier le prompt Vidéo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg><span>Copier</span></button>
                            </div>
                        </div>
                        <textarea id="vidPrompt_${scene.id}" placeholder="Prompt de génération vidéo..." onchange="updateScene(${scene.id}, 'videoPrompt', this.value)">${escapeHtml(scene.videoPrompt || '')}</textarea>
                    </div>
                </div>
                ${renderSceneRemoteAIBridgeHTML(scene)}
                </div>
            </div>`;
        }).join('');

        updatePromptLangButtonsUI();
        stepScenes.forEach(scene => {
            const slot = document.getElementById(`sceneDrop_${scene.id}`);
            makeDropZone(slot, (src) => {
                updateScene(scene.id, 'image', src);
                renderScenes();
                showToast("🎬 Visuel ajouté par glisser-déposer !");
            });
        });
    }

    // --- VUE 2 : ATELIER PERSONNAGES ---
    function createNewCharacter() {
        const vIdx = (appState.characters || []).length;
        const newChar = {
            id: createUID(),
            name: "Nouveau Personnage",
            archetype: "Allié",
            image: getArchetypeAvatarSVG("Allié", vIdx),
            spStudioConfig: getArchetypeSpConfig("Allié", vIdx),
            appearance: "",
            imagePrompt: "",
            videoPrompt: "",
            wound: "", lie: "", want: "", need: "",
            arcStart: "", arcEnd: "",
            q_arch_1: "", q_arch_2: ""
        };
        appState.characters.push(newChar);
        appState.selectedCharId = newChar.id;
        saveData();
        renderCharacterEditor();
    }

    function selectCharacter(charId) {
        appState.selectedCharId = charId;
        renderCharactersSidebar();
        renderCharacterEditor();
        if (charSubView === 'map') renderCharacterRelationMap();
    }

    function updateCharacterField(field, value) {
        const char = appState.characters.find(c => c.id === appState.selectedCharId);
        if (char) {
            char[field] = value;
            if (char.charStudioConfig) {
                const map = {
                    name: 'name', archetype: 'csArchetype', wound: 'csWound', want: 'csMotivation',
                    fear: 'csFear', defenseMechanism: 'csDefense', moralCode: 'csMoral',
                    secret: 'csSecret', attachmentStyle: 'csAttachment', psychProfile: 'csPsychProfile'
                };
                if (map[field]) char.charStudioConfig[map[field]] = value;
            }
            saveData();
            if (field === 'archetype' || field === 'image') renderCharacterEditor();
        }
    }

    function applyDefaultArchetypeAvatar() {
        const char = appState.characters.find(c => c.id === appState.selectedCharId);
        if (!char) return;
        const arch = char.archetype || 'Allié';
        char.spStudioConfig = getArchetypeSpConfig(arch);
        char.avatarSource = 'archetype';
        updateCharacterField('image', getArchetypeAvatarSVG(arch));
        showToast(`🎨 Avatar SP-Studio « ${arch} » appliqué !`);
    }

    function autoGenerateCharPrompts(langOverride = null) {
        const char = appState.characters.find(c => c.id === appState.selectedCharId);
        if (!char) return;
        const lang = langOverride || getPromptLang();
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const styleSuffix = lang === 'fr' ? translatePromptTextOffline(appState.aiStyle || genreProfile.aiStyle, 'fr') : (appState.aiStyle || genreProfile.aiStyle);

        if (lang === 'fr') {
            const desc = char.appearance || `${char.name}, archétype ${char.archetype}`;
            char.imagePrompt = `[${genreProfile.label}] Portrait cinématographique de personnage, ${desc}. Regard expressif reflétant son conflit intérieur (${char.lie || 'mystère profond'}). Éclairage volumétrique. ${styleSuffix}`;
            char.videoPrompt = `[${genreProfile.label}] Portrait vidéo avec respiration subtile et micro-expressions de ${char.name} (${desc}). Travelling avant lent, battement de paupières, léger mouvement de tête vers la lumière, grain cinéma 24 ips.`;
        } else {
            const desc = char.appearance || `${char.name}, archetype ${char.archetype}`;
            char.imagePrompt = `[${genreProfile.label}] Character portrait, ${desc}. Expressive eyes reflecting inner conflict (${char.lie || 'deep mystery'}). Volumetric lighting. ${styleSuffix}`;
            char.videoPrompt = `[${genreProfile.label}] Subtle breathing and micro-expression portrait of ${char.name} (${desc}). Slow camera push-in, eye blink, slight head turn toward light, 24fps film grain.`;
        }

        saveData();
        renderCharacterEditor();
        showToast(`✨ Prompts Personnage ${lang === 'fr' ? '🇫🇷 FR' : '🇬🇧 EN'} générés !`);
    }

    function uploadCharacterPortrait(event) {
        const file = event.target.files[0];
        if (!file) return;
        compressImageFile(file, 400, (dataUrl) => updateCharacterField('image', dataUrl));
    }

    function setCharacterPortraitUrl() {
        const url = prompt("Collez l'URL du portrait du personnage (https://...) :");
        if (url !== null) {
            const trimmed = url.trim();
            const clean = trimmed ? safeImageSrc(trimmed) : '';
            if (trimmed && !clean) { showToast("⚠️ URL d'image non autorisée (utilisez http://, https:// ou data:image/)."); return; }
            updateCharacterField('image', clean);
        }
    }

    function deleteCharacter(charId) {
        appState.characters = appState.characters.filter(c => c.id !== charId);
        appState.selectedCharId = appState.characters.length > 0 ? appState.characters[0].id : null;
        saveData();
        renderCharacterEditor();
    }

    function renderCharactersSidebar() {
        const container = document.getElementById('charactersSidebarList');
        container.innerHTML = appState.characters.map(c => {
            const avatar = safeImageSrc(c.image) ? `<img src="${safeImageAttr(c.image)}" class="avatar-sm">` : `<div class="avatar-placeholder">👤</div>`;
            return `
            <div class="list-item ${appState.selectedCharId === c.id ? 'active' : ''}" onclick="selectCharacter(${c.id})" style="justify-content:flex-start;">
                ${avatar}
                <div>
                    <span class="char-archetype-tag">${escapeHtml(c.archetype)}</span>
                    <span>${escapeHtml(c.name || 'Sans nom')}</span>
                </div>
            </div>`;
        }).join('');
    }

    function renderCharacterEditor() {
        const area = document.getElementById('characterEditorArea');
        const char = appState.characters.find(c => c.id === appState.selectedCharId);

        if (!char) {
            area.innerHTML = `<p style="color: var(--text-muted);">Cliquez sur "+ Nouveau Personnage" pour commencer.</p>`;
            return;
        }

        const specificQuestions = ARCHETYPE_QUESTIONS[char.archetype] || [];
        const portraitContent = char.image
            ? `<img src="${safeImageAttr(char.image)}" alt="${escapeHtml(char.name)}" onclick="openLightbox(this.src)" title="Cliquer pour agrandir">`
            : `<div onclick="document.getElementById('charPortraitInput').click()" style="padding:10px; line-height:1.4;">📷<br><strong>Glissez une photo</strong><br>ou cliquez / Ctrl+V</div>`;

        area.innerHTML = `
            <div class="section-header" style="display:flex; justify-content:space-between; align-items:flex-start;">
                <div>
                    <h2>Fiche Visuelle, Psychologique & Prompts IA</h2>
                    <p class="meta-info">Glissez un portrait, collez avec Ctrl+V ou utilisez l'avatar de l'archétype.</p>
                </div>
                <button class="btn-danger" onclick="deleteCharacter(${char.id})">Supprimer ce personnage</button>
            </div>

            <div class="card">
                <div class="char-profile-header">
                    <div class="portrait-box">
                        <div class="portrait-preview" id="charPortraitDrop">${portraitContent}</div>
                        <input type="file" id="charPortraitInput" accept="image/*" style="display:none" onchange="uploadCharacterPortrait(event)">
                        <div class="portrait-actions-bar">
                            <details class="portrait-menu">
                                <summary>📷 Portrait ▾</summary>
                                <div class="portrait-menu-popover">
                                    <button type="button" class="portrait-menu-item" onclick="this.closest('details').open=false; document.getElementById('charPortraitInput').click()">📁 Importer une photo</button>
                                    <button type="button" class="portrait-menu-item" onclick="this.closest('details').open=false; openAssetPicker('character', ${char.id})">🖼️ Choisir dans le projet</button>
                                    <button type="button" class="portrait-menu-item" onclick="this.closest('details').open=false; setCharacterPortraitUrl()">🔗 Importer depuis une URL</button>
                                    <div class="portrait-menu-sep"></div>
                                    <button type="button" class="portrait-menu-item" onclick="this.closest('details').open=false; openSpStudioModal(true)">🎨 Créateur SP-Studio</button>
                                    <button type="button" class="portrait-menu-item" onclick="this.closest('details').open=false; openCharStudioModal()">🧙 Studio Personnage (Listes)</button>
                                    <button type="button" class="portrait-menu-item" onclick="this.closest('details').open=false; applyDefaultArchetypeAvatar()">🎭 Avatar archétype par défaut</button>
                                    <button type="button" class="portrait-menu-item pro-only-field" onclick="this.closest('details').open=false; runCharNanoBanana(${char.id})">🍌 Générer via Banana IA</button>
                                </div>
                            </details>
                            ${char.image ? `<button type="button" class="btn-mini portrait-remove-btn" onclick="updateCharacterField('image', '')" title="Retirer le portrait">✕</button>` : ''}
                        </div>
                    </div>

                    <div style="flex:1; width:100%;">
                        <div class="grid-2">
                            <div class="form-group">
                                <label>Nom du personnage</label>
                                <input type="text" value="${escapeHtml(char.name)}" oninput="updateCharacterField('name', this.value)">
                            </div>
                            <div class="form-group">
                                <label>Archétype narratif (Campbell / Vogler)</label>
                                <select onchange="updateCharacterField('archetype', this.value)">
                                    ${Object.keys(ARCHETYPE_QUESTIONS).map(arch => 
                                        `<option value="${arch}" ${char.archetype === arch ? 'selected' : ''}>${arch}</option>`
                                    ).join('')}
                                </select>
                                <div class="archetype-examples-banner" style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                                    <span>🎬 <strong>5 exemples célèbres :</strong> ${ARCHETYPE_FILM_EXAMPLES[char.archetype] || ''}</span>
                                    <button type="button" class="btn-mini" style="border-color:var(--accent); color:var(--accent); white-space:nowrap;" onclick="openArchetypeExamplesModal(${jsArg(char.archetype)})">📖 Consulter les 5 fiches</button>
                                </div>
                            </div>
                        </div>
                        <div class="form-group" style="margin-bottom:0;">
                            <label>Apparence, Posture & Signes Distinctifs (Visuel)</label>
                            <span class="question-hint">Comment sa silhouette, ses vêtements ou son langage corporel traduisent-ils immédiatement son état intérieur à l'écran ?</span>
                            <textarea onchange="updateCharacterField('appearance', this.value)">${escapeHtml(char.appearance || '')}</textarea>
                        </div>
                        <div class="pro-only-field">${renderCharacterElevenLabsHTML(char)}</div>
                    </div>
                </div>

                <div class="pro-only-field" style="display:flex; justify-content:space-between; align-items:center; margin-top:14px;">
                    <span style="font-size:0.82rem; color:var(--text-muted);">Générez des prompts cohérents pour vos portraits et tests d'animation :</span>
                    <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button class="btn-ai" onclick="autoGenerateCharPrompts()">✨ Auto-générer Prompts Portrait & Vidéo</button>
                        <button type="button" class="btn-ai" style="border-color:var(--accent); color:#fde68a;" onclick="openPromptStudioModal('character', '${char.id}')" title="Ouvrir le Studio Prompts IA Pro pré-rempli avec ce personnage">🎬 Studio Prompts</button>
                    </div>
                </div>

                <div class="ai-prompts-panel" style="margin-top:8px;">
                    <div class="prompt-box img-prompt">
                        <div class="prompt-header">
                            <span class="prompt-title-img">🎨 Prompt Portrait / Character Sheet</span>
                            <div class="prompt-actions-group">
                                <div class="lang-pill-group" title="Basculer ce prompt en Français ou en Anglais">
                                    <button type="button" class="btn-lang-icon sync-lang-fr" onclick="switchFieldPromptLang('character', ${char.id}, 'imagePrompt', 'fr')" title="Basculer en Français">🇫🇷</button>
                                    <button type="button" class="btn-lang-icon sync-lang-en" onclick="switchFieldPromptLang('character', ${char.id}, 'imagePrompt', 'en')" title="Basculer en Anglais">🇬🇧</button>
                                </div>
                                <button class="btn-copy-icon" onclick="copyTextToClipboard(document.getElementById('charImgPrompt').value, 'Prompt Portrait', this)" title="Copier le prompt Portrait"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg><span>Copier</span></button>
                            </div>
                        </div>
                        <textarea id="charImgPrompt" onchange="updateCharacterField('imagePrompt', this.value)">${escapeHtml(char.imagePrompt || '')}</textarea>
                    </div>
                    <div class="prompt-box vid-prompt">
                        <div class="prompt-header">
                            <span class="prompt-title-vid">🎬 Prompt Vidéo (Screen Test / Attitude)</span>
                            <div class="prompt-actions-group">
                                <div class="lang-pill-group" title="Basculer ce prompt en Français ou en Anglais">
                                    <button type="button" class="btn-lang-icon sync-lang-fr" onclick="switchFieldPromptLang('character', ${char.id}, 'videoPrompt', 'fr')" title="Basculer en Français">🇫🇷</button>
                                    <button type="button" class="btn-lang-icon sync-lang-en" onclick="switchFieldPromptLang('character', ${char.id}, 'videoPrompt', 'en')" title="Basculer en Anglais">🇬🇧</button>
                                </div>
                                <button class="btn-copy-icon" onclick="copyTextToClipboard(document.getElementById('charVidPrompt').value, 'Prompt Vidéo', this)" title="Copier le prompt Vidéo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg><span>Copier</span></button>
                            </div>
                        </div>
                        <textarea id="charVidPrompt" onchange="updateCharacterField('videoPrompt', this.value)">${escapeHtml(char.videoPrompt || '')}</textarea>
                    </div>
                </div>
            </div>

            <div class="guide-box" style="background-color: rgba(212, 175, 55, 0.08); border: 1px solid rgba(212, 175, 55, 0.3); padding: 16px; border-radius: 8px; margin-bottom: 20px;">
                <h4 style="color:var(--accent);">🎭 Questions clés liées à son rôle de « ${escapeHtml(char.archetype)} »</h4>
                ${specificQuestions.map(q => `
                    <div class="form-group" style="margin-top:12px;">
                        <label>${q.label}</label>
                        <span class="question-hint">${q.hint}</span>
                        <textarea onchange="updateCharacterField('${q.key}', this.value)">${escapeHtml(char[q.key] || '')}</textarea>
                    </div>
                `).join('')}
            </div>

            <div class="card">
                <h3 style="margin-bottom:15px; color:var(--text-main);">🧠 Psychologie & Moteurs de l'action</h3>
                <div class="grid-2">
                    <div class="form-group">
                        <label>1. La Blessure Fondatrice (Le Passé)</label>
                        <span class="question-hint">Quel traumatisme, abandon ou échec passé a façonné sa vision du monde ?</span>
                        <textarea onchange="updateCharacterField('wound', this.value)">${escapeHtml(char.wound || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>2. Le Mensonge auquel il croit (La Faille)</label>
                        <span class="question-hint">Quelle fausse croyance sur lui-même ou sur les autres le protège mais l'empêche d'avancer ?</span>
                        <textarea onchange="updateCharacterField('lie', this.value)">${escapeHtml(char.lie || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>3. Le Désir Conscient (Objectif Externe)</label>
                        <span class="question-hint">Que croit-il vouloir obtenir concrètement à la fin de l'histoire ?</span>
                        <textarea onchange="updateCharacterField('want', this.value)">${escapeHtml(char.want || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>4. Le Besoin Inconscient (Vérité Interne)</label>
                        <span class="question-hint">De quoi a-t-il réellement besoin pour guérir de sa blessure, même s'il l'ignore au départ ?</span>
                        <textarea onchange="updateCharacterField('need', this.value)">${escapeHtml(char.need || '')}</textarea>
                    </div>

                    <div class="psych-sub-divider">🔍 Critères Psychologiques Approfondis</div>

                    <div class="form-group">
                        <label>5. Peur Profonde / Phobie</label>
                        <span class="question-hint">Qu'est-ce qui le paralyse ou qu'il cherche à éviter à tout prix (abandon, humiliation, perte de contrôle, vide) ?</span>
                        <textarea onchange="updateCharacterField('fear', this.value)">${escapeHtml(char.fear || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>6. Mécanisme de Défense</label>
                        <span class="question-hint">Comment réagit-il automatiquement sous stress (ironie, colère, fuite, sur-contrôle, rationalisation, déni) ?</span>
                        <textarea onchange="updateCharacterField('defenseMechanism', this.value)">${escapeHtml(char.defenseMechanism || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>7. Valeurs Morales & Ligne Rouge</label>
                        <span class="question-hint">Quel principe guide ses choix et quelle limite morale jure-t-il de ne jamais franchir ?</span>
                        <textarea onchange="updateCharacterField('moralCode', this.value)">${escapeHtml(char.moralCode || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>8. Secret Enfoui / Zone d'Ombre</label>
                        <span class="question-hint">Quel secret, honte ou désir inavoué cache-t-il aux autres (ou à lui-même) ?</span>
                        <textarea onchange="updateCharacterField('secret', this.value)">${escapeHtml(char.secret || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>9. Rapport aux Autres & Style d'Attachement</label>
                        <span class="question-hint">Comment crée-t-il du lien (fusionnel, évitant, méfiant, hyper-protecteur, dépendant du regard d'autrui) ?</span>
                        <textarea onchange="updateCharacterField('attachmentStyle', this.value)">${escapeHtml(char.attachmentStyle || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>10. Profil Psychologique (Ennéagramme / Tempérament)</label>
                        <span class="question-hint">Ex. : Type 1 Perfectionniste, Type 4 Individualiste, Type 5 Observateur, Type 8 Challenger, Introverti analytique...</span>
                        <textarea onchange="updateCharacterField('psychProfile', this.value)">${escapeHtml(char.psychProfile || '')}</textarea>
                    </div>
                </div>
            </div>

            <div class="card">
                <h3 style="margin-bottom:15px; color:var(--text-main);">📈 Évolution (Arc Transformationnel)</h3>
                <div class="grid-2">
                    <div class="form-group">
                        <label>État initial (Acte I - Monde Ordinaire)</label>
                        <span class="question-hint">Comment se comporte-t-il face à sa faille au tout début du récit ?</span>
                        <textarea onchange="updateCharacterField('arcStart', this.value)">${escapeHtml(char.arcStart || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>État final (Acte III - Retour avec l'Élixir)</label>
                        <span class="question-hint">En quoi ses actions finales prouvent-elles qu'il a dépassé son mensonge ?</span>
                        <textarea onchange="updateCharacterField('arcEnd', this.value)">${escapeHtml(char.arcEnd || '')}</textarea>
                    </div>
                </div>
            </div>
        `;

        updatePromptLangButtonsUI();
        makeDropZone(document.getElementById('charPortraitDrop'), (src) => {
            updateCharacterField('image', src);
            showToast("🎭 Portrait mis à jour par glisser-déposer !");
        });
    }

    // --- VUE 3 : MOODBOARD & RÉFÉRENCES CINÉMA ---
    function handleMoodboardUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        compressImageFile(file, 720, (dataUrl) => {
            if (!appState.moodboard) appState.moodboard = [];
            appState.moodboard.push({ id: createUID(), image: dataUrl, caption: file.name.replace(/\.[^.]+$/, '') || "Référence Film / Décor", tag: "Ambiance & Référence", notes: "", prompt: "", palette: [] });
            saveData(); renderMoodboard();
            showToast("🎨 Image importée dans le Moodboard !");
        });
        event.target.value = '';
    }

    function addMoodboardByUrl() {
        const url = prompt("Collez l'URL d'une image de film de référence (https://...) :");
        if (!url || !url.trim()) return;
        const clean = safeImageSrc(url);
        if (!clean) { showToast("⚠️ URL d'image non autorisée (utilisez http://, https:// ou data:image/)."); return; }
        if (!appState.moodboard) appState.moodboard = [];
        appState.moodboard.push({ id: createUID(), image: clean, caption: "Référence Film", prompt: "", palette: [] });
        saveData(); renderMoodboard();
    }

    function updateMoodField(id, field, val) {
        const item = (appState.moodboard || []).find(m => m.id === id);
        if (item) { item[field] = val; saveData(); }
    }

    function deleteMoodItem(id) {
        const removed = (appState.moodboard || []).find(m => m.id === id);
        if (removed) {
            const urls = [removed.videoSrc, removed.audio && removed.audio.src].filter(u => typeof u === 'string' && u.startsWith('blob:'));
            urls.forEach(u => {
                if (!window.HJStore || typeof HJStore.isManagedBlobUrl !== 'function' || !HJStore.isManagedBlobUrl(u)) {
                    try { URL.revokeObjectURL(u); } catch (e) {}
                }
            });
        }
        appState.moodboard = (appState.moodboard || []).filter(m => m.id !== id);
        saveData(); renderMoodboard();
    }

    function renderMoodboard() {
        setTimeout(updatePromptLangButtonsUI, 0);
        document.getElementById('projectLogline').value = appState.logline || '';
        document.getElementById('projectTheme').value = appState.theme || '';
        document.getElementById('projectAiStyle').value = appState.aiStyle || '';

        const grid = document.getElementById('moodboardGrid');
        const items = appState.moodboard || [];

        if (items.length === 0) {
            grid.innerHTML = `<div id="moodDropEmpty" style="grid-column:1/-1; border:2px dashed var(--border); border-radius:8px; padding:40px; text-align:center; color:var(--text-muted);">
                🎨 <strong>Glissez une image de film ici</strong> ou appuyez sur <strong>Ctrl+V</strong> pour ajouter votre première référence visuelle.
            </div>`;
            makeDropZone(document.getElementById('moodDropEmpty'), (src) => {
                appState.moodboard.push({ id: createUID(), image: src, caption: "Référence Film", prompt: "", palette: [] });
                saveData(); renderMoodboard();
                showToast("🎨 Image ajoutée au Moodboard !");
            });
            return;
        }

        const filterBar = document.getElementById('moodFilterBar');
        if (filterBar) {
            filterBar.innerHTML = `<span style="font-size:0.78rem; color:var(--text-muted);">Filtrer :</span>` +
                MOOD_TAGS.map(t => `<button class="filter-pill ${activeMoodTag === t ? 'active' : ''}" onclick="activeMoodTag='${t}'; renderMoodboard();">${t}</button>`).join('');
        }
        const filteredItems = activeMoodTag === "Tous" ? items : items.filter(m => (m.tag || "Ambiance & Référence") === activeMoodTag);

        grid.innerHTML = filteredItems.map(item => {
            const curTag = item.tag || "Ambiance & Référence";
            const swatchesHtml = (item.palette && item.palette.length > 0)
                ? `<div class="palette-swatches"><span style="font-size:0.74rem; color:var(--text-muted);">Palette :</span>` +
                  item.palette.filter(hex => /^#[0-9a-f]{3,8}$/i.test(String(hex))).map(hex => `<span class="swatch" style="background:${hex};" title="${hex}"></span>`).join('') +
                  `</div>`
                : '';

            return `
            <div class="mood-card">
                <img src="${safeImageAttr(item.image)}" alt="Moodboard" onclick="openLightbox(this.src)">
                <div class="mood-card-body">
                    <input type="text" value="${escapeHtml(item.caption)}" placeholder="Nom du film / Note d'ambiance..." onchange="updateMoodField(${item.id}, 'caption', this.value)" style="margin-bottom:6px; font-size:0.86rem; font-weight:bold;">
                    <select onchange="updateMoodField(${item.id}, 'tag', this.value); renderMoodboard();" style="margin-bottom:8px; padding:5px 8px; font-size:0.78rem;">
                        ${MOOD_TAGS.filter(t => t !== "Tous").map(t => `<option value="${t}" ${curTag === t ? 'selected' : ''}>🏷️ ${t}</option>`).join('')}
                    </select>
                    ${swatchesHtml}
                    <button class="btn-ai-vision" style="margin-bottom:10px;" onclick="analyzeMoodboardImage(${item.id})">🔍 Analyser ce film & Appliquer le style</button>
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
    }

    // --- VUE 4 : DIAGNOSTIC NARRATIF & SCRIPT DOCTOR ---
    function renderAnalytics() {
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        let totalScenes = 0;
        let actCounts = { 1: 0, 2: 0, 3: 0 };
        const stepCounts = HERO_STEPS.map(step => {
            const count = (appState.scenes[step.id] || []).length;
            totalScenes += count;
            actCounts[step.act] += count;
            return count;
        });

        const alerts = [];
        alerts.push({ type: 'ok', text: `${genreProfile.icon} Genre du projet : ${genreProfile.label} — Codes clés : ${genreProfile.codes}` });

        if (totalScenes === 0) {
            alerts.push({ type: 'warn', text: "Aucune scène n'a encore été créée dans le séquencier." });
        } else {
            const p1 = Math.round((actCounts[1] / totalScenes) * 100);
            const p2 = Math.round((actCounts[2] / totalScenes) * 100);
            const p3 = Math.round((actCounts[3] / totalScenes) * 100);
            alerts.push({ type: 'ok', text: `Équilibre des Actes : Acte I (${p1}% — cible ~25%), Acte II (${p2}% — cible ~50%), Acte III (${p3}% — cible ~25%). Total : ${totalScenes} scène(s).` });
            if (actCounts[2] === 0) alerts.push({ type: 'warn', text: "L'Acte II (L'Initiation) ne contient aucune scène." });
            if ((appState.scenes[8] || []).length === 0) alerts.push({ type: 'warn', text: "L'Étape 8 (L'Épreuve Suprême / Point Médian) est vide : c'est le pivot central du récit." });
        }

        const hasShadow = appState.characters.some(c => c.archetype === "Ombre");
        const hasMentor = appState.characters.some(c => c.archetype === "Mentor");
        if (!hasShadow) alerts.push({ type: 'warn', text: "Archétype manquant : Aucun personnage « Ombre » (antagoniste ou blocage intérieur majeur) n'est défini." });
        if (!hasMentor) alerts.push({ type: 'warn', text: "Archétype manquant : Aucun personnage « Mentor » (guide ou donateur) n'est défini." });

        const step8Scenes = appState.scenes[8] || [];
        const mentorIds = appState.characters.filter(c => c.archetype === "Mentor").map(c => c.id);
        const mentorInStep8 = step8Scenes.some(s => (s.characterIds || []).some(id => mentorIds.includes(id)));
        if (mentorInStep8) {
            alerts.push({ type: 'warn', text: "Alerte Dramaturgique (Étape 8) : Un « Mentor » est présent dans l'Épreuve Suprême. Assurez-vous qu'il ne sauve pas le Héros à sa place." });
        }

        appState.characters.forEach(c => {
            let appears = false;
            HERO_STEPS.forEach(step => {
                (appState.scenes[step.id] || []).forEach(s => {
                    if ((s.characterIds || []).includes(c.id)) appears = true;
                });
            });
            if (!appears) {
                alerts.push({ type: 'warn', text: `Casting inutilisé : « ${escapeHtml(c.name)} » (${escapeHtml(c.archetype)}) n'est encore associé à aucune scène.` });
            }
        });

        document.getElementById('diagnosticAlerts').innerHTML = alerts.map(a =>
            `<div class="alert-item ${a.type === 'warn' ? 'alert-warn' : 'alert-ok'}">${a.text}</div>`
        ).join('');

        const width = 1040, height = 285, padLeft = 42, padBottom = 66, padTop = 24, padRight = 24;
        const chartW = width - padLeft - padRight;
        const chartH = height - padTop - padBottom;
        const maxScenes = Math.max(...stepCounts, 4);
        const colW = chartW / 12;

        let barsSvg = '', points = [], labelsSvg = '', gridSvg = '';
        [0.25, 0.5, 0.75, 1].forEach(frac => {
            const gy = padTop + chartH - frac * chartH;
            gridSvg += `<line x1="${padLeft}" y1="${gy}" x2="${width - padRight}" y2="${gy}" stroke="rgba(148,163,184,0.12)" stroke-dasharray="3,4" />`;
        });

        HERO_STEPS.forEach((step, i) => {
            const xCenter = padLeft + i * colW + colW / 2;
            const barH = (stepCounts[i] / maxScenes) * chartH;
            const barY = padTop + chartH - barH;
            const actColor = step.act === 1 ? '#3b82f6' : (step.act === 2 ? '#ef4444' : '#10b981');

            barsSvg += `<rect x="${xCenter - 15}" y="${barY}" width="30" height="${barH}" fill="${actColor}" opacity="0.38" rx="4" />`;
            if (stepCounts[i] > 0) {
                barsSvg += `<text x="${xCenter}" y="${barY - 6}" fill="var(--text-main)" font-size="11" font-weight="600" text-anchor="middle">${stepCounts[i]}</text>`;
            }

            const tensionY = padTop + chartH - (step.tension / 100) * chartH;
            points.push(`${xCenter},${tensionY}`);
            const rawShort = String(step.short || '').replace(/^\d+\.\s*/, '');
            const cleanShort = rawShort.length > 11 ? rawShort.slice(0, 10).trim() + '…' : rawShort;
            labelsSvg += `<text x="${xCenter}" y="${height - 40}" fill="var(--text-muted)" font-size="10" text-anchor="middle">
                <tspan x="${xCenter}" dy="0" font-weight="700" fill="${actColor}">É.${step.id}</tspan>
                <tspan x="${xCenter}" dy="14" font-size="9.5" fill="var(--text-muted)">${escapeHtml(cleanShort)}</tspan>
            </text>`;
        });

        const firstPtX = padLeft + colW / 2;
        const lastPtX = padLeft + 11 * colW + colW / 2;
        const baseLineY = padTop + chartH;
        const areaPath = `<polygon fill="url(#hjTensionGrad)" points="${firstPtX},${baseLineY} ${points.join(' ')} ${lastPtX},${baseLineY}" />`;
        const polyline = `<polyline fill="none" stroke="var(--accent)" stroke-width="2.75" stroke-linejoin="round" stroke-linecap="round" points="${points.join(' ')}" />`;
        const dots = points.map((pt, idx) => {
            const [cx, cy] = pt.split(',');
            const stepId = HERO_STEPS[idx].id;
            const stepTitle = escapeHtml(HERO_STEPS[idx].title || `Étape ${stepId}`);
            return `<circle cx="${cx}" cy="${cy}" r="5.5" fill="var(--bg-panel)" stroke="var(--accent)" stroke-width="2.5" style="cursor:pointer;" onclick="switchView('structure'); selectStep(${stepId});"><title>${stepTitle} — Cliquer pour ouvrir</title></circle>`;
        }).join('');

        document.getElementById('tensionChartContainer').innerHTML = `
            <svg viewBox="0 0 ${width} ${height}" style="width:100%; min-width:780px; background:var(--ui-surface-0, #121417); border:1px solid var(--ui-hairline, #363c46); border-radius:9px;">
                <defs>
                    <linearGradient id="hjTensionGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.22" />
                        <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.01" />
                    </linearGradient>
                </defs>
                ${gridSvg}
                <line x1="${padLeft}" y1="${baseLineY}" x2="${width - padRight}" y2="${baseLineY}" stroke="rgba(148,163,184,0.25)" />
                ${areaPath}${barsSvg}${polyline}${dots}${labelsSvg}
            </svg>
        `;

        if (appState.characters.length === 0) {
            document.getElementById('matrixContainer').innerHTML = `<p style="color:var(--text-muted);">Aucun personnage créé.</p>`;
            return;
        }

        let headerRow = `<tr><th style="text-align:left;">Personnage (Archétype)</th>` +
            HERO_STEPS.map(s => `<th title="${s.title}">É.${s.id}</th>`).join('') + `</tr>`;

        let bodyRows = appState.characters.map(c => {
            const cells = HERO_STEPS.map(step => {
                const isPresent = (appState.scenes[step.id] || []).some(s => (s.characterIds || []).includes(c.id));
                return `<td>${isPresent ? '<span class="dot-present" title="Présent"></span>' : '·'}</td>`;
            }).join('');
            const avatar = safeImageSrc(c.image) ? `<img src="${safeImageAttr(c.image)}" class="avatar-xs" style="vertical-align:middle; margin-right:6px;">` : '';
            return `<tr><td class="char-col">${avatar}${escapeHtml(c.name)} <span style="color:var(--accent); font-size:0.75rem;">(${escapeHtml(c.archetype)})</span></td>${cells}</tr>`;
        }).join('');

        document.getElementById('matrixContainer').innerHTML = `<table class="matrix-table"><thead>${headerRow}</thead><tbody>${bodyRows}</tbody></table>`;
    }

    // --- GESTION DE PROJET ---
    function closeNewProjectChoiceModal() {
        const modal = document.getElementById('newProjectChoiceModal');
        if (modal) modal.classList.add('hidden');
    }

    function createNewProject() {
        const modal = document.getElementById('newProjectChoiceModal');
        if (modal) {
            modal.classList.remove('hidden');
            return;
        }
        const confirmReset = confirm(
            "Voulez-vous démarrer un nouveau scénario vierge ?\n\nPensez à cliquer sur « 💾 Sauver » avant si vous souhaitez conserver votre projet actuel."
        );
        if (!confirmReset) return;
        confirmCreateNewProject('blank');
    }

    function confirmCreateNewProject(mode = 'blank') {
        closeNewProjectChoiceModal();
        saveBackupSnapshot('avant Nouveau scénario');

        const currentGenre = document.getElementById('projectGenre').value || "sf";
        const profile = GENRE_PROFILES[currentGenre] || GENRE_PROFILES["sf"];

        appState = {
            title: "NOUVEAU SCÉNARIO",
            genre: currentGenre,
            logline: "",
            theme: "",
            aiStyle: profile.aiStyle,
            currentStepId: 1,
            selectedCharId: 101,
            selectedLocId: null,
            selectedItemId: null,
            selectedFactId: null,
            stepAnswers: {},
            freeDraft: "",
            freeDraftExtracts: [],
            locations: [],
            items: [],
            canonFacts: [],
            scenes: {},
            moodboard: [],
            characters: [
                {
                    id: 101,
                    name: "Protagoniste Principal",
                    archetype: "Héros",
                    avatarSource: "archetype",
                    spStudioConfig: getArchetypeSpConfig("Héros"),
                    image: getArchetypeAvatarSVG("Héros"),
                    appearance: "",
                    imagePrompt: "",
                    videoPrompt: "",
                    wound: "", lie: "", want: "", need: "",
                    arcStart: "", arcEnd: "",
                    q_arch_1: "", q_arch_2: ""
                }
            ]
        };

        activeDriveFileId = null; activeDriveFileName = null; localStorage.removeItem('hj_active_drive_file_id'); localStorage.removeItem('hj_active_drive_file_name'); updateDriveStatusUI();
        const titleEl = document.getElementById('projectTitle');
        if (titleEl) titleEl.value = appState.title;
        adjustProjectTitleWidth();
        const fwTa = document.getElementById('freeDraftTextarea');
        if (fwTa) fwTa.value = "";
        saveData();
        selectStep(1);
        renderCharactersSidebar();
        if (typeof renderLocationsSidebar === 'function') renderLocationsSidebar();
        if (typeof renderItemsSidebar === 'function') renderItemsSidebar();
        if (typeof renderFactsSidebar === 'function') renderFactsSidebar();
        if (typeof renderWsBinder === 'function') renderWsBinder();
        if (typeof renderWsFactsBoard === 'function') renderWsFactsBoard();
        if (typeof renderFwExtractedRibbon === 'function') renderFwExtractedRibbon();
        if (typeof updateFwHighlightBackdrop === 'function') updateFwHighlightBackdrop();
        if (typeof updateWsLiveStats === 'function') updateWsLiveStats();
        if (!document.getElementById('viewCharacters').classList.contains('hidden')) renderCharacterEditor();
        if (!document.getElementById('viewMoodboard').classList.contains('hidden')) renderMoodboard();
        if (!document.getElementById('viewAnalytics').classList.contains('hidden')) renderAnalytics();

        if (mode === 'guided' && typeof openOnboardingModal === 'function') {
            openOnboardingModal();
            showToast("✨ Nouveau scénario prêt — suivez les 3 étapes guidées !");
        } else {
            showToast("📄 Nouveau scénario vierge prêt !");
        }
    }

    function exportProjectJSON() {
        const blob = new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${appState.title.toLowerCase().replace(/\s+/g, '_')}_v29.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
    }

    function applyImportedState(newState) {
        appState = migrateState(newState);
        if (!appState.characters || appState.characters.length === 0) {
            appState.characters = [{
                id: 101, name: "Protagoniste Principal", archetype: "Héros",
                avatarSource: "archetype",
                spStudioConfig: getArchetypeSpConfig("Héros"),
                image: getArchetypeAvatarSVG("Héros"), appearance: "", imagePrompt: "", videoPrompt: "",
                wound: "", lie: "", want: "", need: "", arcStart: "", arcEnd: "", q_arch_1: "", q_arch_2: ""
            }];
        }
        // V146 : SP-Studio comme base systématique sur tous les personnages importés (JSON, MD, ZIP, Drive)
        if (typeof ensureSpStudioBaselineForAllCharacters === 'function') {
            ensureSpStudioBaselineForAllCharacters(appState, false);
        }
        appState.selectedCharId = appState.characters[0].id;
        document.getElementById('projectTitle').value = appState.title;
        adjustProjectTitleWidth();
        document.getElementById('projectGenre').value = appState.genre;
        const p = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        document.getElementById('genreIcon').textContent = p.icon;

        saveData();
        selectStep(appState.currentStepId || 1);
        renderCharactersSidebar();
        if (typeof openZenWriteView === 'function') {
            wsActiveSceneId = null;
            const vw = document.getElementById('viewWrite');
            if (vw && !vw.classList.contains('hidden')) openZenWriteView();
        }
        if (!document.getElementById('viewCharacters').classList.contains('hidden')) renderCharacterEditor();
        if (!document.getElementById('viewMoodboard').classList.contains('hidden')) renderMoodboard();
        if (!document.getElementById('viewAnalytics').classList.contains('hidden')) renderAnalytics();
    }

    function importProjectFile(event) {
        const file = event.target.files[0];
        if (!file) return;
        saveBackupSnapshot('avant import fichier');
        if (file.name.toLowerCase().endsWith('.zip')) {
            importProjectZIP(file).finally(() => { event.target.value = ''; });
            return;
        }
        const reader = new FileReader();
        reader.onload = function(e) {
            const content = e.target.result;
            if (file.name.toLowerCase().endsWith('.md') || file.name.toLowerCase().endsWith('.markdown') || file.name.toLowerCase().endsWith('.txt')) {
                try {
                    const parsedState = parseMarkdownToState(content, file.name);
                    applyImportedState(parsedState);
                    showToast("📝 Scénario Markdown (.md) importé !");
                } catch (err) {
                    showToast("Erreur lors de la lecture du fichier Markdown.", 6500);
                }
            } else {
                try {
                    const imported = JSON.parse(content);
                    if (imported.characters && imported.scenes) {
                        applyImportedState(imported);
                        showToast("📂 Projet JSON chargé avec succès !");
                    } else {
                        showToast("Structure JSON non reconnue.", 6500);
                    }
                } catch (err) {
                    showToast("Fichier invalide.", 6500);
                }
            }
            event.target.value = '';
        };
        reader.readAsText(file);
    }

    // --- GÉNÉRATION & PARSING MARKDOWN (.MD) ---
    function buildMarkdownContent() {
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        let md = `# ${appState.title}\n`;
        md += `<!-- genre:${appState.genre} -->\n\n`;
        md += `**Genre :** ${genreProfile.label}\n\n`;
        if (appState.logline) md += `> **Logline :** ${appState.logline}\n\n`;
        if (appState.theme) md += `**Thème & Direction Artistique :** ${appState.theme}\n\n`;
        if (appState.aiStyle) md += `**Suffixe de Style IA :** \`${appState.aiStyle}\`\n\n`;
        if (appState.freeDraft && appState.freeDraft.trim()) {
            md += `## 0. Feuille Blanche (Brouillon Intuitif)\n\n${appState.freeDraft.trim()}\n\n---\n\n`;
        }

        md += `## 1. Bible des Personnages & Prompts IA\n`;
        appState.characters.forEach(c => {
            md += `\n### ${c.name} — Archétype : ${c.archetype}\n`;
            if (c.appearance) md += `- **Apparence & Posture :** ${c.appearance}\n`;
            if (c.wound) md += `- **Blessure fondatrice :** ${c.wound}\n`;
            if (c.lie) md += `- **Mensonge / Faille :** ${c.lie}\n`;
            if (c.want) md += `- **Désir conscient :** ${c.want}\n`;
            if (c.need) md += `- **Besoin inconscient :** ${c.need}\n`;
            if (c.fear) md += `- **Peur profonde :** ${c.fear}\n`;
            if (c.defenseMechanism) md += `- **Mécanisme de défense :** ${c.defenseMechanism}\n`;
            if (c.moralCode) md += `- **Valeurs & Ligne rouge :** ${c.moralCode}\n`;
            if (c.secret) md += `- **Secret / Zone d'ombre :** ${c.secret}\n`;
            if (c.attachmentStyle) md += `- **Style d'attachement :** ${c.attachmentStyle}\n`;
            if (c.psychProfile) md += `- **Profil psychologique :** ${c.psychProfile}\n`;
            if (c.arcStart || c.arcEnd) md += `- **Arc :** De *« ${c.arcStart || ''} »* vers *« ${c.arcEnd || ''} »*\n`;
            if (c.imagePrompt) md += `- **🎨 Prompt Portrait :** \`${c.imagePrompt}\`\n`;
            if (c.videoPrompt) md += `- **🎬 Prompt Vidéo :** \`${c.videoPrompt}\`\n`;
            if (c.image && c.image.startsWith('data:image/')) md += `<!-- char_img:${encodeURIComponent(c.image)} -->\n`;

            (ARCHETYPE_QUESTIONS[c.archetype] || []).forEach(q => {
                if (c[q.key]) md += `- **${q.label} :** ${c[q.key]}\n`;
            });
        });

        if ((appState.locations || []).length > 0) {
            md += `\n---\n\n## 1b. Bible des Lieux & Décors\n`;
            appState.locations.forEach(l => {
                md += `\n### ${l.prefix || 'INT.'} ${l.name}${l.narrativeRole ? ` — ${l.narrativeRole}` : ''}\n`;
                if (l.description) md += `- **Architecture & Détails :** ${l.description}\n`;
                if (l.atmosphere) md += `- **Atmosphère & Lumière :** ${l.atmosphere}\n`;
                if (l.soundAmbience) md += `- **Ambiance sonore :** ${l.soundAmbience}\n`;
                if (l.props) md += `- **Accessoires clés :** ${l.props}\n`;
                if (l.imagePrompt) md += `- **🎨 Prompt Décor :** \`${l.imagePrompt}\`\n`;
                if (l.videoPrompt) md += `- **🎬 Prompt Vidéo :** \`${l.videoPrompt}\`\n`;
                if (l.image && l.image.startsWith('data:image/')) md += `<!-- loc_img:${encodeURIComponent(l.image)} -->\n`;
            });
        }

        if ((appState.items || []).length > 0) {
            md += `\n---\n\n## 1c. Objets & Artefacts Clés\n`;
            appState.items.forEach(it => {
                const owner = it.ownerCharId ? (appState.characters || []).find(c => c.id === it.ownerCharId) : null;
                const orig = it.originLocId ? (appState.locations || []).find(l => l.id === it.originLocId) : null;
                md += `\n### 🎒 ${it.name} (${it.category || 'Objet'} — ${it.status || 'Intact'})\n`;
                if (owner) md += `- **Porteur actuel :** ${owner.name}\n`;
                if (orig) md += `- **Lieu d'origine :** ${orig.name}\n`;
                if (it.significance) md += `- **Rôle dramaturgique :** ${it.significance}\n`;
                if (it.description) md += `- **Description :** ${it.description}\n`;
                if (it.imagePrompt) md += `- **🎨 Prompt Objet :** \`${it.imagePrompt}\`\n`;
                if (it.videoPrompt) md += `- **🎬 Prompt Vidéo :** \`${it.videoPrompt}\`\n`;
                if (it.image && it.image.startsWith('data:image/')) md += `<!-- item_img:${encodeURIComponent(it.image)} -->\n`;
            });
        }

        if ((appState.canonFacts || []).length > 0) {
            md += `\n---\n\n## 1d. Faits Canoniques & Règles du Monde\n`;
            appState.canonFacts.forEach(f => {
                md += `\n### 📜 ${f.title} [${f.category || 'Règle'} • ${f.certainty || 'Canon établi'}]\n`;
                if (f.timeframe) md += `- **Époque / Étape :** ${f.timeframe}\n`;
                if (f.details) md += `${f.details}\n`;
                if (f.imagePrompt) md += `- **🎨 Prompt Illustration :** \`${f.imagePrompt}\`\n`;
                if (f.videoPrompt) md += `- **🎬 Prompt Vidéo :** \`${f.videoPrompt}\`\n`;
                if (f.image && f.image.startsWith('data:image/')) md += `<!-- fact_img:${encodeURIComponent(f.image)} -->\n`;
            });
        }

        md += `\n---\n\n## 2. Structure Narrative, Storyboard & Prompts Vidéo\n`;
        const unclassifiedScenes = appState.scenes[0] || [];
        if (unclassifiedScenes.length > 0) {
            md += `\n### 📥 Scènes non classées (Brouillon)\n`;
            unclassifiedScenes.forEach(s => {
                md += `\n**${s.heading}**\n`;
                if (s.conflict) md += `*Enjeu : ${s.conflict}*\n`;
                if (s.synopsis) md += `${s.synopsis}\n`;
                if (s.dialogue) md += `> 💬 **Dialogue / Voix-Off :** ${s.dialogue.replace(/\n/g, ' / ')}\n`;
            });
        }
        HERO_STEPS.forEach(step => {
            md += `\n### ${step.title} (${step.target})\n`;
            const scenes = appState.scenes[step.id] || [];
            if (scenes.length === 0) md += `*Aucune scène rédigée*\n`;
            scenes.forEach(s => {
                const names = (s.characterIds || [])
                    .map(id => appState.characters.find(c => c.id === id))
                    .filter(Boolean)
                    .map(c => c.name);
                md += `\n**${s.heading}**\n`;
                if (names.length) md += `*Personnages : ${names.join(', ')}*\n`;
                const itemNames = (s.itemIds || []).map(id => (appState.items || []).find(it => it.id === id)).filter(Boolean).map(it => it.name);
                if (itemNames.length) md += `*Objets clés : ${itemNames.join(', ')}*\n`;
                const factTitles = (s.factIds || []).map(id => (appState.canonFacts || []).find(f => f.id === id)).filter(Boolean).map(f => f.title);
                if (factTitles.length) md += `*Faits canoniques : ${factTitles.join(', ')}*\n`;
                if (s.conflict) md += `*Enjeu : ${s.conflict}*\n`;
                if (s.synopsis) md += `${s.synopsis}\n`;
                if (s.dialogue) md += `> 💬 **Dialogue / Voix-Off :** ${s.dialogue.replace(/\n/g, ' / ')}\n`;
                if (s.music && s.music.sourceType && s.music.sourceType !== 'none') {
                    const mSum = getSceneMusicSummary(s.music);
                    if (mSum) md += `> 🎵 **Musique :** ${mSum}\n`;
                    if (s.music.aiPrompt) md += `> 🎼 **Prompt Musique IA :** \`${s.music.aiPrompt}\`\n`;
                    const mMeta = { title: s.music.title || '', sourceType: s.music.sourceType, preset: s.music.preset || '', url: (s.music.src && /^https?:\/\//i.test(s.music.src)) ? s.music.src : '', volume: typeof s.music.volume === 'number' ? s.music.volume : 0.6, loop: s.music.loop !== false, fade: s.music.fade !== false, aiPrompt: s.music.aiPrompt || '' };
                    md += `<!-- scene_music:${encodeURIComponent(JSON.stringify(mMeta))} -->\n`;
                }
                if (s.imagePrompt) md += `> 🎨 **Prompt Image :** \`${s.imagePrompt}\`\n`;
                if (s.videoPrompt) md += `> 🎬 **Prompt Vidéo :** \`${s.videoPrompt}\`\n`;
                if (s.image && s.image.startsWith('data:image/')) md += `<!-- scene_img:${encodeURIComponent(s.image)} -->\n`;
            });
        });

        return md;
    }

    function parseMarkdownToState(mdText, fallbackFilename = "SCÉNARIO IMPORTÉ") {
        const lines = mdText.split(/\r?\n/);
        let title = fallbackFilename.replace(/\.(md|markdown|txt)$/i, '').replace(/_/g, ' ').toUpperCase();
        let genre = "sf";
        let logline = "";
        let theme = "";
        let aiStyle = GENRE_PROFILES["sf"].aiStyle;

        const characters = [];
        const scenes = {};
        let section = "header";
        let currentChar = null;
        let currentStepId = null;
        let currentScene = null;

        const genreCommentMatch = mdText.match(/<!--\s*genre:([a-z]+)\s*-->/i);
        if (genreCommentMatch && GENRE_PROFILES[genreCommentMatch[1]]) {
            genre = genreCommentMatch[1];
            aiStyle = GENRE_PROFILES[genre].aiStyle;
        }

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line || line === "---") continue;
            if (line.startsWith("<!--")) {
                const cImgMatch = line.match(/^<!--\s*char_img:(.+?)\s*-->$/);
                if (cImgMatch && currentChar) {
                    try { currentChar.image = decodeURIComponent(cImgMatch[1]); } catch (err) {}
                }
                const sImgMatch = line.match(/^<!--\s*scene_img:(.+?)\s*-->$/);
                if (sImgMatch && currentScene) {
                    try { currentScene.image = decodeURIComponent(sImgMatch[1]); } catch (err) {}
                }
                continue;
            }

            if (line.startsWith("# ") && section === "header") {
                title = line.substring(2).replace(/\s*\([^)]+\)$/, '').trim();
                continue;
            }
            if (line.startsWith("## 1.")) {
                section = "characters";
                continue;
            }
            if (line.startsWith("## 2.")) {
                section = "structure";
                currentChar = null;
                continue;
            }

            if (section === "header") {
                if (line.startsWith("> **Logline :**")) {
                    logline = line.replace("> **Logline :**", "").trim();
                } else if (line.startsWith("**Thème & Direction Artistique :**")) {
                    theme = line.replace("**Thème & Direction Artistique :**", "").trim();
                } else if (line.startsWith("**Suffixe de Style IA :**")) {
                    const m = line.match(/`([^`]+)`/);
                    aiStyle = m ? m[1] : line.replace("**Suffixe de Style IA :**", "").trim();
                } else if (line.startsWith("**Genre :**")) {
                    const gLabel = line.replace("**Genre :**", "").trim().toLowerCase();
                    for (const [k, v] of Object.entries(GENRE_PROFILES)) {
                        if (v.label.toLowerCase().includes(gLabel) || gLabel.includes(k)) genre = k;
                    }
                }
            } else if (section === "characters") {
                if (line.startsWith("### ")) {
                    const headerPart = line.substring(4);
                    const parts = headerPart.split("— Archétype :");
                    const cName = parts[0].trim();
                    const cArch = parts[1] ? parts[1].trim() : "Allié";
                    const validArch = ARCHETYPE_QUESTIONS[cArch] ? cArch : "Allié";
                    currentChar = {
                        id: createUID(),
                        name: cName,
                        archetype: validArch,
                        avatarSource: "archetype",
                        spStudioConfig: getArchetypeSpConfig(validArch),
                        image: getArchetypeAvatarSVG(validArch),
                        appearance: "", imagePrompt: "", videoPrompt: "",
                        wound: "", lie: "", want: "", need: "",
                        arcStart: "", arcEnd: "", q_arch_1: "", q_arch_2: ""
                    };
                    characters.push(currentChar);
                } else if (currentChar && line.startsWith("- **")) {
                    if (line.startsWith("- **Apparence & Posture :**")) currentChar.appearance = line.replace("- **Apparence & Posture :**", "").trim();
                    else if (line.startsWith("- **Blessure fondatrice :**")) currentChar.wound = line.replace("- **Blessure fondatrice :**", "").trim();
                    else if (line.startsWith("- **Mensonge / Faille :**")) currentChar.lie = line.replace("- **Mensonge / Faille :**", "").trim();
                    else if (line.startsWith("- **Désir conscient :**")) currentChar.want = line.replace("- **Désir conscient :**", "").trim();
                    else if (line.startsWith("- **Besoin inconscient :**")) currentChar.need = line.replace("- **Besoin inconscient :**", "").trim();
                    else if (line.startsWith("- **Peur profonde :**")) currentChar.fear = line.replace("- **Peur profonde :**", "").trim();
                    else if (line.startsWith("- **Mécanisme de défense :**")) currentChar.defenseMechanism = line.replace("- **Mécanisme de défense :**", "").trim();
                    else if (line.startsWith("- **Valeurs & Ligne rouge :**")) currentChar.moralCode = line.replace("- **Valeurs & Ligne rouge :**", "").trim();
                    else if (line.startsWith("- **Secret / Zone d'ombre :**")) currentChar.secret = line.replace("- **Secret / Zone d'ombre :**", "").trim();
                    else if (line.startsWith("- **Style d'attachement :**")) currentChar.attachmentStyle = line.replace("- **Style d'attachement :**", "").trim();
                    else if (line.startsWith("- **Profil psychologique :**")) currentChar.psychProfile = line.replace("- **Profil psychologique :**", "").trim();
                    else if (line.startsWith("- **Arc :**")) {
                        const arcMatch = line.match(/De \*« (.*?) »\* vers \*« (.*?) »\*/);
                        if (arcMatch) { currentChar.arcStart = arcMatch[1]; currentChar.arcEnd = arcMatch[2]; }
                    } else if (line.startsWith("- **🎨 Prompt Portrait :**")) {
                        const m = line.match(/`([^`]+)`/);
                        if (m) currentChar.imagePrompt = m[1];
                    } else if (line.startsWith("- **🎬 Prompt Vidéo :**")) {
                        const m = line.match(/`([^`]+)`/);
                        if (m) currentChar.videoPrompt = m[1];
                    }
                }
            } else if (section === "structure") {
                if (line.startsWith("### ")) {
                    const stepMatch = line.match(/^###\s*(\d+)\./);
                    currentStepId = stepMatch ? parseInt(stepMatch[1], 10) : null;
                    if (currentStepId && !scenes[currentStepId]) scenes[currentStepId] = [];
                    currentScene = null;
                } else if (currentStepId && line.startsWith("**") && line.endsWith("**") && !line.startsWith("**Genre")) {
                    currentScene = {
                        id: createUID(),
                        heading: line.slice(2, -2).trim(),
                        synopsis: "",
                        dialogue: "",
                        conflict: "",
                        image: "",
                        imagePrompt: "",
                        videoPrompt: "",
                        characterIds: []
                    };
                    scenes[currentStepId].push(currentScene);
                } else if (currentScene) {
                    if (line.startsWith("*Personnages :") && line.endsWith("*")) {
                        const namesStr = line.slice("*Personnages :".length, -1).trim();
                        const namesList = namesStr.split(",").map(n => n.trim());
                        currentScene.characterIds = namesList.map(n => {
                            const found = characters.find(c => normName(c.name) === n.toLowerCase());
                            return found ? found.id : null;
                        }).filter(Boolean);
                    } else if (line.startsWith("*Enjeu :") && line.endsWith("*")) {
                        currentScene.conflict = line.slice("*Enjeu :".length, -1).trim();
                    } else if (line.startsWith("> 💬 **Dialogue / Voix-Off :**")) {
                        currentScene.dialogue = line.replace("> 💬 **Dialogue / Voix-Off :**", "").trim().replace(/ \/ /g, "\n");
                    } else if (line.startsWith("> 🎵 **Musique :**")) {
                        if (!currentScene.music) currentScene.music = createDefaultSceneMusic();
                        if (!currentScene.music.title) currentScene.music.title = line.replace("> 🎵 **Musique :**", "").trim();
                    } else if (line.startsWith("> 🎼 **Prompt Musique IA :**")) {
                        const m = line.match(/`([^`]+)`/);
                        if (m) {
                            if (!currentScene.music) currentScene.music = createDefaultSceneMusic();
                            currentScene.music.aiPrompt = m[1];
                        }
                    } else if (line.startsWith("<!-- scene_music:")) {
                        const mm = line.match(/<!--\s*scene_music:([^\s]+)\s*-->/);
                        if (mm) {
                            try {
                                const parsedM = JSON.parse(decodeURIComponent(mm[1]));
                                currentScene.music = {
                                    ...createDefaultSceneMusic(),
                                    title: parsedM.title || '',
                                    sourceType: parsedM.sourceType || 'none',
                                    preset: parsedM.preset || '',
                                    src: parsedM.url || '',
                                    volume: typeof parsedM.volume === 'number' ? parsedM.volume : 0.6,
                                    loop: parsedM.loop !== false,
                                    fade: parsedM.fade !== false,
                                    aiPrompt: parsedM.aiPrompt || ''
                                };
                            } catch (e) {}
                        }
                    } else if (line.startsWith("> 🎨 **Prompt Image :**")) {
                        const m = line.match(/`([^`]+)`/);
                        if (m) currentScene.imagePrompt = m[1];
                    } else if (line.startsWith("> 🎬 **Prompt Vidéo :**")) {
                        const m = line.match(/`([^`]+)`/);
                        if (m) currentScene.videoPrompt = m[1];
                    } else if (line !== "*Aucune scène rédigée*") {
                        currentScene.synopsis = currentScene.synopsis
                            ? currentScene.synopsis + "\n" + line
                            : line;
                    }
                }
            }
        }

        return {
            title,
            genre,
            logline,
            theme,
            aiStyle,
            currentStepId: 1,
            selectedCharId: characters.length ? characters[0].id : 101,
            stepAnswers: {},
            scenes,
            moodboard: [],
            characters
        };
    }

    function exportMarkdown() {
        const md = buildMarkdownContent();
        const blob = new Blob([md], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${appState.title.toLowerCase().replace(/\s+/g, '_')}_bible_et_prompts.md`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
    }

    // =========================================================================
    // INTÉGRATION GOOGLE DRIVE (SAUVEGARDER & OUVRIR UN FICHIER .MD)
    // =========================================================================
    let googleAccessToken = null;
    let googleTokenClient = null;
    let activeDriveFileId = localStorage.getItem('hj_active_drive_file_id') || null;
    let activeDriveFileName = localStorage.getItem('hj_active_drive_file_name') || null;

    function updateDriveStatusUI() {
        const dot = document.getElementById('driveDot');
        const statusEl = document.getElementById('driveAuthStatus');
        const actionsSec = document.getElementById('driveActionsSection');
        const fileLabel = document.getElementById('currentDriveFileLabel');

        if (googleAccessToken) {
            if (dot) dot.classList.add('connected');
            if (statusEl) {
                statusEl.textContent = "Statut : ✅ Connecté à Google Drive";
                statusEl.style.color = "#34d399";
            }
            if (actionsSec) actionsSec.classList.remove('hidden');
        } else {
            if (dot) dot.classList.remove('connected');
            if (statusEl) {
                statusEl.textContent = "Statut : Non connecté";
                statusEl.style.color = "var(--text-muted)";
            }
            if (actionsSec) actionsSec.classList.add('hidden');
        }

        if (fileLabel) {
            fileLabel.textContent = activeDriveFileId
                ? `Fichier lié : ${activeDriveFileName || 'document.md'} (sera mis à jour)`
                : "Aucun fichier Drive lié : un nouveau fichier .md sera créé";
        }
    }

    function openDriveModal() {
        const savedClientId = localStorage.getItem('hj_google_client_id') || '';
        document.getElementById('googleClientIdInput').value = savedClientId;
        updateDriveStatusUI();
        document.getElementById('driveModal').classList.remove('hidden');
        loadGoogleIdentityScript();   // préchargé ici pour que le clic « Connecter » reste un geste utilisateur direct
        if (googleAccessToken) listDriveMarkdownFiles();
    }

    function closeDriveModal() {
        document.getElementById('driveModal').classList.add('hidden');
    }

    function toggleDriveHelp() {
        document.getElementById('driveHelpBox').classList.toggle('hidden');
    }

    let gsiPromise = null;
    function loadGoogleIdentityScript() {
        if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve(true);
        if (gsiPromise) return gsiPromise;
        gsiPromise = new Promise(resolve => {
            const el = document.createElement('script');
            el.src = 'https://accounts.google.com/gsi/client';
            el.async = true;
            el.onload = () => resolve(true);
            el.onerror = () => { gsiPromise = null; resolve(false); };
            document.head.appendChild(el);
        });
        return gsiPromise;
    }

    function connectGoogleDrive() {
        const clientId = document.getElementById('googleClientIdInput').value.trim();
        if (!clientId) {
            showToast("⚠️ Renseignez votre Client ID OAuth 2.0 Google.");
            return;
        }
        localStorage.setItem('hj_google_client_id', clientId);

        if (typeof google === 'undefined' || !google.accounts || !google.accounts.oauth2) {
            showToast("Le script Google Identity Services n'a pas encore fini de charger ou vous êtes hors-ligne. Vérifiez votre connexion Internet.", 6500);
            return;
        }

        googleTokenClient = google.accounts.oauth2.initTokenClient({
            client_id: clientId,
            scope: 'https://www.googleapis.com/auth/drive.file',
            callback: (tokenResponse) => {
                if (tokenResponse && tokenResponse.access_token) {
                    googleAccessToken = tokenResponse.access_token;
                    updateDriveStatusUI();
                    showToast("✅ Connecté à Google Drive !");
                    listDriveMarkdownFiles();
                }
            }
        });
        googleTokenClient.requestAccessToken({ prompt: 'consent' });
    }

    async function saveMarkdownToDrive(forceNewCopy = false) {
        if (!googleAccessToken) {
            showToast("Connectez d'abord Google Drive.");
            return;
        }

        const mdContent = buildMarkdownContent();
        const fileName = `${appState.title.toLowerCase().replace(/\s+/g, '_')}_bible_et_prompts.md`;
        const isUpdate = Boolean(activeDriveFileId && !forceNewCopy);

        showToast(isUpdate ? "☁️ Mise à jour du .md sur Drive..." : "☁️ Création du .md sur Drive...");

        try {
            const metadata = {
                name: fileName,
                mimeType: 'text/markdown'
            };

            const boundary = '-------314159265358979323846';
            const delimiter = "\r\n--" + boundary + "\r\n";
            const closeDelim = "\r\n--" + boundary + "--";

            const multipartBody =
                delimiter +
                'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
                JSON.stringify(metadata) +
                delimiter +
                'Content-Type: text/markdown; charset=UTF-8\r\n\r\n' +
                mdContent +
                closeDelim;

            const endpoint = isUpdate
                ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(activeDriveFileId)}?uploadType=multipart`
                : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';

            const res = await fetch(endpoint, {
                method: isUpdate ? 'PATCH' : 'POST',
                headers: {
                    'Authorization': `Bearer ${googleAccessToken}`,
                    'Content-Type': `multipart/related; boundary="${boundary}"`
                },
                body: multipartBody
            });

            if (!res.ok) throw new Error("Erreur API Google Drive");
            const data = await res.json();

            activeDriveFileId = data.id;
            activeDriveFileName = data.name || fileName;
            localStorage.setItem('hj_active_drive_file_id', activeDriveFileId);
            localStorage.setItem('hj_active_drive_file_name', activeDriveFileName);
            updateDriveStatusUI();
            listDriveMarkdownFiles();
            showToast(`✅ Sauvegardé sur Drive : ${activeDriveFileName}`);
        } catch (err) {
            console.error(err);
            showToast("Erreur lors de la sauvegarde sur Google Drive. Le jeton a peut-être expiré : reconnectez Drive.", 6500);
        }
    }

    async function listDriveMarkdownFiles() {
        if (!googleAccessToken) return;
        const listDiv = document.getElementById('driveFilesList');
        listDiv.innerHTML = `<p style="color:var(--text-muted); font-size:0.84rem;">Chargement des fichiers .md...</p>`;

        try {
            const q = encodeURIComponent("trashed = false and (mimeType = 'text/markdown' or name contains '.md')");
            const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc&pageSize=25`, {
                headers: { 'Authorization': `Bearer ${googleAccessToken}` }
            });
            if (!res.ok) throw new Error("Erreur liste Drive");
            const data = await res.json();
            const files = data.files || [];

            if (files.length === 0) {
                listDiv.innerHTML = `<p style="color:var(--text-muted); font-size:0.84rem;">Aucun fichier .md créé par l'application sur Drive pour le moment.</p>`;
                return;
            }

            listDiv.innerHTML = files.map(f => {
                const isLinked = f.id === activeDriveFileId;
                const dateStr = new Date(f.modifiedTime).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
                return `
                <div style="display:flex; justify-content:space-between; align-items:center; background:var(--bg-dark); border:1px solid ${isLinked ? '#34d399' : 'var(--border)'}; padding:8px 12px; border-radius:6px; margin-bottom:6px;">
                    <div>
                        <strong style="font-size:0.88rem; color:var(--text-main);">📝 ${escapeHtml(f.name)}</strong>
                        <div style="font-size:0.74rem; color:var(--text-muted);">Modifié le ${dateStr} ${isLinked ? '• (Lié)' : ''}</div>
                    </div>
                    <button class="btn-mini" style="border-color:#34d399; color:#34d399;" onclick="openMarkdownFromDrive(${jsArg(f.id)}, ${jsArg(f.name)})">⬇️ Ouvrir</button>
                </div>`;
            }).join('');
        } catch (err) {
            listDiv.innerHTML = `<p style="color:var(--danger); font-size:0.84rem;">Impossible de lister les fichiers Drive.</p>`;
        }
    }

    async function openMarkdownFromDrive(fileId, fileName) {
        if (!googleAccessToken) return;
        showToast("⬇️ Téléchargement depuis Google Drive...");
        try {
            const res = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`, {
                headers: { 'Authorization': `Bearer ${googleAccessToken}` }
            });
            if (!res.ok) throw new Error("Erreur téléchargement Drive");
            const mdText = await res.text();
            const parsedState = parseMarkdownToState(mdText, fileName);

            activeDriveFileId = fileId;
            activeDriveFileName = fileName;
            localStorage.setItem('hj_active_drive_file_id', activeDriveFileId);
            localStorage.setItem('hj_active_drive_file_name', activeDriveFileName);

            applyImportedState(parsedState);
            updateDriveStatusUI();
            closeDriveModal();
            showToast(`📝 Ouvert depuis Drive : ${fileName}`);
        } catch (err) {
            console.error(err);
            showToast("Impossible d'ouvrir ce fichier depuis Google Drive.", 6500);
        }
    }

