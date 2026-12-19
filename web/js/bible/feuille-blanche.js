// HappyScenar — bible/feuille-blanche.js : Feuille Blanche live — reconnaissance visuelle, surlignage & correctifs V70.2 (ex-08a §3)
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

