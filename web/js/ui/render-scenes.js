// HappyScenar — ui/render-scenes.js : rendu des scènes du Séquencier (vue 1)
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
