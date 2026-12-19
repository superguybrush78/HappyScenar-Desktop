// HappyScenar — ui/navigation.js : switchView, liste des étapes, coach dramaturgique, archétypes rapides et génération depuis brainstorm (vue 1)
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
