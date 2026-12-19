// HappyScenar — writing/studio-mode.js : mode écriture studio (Scrivener + Final Draft + Plottr + PureRef + Obsidian) (ex-07 §4)
    // =========================================================================
    // V67 : MODE ÉCRITURE STUDIO (SCRIVENER + FINAL DRAFT + PLOTTR + PUREREF + OBSIDIAN)
    // =========================================================================
    var wsSubView = 'script'; // 'script' | 'corkboard' | 'timeline'
    var wsActiveStepId = 1;
    var wsActiveSceneId = null;
    var wsFocusedBlockIdx = 0;
    var wsCorkFilter = 'all';
    var wsCurrentBlocks = [];
    var wsBinderOpen = true;
    var wsInspectorOpen = true;
    // v90 : sur smartphone / tablette étroite, les panneaux latéraux démarrent fermés (l'écriture passe d'abord)
    if (window.innerWidth <= 1020) {
        wsBinderOpen = false;
        wsInspectorOpen = false;
        try { applyWsPaneVisibility(); } catch (_) {}
    }
    var wsDragCardPayload = null;
    var pureRefImages = [];
    var pureRefIndex = 0;
    var pureRefZoom = 1;
    var wsAcItems = [];
    var wsAcSelected = 0;
    var wsAcBlockIdx = -1;

    function wsFindScene(stepId, sceneId) {
        const list = (appState.scenes && appState.scenes[stepId]) || [];
        return list.find(s => s.id === sceneId) || null;
    }

    function wsGetStepMeta(stepId) {
        if (Number(stepId) === 0) return UNCLASSIFIED_STEP;
        return HERO_STEPS.find(s => s.id === Number(stepId)) || HERO_STEPS[0];
    }

    function wsGetAllScenesFlat() {
        const out = [];
        (appState.scenes[0] || []).forEach((sc, idx) => {
            out.push({ step: UNCLASSIFIED_STEP, scene: sc, indexInStep: idx });
        });
        HERO_STEPS.forEach(st => {
            (appState.scenes[st.id] || []).forEach((sc, idx) => {
                out.push({ step: st, scene: sc, indexInStep: idx });
            });
        });
        return out;
    }

    function wsEnsureValidSelection() {
        if (wsActiveStepId !== null && wsActiveStepId !== undefined && wsActiveSceneId && wsFindScene(wsActiveStepId, wsActiveSceneId)) return;
        const curList = appState.scenes[appState.currentStepId] || [];
        if (curList.length > 0) {
            wsActiveStepId = appState.currentStepId;
            wsActiveSceneId = curList[0].id;
            return;
        }
        const all = wsGetAllScenesFlat();
        if (all.length > 0) {
            wsActiveStepId = all[0].step.id;
            wsActiveSceneId = all[0].scene.id;
            appState.currentStepId = wsActiveStepId;
        } else {
            wsActiveStepId = appState.currentStepId || 1;
            wsActiveSceneId = null;
        }
    }

    // Override openZenWriteView so switchView('write') & all callers render the V67 Studio
    function openZenWriteView() {
        if (typeof wsBinderOpen === 'undefined') wsBinderOpen = window.innerWidth > 1020;
        if (typeof wsInspectorOpen === 'undefined') wsInspectorOpen = window.innerWidth > 1020;
        if (!wsSubView) wsSubView = 'script';
        wsEnsureValidSelection();
        if (window.innerWidth <= 1020) {
            wsBinderOpen = false;
            wsInspectorOpen = false;
        }
        applyWsPaneVisibility();
        setWsSubView(wsSubView, true);
        renderWsBinder();
        renderWsInspector();
        updateWsLiveStats();
        if (typeof updateUnifiedWelcomeUI === 'function') updateUnifiedWelcomeUI();
    }

    // Override syncZenTextToAppState so leaving Mode Écriture saves cleanly without overwriting with hidden textarea
    function syncZenTextToAppState(forceSave = false) {
        if (wsActiveSceneId && Array.isArray(wsCurrentBlocks) && wsCurrentBlocks.length > 0) {
            wsCommitBlocksToActiveScene(false);
        }
        if (forceSave) {
            saveData();
            renderStepsList();
            renderStepCoach();
            renderScenes();
            renderCreativeProgressBar();
        }
    }

    function switchFromWriteToNormal() {
        syncZenTextToAppState(true);
        document.body.classList.remove('zen-fullscreen');
        const fsBtn = document.getElementById('zenFullscreenBtn');
        if (fsBtn) fsBtn.textContent = '⛶ Plein écran';
        if (wsActiveStepId) appState.currentStepId = wsActiveStepId;
        switchView('structure');
        showToast("🗺️ Mode Normal : vos scènes sont synchronisées !");
    }

    // Override applyZenImportedText so PDF/Word/TXT/MD import populates the Studio directly!
    let zenImportSeq = 0;
    function applyZenImportedText(extractedText, mode, fileName) {
        let prepared = (extractedText || '').trim();
        if (!prepared) return;
        const hasStepHeader = /^#\s*(?:e|é)tape\s*\d{1,2}\b/im.test(prepared);
        if (!hasStepHeader) {
            const st = HERO_STEPS.find(s => s.id === (wsActiveStepId || appState.currentStepId || 1)) || HERO_STEPS[0];
            prepared = `#etape ${st.id} — ${st.title.replace(/^\d+\.\s*/, '')}\n\n${prepared}`;
        }
        const parsed = parseZenTextToStepScenes(prepared, 'all');
        let importedCount = 0;
        // Les scènes analysées portent synopsisLines / dialogueLines / charIds : on les convertit en vraies scènes
        // (avant v67.2, les champs « synopsis » et « dialogue » n'existaient pas sur ces objets : tout le texte importé était perdu)
        const toAppScene = (sc) => {
            const scene = {
                id: createUID(),
                heading: (sc.heading || 'INT. SCÈNE - JOUR').toUpperCase(),
                synopsis: (sc.synopsisLines || []).join('\n'),
                dialogue: (sc.dialogueLines || []).join('\n'),
                soundAmbience: sc.soundAmbience || '',
                conflict: sc.conflict || '',
                durationSec: sc.durationSec || 0,
                characterIds: Array.from(sc.charIds || []),
                image: '', imagePrompt: '', videoPrompt: '', lockCharStyle: true
            };
            if (sc.musicTitle) { const m = ensureSceneMusic(scene); m.title = sc.musicTitle; }
            return scene;
        };
        HERO_STEPS.forEach(st => {
            const incoming = parsed.resultByStep[st.id] || [];
            if (mode === 'replace') {
                appState.scenes[st.id] = incoming.map(toAppScene);
                importedCount += incoming.length;
            } else if (incoming.length > 0) {
                if (!appState.scenes[st.id]) appState.scenes[st.id] = [];
                incoming.forEach(sc => { appState.scenes[st.id].push(toAppScene(sc)); importedCount++; });
            }
        });
        wsActiveSceneId = null;
        wsEnsureValidSelection();
        saveData();
        renderStepsList();
        renderStepCoach();
        renderScenes();
        renderCharactersSidebar();
        renderCreativeProgressBar();
        openZenWriteView();
        showToast(`📄 « ${fileName} » importé (${importedCount} scène${importedCount > 1 ? 's' : ''}) !`);
    }

    function toggleWsBinder() {
        wsBinderOpen = !wsBinderOpen;
        if (window.innerWidth <= 1020 && wsBinderOpen) wsInspectorOpen = false;
        applyWsPaneVisibility();
    }

    function toggleWsInspector() {
        wsInspectorOpen = !wsInspectorOpen;
        if (window.innerWidth <= 1020 && wsInspectorOpen) wsBinderOpen = false;
        applyWsPaneVisibility();
        if (wsInspectorOpen) {
            renderWsInspector();
            if (!wsFindScene(wsActiveStepId, wsActiveSceneId)) showToast('🔍 Sélectionnez une scène pour voir son Inspecteur.');
        }
    }

    function setWsSubView(view, skipCommit = false) {
        if (!skipCommit && wsSubView === 'script' && wsActiveSceneId) {
            wsCommitBlocksToActiveScene(false);
        }
        if (typeof hideFwSelectionBar === 'function') hideFwSelectionBar();
        wsSubView = ['freewrite', 'script', 'corkboard', 'timeline'].includes(view) ? view : 'script';
        ['freewrite', 'script', 'corkboard', 'timeline'].forEach(v => {
            const btn = document.getElementById('wsTabBtn_' + v);
            const panel = document.getElementById('wsView' + v.charAt(0).toUpperCase() + v.slice(1));
            if (btn) btn.classList.toggle('active', v === wsSubView);
            if (panel) panel.classList.toggle('hidden', v !== wsSubView);
        });
        if (wsSubView === 'freewrite') renderWsFreeWrite();
        if (wsSubView === 'script') renderWsScriptSheet();
        if (wsSubView === 'corkboard') renderWsCorkboard();
        if (wsSubView === 'timeline') renderWsTimeline();
    }

    function wsStartFreeWrite() {
        dismissUnifiedWelcome(false);
        setWsSubView('freewrite');
        setTimeout(() => {
            const ta = document.getElementById('freeDraftTextarea');
            if (ta) ta.focus();
        }, 40);
    }

    function wsStartBlankFirstScene() {
        dismissUnifiedWelcome(false);
        wsAddSceneInStep(appState.currentStepId || 1);
    }

    function wsSelectScene(stepId, sceneId, openInScript = false) {
        if (wsActiveSceneId && wsSubView === 'script') {
            wsCommitBlocksToActiveScene(false);
        }
        wsActiveStepId = Number(stepId);
        wsActiveSceneId = sceneId;
        if (Number(stepId) >= 1) {
            appState.currentStepId = Number(stepId);
            const coachSel = document.getElementById('coachStepSelect');
            if (coachSel) coachSel.value = String(stepId);
        }
        if (openInScript) setWsSubView('script', true);
        else if (wsSubView === 'script') renderWsScriptSheet();
        renderWsBinder();
        renderWsInspector();
        if (window.innerWidth <= 1020) {
            wsBinderOpen = false;
            applyWsPaneVisibility();
        }
    }

    function wsAddSceneInStep(stepId, presetCharId = null) {
        if (!appState.scenes[stepId]) appState.scenes[stepId] = [];
        const sc = {
            id: createUID(),
            heading: 'INT. NOUVEAU LIEU - JOUR',
            synopsis: '',
            dialogue: '',
            soundAmbience: '',
            conflict: '',
            durationSec: 15,
            characterIds: presetCharId ? [presetCharId] : [],
            image: '',
            imagePrompt: '',
            videoPrompt: '',
            lockCharStyle: true
        };
        appState.scenes[stepId].push(sc);
        saveData();
        wsSelectScene(stepId, sc.id, true);
        updateWsLiveStats();
        if (typeof updateUnifiedWelcomeUI === 'function') updateUnifiedWelcomeUI();
        setTimeout(() => {
            const firstInput = document.querySelector('#wsScriptPage .ws-fd-input');
            if (firstInput) { firstInput.focus(); firstInput.select(); }
        }, 40);
    }

    function updateWsLiveStats() {
        const el = document.getElementById('zenLiveStats');
        if (!el) return;
        let totalScenes = 0, coveredSteps = 0, words = 0;
        const inbox = appState.scenes[0] || [];
        totalScenes += inbox.length;
        inbox.forEach(sc => {
            const txt = `${sc.heading || ''} ${sc.synopsis || ''} ${sc.dialogue || ''}`.trim();
            if (txt) words += txt.split(/\s+/).filter(Boolean).length;
        });
        HERO_STEPS.forEach(st => {
            const arr = appState.scenes[st.id] || [];
            if (arr.length > 0) coveredSteps++;
            totalScenes += arr.length;
            arr.forEach(sc => {
                const txt = `${sc.heading || ''} ${sc.synopsis || ''} ${sc.dialogue || ''}`.trim();
                if (txt) words += txt.split(/\s+/).filter(Boolean).length;
            });
        });
        const fwWords = (appState.freeDraft || '').trim() ? (appState.freeDraft || '').trim().split(/\s+/).filter(Boolean).length : 0;
        const inboxSuffix = inbox.length > 0 ? ` (${inbox.length} vrac)` : '';
        const fwSuffix = fwWords > 0 ? ` • 🗒️ ${fwWords} m.` : '';
        el.textContent = `${words} mots • ${totalScenes} scène${totalScenes > 1 ? 's' : ''}${inboxSuffix} • ${coveredSteps}/12 étapes${fwSuffix}`;
    }

