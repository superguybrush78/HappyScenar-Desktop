// HappyScenar — writing/free-write.js : feuille blanche intuitive, sélection flottante & analyse a posteriori (ex-07 §8)
    // =========================================================================
    // V68 : FEUILLE BLANCHE INTUITIVE, SÉLECTION FLOTTANTE & ANALYSE A POSTERIORI
    // =========================================================================
    var fwLastSelection = { text: '', start: 0, end: 0 };
    var fwAnalyzedData = { characters: [], scenes: [], locations: [] };
    var fwSaveTimer = null;

    function wsMoveActiveSceneToStep(toStepId) {
        toStepId = Number(toStepId);
        if (toStepId === wsActiveStepId) return;
        const srcArr = appState.scenes[wsActiveStepId] || [];
        const idx = srcArr.findIndex(s => s.id === wsActiveSceneId);
        if (idx === -1) return;
        if (wsSubView === 'script') wsCommitBlocksToActiveScene(false);
        const [moved] = srcArr.splice(idx, 1);
        if (!appState.scenes[toStepId]) appState.scenes[toStepId] = [];
        appState.scenes[toStepId].push(moved);
        wsActiveStepId = toStepId;
        if (toStepId >= 1) appState.currentStepId = toStepId;
        saveData();
        renderWsBinder();
        if (wsSubView === 'script') renderWsScriptSheet();
        if (wsSubView === 'corkboard') renderWsCorkboard();
        if (wsSubView === 'timeline') renderWsTimeline();
        renderWsInspector();
        updateWsLiveStats();
        showToast(toStepId === 0 ? '📥 Scène déplacée vers Non classé.' : `📌 Scène classée dans l'Étape ${toStepId} !`);
    }

    function renderWsFreeWrite() {
        const ta = document.getElementById('freeDraftTextarea');
        if (ta && ta.value !== (appState.freeDraft || '')) {
            ta.value = appState.freeDraft || '';
        }
        updateFwStats();
        renderFwExtractedRibbon();
    }

    function updateFwStats() {
        const el = document.getElementById('fwLiveStats');
        const txt = (appState.freeDraft || '').trim();
        const words = txt ? txt.split(/\s+/).filter(Boolean).length : 0;
        const paras = txt ? txt.split(/\n\s*\n/).filter(p => p.trim()).length : 0;
        const mins = Math.max(1, Math.round(words / 180));
        if (el) el.textContent = `${words} mot${words > 1 ? 's' : ''} • ${paras} paragraphe${paras > 1 ? 's' : ''}${words > 40 ? ' • ~' + mins + ' min' : ''}`;
        updateWsLiveStats();
    }

    function renderFwExtractedRibbon() {
        const rib = document.getElementById('fwExtractedRibbon');
        if (!rib) return;
        const list = appState.freeDraftExtracts || [];
        if (list.length === 0) {
            rib.innerHTML = `<span style="font-size:0.73rem; color:var(--text-muted);">Éléments classés depuis cette feuille : surlignez un mot ou un passage pour créer un personnage, un lieu, un objet, un fait ou une scène.</span>`;
            return;
        }
        rib.innerHTML = `<span style="font-size:0.72rem; color:var(--text-muted); font-weight:700;">Classés (${list.length}) :</span>` +
            list.slice(-18).map((item, idx) => {
                const ico = item.type === 'char' ? '👤' : (item.type === 'loc' ? '📍' : (item.type === 'item' ? '🎒' : (item.type === 'fact' ? '📜' : (item.type === 'scene' ? '🎬' : '🎨'))));
                const cls = item.type === 'char' ? 'type-char' : (item.type === 'item' ? 'type-item' : (item.type === 'fact' ? 'type-fact' : ((item.type === 'scene' || item.type === 'loc') ? 'type-scene' : 'type-mood')));
                return `<button type="button" class="fw-ext-chip ${cls}" onclick="fwJumpToExtract(${list.length - Math.min(list.length, 18) + idx})" title="Ouvrir cet élément">${ico} ${escapeHtml(item.label)}</button>`;
            }).join('');
    }

    function fwJumpToExtract(idx) {
        const item = (appState.freeDraftExtracts || [])[idx];
        if (!item) return;
        if (item.type === 'char') {
            appState.selectedCharId = item.targetId;
            switchView('characters');
            renderCharactersSidebar();
            renderCharacterEditor();
        } else if (item.type === 'scene') {
            wsSelectScene(item.stepId ?? 0, item.targetId, true);
        } else if (item.type === 'loc') {
            appState.selectedLocId = item.targetId;
            switchView('characters');
            setBibleSection('locations');
        } else if (item.type === 'item') {
            appState.selectedItemId = item.targetId;
            switchView('characters');
            setBibleSection('items');
        } else if (item.type === 'fact') {
            appState.selectedFactId = item.targetId;
            switchView('characters');
            setBibleSection('facts');
        } else if (item.type === 'mood') {
            switchView('moodboard');
            renderMoodboard();
        }
    }

    function fwRecordExtract(type, label, targetId, stepId = 0) {
        if (!Array.isArray(appState.freeDraftExtracts)) appState.freeDraftExtracts = [];
        appState.freeDraftExtracts.push({ type, label: String(label).slice(0, 42), targetId, stepId });
        renderFwExtractedRibbon();
    }

    function fwClearDraft() {
        if (!(appState.freeDraft || '').trim()) return;
        if (!confirm("Vider le texte de la Feuille Blanche ? (Les scènes et personnages déjà classés sont conservés.)")) return;
        appState.freeDraft = "";
        const ta = document.getElementById('freeDraftTextarea');
        if (ta) ta.value = "";
        saveData();
        updateFwStats();
        showToast("🗑️ Feuille Blanche vidée.");
    }

    function hideFwSelectionBar() {
        const bar = document.getElementById('fwSelectionBar');
        if (bar) bar.classList.add('hidden');
    }

    function showFwSelectionBar(clientX, clientY) {
        const ta = document.getElementById('freeDraftTextarea');
        const bar = document.getElementById('fwSelectionBar');
        if (!ta || !bar) return;
        const start = ta.selectionStart, end = ta.selectionEnd;
        const selected = ta.value.slice(start, end).trim();
        if (!selected || selected.length < 2) {
            hideFwSelectionBar();
            return;
        }
        fwLastSelection = { text: selected, start, end };
        bar.classList.remove('hidden');
        const bw = bar.offsetWidth || 460;
        const bh = bar.offsetHeight || 44;
        const left = Math.max(10, Math.min(window.innerWidth - bw - 10, (clientX || window.innerWidth / 2) - bw / 2));
        const top = Math.max(60, Math.min(window.innerHeight - bh - 12, (clientY || 180) - bh - 14));
        bar.style.left = left + 'px';
        bar.style.top = top + 'px';
    }

    // Parse a raw text chunk into { heading, synopsis, dialogue, charIds }
    function fwParseChunkToSceneData(rawText, fallbackIdx = 1) {
        const lines = (rawText || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        let heading = `INT. SCÈNE ${fallbackIdx} - JOUR`;
        const synopsisLines = [];
        const dialogueLines = [];
        const charIds = new Set();

        const matchCharId = (nameStr) => {
            const clean = nameStr.replace(/^@/, '').trim().toLowerCase();
            if (!clean) return null;
            const found = (appState.characters || []).find(c =>
                c.name.toLowerCase() === clean || c.name.toLowerCase().split(' ')[0] === clean
            );
            return found ? found.id : null;
        };

        lines.forEach((line, i) => {
            if (i === 0 && (/^(INT\.|EXT\.|INT\/EXT\.|EXT\/INT\.|I\/E\.)/i.test(line) || (line.length <= 58 && !/[.!?]$/.test(line) && !line.includes(':')))) {
                heading = /^(INT\.|EXT\.)/i.test(line) ? line.toUpperCase() : `INT. ${line.toUpperCase()}`;
                return;
            }
            // Dialogue format: NOM : réplique  or  — réplique / « réplique »
            const dlgMatch = line.match(/^@?([A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ0-9'\- ]{1,30}?)\s*(?:\(([^)]+)\))?\s*:\s*(.+)$/);
            if (dlgMatch) {
                const spk = dlgMatch[1].trim();
                const dir = dlgMatch[2] ? ` (${dlgMatch[2].trim()})` : '';
                dialogueLines.push(`${spk}${dir} : ${dlgMatch[3].trim()}`);
                const cid = matchCharId(spk);
                if (cid) charIds.add(cid);
                return;
            }
            if (/^[—–\-«"]/.test(line) && line.length > 3) {
                dialogueLines.push(line.replace(/^[—–\-]\s*/, ''));
                return;
            }
            synopsisLines.push(line);
        });

        // Scan known character names mentioned in text
        const lowerAll = rawText.toLowerCase();
        (appState.characters || []).forEach(c => {
            const first = (c.name || '').trim().split(/\s+/)[0];
            if (first && first.length >= 3 && new RegExp('\\b' + first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(lowerAll)) {
                charIds.add(c.id);
            }
        });

        return {
            heading,
            synopsis: synopsisLines.join('\n'),
            dialogue: dialogueLines.join('\n'),
            characterIds: Array.from(charIds)
        };
    }

    function fwCreateCharacterHelper(rawName, archetype = "Allié", extraNotes = "") {
        const cleanName = (rawName || '').replace(/^[@#\-—«"']+|[.,:;!?»"']+$/g, '').trim();
        if (!cleanName) return null;
        const existing = (appState.characters || []).find(c => c.name.toLowerCase() === cleanName.toLowerCase());
        if (existing) return { char: existing, created: false };
        const newChar = {
            id: createUID(),
            name: cleanName,
            archetype: archetype || "Allié",
            avatarSource: "archetype",
            spStudioConfig: getArchetypeSpConfig(archetype || "Allié"),
            image: getArchetypeAvatarSVG(archetype || "Allié"),
            appearance: extraNotes || "",
            imagePrompt: "",
            videoPrompt: "",
            wound: "", lie: "", want: "", need: "",
            arcStart: "", arcEnd: "",
            q_arch_1: "", q_arch_2: ""
        };
        appState.characters.push(newChar);
        return { char: newChar, created: true };
    }

    function fwCreateMoodCardHelper(title, noteText) {
        if (!Array.isArray(appState.moodboard)) appState.moodboard = [];
        const safeTitle = String(title || 'Lieu / Ambiance').slice(0, 48);
        const safeExcerpt = String(noteText || '').slice(0, 140);
        const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 225'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='%231b2434'/><stop offset='100%' stop-color='%230d1118'/></linearGradient></defs><rect width='400' height='225' fill='url(%23g)'/><rect x='14' y='14' width='372' height='197' rx='10' fill='none' stroke='%23d4af37' stroke-opacity='0.5' stroke-dasharray='5 5'/><text x='28' y='52' fill='%23d4af37' font-family='sans-serif' font-size='13' font-weight='bold'>NOTE D'AMBIANCE / LIEU</text><text x='28' y='92' fill='%23f8fafc' font-family='Georgia,serif' font-size='20' font-weight='bold'>${encodeURIComponent(safeTitle)}</text><text x='28' y='132' fill='%2394a3b8' font-family='sans-serif' font-size='12'>${encodeURIComponent(safeExcerpt.slice(0, 56))}</text><text x='28' y='152' fill='%2394a3b8' font-family='sans-serif' font-size='12'>${encodeURIComponent(safeExcerpt.slice(56, 112))}</text></svg>`;
        const item = {
            id: createUID(),
            image: `data:image/svg+xml;utf8,${svg}`,
            caption: `${safeTitle}${safeExcerpt && safeExcerpt !== safeTitle ? ' — ' + safeExcerpt : ''}`,
            tag: "Décor & Lieu",
            prompt: "",
            palette: ["#1b2434", "#d4af37", "#0d1118"]
        };
        appState.moodboard.push(item);
        return item;
    }

    function fwClassifySelectionAsCharacter() {
        const sel = fwLastSelection.text;
        if (!sel) return;
        const nameGuess = sel.split(/[\n.,;:!?]/)[0].trim().slice(0, 40);
        const res = fwCreateCharacterHelper(nameGuess, "Allié", sel.length > nameGuess.length ? sel : "");
        if (!res) return;
        fwRecordExtract('char', res.char.name, res.char.id, 0);
        saveData();
        renderCharactersSidebar();
        renderWsInspector();
        hideFwSelectionBar();
        showToast(res.created ? `👤 Personnage « ${res.char.name} » créé !` : `👤 « ${res.char.name} » existe déjà (lié).`);
    }

    function fwClassifySelectionAsScene() {
        const sel = fwLastSelection.text;
        if (!sel) return;
        const targetStep = parseInt(document.getElementById('fwSelTargetStep')?.value || '0', 10);
        if (!appState.scenes[targetStep]) appState.scenes[targetStep] = [];
        const parsed = fwParseChunkToSceneData(sel, appState.scenes[targetStep].length + 1);
        const sc = {
            id: createUID(),
            heading: parsed.heading,
            synopsis: parsed.synopsis,
            dialogue: parsed.dialogue,
            soundAmbience: '',
            conflict: '',
            durationSec: 15,
            characterIds: parsed.characterIds,
            image: '', imagePrompt: '', videoPrompt: '', lockCharStyle: true
        };
        appState.scenes[targetStep].push(sc);
        fwRecordExtract('scene', sc.heading, sc.id, targetStep);
        saveData();
        renderWsBinder();
        updateWsLiveStats();
        hideFwSelectionBar();
        const dest = targetStep === 0 ? '📥 Non classé' : `Étape ${targetStep}`;
        showToast(`🎬 Scène extraite dans ${dest} !`);
    }

    function fwClassifySelectionAsDialogue() {
        const sel = fwLastSelection.text;
        if (!sel) return;
        let sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        let stepUsed = wsActiveStepId;
        if (!sc) {
            if (!appState.scenes[0]) appState.scenes[0] = [];
            sc = {
                id: createUID(),
                heading: 'INT. DIALOGUE EN VRAC - JOUR',
                synopsis: '', dialogue: '', soundAmbience: '', conflict: '',
                durationSec: 15, characterIds: [], image: '', imagePrompt: '', videoPrompt: '', lockCharStyle: true
            };
            appState.scenes[0].push(sc);
            stepUsed = 0;
            wsActiveStepId = 0;
            wsActiveSceneId = sc.id;
        }
        sc.dialogue = sc.dialogue ? `${sc.dialogue}\n${sel}` : sel;
        sc.wsBlocks = null;
        fwRecordExtract('scene', `💬 ${sc.heading}`, sc.id, stepUsed);
        saveData();
        renderWsBinder();
        updateWsLiveStats();
        hideFwSelectionBar();
        showToast(`💬 Dialogue ajouté à « ${sc.heading} » !`);
    }

    function fwClassifySelectionAsMood() {
        const sel = fwLastSelection.text;
        if (!sel) return;
        const firstLine = sel.split(/\r?\n/)[0].trim();
        const title = firstLine.length <= 42 ? firstLine : firstLine.slice(0, 39) + '…';
        const item = fwCreateMoodCardHelper(title, sel);
        fwRecordExtract('mood', title, item.id, 0);
        saveData();
        hideFwSelectionBar();
        showToast(`🎨 Note « ${title} » ajoutée au Moodboard !`);
    }

    function fwQuickSplitIntoUnclassified() {
        const txt = (appState.freeDraft || '').trim();
        if (!txt) { showToast("⚠️ La Feuille Blanche est vide."); return; }
        let chunks = txt.split(/\n\s*---\s*\n/).map(c => c.trim()).filter(Boolean);
        if (chunks.length <= 1) {
            chunks = txt.split(/\n\s*\n/).map(c => c.trim()).filter(Boolean);
        }
        if (chunks.length === 0) return;
        if (!confirm(`Découper votre Feuille Blanche en ${chunks.length} scène${chunks.length > 1 ? 's' : ''} dans « 📥 Non classé » ?`)) return;
        if (!appState.scenes[0]) appState.scenes[0] = [];
        chunks.forEach((chunk, i) => {
            const parsed = fwParseChunkToSceneData(chunk, appState.scenes[0].length + 1);
            const sc = {
                id: createUID(),
                heading: parsed.heading,
                synopsis: parsed.synopsis,
                dialogue: parsed.dialogue,
                soundAmbience: '', conflict: '', durationSec: 15,
                characterIds: parsed.characterIds,
                image: '', imagePrompt: '', videoPrompt: '', lockCharStyle: true
            };
            appState.scenes[0].push(sc);
            fwRecordExtract('scene', sc.heading, sc.id, 0);
        });
        saveData();
        renderWsBinder();
        updateWsLiveStats();
        setWsSubView('corkboard');
        setWsCorkFilter('0');
        showToast(`✂️ ${chunks.length} scène${chunks.length > 1 ? 's' : ''} créée${chunks.length > 1 ? 's' : ''} dans Non classé ! Glissez-les vers vos étapes.`);
    }

