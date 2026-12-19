// HappyScenar — characters/spstudio-guard.js : garantit SP-Studio comme base de tous les personnages après import (ex-04 §4)

    // V146 : Garantit que SP-Studio est la base de tous les personnages (y compris après import JSON / MD / ZIP)
    window.ensureSpStudioBaselineForAllCharacters = function (state, forceAll = false) {
        if (!state || !Array.isArray(state.characters)) return 0;
        const isRealUploadedPhoto = (src) => {
            if (typeof src !== 'string') return false;
            const s = src.trim();
            return s.length > 20 && !s.startsWith('data:image/svg+xml');
        };
        let updated = 0;
        state.characters.forEach((c, idx) => {
            if (!c || typeof c !== 'object') return;
            const hasExistingCfg = !!(c.spStudioConfig && typeof c.spStudioConfig === 'object');
            const cfg = hasExistingCfg
                ? { ...SP_DEFAULT_STATE, ...c.spStudioConfig }
                : inferSpStateFromCharacter(c, idx);
            c.spStudioConfig = cfg;

            const keepUploadedPhoto = !forceAll && isRealUploadedPhoto(c.image) && c.avatarSource === 'upload';
            if (forceAll || !isRealUploadedPhoto(c.image) || !keepUploadedPhoto) {
                // Conserver uniquement les vraies photos (PNG/JPG/URL) si forceAll=false
                if (!forceAll && isRealUploadedPhoto(c.image)) {
                    return;
                }
                c.image = buildSpStudioSVG(cfg);
                if (!c.avatarSource || forceAll) c.avatarSource = hasExistingCfg ? 'custom_sp' : 'archetype';
                updated++;
            }
        });
        return updated;
    };

    window.applySpStudioBaselineToEntireCast = function () {
        const count = ensureSpStudioBaselineForAllCharacters(appState, true);
        saveData();
        if (typeof renderCharactersSidebar === 'function') renderCharactersSidebar();
        if (typeof renderCharacterEditor === 'function') renderCharacterEditor();
        if (typeof renderScenes === 'function') renderScenes();
        if (typeof renderWsBinder === 'function') renderWsBinder();
        if (typeof renderMoodboard === 'function') renderMoodboard();
        showToast(`🎨 ${count} personnage(s) unifié(s) en avatars SP-Studio Pro !`);
    };

    function openSpStudioModal(loadActiveChar = true) {
        const char = appState.characters.find(c => c.id === appState.selectedCharId);
        if (loadActiveChar && char) {
            spState = inferSpStateFromCharacter(char);
            document.getElementById('spCharName').value = char.name || '';
            document.getElementById('spCharArchetype').value = char.archetype || 'Héros';
        } else {
            spState = { ...SP_DEFAULT_STATE };
            document.getElementById('spCharName').value = '';
            document.getElementById('spCharArchetype').value = 'Héros';
        }
        document.getElementById('spStudioModal').classList.remove('hidden');
        renderSpStudioUI();
    }

    function switchSpStudioToCharStudio() {
        const char = appState.characters.find(c => c.id === appState.selectedCharId);
        const curName = (document.getElementById('spCharName')?.value || '').trim();
        const curArch = document.getElementById('spCharArchetype')?.value || 'Héros';
        const curSp = { ...spState };
        const curImg = buildSpStudioSVG(curSp);
        closeSpStudioModal();
        document.getElementById('charStudioModal').classList.remove('hidden');
        if (char) hydrateCharStudioFromCharacter(char);
        if (curName) document.getElementById('csName').value = curName;
        setSelectValueOrCustom('csArchetype', curArch);
        applySpConfigToCharStudioDOM(curSp);
        csLinkedSpState = { ...curSp };
        csCurrentAvatarUrl = curImg;
        const img = document.getElementById('csAvatarPreviewImg');
        if (img) img.src = curImg;
        updateCharStudioPreview(false);
    }

    function closeSpStudioModal() {
        document.getElementById('spStudioModal').classList.add('hidden');
    }

    function setSpCategory(catId) {
        spActiveCategory = catId;
        renderSpStudioUI();
    }

    function setSpItem(catId, itemId) {
        spState[catId] = itemId;
        renderSpStudioUI();
    }

    function setSpColor(colorKey, hexVal) {
        spState[colorKey] = hexVal;
        renderSpStudioUI();
    }

    function randomizeSpStudio() {
        Object.keys(SP_ITEMS).forEach(catId => {
            const arr = SP_ITEMS[catId];
            spState[catId] = arr[Math.floor(Math.random() * arr.length)].id;
        });
        SP_CATEGORIES.forEach(c => {
            if (c.colorKey && c.swatches && c.swatches.length) {
                spState[c.colorKey] = c.swatches[Math.floor(Math.random() * c.swatches.length)];
            }
        });
        renderSpStudioUI();
        showToast("🎲 Personnage SP-Studio aléatoire généré !");
    }

    function resetSpStudio() {
        spState = { ...SP_DEFAULT_STATE };
        renderSpStudioUI();
        showToast("🔄 Calques réinitialisés.");
    }

    let spLastNonTransparentBg = 'sky';
    function toggleSpTransparentBg(isTransparent) {
        if (isTransparent) {
            if (spState.bg !== 'transparent') spLastNonTransparentBg = spState.bg;
            spState.bg = 'transparent';
        } else {
            spState.bg = spLastNonTransparentBg || 'sky';
        }
        renderSpStudioUI();
    }

    function renderSpStudioLive() {
        const img = document.getElementById('spLivePreviewImg');
        const frame = document.getElementById('spCanvasFrame');
        const chk = document.getElementById('spTransparentBgToggle');
        const isTrans = spState.bg === 'transparent';
        if (frame) frame.classList.toggle('sp-checkerboard', isTrans);
        if (chk) chk.checked = isTrans;
        if (img) img.src = buildSpStudioSVG(spState);
    }

    function renderSpStudioUI() {
        renderSpStudioLive();

        // 1. Category tabs
        const tabsEl = document.getElementById('spCategoryTabs');
        if (tabsEl) {
            tabsEl.innerHTML = SP_CATEGORIES.map(cat =>
                `<button type="button" class="sp-cat-tab ${spActiveCategory === cat.id ? 'active' : ''}" onclick="setSpCategory('${cat.id}')">${cat.icon} ${cat.label}</button>`
            ).join('');
        }

        // 2. Thumbnail grid for active category
        const gridEl = document.getElementById('spItemsGrid');
        const items = SP_ITEMS[spActiveCategory] || [];
        if (gridEl) {
            gridEl.innerHTML = items.map(item => {
                const previewState = { ...spState, [spActiveCategory]: item.id };
                const thumbSrc = buildSpStudioSVG(previewState);
                const isSel = spState[spActiveCategory] === item.id;
                const isTransTile = (spActiveCategory === 'bg' && item.id === 'transparent') || (spActiveCategory !== 'bg' && spState.bg === 'transparent');
                return `<button type="button" class="sp-item-tile ${isSel ? 'selected' : ''}" onclick="setSpItem('${spActiveCategory}', '${item.id}')">
                    <img src="${thumbSrc}" alt="${item.label}" class="${isTransTile ? 'sp-checkerboard' : ''}">
                    <span>${item.label}</span>
                </button>`;
            }).join('');
        }

        // 3. Color palette bar for active category
        const colorBar = document.getElementById('spColorBar');
        const activeCatObj = SP_CATEGORIES.find(c => c.id === spActiveCategory);
        if (colorBar) {
            if (!activeCatObj || !activeCatObj.colorKey) {
                colorBar.innerHTML = `<span style="font-size:0.78rem; color:var(--text-muted);">🎨 Sélectionnez un onglet colorisable (Peau, Cheveux, Chapeau, Tenue, Décor...) pour ajuster sa couleur.</span>`;
            } else {
                const curHex = spState[activeCatObj.colorKey] || '#d4af37';
                const swatchesHtml = (activeCatObj.swatches || []).map(hex =>
                    `<button type="button" class="sp-color-swatch ${curHex.toLowerCase() === hex.toLowerCase() ? 'active' : ''}" style="background:${hex};" title="${hex}" onclick="setSpColor('${activeCatObj.colorKey}', '${hex}')"></button>`
                ).join('');
                colorBar.innerHTML = `
                    <div style="font-size:0.78rem; font-weight:600; color:var(--accent);">🎨 ${activeCatObj.colorLabel} :</div>
                    <div class="sp-color-row">
                        ${swatchesHtml}
                        <input type="color" class="sp-color-picker-input" value="${curHex}" title="Couleur personnalisée" onchange="setSpColor('${activeCatObj.colorKey}', this.value)">
                    </div>
                `;
            }
        }
    }

    function buildSpDescriptionAndPrompts(name, archetype) {
        const findLabel = (cat, id) => ((SP_ITEMS[cat] || []).find(i => i.id === id) || {}).label || id;
        const parts = [
            `Silhouette ${findLabel('body', spState.body).toLowerCase()}`,
            `yeux ${findLabel('eyes', spState.eyes).toLowerCase()}`,
            spState.eyebrows && spState.eyebrows !== 'natural' ? `sourcils ${findLabel('eyebrows', spState.eyebrows).toLowerCase()}` : null,
            `expression ${findLabel('mouth', spState.mouth).toLowerCase()}`,
            spState.hair !== 'none' ? `cheveux ${findLabel('hair', spState.hair).toLowerCase()}` : 'crâne rasé',
            spState.facial !== 'none' ? findLabel('facial', spState.facial).toLowerCase() : null,
            spState.glasses !== 'none' ? `lunettes/masque : ${findLabel('glasses', spState.glasses).toLowerCase()}` : null,
            spState.hat !== 'none' ? `coiffe : ${findLabel('hat', spState.hat).toLowerCase()}` : null,
            `tenue : ${findLabel('outfit', spState.outfit).toLowerCase()}`,
            spState.neck && spState.neck !== 'none' ? `accessoire cou : ${findLabel('neck', spState.neck).toLowerCase()}` : null,
            spState.prop !== 'none' ? `objet : ${findLabel('prop', spState.prop).toLowerCase()}` : null,
            spState.aura && spState.aura !== 'none' ? `ambiance : ${findLabel('aura', spState.aura).toLowerCase()}` : null
        ].filter(Boolean);

        const appearanceFr = parts.join(', ') + '.';
        const lang = getPromptLang();
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const rawStyle = appState.aiStyle || genreProfile.aiStyle;
        const imgPrompt = lang === 'fr'
            ? `[${genreProfile.label}] Portrait stylisé de personnage de ${name} (${archetype}) : ${appearanceFr} ${translatePromptTextOffline(rawStyle, 'fr')}`
            : `[${genreProfile.label}] Stylized character portrait of ${name} (${archetype}): ${appearanceFr} ${rawStyle}`;
        const vidPrompt = lang === 'fr'
            ? `[Google Vids / ${genreProfile.label}] Animation de personnage de ${name} (${appearanceFr}), mouvements expressifs subtils, 24 ips, 16:9.`
            : `[Google Vids / ${genreProfile.label}] Character animation of ${name} (${appearanceFr}), expressive subtle movement, 24fps, 16:9.`;
        return { appearanceFr, imgPrompt, vidPrompt };
    }

    function applySpStudioToCurrent() {
        const char = appState.characters.find(c => c.id === appState.selectedCharId);
        if (!char) {
            createCharFromSpStudio();
            return;
        }
        const nameInput = (document.getElementById('spCharName')?.value || '').trim();
        const archInput = document.getElementById('spCharArchetype')?.value || char.archetype;
        if (nameInput) char.name = nameInput;
        char.archetype = archInput;
        // SP-Studio met à jour l'image, ses calques ET corrèle uniquement les listes physiques de Studio Avatar (psychologie préservée)
        char.image = buildSpStudioSVG(spState);
        char.spStudioConfig = { ...spState };
        csLinkedSpState = { ...spState };
        csCurrentAvatarUrl = char.image;
        applySpConfigToCharStudioDOM(spState);
        const domSnap = captureCharStudioConfigFromDOM();
        const prevCfg = char.charStudioConfig || {};
        const mergedCfg = { ...prevCfg, name: char.name, csArchetype: char.archetype };
        CS_PHYSICAL_SYNC_IDS.forEach(k => { if (domSnap[k]) mergedCfg[k] = domSnap[k]; });
        char.charStudioConfig = mergedCfg;

        if (document.getElementById('spSyncPrompts')?.checked) {
            const gen = buildSpDescriptionAndPrompts(char.name, char.archetype);
            char.appearance = gen.appearanceFr;
            char.imagePrompt = gen.imgPrompt;
            char.videoPrompt = gen.vidPrompt;
        }

        saveData();
        switchView('characters');
        setCharacterSubView('sheet');
        renderCharactersSidebar();
        renderCharacterEditor();
        closeSpStudioModal();
        showToast(`🎨 Avatar SP-Studio appliqué à « ${char.name} » !`);
    }

    function createCharFromSpStudio() {
        const archInput = document.getElementById('spCharArchetype')?.value || 'Héros';
        const nameInput = (document.getElementById('spCharName')?.value || '').trim() || `Nouveau ${archInput}`;
        const gen = buildSpDescriptionAndPrompts(nameInput, archInput);

        const newChar = {
            id: createUID(),
            name: nameInput,
            archetype: archInput,
            image: buildSpStudioSVG(spState),
            spStudioConfig: { ...spState },
            appearance: gen.appearanceFr,
            imagePrompt: gen.imgPrompt,
            videoPrompt: gen.vidPrompt,
            wound: "", lie: "", want: "", need: "",
            arcStart: "", arcEnd: "", q_arch_1: "", q_arch_2: ""
        };
        appState.characters.push(newChar);
        appState.selectedCharId = newChar.id;
        saveData();
        switchView('characters');
        setCharacterSubView('sheet');
        renderCharactersSidebar();
        renderCharacterEditor();
        closeSpStudioModal();
        showToast(`🎨 Personnage « ${newChar.name} » créé avec SP-Studio !`);
    }

    function downloadSpStudioPNG() {
        const src = buildSpStudioSVG(spState);
        const isTrans = spState.bg === 'transparent';
        const img = new Image();
        img.onload = function() {
            const c = document.createElement('canvas');
            c.width = 512; c.height = 512;
            const ctx = c.getContext('2d');
            ctx.clearRect(0, 0, 512, 512);
            ctx.drawImage(img, 0, 0, 512, 512);
            const a = document.createElement('a');
            a.href = c.toDataURL('image/png');
            const suffix = isTrans ? '_sprite_transparent' : '';
            a.download = `sp_avatar_${sanitizeFileSlug(document.getElementById('spCharName')?.value || 'personnage')}${suffix}.png`;
            a.click();
            showToast(isTrans ? "⬇️ Sprite PNG transparent téléchargé (512×512) !" : "⬇️ Avatar SP-Studio téléchargé en PNG (512×512) !");
        };
        img.src = src;
    }


