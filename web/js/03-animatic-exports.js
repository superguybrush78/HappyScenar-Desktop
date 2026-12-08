// HappyScenar — 03-animatic-exports.js : Roue SVG, Lecteur Animatique + Studio Voix V143, Carte Relations, Backups, Ren'Py, ZIP & Sas V20

    // =========================================================================
    // V14 : 1. ROUE INTERACTIVE DU VOYAGE DU HÉROS (SVG)
    // =========================================================================
    let isWheelVisible = true;
    function toggleHeroWheel() {
        if (typeof openCoachDrawer === 'function') openCoachDrawer('wheel');
    }

    function renderHeroWheel() {
        const svgContainer = document.getElementById('heroWheelSvgContainer');
        const previewContainer = document.getElementById('heroWheelStepPreview');
        if (!svgContainer || !previewContainer) return;

        const size = 340, cx = 170, cy = 170, radius = 128;
        let nodesSvg = '';
        let arcsSvg = `
            <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2" stroke-dasharray="4 4" />
            <line x1="25" y1="${cy}" x2="${size - 25}" y2="${cy}" stroke="rgba(255,255,255,0.18)" stroke-width="1.5" stroke-dasharray="6 4" />
            <text x="${cx}" y="22" fill="#9aa0a6" font-size="10" text-anchor="middle" letter-spacing="1">MONDE ORDINAIRE</text>
            <text x="${cx}" y="${size - 12}" fill="#9aa0a6" font-size="10" text-anchor="middle" letter-spacing="1">MONDE EXTRAORDINAIRE</text>
        `;

        HERO_STEPS.forEach((step, idx) => {
            // Position clock-wise starting near top-left (step 1 at -105 deg)
            const angleDeg = -105 + idx * 30;
            const rad = (angleDeg * Math.PI) / 180;
            const nx = cx + radius * Math.cos(rad);
            const ny = cy + radius * Math.sin(rad);

            const scenesCount = (appState.scenes[step.id] || []).length;
            const isSelected = appState.currentStepId === step.id;
            const actColor = step.act === 1 ? '#3b82f6' : (step.act === 2 ? '#ef4444' : '#10b981');
            const fillCol = isSelected ? 'var(--accent)' : (scenesCount > 0 ? actColor : '#1e2228');
            const textCol = isSelected ? '#121417' : '#ffffff';

            nodesSvg += `
            <g class="wheel-node" onclick="selectStep(${step.id})">
                <circle class="node-ring" cx="${nx}" cy="${ny}" r="${isSelected ? 19 : 15}" fill="${fillCol}" stroke="${isSelected ? '#ffffff' : actColor}" stroke-width="${isSelected ? 3 : 2}" />
                <text x="${nx}" y="${ny + 4}" fill="${textCol}" font-size="11" font-weight="bold" text-anchor="middle">${step.id}</text>
                ${scenesCount > 0 ? `<circle cx="${nx + 11}" cy="${ny - 11}" r="5.5" fill="#10b981" stroke="#121417" stroke-width="1.5" />` : ''}
            </g>`;
        });

        svgContainer.innerHTML = `
            <svg viewBox="0 0 ${size} ${size}" style="width:100%; max-width:330px;">
                ${arcsSvg}
                <circle cx="${cx}" cy="${cy}" r="48" fill="rgba(255,255,255,0.03)" stroke="var(--border)" />
                <text x="${cx}" y="${cy - 4}" fill="var(--accent)" font-size="11" font-weight="bold" text-anchor="middle">VOYAGE</text>
                <text x="${cx}" y="${cy + 11}" fill="var(--text-muted)" font-size="10" text-anchor="middle">DU HÉROS</text>
                ${nodesSvg}
            </svg>
        `;

        const activeStep = HERO_STEPS.find(s => s.id === appState.currentStepId) || HERO_STEPS[0];
        const stepScenes = appState.scenes[activeStep.id] || [];
        const totalAllScenes = Object.values(appState.scenes || {}).reduce((acc, arr) => acc + arr.length, 0);
        const completedSteps = HERO_STEPS.filter(s => (appState.scenes[s.id] || []).length > 0).length;

        const thumbsHtml = stepScenes.filter(s => s.image).map(s =>
            `<img src="${safeImageAttr(s.image)}" onclick="openLightbox(this.src)" style="width:92px; height:56px; object-fit:cover; border-radius:4px; border:1px solid var(--accent); cursor:zoom-in;" title="${escapeHtml(s.heading)}">`
        ).join('');

        previewContainer.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; flex-wrap:wrap; gap:8px;">
                <span style="font-size:0.82rem; color:var(--accent); font-weight:bold;">🧭 Progression globale : ${completedSteps}/12 étapes illustrées (${totalAllScenes} scène${totalAllScenes > 1 ? 's' : ''})</span>
                <div style="display:flex; gap:6px;">
                    <button class="btn-mini" onclick="selectStep(${activeStep.id > 1 ? activeStep.id - 1 : 12})">◀ Étape préc.</button>
                    <button class="btn-mini" onclick="selectStep(${activeStep.id < 12 ? activeStep.id + 1 : 1})">Étape suiv. ▶</button>
                </div>
            </div>
            <div style="background:var(--bg-dark); border:1px solid var(--border); border-radius:8px; padding:12px;">
                <div style="font-size:0.95rem; font-weight:bold; color:var(--text-main); margin-bottom:4px;">${activeStep.title} <span style="font-size:0.78rem; color:var(--text-muted);">(${activeStep.target})</span></div>
                <p style="font-size:0.83rem; color:var(--text-muted); margin-bottom:10px;">${activeStep.desc}</p>
                ${thumbsHtml ? `<div style="display:flex; gap:8px; flex-wrap:wrap;">${thumbsHtml}</div>` : `<div style="font-size:0.78rem; color:var(--text-muted); font-style:italic;">Aucun visuel storyboard sur cette étape pour le moment.</div>`}
            </div>
        `;
    }

    // =========================================================================
    // V14 : 2. LECTEUR D'ANIMATIQUE PLEIN ÉCRAN (DIAPORAMA CINÉMA 16:9)
    // =========================================================================
    let animaticSlides = [];
    let animaticIndex = 0;
    let animaticTimer = null;
    let isAnimaticPlaying = true;

    function openAnimaticPlayer() {
        animaticSlides = [];
        HERO_STEPS.forEach(step => {
            (appState.scenes[step.id] || []).forEach(scene => {
                animaticSlides.push({
                    stepTitle: step.title,
                    heading: scene.heading,
                    synopsis: scene.synopsis || "",
                    dialogue: scene.dialogue || "",
                    soundAmbience: scene.soundAmbience || "",
                    music: scene.music ? { ...scene.music } : null,
                    videoClip: scene.videoClip || "",
                    voiceAudio: scene.voiceAudio || "",
                    sceneId: scene.id,
                    conflict: scene.conflict || "",
                    image: (typeof getSceneEffectiveImage === "function" ? getSceneEffectiveImage(scene) : (scene.image || "")),
                    chars: (scene.characterIds || [])
                        .map(id => appState.characters.find(c => c.id === id))
                        .filter(Boolean)
                        .map(c => c.name)
                });
            });
        });

        if (animaticSlides.length === 0) {
            showToast("Créez au moins une scène pour lancer l'animatique !");
            return;
        }

        animaticIndex = 0;
        isAnimaticPlaying = true;
        document.getElementById('animaticPlayPauseBtn').textContent = '⏸️ Pause';
        document.getElementById('animaticMovieTitle').textContent = appState.title;
        document.getElementById('animaticOverlay').classList.remove('hidden');
        updateAnimaticVoiceBtnUI();
        renderAnimaticSlide();
    }

    const HJ_ANIM_VOICE_PREFS_KEY = 'hj_animatic_voice_prefs_v143';
    function loadAnimaticVoicePrefs() {
        try {
            const raw = localStorage.getItem(HJ_ANIM_VOICE_PREFS_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) { return {}; }
    }
    function saveAnimaticVoicePrefs() {
        try {
            localStorage.setItem(HJ_ANIM_VOICE_PREFS_KEY, JSON.stringify({
                singleVoice: !!animaticSingleVoiceMode,
                narrator: !!animaticNarratorEnabled,
                rateScale: Number(animaticVoiceRateScale) || 1.0,
                prosody: !!animaticVoiceProsody
            }));
        } catch (e) {}
    }
    const _initAvPrefs = loadAnimaticVoicePrefs();

    let animaticShowText = true;
    let animaticVoiceEnabled = true;
    let animaticSingleVoiceMode = (typeof _initAvPrefs.singleVoice === 'boolean') ? _initAvPrefs.singleVoice : false; // V143 : Multi-voix HD par défaut avec secours auto garanti
    let animaticNarratorEnabled = !!_initAvPrefs.narrator;
    let animaticVoiceRateScale = (typeof _initAvPrefs.rateScale === 'number' && _initAvPrefs.rateScale >= 0.75 && _initAvPrefs.rateScale <= 1.35) ? _initAvPrefs.rateScale : 1.0;
    let animaticVoiceProsody = (typeof _initAvPrefs.prosody === 'boolean') ? _initAvPrefs.prosody : true;
    let animaticAfterSpeechTimer = null;

    function updateAnimaticSpeakerLive(label, voiceName) {
        const el = document.getElementById('animaticSpeakerLive');
        if (!el) return;
        if (!label) {
            el.classList.add('hidden');
            el.innerHTML = '';
            return;
        }
        const vTag = voiceName ? ` <span style="opacity:0.72; font-weight:500;">• ${escapeHtml(voiceName)}</span>` : '';
        el.innerHTML = `<span class="animatic-eq-bars" aria-hidden="true"><span></span><span></span><span></span></span><span>${escapeHtml(label)}${vTag}</span>`;
        el.classList.remove('hidden');
    }

    function setAnimaticVoiceMode(singleMode, silent = false) {
        animaticSingleVoiceMode = !!singleMode;
        saveAnimaticVoicePrefs();
        updateAnimaticVoiceBtnUI();
        const panel = document.getElementById('animaticVoiceStudioPanel');
        if (panel && !panel.classList.contains('hidden')) renderAnimaticVoiceStudio();
        if (!silent) {
            showToast(animaticSingleVoiceMode
                ? "🔒 Mode Voix unique : une voix FR fiable modulée avec des hauteurs naturelles."
                : "🎙️ Mode Multi-voix HD : voix distinctes sélectionnées automatiquement par genre et personnage.");
        }
        if (animaticVoiceEnabled && isAnimaticOpen()) {
            const slide = animaticSlides[animaticIndex];
            if (slide) playAnimaticSlideDialogue(slide);
        }
    }

    function toggleAnimaticVoiceMode() {
        setAnimaticVoiceMode(!animaticSingleVoiceMode, false);
    }

    function toggleAnimaticNarrator(forceVal) {
        animaticNarratorEnabled = (typeof forceVal === 'boolean') ? forceVal : !animaticNarratorEnabled;
        saveAnimaticVoicePrefs();
        updateAnimaticVoiceBtnUI();
        const panel = document.getElementById('animaticVoiceStudioPanel');
        if (panel && !panel.classList.contains('hidden')) renderAnimaticVoiceStudio();
        showToast(animaticNarratorEnabled
            ? "📖 Narrateur activé : les descriptions d'action sont lues avant les dialogues."
            : "📖 Narrateur désactivé : seuls les dialogues sont lus.");
        if (animaticVoiceEnabled && isAnimaticOpen()) {
            const slide = animaticSlides[animaticIndex];
            if (slide) playAnimaticSlideDialogue(slide);
        }
    }

    function setAnimaticVoiceRateScale(val) {
        const n = Math.max(0.8, Math.min(1.3, parseFloat(val) || 1.0));
        animaticVoiceRateScale = n;
        saveAnimaticVoicePrefs();
        const lbl = document.getElementById('avsGlobalRateVal');
        if (lbl) lbl.textContent = `${n.toFixed(2)}×`;
    }

    function toggleAnimaticVoiceProsody(forceVal) {
        animaticVoiceProsody = (typeof forceVal === 'boolean') ? forceVal : !animaticVoiceProsody;
        saveAnimaticVoicePrefs();
        const panel = document.getElementById('animaticVoiceStudioPanel');
        if (panel && !panel.classList.contains('hidden')) renderAnimaticVoiceStudio();
    }

    function toggleAnimaticVoiceStudio(forceOpen) {
        const panel = document.getElementById('animaticVoiceStudioPanel');
        const ov = document.getElementById('animaticOverlay');
        if (!panel) return;
        const willOpen = (typeof forceOpen === 'boolean') ? forceOpen : panel.classList.contains('hidden');
        panel.classList.toggle('hidden', !willOpen);
        if (ov) ov.classList.toggle('avs-open', willOpen);
        const btn = document.getElementById('animaticVoiceStudioBtn');
        if (btn) btn.classList.toggle('active', willOpen);
        if (willOpen) renderAnimaticVoiceStudio();
    }

    function resetAllCharactersAutoVoices() {
        (appState.characters || []).forEach(c => {
            if (c && c.ttsVoice) delete c.ttsVoice;
            if (c && typeof c.ttsPitch !== 'undefined') delete c.ttsPitch;
            if (c && typeof c.ttsRate !== 'undefined') delete c.ttsRate;
        });
        if (typeof hjBrokenVoices !== 'undefined') hjBrokenVoices.clear();
        saveData();
        renderAnimaticVoiceStudio();
        showToast("🔄 Casting vocal réinitialisé sur les meilleures voix HD automatiques !");
        if (animaticVoiceEnabled && isAnimaticOpen()) {
            const slide = animaticSlides[animaticIndex];
            if (slide) playAnimaticSlideDialogue(slide);
        }
    }

    function testAnimaticCharacterVoice(charId) {
        if (!ttsAvailable()) { showToast("⚠️ Synthèse vocale non disponible."); return; }
        const c = (appState.characters || []).find(ch => ch.id === charId);
        if (!c) return;
        // Chercher une vraie réplique du personnage dans la scène active, sinon phrase de démo expressive
        let sample = `Bonjour, je suis ${c.name || 'ce personnage'}. Voici ma voix dans l'animatique !`;
        const slide = animaticSlides[animaticIndex];
        if (slide && slide.dialogue && typeof parseDialogueText === 'function') {
            const match = parseDialogueText(slide.dialogue).find(l => l.mode !== 'stage' && l.speaker && c.name && l.speaker.toLowerCase().includes(c.name.split(' ')[0].toLowerCase()));
            if (match && match.text) sample = match.text;
        }
        const params = getVoiceParamsForSpeaker(c.name);
        updateAnimaticSpeakerLive(`Test : ${c.name}`, params.voice ? params.voice.name : '');
        startSpeech('test', null, runId => {
            speakUtteranceChain([sample], c.name, 'normal', runId, () => {
                if (runId === hjSpeechRunId) {
                    stopDialogueSpeech();
                    updateAnimaticSpeakerLive('', '');
                }
            });
        });
    }

    function renderAnimaticVoiceStudio() {
        const body = document.getElementById('animaticVoiceStudioBody');
        if (!body) return;
        const frVoices = (typeof getFrenchTTSVoices === 'function') ? getFrenchTTSVoices() : [];
        const allVoices = (typeof refreshTTSVoices === 'function') ? refreshTTSVoices() : [];
        const listVoices = frVoices.length > 0 ? frVoices : allVoices;
        const hqCount = frVoices.filter(v => typeof isHighQualityFrenchVoice === 'function' && isHighQualityFrenchVoice(v)).length;
        const slide = animaticSlides[animaticIndex] || null;
        const sceneCharNames = new Set((slide && slide.chars ? slide.chars : []).map(n => String(n).toLowerCase()));
        const chars = (appState.characters || []).slice().sort((a, b) => {
            const aIn = sceneCharNames.has(String(a.name || '').toLowerCase()) ? 1 : 0;
            const bIn = sceneCharNames.has(String(b.name || '').toLowerCase()) ? 1 : 0;
            return bIn - aIn;
        });

        const buildOpts = (curURI, autoVoice) => {
            const autoLabel = autoVoice ? `Auto (${autoVoice.name}${typeof isHighQualityFrenchVoice === 'function' && isHighQualityFrenchVoice(autoVoice) ? ' ⭐' : ''})` : 'Auto (Système)';
            const isNov = v => typeof TTS_NOVELTY_HINTS !== 'undefined' && TTS_NOVELTY_HINTS.test(v.name || '');
            const naturalVoices = listVoices.filter(v => !isNov(v));
            const noveltyVoices = listVoices.filter(v => isNov(v));
            const fmtOpt = v => {
                const isHq = typeof isHighQualityFrenchVoice === 'function' && isHighQualityFrenchVoice(v);
                const tag = isHq ? '⭐ HD' : (v.localService ? 'Local' : 'Cloud');
                const sel = curURI && v.voiceURI === curURI ? 'selected' : '';
                return `<option value="${escapeHtml(v.voiceURI)}" ${sel}>${escapeHtml(v.name)} (${tag})</option>`;
            };
            const natHtml = naturalVoices.map(fmtOpt).join('');
            const novHtml = noveltyVoices.length ? `<optgroup label="Autres / Effets">${noveltyVoices.map(fmtOpt).join('')}</optgroup>` : '';
            return `<option value="" ${!curURI ? 'selected' : ''}>${escapeHtml(autoLabel)}</option>${natHtml}${novHtml}`;
        };

        const charsHtml = chars.length === 0
            ? `<div style="font-size:0.78rem; color:var(--text-muted);">Aucun personnage dans la Bible pour le moment.</div>`
            : chars.map(c => {
                const inScene = sceneCharNames.has(String(c.name || '').toLowerCase());
                const params = getVoiceParamsForSpeaker(c.name);
                const manualURI = (c.ttsVoice && c.ttsVoice.voiceURI) ? c.ttsVoice.voiceURI : '';
                return `
                <div class="avs-char-card ${inScene ? 'in-scene' : ''}">
                    <div class="avs-char-head">
                        <div>
                            <div class="avs-char-name">${escapeHtml(c.name)}${inScene ? ' <span style="font-size:0.66rem; color:var(--ui-accent-text); font-weight:600;">• En scène</span>' : ''}</div>
                            <div class="avs-char-meta">${escapeHtml(c.archetype || 'Personnage')}${c.voice ? ' — ' + escapeHtml(c.voice) : ''}</div>
                        </div>
                        <button type="button" class="btn-mini" onclick="testAnimaticCharacterVoice(${c.id})" title="Écouter cette voix">▶️ Tester</button>
                    </div>
                    <select onchange="updateCharacterTTSConfig(${c.id}, 'voiceURI', this.value); renderAnimaticVoiceStudio();">
                        ${buildOpts(manualURI, params.voice)}
                    </select>
                    <div class="avs-slider-row">
                        <span style="min-width:48px;">Timbre</span>
                        <input type="range" min="0.72" max="1.32" step="0.02" value="${params.pitch.toFixed(2)}" oninput="updateCharacterTTSConfig(${c.id}, 'pitch', parseFloat(this.value)); this.nextElementSibling.textContent=parseFloat(this.value).toFixed(2);">
                        <span style="min-width:30px; text-align:right;">${params.pitch.toFixed(2)}</span>
                    </div>
                    <div class="avs-slider-row">
                        <span style="min-width:48px;">Débit</span>
                        <input type="range" min="0.78" max="1.28" step="0.02" value="${params.rate.toFixed(2)}" oninput="updateCharacterTTSConfig(${c.id}, 'rate', parseFloat(this.value)); this.nextElementSibling.textContent=parseFloat(this.value).toFixed(2);">
                        <span style="min-width:30px; text-align:right;">${params.rate.toFixed(2)}</span>
                    </div>
                </div>`;
            }).join('');

        const hasEleven = typeof getElevenLabsKey === 'function' && !!getElevenLabsKey();
        const macTip = hqCount < 2
            ? `<div class="avs-tip">💡 <strong>Astuce voix ultra-naturelles sur Mac :</strong> ouvrez <em>Réglages Système › Accessibilité › Contenu énoncé › Voix du système › Français</em> et téléchargez <strong>Audrey (Premium/Améliorée)</strong> et <strong>Thomas (Premium/Améliorée)</strong>. Elles seront sélectionnées automatiquement ici.</div>`
            : `<div class="avs-tip">✅ <strong>${hqCount} voix FR haute qualité détectées</strong> et activées automatiquement pour votre casting.</div>`;

        body.innerHTML = `
            <div class="avs-section">
                <div class="avs-section-title"><span>Moteur vocal &amp; rythme</span><span>${frVoices.length} voix FR</span></div>
                <div class="avs-seg" role="group" aria-label="Mode de sélection vocale">
                    <button type="button" class="${!animaticSingleVoiceMode ? 'active' : ''}" onclick="setAnimaticVoiceMode(false)">🎙️ Multi-voix HD</button>
                    <button type="button" class="${animaticSingleVoiceMode ? 'active' : ''}" onclick="setAnimaticVoiceMode(true)">🔒 Voix unique</button>
                </div>
                <div class="avs-slider-row">
                    <span>Vitesse globale</span>
                    <input type="range" min="0.80" max="1.30" step="0.05" value="${animaticVoiceRateScale.toFixed(2)}" oninput="setAnimaticVoiceRateScale(this.value)">
                    <span id="avsGlobalRateVal" style="min-width:38px; text-align:right; color:var(--text-main); font-weight:600;">${animaticVoiceRateScale.toFixed(2)}×</span>
                </div>
                <label class="avs-toggle-row">
                    <span>📖 Lire les actions (Narrateur)</span>
                    <input type="checkbox" ${animaticNarratorEnabled ? 'checked' : ''} onchange="toggleAnimaticNarrator(this.checked)">
                </label>
                <label class="avs-toggle-row">
                    <span>🎭 Nuances, didascalies &amp; silences</span>
                    <input type="checkbox" ${animaticVoiceProsody ? 'checked' : ''} onchange="toggleAnimaticVoiceProsody(this.checked)">
                </label>
            </div>

            <div class="avs-section">
                <div class="avs-section-title">
                    <span>Casting des personnages</span>
                    <button type="button" class="btn-mini" onclick="resetAllCharactersAutoVoices()" title="Réattribuer automatiquement les meilleures voix HD">🔄 Auto</button>
                </div>
                ${charsHtml}
            </div>

            <div class="avs-section">
                <div class="avs-section-title"><span>Voix IA Cinéma (ElevenLabs)</span><span>${hasEleven ? '🟢 Connecté' : 'Optionnel'}</span></div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    ${slide ? `<button type="button" class="btn-mini" style="flex:1;" onclick="if(typeof runSceneElevenLabs==='function') runSceneElevenLabs(${slide.sceneId})">✨ Générer la scène active</button>` : ''}
                    <button type="button" class="btn-mini" onclick="if(typeof openApiModal==='function') openApiModal()">⚙️ Clé API</button>
                </div>
                ${macTip}
            </div>
        `;
    }

    function isAnimaticOpen() {
        const ov = document.getElementById('animaticOverlay');
        return ov && !ov.classList.contains('hidden');
    }

    function clearAnimaticTimers() {
        clearInterval(animaticTimer);
        animaticTimer = null;
        clearTimeout(animaticAfterSpeechTimer);
        animaticAfterSpeechTimer = null;
    }

    function updateAnimaticVoiceBtnUI() {
        const btn = document.getElementById('animaticVoiceToggleBtn');
        if (btn) btn.textContent = animaticVoiceEnabled ? '🗣️ Voix : ON' : '🔇 Voix : OFF';
        const modeBtn = document.getElementById('animaticVoiceModeBtn');
        if (modeBtn) modeBtn.textContent = animaticSingleVoiceMode ? '🔒 Voix unique' : '🎙️ Multi-voix HD';
        const narBtn = document.getElementById('animaticNarratorToggleBtn');
        if (narBtn) narBtn.textContent = animaticNarratorEnabled ? '📖 Narrateur : ON' : '📖 Narrateur : OFF';
    }

    function toggleAnimaticVoice() {
        animaticVoiceEnabled = !animaticVoiceEnabled;
        updateAnimaticVoiceBtnUI();
        if (!animaticVoiceEnabled) {
            stopAnimaticVoiceAudio();
            if (typeof stopDialogueSpeech === 'function') stopDialogueSpeech();
            setSceneMusicDucking(false);
            highlightAnimaticDialogueLine(-1);
            updateAnimaticSpeakerLive('', '');
            if (isAnimaticPlaying) restartAnimaticTimer();
        } else {
            const slide = animaticSlides[animaticIndex];
            if (slide) playAnimaticSlideDialogue(slide);
        }
    }

    function highlightAnimaticDialogueLine(idx) {
        document.querySelectorAll('.animatic-dlg-item').forEach(el => {
            el.classList.toggle('speaking', Number(el.dataset.dlgIdx) === idx);
        });
        if (idx >= 0) {
            const active = document.getElementById(`animDlgLine_${idx}`);
            if (active && active.scrollIntoView) {
                active.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }
    }

    let hjAnimaticVoiceAudioEl = null;
    function stopAnimaticVoiceAudio() {
        if (hjAnimaticVoiceAudioEl) {
            try { hjAnimaticVoiceAudioEl.pause(); hjAnimaticVoiceAudioEl.src = ''; } catch (e) {}
            hjAnimaticVoiceAudioEl = null;
        }
    }

    function closeAnimaticPlayer() {
        clearAnimaticTimers();
        isAnimaticPlaying = false;
        stopAnimaticVoiceAudio();
        const vid = document.getElementById('animaticVideoEl');
        if (vid) { try { vid.pause(); } catch (e) {} }
        if (typeof stopDialogueSpeech === 'function') stopDialogueSpeech();
        setSceneMusicDucking(false);
        stopSceneMusic(true);
        updateAnimaticSpeakerLive('', '');
        toggleAnimaticVoiceStudio(false);
        document.getElementById('animaticOverlay').classList.add('hidden');
    }

    function toggleAnimaticText() {
        animaticShowText = !animaticShowText;
        const btn = document.getElementById('animaticToggleTextBtn');
        if (btn) btn.textContent = animaticShowText ? '💬 Masquer texte' : '💬 Afficher texte';
        const frameEl = document.getElementById('animaticFrame');
        if (frameEl) {
            frameEl.classList.toggle('text-hidden', !animaticShowText);
            const sub = frameEl.querySelector('.animatic-subtitle-box');
            if (sub) sub.classList.toggle('hidden', !animaticShowText);
        }
    }

    function playAnimaticSlideDialogue(slide) {
        clearAnimaticTimers();
        stopAnimaticVoiceAudio();
        if (typeof stopDialogueSpeech === 'function' && hjSpeech && hjSpeech.kind === 'animatic') {
            stopDialogueSpeech();
        }
        setSceneMusicDucking(false);

        // Priorité 1 : Voix IA ElevenLabs (MP3/WAV importé ou généré sur la scène)
        const cleanVoiceUrl = (slide && slide.voiceAudio && typeof safeAudioSrc === 'function') ? safeAudioSrc(slide.voiceAudio) : '';
        if (animaticVoiceEnabled && cleanVoiceUrl) {
            setSceneMusicDucking(true);
            updateAnimaticSpeakerLive('Voix Studio IA', 'ElevenLabs');
            const audio = new Audio(cleanVoiceUrl);
            hjAnimaticVoiceAudioEl = audio;
            audio.onended = () => {
                if (hjAnimaticVoiceAudioEl !== audio) return;
                hjAnimaticVoiceAudioEl = null;
                setSceneMusicDucking(false);
                updateAnimaticSpeakerLive('', '');
                if (isAnimaticPlaying && isAnimaticOpen()) {
                    animaticAfterSpeechTimer = setTimeout(() => {
                        if (isAnimaticPlaying && isAnimaticOpen()) nextAnimaticSlide();
                    }, 1200);
                }
            };
            audio.onerror = () => {
                if (hjAnimaticVoiceAudioEl !== audio) return;
                hjAnimaticVoiceAudioEl = null;
                setSceneMusicDucking(false);
                updateAnimaticSpeakerLive('', '');
                if (isAnimaticPlaying) restartAnimaticTimer();
            };
            audio.play().catch(() => {
                setSceneMusicDucking(false);
                updateAnimaticSpeakerLive('', '');
                if (isAnimaticPlaying) restartAnimaticTimer();
            });
            return;
        }

        // Priorité 2 : Synthèse vocale améliorée (Multi-voix HD + Prosodie + Narrateur optionnel)
        const canSpeak = animaticVoiceEnabled && typeof ttsAvailable === 'function' && ttsAvailable() && slide;
        const parsedLines = (canSpeak && slide.dialogue) ? parseDialogueText(slide.dialogue) : [];
        const queueLines = [];
        if (canSpeak && animaticNarratorEnabled && slide.synopsis && slide.synopsis.trim()) {
            queueLines.push({ speaker: '__narrator__', mode: 'narrator', text: slide.synopsis.trim(), isNarrator: true });
        }
        parsedLines.forEach((dl, origIdx) => {
            queueLines.push({ ...dl, _origDlgIdx: origIdx });
        });
        const spokenLines = queueLines.filter(l => l.mode !== 'stage' && String(l.text || '').trim());

        if (spokenLines.length === 0) {
            updateAnimaticSpeakerLive('', '');
            const vidEl = document.getElementById('animaticVideoEl');
            if (vidEl && isAnimaticPlaying) {
                vidEl.onended = () => {
                    if (isAnimaticPlaying && isAnimaticOpen()) {
                        animaticAfterSpeechTimer = setTimeout(() => {
                            if (isAnimaticPlaying && isAnimaticOpen()) nextAnimaticSlide();
                        }, 800);
                    }
                };
                return;
            }
            if (isAnimaticPlaying) restartAnimaticTimer();
            return;
        }

        setSceneMusicDucking(true);
        startSpeech('animatic', slide.sceneId, runId => {
            enqueueDialogueQueue(queueLines, runId, {
                skipStage: true,
                onLine: (line) => {
                    if (runId !== hjSpeechRunId || !isAnimaticOpen()) return;
                    if (line.isNarrator) {
                        highlightAnimaticDialogueLine(-1);
                        const nv = getVoiceParamsForSpeaker('__narrator__').voice;
                        updateAnimaticSpeakerLive('📖 Narrateur', nv ? nv.name : '');
                    } else if (line.mode === 'stage') {
                        updateAnimaticSpeakerLive('⏸️ Silence…', '');
                    } else {
                        if (typeof line._origDlgIdx === 'number') highlightAnimaticDialogueLine(line._origDlgIdx);
                        const pv = getVoiceParamsForSpeaker(line.speaker || '').voice;
                        updateAnimaticSpeakerLive(line.speaker || 'Voix', pv ? pv.name : '');
                    }
                },
                onFinish: () => {
                    if (runId !== hjSpeechRunId) return;
                    stopDialogueSpeech(true);
                    setSceneMusicDucking(false);
                    highlightAnimaticDialogueLine(-1);
                    updateAnimaticSpeakerLive('', '');
                    if (isAnimaticPlaying && isAnimaticOpen()) {
                        animaticAfterSpeechTimer = setTimeout(() => {
                            if (isAnimaticPlaying && isAnimaticOpen()) nextAnimaticSlide();
                        }, 1200);
                    }
                }
            });
        });
    }

    function renderAnimaticSlide() {
        const slide = animaticSlides[animaticIndex];
        if (!slide) return;

        document.getElementById('animaticStepBadge').textContent = slide.stepTitle;
        document.getElementById('animaticCounter').textContent = `Plan ${animaticIndex + 1} / ${animaticSlides.length}`;
        const pct = ((animaticIndex + 1) / animaticSlides.length) * 100;
        document.getElementById('animaticProgressFill').style.width = `${pct}%`;

        const cleanClipUrl = (slide.videoClip && typeof safeVideoSrc === 'function') ? safeVideoSrc(slide.videoClip) : '';
        const hasVoiceOver = !!(animaticVoiceEnabled && (slide.voiceAudio || (slide.dialogue && slide.dialogue.trim())));
        const visualHtml = cleanClipUrl
            ? `<video id="animaticVideoEl" src="${escapeHtml(cleanClipUrl)}" autoplay playsinline controls ${hasVoiceOver ? 'muted loop' : ''}></video>`
            : (slide.image
                ? `<img src="${safeImageAttr(slide.image)}" alt="${escapeHtml(slide.heading)}">`
                : `<div class="animatic-placeholder-art">
                    <div style="font-size:2.4rem; margin-bottom:10px;">🎬</div>
                    <div style="font-size:1.1rem; font-weight:bold; color:var(--accent);">${escapeHtml(slide.heading)}</div>
                    <div style="font-size:0.85rem; margin-top:6px;">(Ajoutez un visuel Nano Banana ou un clip Google Vids MP4 sur cette scène)</div>
                   </div>`);

        const charsBadge = slide.chars.length > 0 ? `<div style="font-size:0.78rem; color:var(--accent); margin-bottom:4px;">🎭 ${slide.chars.map(escapeHtml).join(' • ')}</div>` : '';

        const actionHtml = slide.synopsis
            ? `<div>${escapeHtml(slide.synopsis)}</div>`
            : (!slide.dialogue ? `<div style="color:#94a3b8; font-style:italic;">(Pas de description d'action)</div>` : '');

        let dialogueHtml = '';
        if (slide.dialogue) {
            const parsed = typeof parseDialogueText === 'function' ? parseDialogueText(slide.dialogue) : [];
            if (parsed.length > 0) {
                dialogueHtml = `<div class="animatic-dialogue-line">${parsed.map((dl, idx) => {
                    if (dl.mode === 'stage') {
                        return `<div class="animatic-dlg-item is-stage" id="animDlgLine_${idx}" data-dlg-idx="${idx}">(${escapeHtml(dl.text)})</div>`;
                    }
                    const modeTag = dl.mode === 'vo' ? ' (V.O.)' : dl.mode === 'hc' ? ' (H.C.)' : dl.mode === 'whisper' ? ' (chuchoté)' : '';
                    const dirVal = dl.dir || dl.direction || '';
                    const dirTag = dirVal ? ` (${escapeHtml(dirVal)})` : '';
                    const charObj = (dl.speaker && typeof findCharacterBySpeakerName === 'function') ? findCharacterBySpeakerName(dl.speaker) : null;
                    const avatarHtml = dl.speaker ? speakerAvatarHtml(dl.speaker, charObj, 'animatic-dlg-avatar') : '';
                    const spk = dl.speaker ? `<strong style="color:var(--accent); font-style:normal;">${escapeHtml(dl.speaker)}${modeTag}${dirTag} :</strong> ` : '';
                    return `<div class="animatic-dlg-item" id="animDlgLine_${idx}" data-dlg-idx="${idx}">${avatarHtml}<div class="animatic-dlg-body">${spk}« ${escapeHtml(dl.text)} »</div></div>`;
                }).join('')}</div>`;
            } else {
                dialogueHtml = `<div class="animatic-dialogue-line">💬 ${escapeHtml(slide.dialogue).replace(/\n/g, '<br>')}</div>`;
            }
        }

        const soundHtml = slide.soundAmbience
            ? `<div class="animatic-sound-line">🎧 Ambiance / Son : ${escapeHtml(slide.soundAmbience)}</div>`
            : '';
        const musicLabel = getSceneMusicSummary(slide.music);
        const musicHtml = musicLabel
            ? `<div class="animatic-music-line">🎵 Musique : ${escapeHtml(musicLabel)}</div>`
            : '';
        const remoteBadges = [
            cleanClipUrl ? '<span class="ia-media-pill" style="border-color:#38bdf8; color:#7dd3fc;">🎬 Clip Vidéo MP4</span>' : '',
            slide.voiceAudio ? '<span class="ia-media-pill" style="border-color:#a855f7; color:#e9d5ff;">🎙️ Voix ElevenLabs</span>' : ''
        ].filter(Boolean).join(' ');
        const remoteBadgesHtml = remoteBadges ? `<div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:8px;">${remoteBadges}</div>` : '';

        const frameEl = document.getElementById('animaticFrame');
        frameEl.classList.toggle('text-hidden', !animaticShowText);
        frameEl.innerHTML = `
            <div class="animatic-visual-box">${visualHtml}</div>
            <div class="animatic-subtitle-box ${animaticShowText ? '' : 'hidden'}">
                <div style="font-size:0.78rem; text-transform:uppercase; letter-spacing:1px; color:#94a3b8; margin-bottom:2px;">${escapeHtml(slide.heading)}</div>
                ${charsBadge}
                ${actionHtml}
                ${dialogueHtml}
                ${soundHtml}
                ${musicHtml}
                ${remoteBadgesHtml}
            </div>
        `;
        syncAnimaticSlideMusic(slide);
        playAnimaticSlideDialogue(slide);
        const avsPanel = document.getElementById('animaticVoiceStudioPanel');
        if (avsPanel && !avsPanel.classList.contains('hidden')) renderAnimaticVoiceStudio();
    }

    function nextAnimaticSlide() {
        clearAnimaticTimers();
        stopAnimaticVoiceAudio();
        if (typeof stopDialogueSpeech === 'function') stopDialogueSpeech(false);
        animaticIndex = (animaticIndex + 1) % animaticSlides.length;
        renderAnimaticSlide();
    }

    function prevAnimaticSlide() {
        clearAnimaticTimers();
        stopAnimaticVoiceAudio();
        if (typeof stopDialogueSpeech === 'function') stopDialogueSpeech(false);
        animaticIndex = (animaticIndex - 1 + animaticSlides.length) % animaticSlides.length;
        renderAnimaticSlide();
    }

    function toggleAnimaticAutoplay() {
        isAnimaticPlaying = !isAnimaticPlaying;
        document.getElementById('animaticPlayPauseBtn').textContent = isAnimaticPlaying ? '⏸️ Pause' : '▶️ Lecture';
        const vid = document.getElementById('animaticVideoEl');
        if (isAnimaticPlaying) {
            if (vid) { try { vid.play(); } catch (e) {} }
            const slide = animaticSlides[animaticIndex];
            if (slide && animaticVoiceEnabled) playAnimaticSlideDialogue(slide);
            else restartAnimaticTimer();
        } else {
            clearAnimaticTimers();
            stopAnimaticVoiceAudio();
            if (vid) { try { vid.pause(); } catch (e) {} }
            if (typeof stopDialogueSpeech === 'function') stopDialogueSpeech();
            setSceneMusicDucking(false);
            highlightAnimaticDialogueLine(-1);
            updateAnimaticSpeakerLive('', '');
        }
    }

    function restartAnimaticTimer() {
        clearAnimaticTimers();
        if (!isAnimaticPlaying) return;
        // Si les voix sont en cours de lecture sur ce plan, on attend la fin du dialogue avant de changer de plan
        if (animaticVoiceEnabled && hjSpeech && hjSpeech.kind === 'animatic') return;
        const delay = parseInt(document.getElementById('animaticSpeedSelect').value, 10) || 6000;
        animaticTimer = setInterval(nextAnimaticSlide, delay);
    }

    // =========================================================================
    // V14 : 3. CARTE INTERACTIVE DES RELATIONS DES PERSONNAGES
    // =========================================================================
    let charSubView = 'sheet';
    function setCharacterSubView(mode) {
        charSubView = mode;
        document.getElementById('btnCharSheetMode').classList.toggle('active', mode === 'sheet');
        document.getElementById('btnCharMapMode').classList.toggle('active', mode === 'map');
        document.getElementById('characterEditorArea').classList.toggle('hidden', mode !== 'sheet');
        document.getElementById('characterRelationMapArea').classList.toggle('hidden', mode !== 'map');
        if (mode === 'map') renderCharacterRelationMap();
    }

    function renderCharacterRelationMap() {
        const container = document.getElementById('characterRelationMapArea');
        const chars = appState.characters || [];
        if (chars.length === 0) {
            container.innerHTML = `<p style="color:var(--text-muted);">Créez des personnages pour afficher la carte relationnelle.</p>`;
            return;
        }

        const hero = chars.find(c => c.archetype === "Héros") || chars[0];
        const others = chars.filter(c => c.id !== hero.id);

        const w = 760, h = 480, cx = w / 2, cy = h / 2, r = 175;
        const archColors = {
            "Héros": "#3b82f6",
            "Mentor": "#d4af37",
            "Ombre": "#ef4444",
            "Métamorphe": "#a855f7",
            "Gardien du Seuil": "#94a3b8",
            "Allié": "#10b981",
            "Messager": "#f59e0b",
            "Fripon": "#ec4899"
        };

        let linksSvg = '';
        let nodesSvg = '';
        let defsSvg = '<defs>';

        // ClipPath pour le Héros central
        defsSvg += `<clipPath id="clipHero"><circle cx="${cx}" cy="${cy}" r="36" /></clipPath>`;

        others.forEach((c, idx) => {
            const angle = (-90 + (360 / Math.max(others.length, 1)) * idx) * (Math.PI / 180);
            const nx = cx + r * Math.cos(angle);
            const ny = cy + r * Math.sin(angle);
            const col = archColors[c.archetype] || "#9aa0a6";

            // Compter les scènes partagées avec le Héros
            let sharedScenes = 0;
            HERO_STEPS.forEach(step => {
                (appState.scenes[step.id] || []).forEach(s => {
                    const ids = s.characterIds || [];
                    if (ids.includes(hero.id) && ids.includes(c.id)) sharedScenes++;
                });
            });

            defsSvg += `<clipPath id="clipChar_${c.id}"><circle cx="${nx}" cy="${ny}" r="26" /></clipPath>`;

            linksSvg += `
                <line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="${col}" stroke-width="${sharedScenes > 0 ? 3 : 1.5}" stroke-dasharray="${sharedScenes > 0 ? 'none' : '5 5'}" opacity="0.75" />
                <rect x="${(cx + nx)/2 - 36}" y="${(cy + ny)/2 - 10}" width="72" height="18" rx="9" fill="#121417" stroke="${col}" stroke-width="1" />
                <text x="${(cx + nx)/2}" y="${(cy + ny)/2 + 3}" fill="${col}" font-size="9.5" font-weight="bold" text-anchor="middle">${escapeHtml(c.archetype)}</text>
            `;

            const imgTag = c.image
                ? `<image href="${c.image}" x="${nx - 26}" y="${ny - 26}" width="52" height="52" preserveAspectRatio="xMidYMid slice" clip-path="url(#clipChar_${c.id})" />`
                : '';

            nodesSvg += `
                <g style="cursor:pointer;" onclick="selectCharacter(${c.id}); setCharacterSubView('sheet');">
                    <circle cx="${nx}" cy="${ny}" r="28" fill="#1e2228" stroke="${col}" stroke-width="3" />
                    ${imgTag}
                    <text x="${nx}" y="${ny + 42}" fill="#e4e6eb" font-size="11.5" font-weight="bold" text-anchor="middle">${escapeHtml(c.name)}</text>
                    <text x="${nx}" y="${ny + 55}" fill="#9aa0a6" font-size="9.5" text-anchor="middle">${sharedScenes} scène(s) avec ${escapeHtml(hero.name.split(' ')[0])}</text>
                </g>
            `;
        });

        defsSvg += '</defs>';
        const heroImgTag = hero.image
            ? `<image href="${hero.image}" x="${cx - 36}" y="${cy - 36}" width="72" height="72" preserveAspectRatio="xMidYMid slice" clip-path="url(#clipHero)" />`
            : '';

        nodesSvg += `
            <g style="cursor:pointer;" onclick="selectCharacter(${hero.id}); setCharacterSubView('sheet');">
                <circle cx="${cx}" cy="${cy}" r="39" fill="#1e2228" stroke="var(--accent)" stroke-width="4" />
                ${heroImgTag}
                <text x="${cx}" y="${cy + 54}" fill="var(--accent)" font-size="13" font-weight="bold" text-anchor="middle">${escapeHtml(hero.name)} (Héros)</text>
            </g>
        `;

        container.innerHTML = `
            <div class="relation-map-container">
                <h3 style="color:var(--accent); margin-bottom:6px;">🕸️ Constellation des Archétypes & Liens Dramatiques</h3>
                <p style="font-size:0.84rem; color:var(--text-muted); margin-bottom:12px;">Cliquez sur n'importe quel portrait pour ouvrir sa fiche psychologique. Les traits pleins indiquent des scènes partagées.</p>
                <svg viewBox="0 0 ${w} ${h}" style="width:100%; max-width:760px; background:#121417; border-radius:8px; border:1px solid var(--border);">
                    ${defsSvg}
                    ${linksSvg}
                    ${nodesSvg}
                </svg>
                <div class="relation-legend">
                    <span><i class="legend-dot" style="background:#3b82f6;"></i>Héros</span>
                    <span><i class="legend-dot" style="background:#d4af37;"></i>Mentor</span>
                    <span><i class="legend-dot" style="background:#ef4444;"></i>Ombre</span>
                    <span><i class="legend-dot" style="background:#10b981;"></i>Allié</span>
                    <span><i class="legend-dot" style="background:#a855f7;"></i>Métamorphe</span>
                    <span><i class="legend-dot" style="background:#94a3b8;"></i>Gardien</span>
                    <span><i class="legend-dot" style="background:#f59e0b;"></i>Messager</span>
                    <span><i class="legend-dot" style="background:#ec4899;"></i>Fripon</span>
                </div>
            </div>
        `;
    }

    // =========================================================================
    // V14 : 4. RÉORGANISATION DES SCÈNES PAR GLISSER-DÉPOSER (DRAG & DROP)
    // =========================================================================
    let draggedSceneIndex = null;
    function handleSceneDragStart(index) {
        draggedSceneIndex = index;
        const card = document.getElementById(`sceneCard_${index}`);
        if (card) card.classList.add('dragging');
    }
    function handleSceneDragOver(e, index) {
        e.preventDefault();
        const card = document.getElementById(`sceneCard_${index}`);
        if (card) card.classList.add('drag-over-card');
    }
    function handleSceneDragLeave(index) {
        const card = document.getElementById(`sceneCard_${index}`);
        if (card) card.classList.remove('drag-over-card');
    }
    function handleSceneDrop(e, targetIndex) {
        e.preventDefault();
        if (draggedSceneIndex === null || draggedSceneIndex === targetIndex) return;
        const list = appState.scenes[appState.currentStepId] || [];
        const [movedItem] = list.splice(draggedSceneIndex, 1);
        list.splice(targetIndex, 0, movedItem);
        draggedSceneIndex = null;
        saveData();
        renderScenes();
        showToast("↕️ Ordre des scènes mis à jour !");
    }


    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !document.getElementById('animaticOverlay').classList.contains('hidden')) {
            closeAnimaticPlayer();
        }
    });


    // =========================================================================
    // V16 : 1. BACKUP AUTOMATIQUE MULTI-SLOTS
    // =========================================================================
    function saveBackupSnapshot(reason = "snapshot") {
        const entry = {
            id: createUID(),
            reason,
            title: appState.title || "Projet",
            savedAt: new Date().toLocaleString('fr-FR'),
            state: appState
        };
        if (HJStore.ok) {
            return HJStore.addBackup(entry).catch(e => console.warn("Backup IndexedDB non enregistré :", e));
        }
        try {
            const backups = JSON.parse(localStorage.getItem('hj_backups_v16') || '[]');
            backups.unshift(Object.assign({}, entry, { state: JSON.parse(JSON.stringify(appState)) }));
            localStorage.setItem('hj_backups_v16', JSON.stringify(backups.slice(0, 4)));
        } catch (e) {
            console.warn("Backup local non enregistré (quota):", e);
        }
        return Promise.resolve();
    }

    async function restoreLatestBackup() {
        let backups = [];
        try {
            backups = HJStore.ok ? await HJStore.getBackups() : JSON.parse(localStorage.getItem('hj_backups_v16') || '[]');
        } catch (e) { console.warn(e); }
        if (!backups || backups.length === 0) {
            showToast("Aucune sauvegarde de secours disponible pour le moment.");
            return;
        }
        const latest = backups[0];
        if (!confirm(`Restaurer la sauvegarde du ${latest.savedAt} (« ${latest.title} » — ${latest.reason}) ?`)) return;
        applyImportedState(latest.state);
        showToast("🛡️ Sauvegarde de secours restaurée !");
    }

    // =========================================================================
    // V16 : 2. DÉPLACEMENT DE SCÈNE VERS UNE AUTRE ÉTAPE + DURÉE ESTIMÉE
    // =========================================================================
    function moveSceneToStep(sceneId, targetStepId) {
        const destId = parseInt(targetStepId, 10);
        if (!destId || destId === appState.currentStepId) return;
        const sourceList = appState.scenes[appState.currentStepId] || [];
        const idx = sourceList.findIndex(s => s.id === sceneId);
        if (idx === -1) return;
        const [sceneObj] = sourceList.splice(idx, 1);
        if (!appState.scenes[destId]) appState.scenes[destId] = [];
        appState.scenes[destId].push(sceneObj);
        saveData();
        renderScenes();
        renderHeroWheel();
        showToast(`↗️ Scène déplacée vers l'Étape ${destId} !`);
    }

    function getStepTotalDurationSec(stepId) {
        return (appState.scenes[stepId] || []).reduce((sum, s) => sum + (parseInt(s.durationSec, 10) || 0), 0);
    }

    function getTotalFilmDurationSec() {
        return HERO_STEPS.reduce((acc, st) => acc + getStepTotalDurationSec(st.id), 0);
    }

    function formatDurationMMSS(totalSec) {
        const mins = Math.floor(totalSec / 60);
        const secs = totalSec % 60;
        return `${mins}m ${String(secs).padStart(2, '0')}s`;
    }

    // =========================================================================
    // V16 : 3. MODE SCRIPT PUR & EXPORT REN'PY (.RPY)
    // =========================================================================
    function buildPureScriptText() {
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const totalSec = getTotalFilmDurationSec();
        let out = `${appState.title} — ${genreProfile.label}\n`;
        if (totalSec > 0) out += `Durée estimée totale : ${formatDurationMMSS(totalSec)}\n`;
        if (appState.logline) out += `Logline : ${appState.logline}\n`;
        out += "============================================================\n\n";

        HERO_STEPS.forEach(step => {
            const stepScenes = appState.scenes[step.id] || [];
            if (stepScenes.length === 0) return;
            out += `[ ${step.title.toUpperCase()} ]\n\n`;
            stepScenes.forEach((sc, i) => {
                const durLabel = sc.durationSec ? ` (${sc.durationSec}s)` : '';
                out += `SCÈNE ${i + 1}${durLabel} — ${sc.heading}\n`;
                if (sc.synopsis) out += `${sc.synopsis}\n`;
                if (sc.dialogue) out += `\n${sc.dialogue}\n`;
                out += "\n------------------------------------------------------------\n\n";
            });
        });

        return out.trim() || "Aucune scène rédigée dans ce scénario.";
    }

    function buildPureScriptHTML() {
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const totalSec = getTotalFilmDurationSec();
        let hasAnyScene = false;
        let out = `<div class="script-pur-header">`;
        out += `<div style="font-size:1.08rem; font-weight:700; color:var(--accent); font-family:'Segoe UI', system-ui, sans-serif;">${escapeHtml(appState.title || 'MON SCÉNARIO')} — ${escapeHtml(genreProfile.label)}</div>`;
        if (totalSec > 0) out += `<div style="font-size:0.84rem; color:var(--text-muted); margin-top:4px; font-family:'Segoe UI', system-ui, sans-serif;">⏱️ Durée estimée totale : ${escapeHtml(formatDurationMMSS(totalSec))}</div>`;
        if (appState.logline) out += `<div style="font-size:0.88rem; color:#e2e8f0; margin-top:6px; font-style:italic;">Logline : ${escapeHtml(appState.logline)}</div>`;
        out += `</div>`;

        HERO_STEPS.forEach(step => {
            const stepScenes = appState.scenes[step.id] || [];
            if (stepScenes.length === 0) return;
            hasAnyScene = true;
            out += `<div class="script-pur-step">[ ${escapeHtml(step.title)} ]</div>`;
            stepScenes.forEach((sc, i) => {
                const durLabel = sc.durationSec ? ` (${escapeHtml(String(sc.durationSec))}s)` : '';
                out += `<div class="script-pur-scene">`;
                out += `<div class="script-pur-heading">SCÈNE ${i + 1}${durLabel} — ${escapeHtml(sc.heading || '')}</div>`;
                if (sc.synopsis) {
                    out += `<div class="script-pur-synopsis">${escapeHtml(sc.synopsis)}</div>`;
                }
                if (sc.dialogue && sc.dialogue.trim()) {
                    const parsed = typeof parseDialogueText === 'function' ? parseDialogueText(sc.dialogue) : [];
                    if (parsed.length > 0) {
                        out += `<div class="script-pur-dlg-list">`;
                        parsed.forEach(dl => {
                            if (dl.mode === 'stage') {
                                out += `<div class="script-pur-dlg-item is-stage">(${escapeHtml(dl.text)})</div>`;
                                return;
                            }
                            const modeTag = dl.mode === 'vo' ? ' (V.O.)' : dl.mode === 'hc' ? ' (H.C.)' : dl.mode === 'whisper' ? ' (chuchoté)' : '';
                            const dirVal = dl.dir || dl.direction || '';
                            const dirTag = dirVal ? ` (${escapeHtml(dirVal)})` : '';
                            const charObj = (dl.speaker && typeof findCharacterBySpeakerName === 'function') ? findCharacterBySpeakerName(dl.speaker) : null;
                            const avatarHtml = dl.speaker ? speakerAvatarHtml(dl.speaker, charObj, 'script-pur-dlg-avatar') : '';
                            const spkHtml = dl.speaker
                                ? `<span class="script-pur-dlg-speaker">${escapeHtml(dl.speaker)}${modeTag}${dirTag} :</span> `
                                : '';
                            out += `<div class="script-pur-dlg-item">${avatarHtml}<div class="script-pur-dlg-body">${spkHtml}« ${escapeHtml(dl.text)} »</div></div>`;
                        });
                        out += `</div>`;
                    } else {
                        out += `<div class="script-pur-dlg-list"><div class="script-pur-dlg-item"><div class="script-pur-dlg-body">${escapeHtml(sc.dialogue).replace(/\n/g, '<br>')}</div></div></div>`;
                    }
                }
                out += `</div>`;
            });
        });

        if (!hasAnyScene) {
            return `<p style="color:var(--text-muted); font-style:italic;">Aucune scène rédigée dans ce scénario.</p>`;
        }
        return out;
    }

    function openScriptPurModal() {
        document.getElementById('scriptPurContent').innerHTML = buildPureScriptHTML();
        document.getElementById('scriptPurModal').classList.remove('hidden');
    }

    function closeScriptPurModal() {
        document.getElementById('scriptPurModal').classList.add('hidden');
    }

    function exportRenPyScript() {
        // Ren'Py interprète [ ] { } % et \ dans les textes : on les neutralise, sinon le jeu plante au lancement
        const rpyStr = v => String(v == null ? '' : v)
            .replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/%/g, '%%')
            .replace(/\[/g, '[[').replace(/\{/g, '{{').replace(/[\r\n]+/g, ' ').trim();
        const RESERVED = new Set(['and','as','assert','break','class','continue','def','del','elif','else','except','finally','for','from','global','if','import','in','is','lambda','nonlocal','not','or','pass','raise','return','try','while','with','yield','label','define','default','init','python','jump','call','menu','scene','show','hide','play','stop','window','image','transform','screen','style','pause','queue','voice','sound','music','narrateur']);

        let rpy = `# Script Ren'Py généré depuis ${String(appState.title || '').replace(/[\r\n]+/g, ' ')}\n`;
        rpy += `# Genre : ${(GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"]).label}\n\n`;

        // Une variable unique par personnage (deux noms proches ne doivent pas se télescoper)
        const used = new Set(['narrateur']);
        const varByName = new Map();
        (appState.characters || []).forEach(c => {
            let base = slugAscii(c.name, 'perso');
            if (/^\d/.test(base)) base = 'p_' + base;
            if (RESERVED.has(base)) base += '_c';
            let v = base, n = 2;
            while (used.has(v)) v = base + '_' + (n++);
            used.add(v);
            if (!varByName.has(normName(c.name))) varByName.set(normName(c.name), v);
            rpy += `define ${v} = Character("${rpyStr(c.name)}")\n`;
        });
        const safeLabel = "studio_" + slugAscii(appState.title, 'histoire');
        rpy += `define narrateur = Character(None)\n\n`;
        rpy += `# Astuce : appelez 'jump ${safeLabel}' depuis votre label start: principal pour éviter tout doublon.\n`;
        rpy += `label ${safeLabel}:\n`;

        let hasAnyScene = false;
        let lastRpyTrack = null;
        HERO_STEPS.forEach(step => {
            const scenes = appState.scenes[step.id] || [];
            if (scenes.length === 0) return;
            hasAnyScene = true;
            rpy += `    # --- ${String(step.title).replace(/[\r\n]+/g, ' ')} ---\n`;
            scenes.forEach(sc => {
                if (sc.music && sc.music.sourceType && sc.music.sourceType !== 'none') {
                    const trackSlug = slugAscii(sc.music.title || sc.music.preset || 'theme', 'theme');
                    if (trackSlug !== lastRpyTrack) {
                        const fadeStr = sc.music.fade !== false ? ' fadein 1.5' : '';
                        const loopStr = sc.music.loop === false ? ' noloop' : '';
                        rpy += `    # 🎵 Musique : ${String(getSceneMusicSummary(sc.music)).replace(/[\r\n]+/g, ' ')}\n`;
                        rpy += `    play music "audio/${trackSlug}.ogg"${fadeStr}${loopStr}\n`;
                        lastRpyTrack = trackSlug;
                    }
                } else if (lastRpyTrack) {
                    rpy += `    stop music fadeout 1.5\n`;
                    lastRpyTrack = null;
                }
                rpy += `    narrateur "{b}${rpyStr(sc.heading || 'SCÈNE')}{/b}"\n`;
                if (sc.synopsis) {
                    sc.synopsis.split(/\r?\n/).filter(l => l.trim()).forEach(line => {
                        rpy += `    narrateur "${rpyStr(line)}"\n`;
                    });
                }
                if (sc.dialogue) {
                    // même analyse que le Studio Dialogue : « NOM (V.O., intention) : « texte » »
                    parseDialogueText(sc.dialogue).forEach(dl => {
                        if (!String(dl.text || '').trim()) return;
                        if (dl.mode === 'stage') { rpy += `    narrateur "{i}${rpyStr(dl.text)}{/i}"\n`; return; }
                        if (dl.dir) rpy += `    # (${String(dl.dir).replace(/[\r\n]+/g, ' ')})\n`;
                        let speech = rpyStr(dl.text);
                        if (dl.mode === 'vo' || dl.mode === 'whisper') speech = `{i}${speech}{/i}`;
                        const v = varByName.get(normName(dl.speaker));
                        const who = v ? v : `"${rpyStr(dl.speaker || 'Narrateur')}"`;   // nom libre : accepté tel quel par Ren'Py
                        rpy += `    ${who} "${speech}"\n`;
                    });
                }
            });
        });

        if (!hasAnyScene) {
            rpy += `    narrateur "Ajoutez des scènes dans Hero's Journey Studio pour générer le script complet."\n`;
        }
        rpy += `    return\n`;

        const blob = new Blob([rpy], { type: 'text/plain;charset=utf-8' });
        const a = document.createElement('a');
        const url = URL.createObjectURL(blob);
        a.href = url;
        a.download = `${slugAscii(appState.title, 'scenario')}.rpy`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        showToast("🎮 Script Ren'Py (.rpy) exporté !");
    }

    // =========================================================================
    // V16 : 4. TAGS MOODBOARD & FILTRES
    // =========================================================================
    let activeMoodTag = "Tous";
    const MOOD_TAGS = ["Tous", "Décors & Lumière", "Palette / Couleurs", "Personnages & Costumes", "Ambiance & Référence"];


    // =========================================================================
    // V20 : SAS D'ENTRÉE / AIDE PRÉLIMINAIRE GUIDÉE PAR QUESTIONS
    // =========================================================================
    const PREMISE_PHASES = [
        {
            id: "spark",
            label: "1. L'Étincelle & le Genre",
            questions: [
                {
                    key: "sparkIdea",
                    label: "Quelle image, idée ou émotion vous a donné envie d'écrire cette histoire ?",
                    hint: "Ex. : un musicien qui entend un écho du passé, deux inconnus bloqués par la neige...",
                    placeholder: "Votre idée de départ en quelques mots..."
                },
                {
                    key: "genreSelect",
                    label: "Quel type / genre d'histoire souhaitez-vous raconter ?",
                    hint: "Adapte immédiatement les conseils dramaturgiques, les exemples et l'ambiance visuelle.",
                    type: "genre"
                },
                {
                    key: "stakes",
                    label: "Quel est le risque principal si rien ne change ou si le héros échoue ?",
                    hint: "Ce qui est en jeu concrètement ou intérieurement pour le personnage.",
                    placeholder: "Ex. : perdre un être cher, rester prisonnier d'un mensonge..."
                }
            ]
        },
        {
            id: "hero",
            label: "2. Le Héros & sa Faille",
            questions: [
                {
                    key: "heroName",
                    label: "Comment s'appelle votre personnage principal ?",
                    hint: "Donnez-lui un prénom ou un nom provisoire.",
                    placeholder: "Ex. : Clara, Léo, Maël..."
                },
                {
                    key: "heroEveryday",
                    label: "Dans quel quotidien vit-il au début, et qu'est-ce qui le freine ?",
                    hint: "Son métier, son lieu de vie et sa faille ou fausse croyance du départ.",
                    placeholder: "Ex. : archiviste solitaire persuadé de ne pouvoir compter sur personne..."
                },
                {
                    key: "heroGoal",
                    label: "Que cherche-t-il à obtenir ou à accomplir ?",
                    hint: "Son désir conscient dès que l'histoire s'emballe.",
                    placeholder: "Ex. : retrouver une trace disparue, reconquérir sa liberté..."
                }
            ]
        },
        {
            id: "call",
            label: "3. Le Déclencheur & l'Obstacle",
            questions: [
                {
                    key: "incitingEvent",
                    label: "Quel événement inattendu fait basculer son quotidien ?",
                    hint: "L'élément déclencheur / l'Appel de l'Aventure qui brise sa routine.",
                    placeholder: "Ex. : reçoit un colis anonyme, un nouveau voisin s'installe..."
                },
                {
                    key: "antagonistOrShadow",
                    label: "Qui ou quelle force s'oppose à lui (ou quelle peur intérieure le bloque) ?",
                    hint: "Un rival, une institution, un secret ou sa propre peur d'échouer.",
                    placeholder: "Ex. : un système qui efface les mémoires, la peur de s'attacher..."
                }
            ]
        },
        {
            id: "ending",
            label: "4. L'Univers & la Transformation",
            questions: [
                {
                    key: "worldMood",
                    label: "Quelle ambiance visuelle ou sonore imaginez-vous pour ce monde ?",
                    hint: "Lumière, couleurs, lieux marquants ou sensations.",
                    placeholder: "Ex. : pluie nocturne et néons chauds, grands plateaux d'altitude..."
                },
                {
                    key: "endingVision",
                    label: "Comment aimeriez-vous que le héros ait changé à la fin ?",
                    hint: "La leçon ou la transformation intérieure qu'il rapporte.",
                    placeholder: "Ex. : il accepte l'aide des autres et assume sa voix..."
                }
            ]
        }
    ];

    let activePremisePhaseId = "spark";
    let isPremiseWizardOpen = true;

    if (!appState.premiseAnswers) {
        appState.premiseAnswers = {
            sparkIdea: "",
            stakes: "",
            heroName: "",
            heroEveryday: "",
            heroGoal: "",
            incitingEvent: "",
            antagonistOrShadow: "",
            worldMood: "",
            endingVision: ""
        };
    }

    function togglePremiseWizard() {
        if (typeof openCoachDrawer === 'function') openCoachDrawer('premise');
    }

    function renderPremiseWizard() {
        const tabsEl = document.getElementById('premiseStepTabs');
        const gridEl = document.getElementById('premiseQuestionsGrid');
        if (!tabsEl || !gridEl) return;

        tabsEl.innerHTML = PREMISE_PHASES.map(ph => {
            const filledCount = ph.questions.filter(q => {
                if (q.type === 'genre') return Boolean(appState.genre);
                return Boolean((appState.premiseAnswers[q.key] || '').trim());
            }).length;
            const isActive = ph.id === activePremisePhaseId;
            return `<button class="premise-tab-pill ${isActive ? 'active' : ''}" onclick="activePremisePhaseId='${ph.id}'; renderPremiseWizard();">
                ${ph.label} <span style="opacity:0.8;">(${filledCount}/${ph.questions.length})</span>
            </button>`;
        }).join('');

        const currentPhase = PREMISE_PHASES.find(ph => ph.id === activePremisePhaseId) || PREMISE_PHASES[0];

        gridEl.innerHTML = currentPhase.questions.map(q => {
            if (q.type === 'genre') {
                const optionsHtml = Object.entries(GENRE_PROFILES).map(([key, prof]) =>
                    `<option value="${key}" ${appState.genre === key ? 'selected' : ''}>${prof.icon} ${prof.label}</option>`
                ).join('');
                return `
                <div class="premise-q-box">
                    <label>${q.label}</label>
                    <span class="q-sub">${q.hint}</span>
                    <select onchange="changeProjectGenre(this.value); renderPremiseWizard();">${optionsHtml}</select>
                </div>`;
            }

            const val = appState.premiseAnswers[q.key];
            return `
            <div class="premise-q-box">
                <label>${q.label}</label>
                <span class="q-sub">${q.hint}</span>
                <textarea rows="1" placeholder="${q.placeholder || ''}"
                          oninput="updatePremiseAnswer('${q.key}', this.value)">${escapeHtml(val)}</textarea>
            </div>`;
        }).join('');
    }

    function updatePremiseAnswer(key, val) {
        if (!appState.premiseAnswers) appState.premiseAnswers = {};
        appState.premiseAnswers[key] = val;
        saveData();
    }

    function applyPremiseToProject(alsoCreateStarterScenes = false) {
        const pa = appState.premiseAnswers || {};
        const hasAnyAnswer = Object.values(pa).some(v => typeof v === 'string' && v.trim() !== '');
        if (!hasAnyAnswer) {
            showToast("Répondez d'abord à une ou deux questions du sas d'entrée !");
            return;
        }

        // 1. Mettre à jour le Héros principal si un nom ou une description a été saisi
        const mainHero = (appState.characters || []).find(c => c.archetype === "Héros") || (appState.characters || [])[0];
        if (mainHero) {
            if (pa.heroName && pa.heroName.trim()) {
                mainHero.name = pa.heroName.trim();
                if (appState.title === "MON NOUVEAU SCÉNARIO" || appState.title === "NOUVEAU SCÉNARIO") {
                    appState.title = `HISTOIRE DE ${pa.heroName.trim().toUpperCase()}`;
                    document.getElementById('projectTitle').value = appState.title;
                    adjustProjectTitleWidth();
                }
            }
            if (pa.heroEveryday && pa.heroEveryday.trim()) {
                mainHero.lie = mainHero.lie || pa.heroEveryday.trim();
                mainHero.arcStart = mainHero.arcStart || pa.heroEveryday.trim();
            }
            if (pa.heroGoal && pa.heroGoal.trim()) {
                mainHero.want = mainHero.want || pa.heroGoal.trim();
            }
            if (pa.endingVision && pa.endingVision.trim()) {
                mainHero.arcEnd = mainHero.arcEnd || pa.endingVision.trim();
                mainHero.need = mainHero.need || pa.endingVision.trim();
            }
        }

        // 2. Construire ou enrichir la Logline et le Thème
        const heroLabel = (pa.heroName && pa.heroName.trim()) ? pa.heroName.trim() : (mainHero ? mainHero.name : "le héros");
        const partsLogline = [];
        if (pa.incitingEvent && pa.incitingEvent.trim()) partsLogline.push(`Lorsque ${pa.incitingEvent.trim()}`);
        partsLogline.push(`${heroLabel}${pa.heroEveryday && pa.heroEveryday.trim() ? ` (${pa.heroEveryday.trim()})` : ''}`);
        if (pa.heroGoal && pa.heroGoal.trim()) partsLogline.push(`doit ${pa.heroGoal.trim()}`);
        if (pa.antagonistOrShadow && pa.antagonistOrShadow.trim()) partsLogline.push(`face à ${pa.antagonistOrShadow.trim()}`);
        if (pa.stakes && pa.stakes.trim()) partsLogline.push(`(enjeu : ${pa.stakes.trim()})`);

        if (partsLogline.length > 1) {
            appState.logline = partsLogline.join(", ") + ".";
            const logEl = document.getElementById('projectLogline');
            if (logEl) logEl.value = appState.logline;
        }

        const themeParts = [];
        if (pa.sparkIdea && pa.sparkIdea.trim()) themeParts.push(`Idée centrale : ${pa.sparkIdea.trim()}`);
        if (pa.worldMood && pa.worldMood.trim()) themeParts.push(`Ambiance : ${pa.worldMood.trim()}`);
        if (pa.endingVision && pa.endingVision.trim()) themeParts.push(`Transformation visée : ${pa.endingVision.trim()}`);
        if (themeParts.length > 0) {
            appState.theme = themeParts.join(" • ");
            const themeEl = document.getElementById('projectTheme');
            if (themeEl) themeEl.value = appState.theme;
        }

        // 3. Optionnel : créer les premières scènes sur l'Étape 1 (Monde Ordinaire) et l'Étape 2 (Appel)
        if (alsoCreateStarterScenes) {
            if (pa.heroEveryday && pa.heroEveryday.trim()) {
                if (!appState.scenes[1]) appState.scenes[1] = [];
                appState.scenes[1].push({
                    id: createUID(),
                    heading: "INT./EXT. MONDE ORDINAIRE - JOUR",
                    synopsis: `${heroLabel} dans son quotidien : ${pa.heroEveryday.trim()}.`,
                    dialogue: "",
                    conflict: pa.stakes ? `Enjeu : ${pa.stakes.trim()}` : "Équilibre fragile avant le départ.",
                    image: "",
                    imagePrompt: "",
                    videoPrompt: "",
                    characterIds: mainHero ? [mainHero.id] : []
                });
            }
            if (pa.incitingEvent && pa.incitingEvent.trim()) {
                if (!appState.scenes[2]) appState.scenes[2] = [];
                appState.scenes[2].push({
                    id: createUID(),
                    heading: "INT./EXT. L'APPEL DE L'AVENTURE - JOUR",
                    synopsis: `Déclencheur : ${pa.incitingEvent.trim()}.`,
                    dialogue: "",
                    conflict: pa.antagonistOrShadow ? `Obstacle / Ombre : ${pa.antagonistOrShadow.trim()}` : "L'aventure commence.",
                    image: "",
                    imagePrompt: "",
                    videoPrompt: "",
                    characterIds: mainHero ? [mainHero.id] : []
                });
            }
            selectStep(1);
        }

        saveData();
        renderCharactersSidebar();
        renderPremiseWizard();
        showToast(alsoCreateStarterScenes ? "🚀 Logline, Héros et scènes de départ créés !" : "✨ Logline et fiche du Héros mis à jour !");
    }


    // =========================================================================
    // V21 : EXPORT DEDIE DES PROMPTS D'IMAGE (.TXT & .MD)
    // =========================================================================
    function buildImagePromptsExport(format = 'md') {
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const isMd = format === 'md';
        let out = isMd
            ? `# Prompts d'Image — ${appState.title} (${genreProfile.label})\n\n`
            : `PROMPTS D'IMAGE — ${appState.title} (${genreProfile.label})\n============================================================\n\n`;

        if (appState.aiStyle) {
            out += isMd
                ? `**Suffixe de Style Global :** \`${appState.aiStyle}\`\n\n`
                : `Suffixe de Style Global : ${appState.aiStyle}\n\n`;
        }

        let totalPrompts = 0;

        // 1. Prompts Portraits des Personnages
        const charPrompts = (appState.characters || []).filter(c => c.imagePrompt && c.imagePrompt.trim());
        if (charPrompts.length > 0) {
            out += isMd ? `## 1. Portraits des Personnages\n\n` : `1. PORTRAITS DES PERSONNAGES\n----------------------------\n`;
            charPrompts.forEach(c => {
                totalPrompts++;
                if (isMd) {
                    out += `### ${c.name} (${c.archetype})\n\`\`\`text\n${c.imagePrompt.trim()}\n\`\`\`\n\n`;
                } else {
                    out += `[Personnage : ${c.name} — ${c.archetype}]\n${c.imagePrompt.trim()}\n\n`;
                }
            });
        }

        // 2. Prompts Storyboard des 12 Étapes
        let sceneSection = "";
        HERO_STEPS.forEach(step => {
            const stepScenes = (appState.scenes[step.id] || []).filter(s => s.imagePrompt && s.imagePrompt.trim());
            if (stepScenes.length === 0) return;
            sceneSection += isMd ? `### ${step.title}\n\n` : `--- ${step.title} ---\n`;
            stepScenes.forEach((s, idx) => {
                totalPrompts++;
                if (isMd) {
                    sceneSection += `**Plan ${idx + 1} — ${s.heading}**\n\`\`\`text\n${s.imagePrompt.trim()}\n\`\`\`\n\n`;
                } else {
                    sceneSection += `[Étape ${step.id} | Plan ${idx + 1} : ${s.heading}]\n${s.imagePrompt.trim()}\n\n`;
                }
            });
        });

        if (sceneSection) {
            out += isMd ? `## 2. Storyboard & Scènes\n\n${sceneSection}` : `2. STORYBOARD & SCÈNES\n----------------------\n${sceneSection}`;
        }

        // 2b. Prompts des Lieux & Décors
        const locPrompts = (appState.locations || []).filter(l => l.imagePrompt && l.imagePrompt.trim());
        if (locPrompts.length > 0) {
            out += isMd ? `## 2b. Lieux & Décors\n\n` : `2b. LIEUX & DÉCORS\n------------------\n`;
            locPrompts.forEach(l => {
                totalPrompts++;
                const lbl = `${l.prefix || 'INT.'} ${l.name}`;
                if (isMd) {
                    out += `### 📍 ${lbl}\n\`\`\`text\n${l.imagePrompt.trim()}\n\`\`\`\n`;
                    if (l.videoPrompt && l.videoPrompt.trim()) out += `*Vidéo :* \`${l.videoPrompt.trim()}\`\n`;
                    out += `\n`;
                } else {
                    out += `[Lieu : ${lbl}]\nImage : ${l.imagePrompt.trim()}\n` + (l.videoPrompt && l.videoPrompt.trim() ? `Vidéo : ${l.videoPrompt.trim()}\n` : '') + `\n`;
                }
            });
        }

        // 2c. Prompts des Objets & Artefacts
        const itemPrompts = (appState.items || []).filter(it => (it.imagePrompt && it.imagePrompt.trim()) || (it.videoPrompt && it.videoPrompt.trim()));
        if (itemPrompts.length > 0) {
            out += isMd ? `## 2c. Objets & Artefacts\n\n` : `2c. OBJETS & ARTEFACTS\n----------------------\n`;
            itemPrompts.forEach(it => {
                totalPrompts++;
                if (isMd) {
                    out += `### 🎒 ${it.name} (${it.category || 'Objet'})\n`;
                    if (it.imagePrompt && it.imagePrompt.trim()) out += `\`\`\`text\n${it.imagePrompt.trim()}\n\`\`\`\n`;
                    if (it.videoPrompt && it.videoPrompt.trim()) out += `*Vidéo :* \`${it.videoPrompt.trim()}\`\n`;
                    out += `\n`;
                } else {
                    out += `[Objet : ${it.name}]\n`;
                    if (it.imagePrompt && it.imagePrompt.trim()) out += `Image : ${it.imagePrompt.trim()}\n`;
                    if (it.videoPrompt && it.videoPrompt.trim()) out += `Vidéo : ${it.videoPrompt.trim()}\n`;
                    out += `\n`;
                }
            });
        }

        // 2d. Prompts des Faits Canoniques & Flashbacks
        const factPrompts = (appState.canonFacts || []).filter(f => (f.imagePrompt && f.imagePrompt.trim()) || (f.videoPrompt && f.videoPrompt.trim()));
        if (factPrompts.length > 0) {
            out += isMd ? `## 2d. Faits Canoniques & Flashbacks\n\n` : `2d. FAITS CANONIQUES & FLASHBACKS\n---------------------------------\n`;
            factPrompts.forEach(f => {
                totalPrompts++;
                if (isMd) {
                    out += `### 📜 ${f.title} (${f.category || 'Règle'})\n`;
                    if (f.imagePrompt && f.imagePrompt.trim()) out += `\`\`\`text\n${f.imagePrompt.trim()}\n\`\`\`\n`;
                    if (f.videoPrompt && f.videoPrompt.trim()) out += `*Vidéo :* \`${f.videoPrompt.trim()}\`\n`;
                    out += `\n`;
                } else {
                    out += `[Fait : ${f.title}]\n`;
                    if (f.imagePrompt && f.imagePrompt.trim()) out += `Image : ${f.imagePrompt.trim()}\n`;
                    if (f.videoPrompt && f.videoPrompt.trim()) out += `Vidéo : ${f.videoPrompt.trim()}\n`;
                    out += `\n`;
                }
            });
        }

        // 3. Prompts du Moodboard
        const moodPrompts = (appState.moodboard || []).filter(m => m.prompt && m.prompt.trim());
        if (moodPrompts.length > 0) {
            out += isMd ? `## 3. Références Moodboard\n\n` : `3. RÉFÉRENCES MOODBOARD\n-----------------------\n`;
            moodPrompts.forEach((m, idx) => {
                totalPrompts++;
                const label = m.caption || `Référence #${idx + 1}`;
                if (isMd) {
                    out += `**${label}**\n\`\`\`text\n${m.prompt.trim()}\n\`\`\`\n\n`;
                } else {
                    out += `[Moodboard : ${label}]\n${m.prompt.trim()}\n\n`;
                }
            });
        }

        if (totalPrompts === 0) {
            return "Aucun prompt d'image n'est encore renseigné.\n\nAstuce : Cliquez sur « ✨ Prompts depuis texte » sur une scène ou « ✨ Auto-générer Prompts » sur un personnage pour les remplir automatiquement.";
        }

        return out.trim();
    }

    function openImagePromptsModal() {
        document.getElementById('imagePromptsPreviewContent').textContent = buildImagePromptsExport('txt');
        document.getElementById('imagePromptsModal').classList.remove('hidden');
    }

    function closeImagePromptsModal() {
        document.getElementById('imagePromptsModal').classList.add('hidden');
    }

    function downloadImagePrompts(ext = 'txt') {
        const content = buildImagePromptsExport(ext);
        const mime = ext === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8';
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${appState.title.toLowerCase().replace(/\s+/g, '_')}_prompts_images.${ext}`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        showToast(`🎨 Prompts d'image exportés (.${ext}) !`);
    }


    // =========================================================================
    // V22 : SAUVEGARDE .MD LOCALE + EXPORT REN'PY AMÉLIORÉ
    // =========================================================================
    function saveCurrentMarkdownLocally() {
        const mdContent = buildMarkdownContent();
        const stamp = new Date().toLocaleString('fr-FR');
        try {
            if (HJStore.ok) {
                HJStore.setKV('currentMarkdown', { md: mdContent, stamp })
                    .then(() => showToast(`💾 Markdown courant sauvegardé localement (${stamp}) !`))
                    .catch(() => showToast("⚠️ Impossible d'enregistrer le .md dans le stockage local."));
                return;
            }
            localStorage.setItem('herosJourneyCurrentMdV22', mdContent);
            localStorage.setItem('herosJourneyCurrentMdStampV22', stamp);
            showToast(`💾 Markdown courant sauvegardé localement (${stamp}) !`);
        } catch (e) {
            console.warn(e);
            showToast("⚠️ Impossible d'enregistrer le .md dans le stockage local.");
        }
    }


    // =========================================================================
    // V27 : DOSSIER DÉDIÉ POUR SAUVEGARDER LES IMAGES DU PROJET
    // =========================================================================
    let linkedImagesDirHandle = null;

    function sanitizeFileSlug(str) {
        return (str || 'image')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_|_$/g, '') || 'image';
    }

    function collectProjectImageEntries() {
        const entries = [];
        const safeSlug = sanitizeFileSlug(appState.title);

        (appState.characters || []).forEach((c, idx) => {
            if (c.image && c.image.trim()) {
                entries.push({
                    category: 'personnages',
                    filename: `${safeSlug}_perso_${idx + 1}_${sanitizeFileSlug(c.name)}.jpg`,
                    label: `${c.name} (${c.archetype})`,
                    src: c.image.trim()
                });
            }
        });

        HERO_STEPS.forEach(step => {
            (appState.scenes[step.id] || []).forEach((s, idx) => {
                if (s.image && s.image.trim()) {
                    entries.push({
                        category: 'scenes',
                        filename: `${safeSlug}_etape${step.id}_plan${idx + 1}_${sanitizeFileSlug(s.heading)}.jpg`,
                        label: `Étape ${step.id} — ${s.heading}`,
                        src: s.image.trim()
                    });
                }
            });
        });

        (appState.moodboard || []).forEach((m, idx) => {
            if (m.image && m.image.trim()) {
                entries.push({
                    category: 'moodboard',
                    filename: `${safeSlug}_mood_${idx + 1}_${sanitizeFileSlug(m.caption)}.jpg`,
                    label: m.caption || `Référence #${idx + 1}`,
                    src: m.image.trim()
                });
            }
        });

        return entries;
    }

    async function dataUrlToBlob(src) {
        if (src.startsWith('data:')) {
            const resp = await fetch(src);
            return await resp.blob();
        }
        return null;
    }

    async function exportImagesFolderPackage() {
        const entries = collectProjectImageEntries();
        if (entries.length === 0) {
            showToast("Aucune image présente dans le projet pour le moment.");
            return;
        }

        const folderName = `${sanitizeFileSlug(appState.title)}_images`;

        // Essai 1 : File System Access API (Chrome / Edge / navigateurs compatibles hors iframe bloquante)
        if (typeof window.showDirectoryPicker === 'function') {
            try {
                if (!linkedImagesDirHandle) {
                    linkedImagesDirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
                }
                const targetSubDir = await linkedImagesDirHandle.getDirectoryHandle(folderName, { create: true });
                let savedCount = 0;

                for (const entry of entries) {
                    const blob = await dataUrlToBlob(entry.src);
                    if (blob) {
                        const fileHandle = await targetSubDir.getFileHandle(entry.filename, { create: true });
                        const writable = await fileHandle.createWritable();
                        await writable.write(blob);
                        await writable.close();
                        savedCount++;
                    }
                }

                const manifest = {
                    projectTitle: appState.title,
                    folder: folderName,
                    exportedAt: new Date().toISOString(),
                    images: entries.map(e => ({ category: e.category, filename: e.filename, label: e.label }))
                };
                const manifestHandle = await targetSubDir.getFileHandle('index_images.json', { create: true });
                const manifestWritable = await manifestHandle.createWritable();
                await manifestWritable.write(JSON.stringify(manifest, null, 2));
                await manifestWritable.close();

                showToast(`📁 Dossier « ${folderName} » mis à jour (${savedCount} image(s)) !`);
                return;
            } catch (err) {
                if (err && err.name === 'AbortError') {
                    showToast("Sélection du dossier annulée.");
                    return;
                }
                console.warn("showDirectoryPicker indisponible ou restreint, bascule sur téléchargement :", err);
            }
        }

        // Essai 2 : Téléchargement direct des images + fichier index_images.json de repérage
        let downloaded = 0;
        entries.forEach((entry, i) => {
            if (entry.src.startsWith('data:')) {
                setTimeout(() => {
                    const a = document.createElement('a');
                    a.href = entry.src;
                    a.download = entry.filename;
                    a.click();
                }, i * 160);
                downloaded++;
            }
        });

        const indexBlob = new Blob([JSON.stringify({
            projectTitle: appState.title,
            recommendedFolder: folderName,
            note: "Rangez les fichiers téléchargés dans ce dossier dédié pour organiser vos visuels.",
            images: entries.map(e => ({ category: e.category, filename: e.filename, label: e.label }))
        }, null, 2)], { type: 'application/json' });
        const idxUrl = URL.createObjectURL(indexBlob);
        const idxLink = document.createElement('a');
        idxLink.href = idxUrl;
        idxLink.download = `${folderName}_index.json`;
        idxLink.click();
        setTimeout(() => URL.revokeObjectURL(idxUrl), 2000);

        showToast(`📥 ${downloaded} image(s) lancée(s) au téléchargement (dossier conseillé : ${folderName}/)`);
    }

    // =========================================================================
    // V28 : EXPORT EN UNE SEULE ARCHIVE .ZIP (CRC32 + ZIP SANS DÉPENDANCE)
    // =========================================================================
    const _crc32Table = (() => {
        const tbl = new Uint32Array(256);
        for (let i = 0; i < 256; i++) {
            let c = i;
            for (let k = 0; k < 8; k++) {
                c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
            }
            tbl[i] = c >>> 0;
        }
        return tbl;
    })();

    function calcCRC32(uint8Arr) {
        let crc = 0xffffffff;
        for (let i = 0; i < uint8Arr.length; i++) {
            crc = _crc32Table[(crc ^ uint8Arr[i]) & 0xff] ^ (crc >>> 8);
        }
        return (crc ^ 0xffffffff) >>> 0;
    }

    function buildZipBlob(filesArray) {
        // filesArray: [{ path: "dossier/nom.jpg", bytes: Uint8Array }]
        const encoder = new TextEncoder();
        const localParts = [];
        const centralParts = [];
        let offset = 0;

        for (const item of filesArray) {
            const nameBytes = encoder.encode(item.path);
            const dataBytes = item.bytes instanceof Uint8Array ? item.bytes : new Uint8Array(item.bytes);
            const crc = calcCRC32(dataBytes);
            const size = dataBytes.length;

            // Local file header (30 bytes + name)
            const localHeader = new Uint8Array(30 + nameBytes.length);
            const lv = new DataView(localHeader.buffer);
            lv.setUint32(0, 0x04034b50, true);
            lv.setUint16(4, 20, true);      // version needed
            lv.setUint16(6, 0x0800, true);  // UTF-8 flag
            lv.setUint16(8, 0, true);       // compression: STORE (0)
            lv.setUint16(10, 0, true);      // mod time
            lv.setUint16(12, 0x0021, true); // mod date
            lv.setUint32(14, crc, true);
            lv.setUint32(18, size, true);
            lv.setUint32(22, size, true);
            lv.setUint16(26, nameBytes.length, true);
            lv.setUint16(28, 0, true);      // extra len
            localHeader.set(nameBytes, 30);

            localParts.push(localHeader, dataBytes);

            // Central directory header (46 bytes + name)
            const centralHeader = new Uint8Array(46 + nameBytes.length);
            const cv = new DataView(centralHeader.buffer);
            cv.setUint32(0, 0x02014b50, true);
            cv.setUint16(4, 20, true);
            cv.setUint16(6, 20, true);
            cv.setUint16(8, 0x0800, true);
            cv.setUint16(10, 0, true);
            cv.setUint16(12, 0, true);
            cv.setUint16(14, 0x0021, true);
            cv.setUint32(16, crc, true);
            cv.setUint32(20, size, true);
            cv.setUint32(24, size, true);
            cv.setUint16(28, nameBytes.length, true);
            cv.setUint16(30, 0, true);
            cv.setUint16(32, 0, true);
            cv.setUint16(34, 0, true);
            cv.setUint16(36, 0, true);
            cv.setUint32(38, 0, true);
            cv.setUint32(42, offset, true);
            centralHeader.set(nameBytes, 46);

            centralParts.push(centralHeader);
            offset += localHeader.length + dataBytes.length;
        }

        const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
        const eocd = new Uint8Array(22);
        const ev = new DataView(eocd.buffer);
        ev.setUint32(0, 0x06054b50, true);
        ev.setUint16(4, 0, true);
        ev.setUint16(6, 0, true);
        ev.setUint16(8, filesArray.length, true);
        ev.setUint16(10, filesArray.length, true);
        ev.setUint32(12, centralSize, true);
        ev.setUint32(16, offset, true);
        ev.setUint16(20, 0, true);

        return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
    }

    async function exportImagesArchiveZIP() {
        const entries = collectProjectImageEntries();
        const safeSlug = sanitizeFileSlug(appState.title);
        const folderPrefix = `${safeSlug}_images`;
        const zipFiles = [];
        const manifestItems = [];
        const encoder = new TextEncoder();

        showToast("📦 Création de l'archive .zip complète en cours...");

        for (const entry of entries) {
            const blob = await dataUrlToBlob(entry.src);
            if (blob) {
                const buf = await blob.arrayBuffer();
                const relPath = `${folderPrefix}/${entry.category}/${entry.filename}`;
                zipFiles.push({ path: relPath, bytes: new Uint8Array(buf) });
                manifestItems.push({
                    category: entry.category,
                    filename: entry.filename,
                    archivePath: relPath,
                    label: entry.label
                });
            }
        }

        // Ajout du fichier projet (.json) complet à la racine et dans le dossier du projet
        const jsonString = JSON.stringify(appState, null, 2);
        const jsonFilename = `${safeSlug}_projet.json`;
        zipFiles.push({ path: jsonFilename, bytes: encoder.encode(jsonString) });

        // Ajout de la bible & prompts (.md)
        const mdString = buildMarkdownContent();
        const mdFilename = `${safeSlug}_bible_et_prompts.md`;
        zipFiles.push({ path: mdFilename, bytes: encoder.encode(mdString) });

        // Ajout de l'index JSON récapitulatif
        const manifestJson = JSON.stringify({
            projectTitle: appState.title,
            archiveName: `${safeSlug}_archive_complete.zip`,
            exportedAt: new Date().toISOString(),
            includedFiles: {
                projectJson: jsonFilename,
                markdownBible: mdFilename,
                imagesFolder: folderPrefix
            },
            totalImages: manifestItems.length,
            images: manifestItems
        }, null, 2);
        zipFiles.push({ path: `${folderPrefix}/index_images.json`, bytes: encoder.encode(manifestJson) });

        const zipBlob = buildZipBlob(zipFiles);
        const url = URL.createObjectURL(zipBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${safeSlug}_archive_complete.zip`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        showToast(`📦 Archive « ${safeSlug}_archive_complete.zip » téléchargée (.json, .md + ${manifestItems.length} image(s)) !`);
    }

    // =========================================================================
    // V30 : IMPORT D'UNE ARCHIVE .ZIP EXPORTÉE (LECTEUR ZIP SANS DÉPENDANCE)
    // =========================================================================
    async function readZipEntries(arrayBuffer) {
        const bytes = new Uint8Array(arrayBuffer);
        const view = new DataView(arrayBuffer);
        const decoder = new TextDecoder('utf-8');

        // 1. Localiser la fin du répertoire central (EOCD)
        let eocd = -1;
        for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 65535); i--) {
            if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
        }
        if (eocd < 0) throw new Error("Archive ZIP invalide (répertoire central introuvable).");

        const total = view.getUint16(eocd + 10, true);
        let ptr = view.getUint32(eocd + 16, true);
        if (total === 0xffff || ptr === 0xffffffff) throw new Error("Archives ZIP64 non prises en charge.");

        // 2. Parcourir le répertoire central
        const entries = [];
        for (let n = 0; n < total; n++) {
            if (view.getUint32(ptr, true) !== 0x02014b50) throw new Error("Répertoire central corrompu.");
            const flags = view.getUint16(ptr + 8, true);
            const method = view.getUint16(ptr + 10, true);
            const compSize = view.getUint32(ptr + 20, true);
            const nameLen = view.getUint16(ptr + 28, true);
            const extraLen = view.getUint16(ptr + 30, true);
            const commentLen = view.getUint16(ptr + 32, true);
            const localOffset = view.getUint32(ptr + 42, true);
            const name = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
            entries.push({ name, method, compSize, localOffset, encrypted: !!(flags & 1) });
            ptr += 46 + nameLen + extraLen + commentLen;
        }

        // 3. Extraire le contenu de chaque fichier
        const files = [];
        for (const e of entries) {
            if (e.name.endsWith('/') || e.name.startsWith('__MACOSX/')) continue;
            if (e.encrypted) throw new Error("Archive protégée par mot de passe non prise en charge.");
            const lo = e.localOffset;
            if (view.getUint32(lo, true) !== 0x04034b50) throw new Error("En-tête de fichier corrompu : " + e.name);
            const dataStart = lo + 30 + view.getUint16(lo + 26, true) + view.getUint16(lo + 28, true);
            const raw = bytes.subarray(dataStart, dataStart + e.compSize);
            let data;
            if (e.method === 0) {
                data = raw;
            } else if (e.method === 8) {
                if (typeof DecompressionStream === 'undefined') throw new Error("Ce navigateur ne sait pas décompresser ce ZIP (mettez-le à jour).");
                const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
                data = new Uint8Array(await new Response(stream).arrayBuffer());
            } else {
                throw new Error("Méthode de compression non prise en charge (" + e.method + ") : " + e.name);
            }
            files.push({ path: e.name, bytes: data });
        }
        return files;
    }

    async function importProjectZIP(file) {
        try {
            showToast("📦 Lecture de l'archive .zip en cours...");
            const files = await readZipEntries(await file.arrayBuffer());
            const decoder = new TextDecoder('utf-8');
            const baseName = p => p.split('/').pop().toLowerCase();
            const depth = p => p.split('/').length;

            // Priorité 1 : le fichier projet .json (hors index_images.json)
            const jsonCandidates = files
                .filter(f => baseName(f.path).endsWith('.json') && baseName(f.path) !== 'index_images.json')
                .sort((a, b) => (baseName(b.path).endsWith('_projet.json') - baseName(a.path).endsWith('_projet.json')) || (depth(a.path) - depth(b.path)));

            for (const f of jsonCandidates) {
                try {
                    const imported = JSON.parse(decoder.decode(f.bytes));
                    if (imported && imported.characters && imported.scenes) {
                        applyImportedState(imported);
                        showToast(`📦 Archive importée : projet « ${imported.title || f.path} » chargé !`);
                        return;
                    }
                } catch (_) { /* on essaie le candidat suivant */ }
            }

            // Priorité 2 : repli sur la bible Markdown (.md)
            const mdFile = files.find(f => /\.(md|markdown)$/.test(baseName(f.path)));
            if (mdFile) {
                const parsedState = parseMarkdownToState(decoder.decode(mdFile.bytes), mdFile.path.split('/').pop());
                applyImportedState(parsedState);
                showToast("📦 Archive importée depuis le fichier Markdown (.md) !");
                return;
            }

            showToast("Aucun projet (.json ou .md) exploitable trouvé dans cette archive.", 6500);
        } catch (err) {
            console.error(err);
            showToast("Impossible de lire l'archive .zip : " + (err && err.message ? err.message : err), 6500);
        }
    }

    // =========================================================================
    // V30 : ZONES DE TEXTE — ÉCHAPPEMENT + AUTO-REDIMENSIONNEMENT
    // =========================================================================
    function escapeHtml(v) {
        return String(v == null ? '' : v)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    // Argument texte sûr dans un onclick="…" : littéral JS (JSON) puis échappement HTML (gère ' " \ et retours à la ligne)
    function jsArg(v) { return escapeHtml(JSON.stringify(String(v == null ? '' : v))); }
    // Comparaison de noms insensible à la casse, sans planter si le nom est absent
    function normName(v) { return String(v == null ? '' : v).trim().toLowerCase(); }
    function normAccentKey(v) {
        return String(v == null ? '' : v)
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/\s+/g, ' ').trim().toLowerCase();
    }
    // Associe « THÉODORE » à « Theodore Twombly », « SAMANTHA » à « Samantha (OS1) », « MARTIN » à « Marcel Martin (Bourvil) », etc.
    function findCharacterBySpeakerName(speakerName) {
        const chars = appState.characters || [];
        const sp = normAccentKey(speakerName);
        if (!sp) return null;
        let found = chars.find(c => normAccentKey(c.name) === sp);
        if (found) return found;
        found = chars.find(c => normAccentKey(String(c.name || '').replace(/\([^)]*\)/g, '')) === sp);
        if (found) return found;
        if (sp.length >= 3) {
            // Un prénom ou un nom seul (« JEAN ») ne désigne un personnage que s'il est sans ambiguïté :
            // avec « Jean Dupont » et « Jean Martin », on ne devine pas (sinon la mauvaise voix est attribuée en silence)
            const hits = chars.filter(c => {
                const base = normAccentKey(String(c.name || '').replace(/\([^)]*\)/g, ''));
                const tokens = base.match(/[a-z0-9]+/g) || [];
                return tokens.includes(sp);
            });
            if (hits.length === 1) return hits[0];
        }
        return null;
    }
    // Identifiant ASCII (accents retirés) pour fichiers / variables
    function slugAscii(v, fallback = 'x') {
        const t = String(v == null ? '' : v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
        return t || fallback;
    }

    function safeImageSrc(url) {
        if (typeof url !== 'string') return '';
        const trimmed = url.trim();
        if (!trimmed) return '';
        if (/^(data:image\/(?:png|jpeg|jpg|gif|webp|svg\+xml|avif|bmp);|https?:\/\/|blob:)/i.test(trimmed)) {
            // Auto-réparation des SVG contenant un '&' XML non échappé (sinon l'image reste blanche dans le navigateur)
            if (/^data:image\/svg\+xml;/i.test(trimmed) && !/;base64,/i.test(trimmed)) {
                const commaIdx = trimmed.indexOf(',');
                if (commaIdx !== -1) {
                    const header = trimmed.slice(0, commaIdx + 1);
                    const payload = trimmed.slice(commaIdx + 1);
                    try {
                        const decoded = decodeURIComponent(payload);
                        const fixed = decoded.replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;');
                        if (fixed !== decoded) {
                            return header + encodeURIComponent(fixed);
                        }
                    } catch (e) {
                        return header + payload.replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;');
                    }
                }
            }
            return trimmed;
        }
        return '';
    }

    function safeImageAttr(url) {
        return escapeHtml(safeImageSrc(url));
    }

    // Repli pour les navigateurs sans CSS « field-sizing: content »
    (function setupTextareaAutoGrow() {
        if (window.CSS && CSS.supports && CSS.supports('field-sizing', 'content')) return;

        function grow(ta) {
            if (!ta.offsetParent) return; // masqué (onglet inactif) : on ajustera à l'affichage
            const saved = [];
            for (let p = ta.parentElement; p; p = p.parentElement) saved.push([p, p.scrollTop]);
            const se = document.scrollingElement; if (se) saved.push([se, se.scrollTop]);

            const cs = getComputedStyle(ta);
            const border = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
            ta.style.height = 'auto';
            ta.style.height = Math.min(ta.scrollHeight + border, Math.round(window.innerHeight * 0.65)) + 'px';

            saved.forEach(([el, top]) => { if (el.scrollTop !== top) el.scrollTop = top; });
        }
        const growAll = () => document.querySelectorAll('textarea').forEach(grow);

        document.addEventListener('input', e => { if (e.target.tagName === 'TEXTAREA') grow(e.target); });
        window.addEventListener('resize', growAll);

        let queued = false;
        new MutationObserver(() => {
            if (queued) return;
            queued = true;
            requestAnimationFrame(() => { queued = false; growAll(); });
        }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });

        growAll();
    })();

