// HappyScenar — characters/examples-library.js : bibliothèque des 40 exemples illustrés & synchronisés (ex-04 §6)
    // =========================================================================
    // V38 / V39 : BIBLIOTHÈQUE DES 40 EXEMPLES ILLUSTRÉS & SYNCHRONISÉS
    // =========================================================================
    let activeArchExampleTab = "Héros";

    function openArchetypeExamplesModal(archetypeName = null) {
        if (archetypeName && ARCHETYPE_EXAMPLES_DB[archetypeName]) {
            activeArchExampleTab = archetypeName;
        } else {
            const curChar = appState.characters.find(c => c.id === appState.selectedCharId);
            if (curChar && ARCHETYPE_EXAMPLES_DB[curChar.archetype]) {
                activeArchExampleTab = curChar.archetype;
            }
        }
        document.getElementById('archetypeExamplesModal').classList.remove('hidden');
        renderArchetypeExamplesModal();
    }

    function closeArchetypeExamplesModal() {
        document.getElementById('archetypeExamplesModal').classList.add('hidden');
    }

    function selectArchetypeExampleTab(arch) {
        activeArchExampleTab = arch;
        renderArchetypeExamplesModal();
    }

    function getExampleAvatarSVG(ex, archetypeName) {
        if (ex && ex.spStudioConfig && typeof buildSpStudioSVG === 'function') {
            return buildSpStudioSVG(ex.spStudioConfig);
        }
        return getArchetypeAvatarSVG(archetypeName);
    }

    function buildExampleCharacterObject(archetypeName, exampleIndex) {
        const data = ARCHETYPE_EXAMPLES_DB[archetypeName];
        if (!data || !data.examples[exampleIndex]) return null;
        const ex = data.examples[exampleIndex];
        const m = ex.studioMeta || {};
        const spCfg = { ...SP_DEFAULT_STATE, ...(ex.spStudioConfig || {}) };
        const avatarSvg = buildSpStudioSVG(spCfg);

        const lang = typeof getPromptLang === 'function' ? getPromptLang() : 'en';
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const appearanceText = `${ex.roleSummary} (Référence : ${ex.name} — ${ex.work}). Tempérament : ${m.trait || 'Marqué'}. Voix : ${m.voice || 'Expressive'}.`;
        const rawStyle = appState.aiStyle || genreProfile.aiStyle;
        const imgPrompt = lang === 'fr'
            ? `[${ex.genre}] Portrait cinématographique inspiré de ${ex.name} (${archetypeName}) : ${ex.roleSummary} ${translatePromptTextOffline(rawStyle, 'fr')}`
            : `[${ex.genre}] Cinematic character portrait inspired by ${ex.name} (${archetypeName}): ${ex.roleSummary} ${rawStyle}`;
        const vidPrompt = lang === 'fr'
            ? `[Google Vids / ${ex.genre}] Essai caméra de ${ex.name} (${archetypeName}) : ${ex.roleSummary} Scène clé : ${ex.keyScene}. Mouvement cinéma fluide 24 ips, 16:9.`
            : `[Google Vids / ${ex.genre}] Character screen test inspired by ${ex.name} (${archetypeName}): ${ex.roleSummary} Key moment: ${ex.keyScene}. Smooth 24fps cinematic motion, 16:9.`;

        // Préparer charStudioConfig synchronisé avec les listes déroulantes
        const charStudioCfg = {
            name: ex.name,
            csArchetype: archetypeName,
            csGender: m.gender || 'man',
            csAge: m.age || 'adult in their 30s',
            csOccupation: m.occupation || 'adventurer / traveler',
            csBuild: m.build || 'athletic build, upright confident posture',
            csTrait: m.trait || 'Déterminé mais tourmenté',
            csVoice: m.voice || 'Voix posée et grave',
            csWound: ex.wound || '',
            csMotivation: ex.roleSummary || '',
            csFear: m.fear || '',
            csDefense: m.defenseMechanism || '',
            csMoral: m.moralCode || '',
            csSecret: m.secret || '',
            csAttachment: m.attachmentStyle || '',
            csPsychProfile: m.psychProfile || ''
        };

        return {
            id: createUID(),
            name: ex.name,
            archetype: archetypeName,
            image: avatarSvg,
            spStudioConfig: spCfg,
            charStudioConfig: charStudioCfg,
            appearance: appearanceText,
            imagePrompt: imgPrompt,
            videoPrompt: vidPrompt,
            wound: ex.wound || '',
            lie: m.lie || '',
            want: ex.roleSummary || '',
            need: m.need || '',
            fear: m.fear || '',
            defenseMechanism: m.defenseMechanism || '',
            moralCode: m.moralCode || '',
            secret: m.secret || '',
            attachmentStyle: m.attachmentStyle || '',
            psychProfile: m.psychProfile || '',
            arcStart: ex.arc || '',
            arcEnd: '',
            q_arch_1: ex.keyScene || '',
            q_arch_2: ''
        };
    }

    function renderArchetypeExamplesModal() {
        const tabsEl = document.getElementById('archetypeExamplesTabs');
        const introEl = document.getElementById('archetypeExamplesIntro');
        const gridEl = document.getElementById('archetypeExamplesGrid');
        if (!tabsEl || !introEl || !gridEl) return;

        const archKeys = Object.keys(ARCHETYPE_EXAMPLES_DB);
        tabsEl.innerHTML = archKeys.map(arch =>
            `<button type="button" class="arch-ex-tab ${arch === activeArchExampleTab ? 'active' : ''}" onclick="selectArchetypeExampleTab('${arch.replace(/'/g, "\\'")}')">${arch} (5)</button>`
        ).join('');

        const data = ARCHETYPE_EXAMPLES_DB[activeArchExampleTab] || ARCHETYPE_EXAMPLES_DB["Héros"];
        introEl.innerHTML = `<strong>🎭 ${escapeHtml(activeArchExampleTab)} :</strong> ${escapeHtml(data.intro)}`;

        const safeArch = activeArchExampleTab.replace(/'/g, "\\'");
        gridEl.innerHTML = data.examples.map((ex, idx) => {
            const avatarSrc = getExampleAvatarSVG(ex, activeArchExampleTab);
            return `
            <div class="arch-ex-card">
                <div>
                    <div class="arch-ex-top-row">
                        <img src="${avatarSrc}" class="arch-ex-avatar" alt="${escapeHtml(ex.name)}" onclick="openLightbox(this.src)" title="Cliquer pour agrandir l'avatar">
                        <div style="flex:1; min-width:0;">
                            <div class="arch-ex-card-header">
                                <div>
                                    <div class="arch-ex-name">${idx + 1}. ${escapeHtml(ex.name)}</div>
                                    <div class="arch-ex-work">🎬 ${escapeHtml(ex.work)}</div>
                                </div>
                                <span class="arch-ex-genre-badge">${escapeHtml(ex.genre)}</span>
                            </div>
                            <div class="arch-ex-detail" style="margin-top:6px;">
                                <strong>Rôle :</strong> ${escapeHtml(ex.roleSummary)}
                            </div>
                        </div>
                    </div>
                    <div class="arch-ex-detail" style="margin-top:7px;">
                        <strong>Faille / Moteur :</strong> ${escapeHtml(ex.wound)}
                    </div>
                    <div class="arch-ex-detail" style="margin-top:4px;">
                        <strong>Arc / Fonction :</strong> ${escapeHtml(ex.arc)}
                    </div>
                </div>
                <div>
                    <div class="arch-ex-scene">✨ <strong>Scène culte :</strong> ${escapeHtml(ex.keyScene)}</div>
                    <div class="arch-ex-actions">
                        <button type="button" class="btn-mini" style="border-color:var(--accent); color:var(--accent);" onclick="createCharacterFromExample('${safeArch}', ${idx}, 'sheet')" title="Ajouter comme modèle et ouvrir la Fiche Détaillée">📋 Fiche</button>
                        <button type="button" class="btn-mini" style="border-color:#c4b5fd; color:#ddd6fe;" onclick="createCharacterFromExample('${safeArch}', ${idx}, 'charStudio')" title="Ajouter et ouvrir directement dans le Studio Personnage (Listes)">🧙 Listes</button>
                        <button type="button" class="btn-mini" style="border-color:var(--ai-cyan); color:#67e8f9;" onclick="createCharacterFromExample('${safeArch}', ${idx}, 'spStudio')" title="Ajouter et ouvrir directement dans le Créateur SP-Studio">🎨 SP-Studio</button>
                    </div>
                </div>
            </div>`;
        }).join('');
    }

    function createCharacterFromExample(archetypeName, exampleIndex, openTarget = 'sheet') {
        const newChar = buildExampleCharacterObject(archetypeName, exampleIndex);
        if (!newChar) return;

        appState.characters.push(newChar);
        appState.selectedCharId = newChar.id;
        saveData();
        closeArchetypeExamplesModal();
        switchView('characters');
        setCharacterSubView('sheet');
        renderCharactersSidebar();
        renderCharacterEditor();

        if (openTarget === 'charStudio') {
            closeSpStudioModal();
            openCharStudioModal(true);
            applySpConfigToCharStudioDOM(newChar.spStudioConfig);
            csAvatarMode = 'custom';
            csCurrentAvatarUrl = newChar.image;
            const img = document.getElementById('csAvatarPreviewImg');
            if (img) img.src = newChar.image;
            updateCharStudioPreview(false);
            showToast(`🧙 Modèle « ${newChar.name} » chargé dans Studio Création (Listes) !`);
        } else if (openTarget === 'spStudio') {
            closeCharStudioModal();
            openSpStudioModal(true);
            showToast(`🎨 Modèle « ${newChar.name} » chargé dans SP-Studio !`);
        } else {
            showToast(`📚 Modèle « ${newChar.name} » (${archetypeName}) ajouté avec son avatar et ses 10 critères psycho !`);
        }
    }


    // Avatar 40×40 d'une réplique : image du personnage, sinon rond avec son initiale (garde les répliques alignées)
    function speakerAvatarHtml(speakerName, charObj, cls) {
        if (charObj && safeImageSrc(charObj.image)) {
            return `<img src="${safeImageAttr(charObj.image)}" alt="${escapeHtml(charObj.name)}" class="${cls}">`;
        }
        const label = String((charObj && charObj.name) || speakerName || '').trim();
        if (!label) return '';
        const initial = Array.from(label)[0].toUpperCase();
        return `<span class="${cls} dlg-avatar-initial" aria-hidden="true">${escapeHtml(initial)}</span>`;
    }

    function adjustProjectTitleWidth() {
        const el = document.getElementById('projectTitle');
        if (!el) return;
        if (el.value && /[\r\n]/.test(el.value)) {
            el.value = el.value.replace(/[\r\n]+/g, ' ');
        }
        const val = el.value || el.placeholder || '';
        el.title = val;
        // Le titre occupe toute la largeur disponible et s'adapte en hauteur si très long
        el.style.width = '';
        if (el.tagName === 'TEXTAREA') {
            el.style.height = 'auto';
            el.style.height = Math.max(28, el.scrollHeight) + 'px';
        }
    }
    window.addEventListener('resize', adjustProjectTitleWidth);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(adjustProjectTitleWidth).catch(() => {});
    }

    // INITIALISATION
    document.getElementById('projectTitle').value = appState.title;
    adjustProjectTitleWidth();
    document.getElementById('projectGenre').value = appState.genre || "sf";
    const initGenreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
    document.getElementById('genreIcon').textContent = initGenreProfile.icon;
    applyGenreTheme(appState.genre || 'sf');

