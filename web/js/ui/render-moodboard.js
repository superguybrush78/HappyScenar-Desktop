// HappyScenar — ui/render-moodboard.js : rendu de la vue 3 Moodboard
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
