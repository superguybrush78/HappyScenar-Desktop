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

    // ---------- MODALE SEMI-AUTOMATIQUE : DÉTECTER & CLASSER ----------
    function openFwAnalyzeModal(mode = 'offline') {
        const txt = (appState.freeDraft || '').trim();
        if (!txt) {
            showToast("⚠️ Écrivez d'abord quelques lignes dans la Feuille Blanche.");
            return;
        }
        document.getElementById('fwAnalyzeModal').classList.remove('hidden');
        if (mode === 'ai') runFwGeminiAnalysis();
        else runFwOfflineAnalysis();
    }

    function closeFwAnalyzeModal() {
        document.getElementById('fwAnalyzeModal').classList.add('hidden');
    }

    function setFwAnalyzeTabUI(mode) {
        document.getElementById('fwAnalyzeTab_offline')?.classList.toggle('active', mode === 'offline');
        document.getElementById('fwAnalyzeTab_ai')?.classList.toggle('active', mode === 'ai');
    }

    function runFwOfflineAnalysis() {
        setFwAnalyzeTabUI('offline');
        const txt = (appState.freeDraft || '').trim();
        const statusEl = document.getElementById('fwAnalyzeStatus');

        // 1. Detect candidate characters (dialogue prefixes + recurring capitalized words)
        const STOPWORDS = new Set([
            'le','la','les','un','une','des','du','de','au','aux','et','ou','mais','donc','or','ni','car',
            'ce','cet','cette','ces','mon','ton','son','ma','ta','sa','mes','tes','ses','notre','votre','leur',
            'je','tu','il','elle','on','nous','vous','ils','elles','qui','que','quoi','dont','où','quand','comme',
            'dans','sur','sous','avec','sans','pour','par','vers','chez','entre','devant','derrière','après','avant',
            'pendant','depuis','alors','puis','ensuite','enfin','tout','tous','toute','toutes','très','plus','moins',
            'bien','mal','ici','là','oui','non','pas','ne','est','sont','était','être','avoir','fait','dit','va',
            'int','ext','jour','nuit','soir','matin','aube','crépuscule','scène','acte','étape','chapitre','voix','off',
            'lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche','janvier','février','mars','avril','mai',
            'juin','juillet','août','septembre','octobre','novembre','décembre','france','paris','terre','monde','temps'
        ]);
        const charCounts = new Map();
        const addCand = (name, weight = 1) => {
            const clean = name.trim();
            if (clean.length < 2 || clean.length > 26) return;
            if (STOPWORDS.has(clean.toLowerCase())) return;
            const key = clean.toLowerCase();
            const cur = charCounts.get(key) || { name: clean, count: 0 };
            cur.count += weight;
            charCounts.set(key, cur);
        };

        // Dialogue speakers (high confidence)
        txt.split(/\r?\n/).forEach(line => {
            const m = line.trim().match(/^@?([A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'\-]{1,22})\s*(?:\([^)]+\))?\s*:/);
            if (m) addCand(m[1], 4);
        });
        // Capitalized words mid-sentence
        const midMatches = txt.matchAll(/(?:[^.!?\n]\s+)([A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ'\-]{2,20})\b/g);
        for (const m of midMatches) addCand(m[1], 1);

        const existingNames = new Set((appState.characters || []).map(c => c.name.toLowerCase()));
        const characters = Array.from(charCounts.values())
            .filter(x => x.count >= 2)
            .sort((a, b) => b.count - a.count)
            .slice(0, 12)
            .map(x => ({
                name: x.name,
                archetype: 'Allié',
                note: `Mentionné (${x.count}x)`,
                exists: existingNames.has(x.name.toLowerCase()),
                checked: !existingNames.has(x.name.toLowerCase())
            }));

        // 2. Detect locations (INT./EXT. lines + recurring place phrases)
        const locSet = new Map();
        txt.split(/\r?\n/).forEach(line => {
            const t = line.trim();
            if (/^(INT\.|EXT\.|INT\/EXT\.)/i.test(t)) {
                const clean = t.toUpperCase();
                locSet.set(clean, { title: clean, note: 'En-tête de lieu détecté', checked: true });
            }
        });
        const placeMatches = txt.matchAll(/\b(?:dans|devant|derrière|à l'intérieur de|au cœur de)\s+((?:le|la|l'|un|une)\s+[a-zà-öø-ÿ'\-]{3,22}(?:\s+[a-zà-öø-ÿ'\-]{3,20})?)/gi);
        for (const pm of placeMatches) {
            const label = pm[1].trim();
            const key = label.toLowerCase();
            if (!locSet.has(key) && locSet.size < 8) {
                locSet.set(key, { title: label.charAt(0).toUpperCase() + label.slice(1), note: 'Lieu / décor repéré dans le texte', checked: false });
            }
        }
        const locations = Array.from(locSet.values()).slice(0, 8);

        // 3. Detect candidate scenes
        let chunks = txt.split(/\n\s*---\s*\n/).map(c => c.trim()).filter(Boolean);
        if (chunks.length <= 1) {
            // Try splitting by INT./EXT. headers
            const byHeader = txt.split(/(?=^(?:INT\.|EXT\.|INT\/EXT\.))/im).map(c => c.trim()).filter(Boolean);
            if (byHeader.length > 1) chunks = byHeader;
            else chunks = txt.split(/\n\s*\n/).map(c => c.trim()).filter(Boolean);
        }
        const scenes = chunks.map((ch, idx) => {
            const p = fwParseChunkToSceneData(ch, idx + 1);
            const dlgCount = p.dialogue ? p.dialogue.split('\n').filter(Boolean).length : 0;
            return {
                heading: p.heading,
                synopsis: p.synopsis,
                dialogue: p.dialogue,
                characterIds: p.characterIds,
                dlgCount,
                stepId: 0,
                reason: '',
                checked: true
            };
        });

        fwAnalyzedData = { characters, scenes, locations };
        if (statusEl) statusEl.textContent = `${characters.length} perso(s) • ${locations.length} lieu(x) • ${scenes.length} scène(s) détecté(s)`;
        renderFwAnalyzeResults();
    }

    async function runFwGeminiAnalysis() {
        setFwAnalyzeTabUI('ai');
        const key = getGeminiKey();
        const body = document.getElementById('fwAnalyzeBody');
        const statusEl = document.getElementById('fwAnalyzeStatus');
        if (!key) {
            if (statusEl) statusEl.textContent = "Clé API Gemini requise";
            body.innerHTML = `
                <div class="fw-analyze-section" style="text-align:center; padding:26px;">
                    <p style="font-size:0.9rem; color:var(--text-main); margin-bottom:10px;">🔑 Configurez votre clé API Gemini pour bénéficier du découpage dramaturgique automatique (suggestions d'étapes du Voyage du Héros et d'archétypes).</p>
                    <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
                        <button type="button" class="btn" onclick="closeFwAnalyzeModal(); openApiModal();">⚙️ Configurer clé Gemini</button>
                        <button type="button" class="btn btn-secondary" onclick="runFwOfflineAnalysis()">⚡ Revenir à l'analyse Hors-Ligne</button>
                    </div>
                </div>
            `;
            return;
        }

        if (statusEl) statusEl.textContent = "⏳ Analyse Gemini en cours...";
        body.innerHTML = `<div class="fw-analyze-section" style="text-align:center; padding:34px; color:#c4b5fd;">✨ Gemini analyse votre brouillon libre pour extraire personnages, lieux et scènes...</div>`;

        const draftText = (appState.freeDraft || '').trim().slice(0, 14000);
        const prompt = `Tu es un script doctor expert du Voyage du Héros (12 étapes). Analyse ce brouillon libre d'auteur et réponds UNIQUEMENT en JSON valide (sans bloc markdown) avec cette structure exacte :
{
  "characters": [{"name": "Nom", "archetype": "Héros|Mentor|Ombre|Métamorphe|Gardien du Seuil|Allié|Messager|Fripon", "note": "courte description"}],
  "locations": [{"title": "Nom du lieu/ambiance", "note": "description visuelle courte"}],
  "scenes": [{"heading": "INT./EXT. LIEU - MOMENT", "synopsis": "action résumée", "dialogue": "NOM : réplique (si présent, sinon vide)", "stepId": 1, "reason": "pourquoi cette étape (0 si non classable, sinon 1 à 12)"}]
}

Brouillon :
${draftText}`;

        try {
            const resp = await fetch(geminiEndpoint(), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { responseMimeType: "application/json", temperature: 0.3 }
                })
            });
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            const data = await resp.json();
            let raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            raw = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
            const parsed = JSON.parse(raw);

            const existingNames = new Set((appState.characters || []).map(c => c.name.toLowerCase()));
            fwAnalyzedData = {
                characters: (parsed.characters || []).map(c => ({
                    name: String(c.name || '').trim(),
                    archetype: c.archetype || 'Allié',
                    note: String(c.note || ''),
                    exists: existingNames.has(String(c.name || '').trim().toLowerCase()),
                    checked: !existingNames.has(String(c.name || '').trim().toLowerCase())
                })).filter(c => c.name),
                locations: (parsed.locations || []).map(l => ({
                    title: String(l.title || '').trim(),
                    note: String(l.note || ''),
                    checked: true
                })).filter(l => l.title),
                scenes: (parsed.scenes || []).map((s, i) => ({
                    heading: String(s.heading || `INT. SCÈNE ${i + 1} - JOUR`).toUpperCase(),
                    synopsis: String(s.synopsis || ''),
                    dialogue: String(s.dialogue || ''),
                    characterIds: [],
                    dlgCount: s.dialogue ? String(s.dialogue).split('\n').filter(Boolean).length : 0,
                    stepId: Math.max(0, Math.min(12, parseInt(s.stepId, 10) || 0)),
                    reason: String(s.reason || ''),
                    checked: true
                }))
            };
            if (statusEl) statusEl.textContent = `✨ Gemini : ${fwAnalyzedData.characters.length} perso(s) • ${fwAnalyzedData.locations.length} lieu(x) • ${fwAnalyzedData.scenes.length} scène(s)`;
            renderFwAnalyzeResults();
        } catch (err) {
            if (statusEl) statusEl.textContent = "Erreur Gemini";
            body.innerHTML = `<div class="fw-analyze-section" style="color:#fca5a5;">⚠️ Impossible de joindre Gemini (${escapeHtml(err.message)}). <button type="button" class="btn-mini" style="margin-left:8px;" onclick="runFwOfflineAnalysis()">Utiliser l'analyse Hors-Ligne</button></div>`;
        }
    }

    function renderFwAnalyzeResults() {
        const body = document.getElementById('fwAnalyzeBody');
        if (!body) return;
        const archList = ["Héros", "Mentor", "Ombre", "Métamorphe", "Gardien du Seuil", "Allié", "Messager", "Fripon"];

        const charsHtml = fwAnalyzedData.characters.length === 0
            ? `<div style="font-size:0.8rem; color:var(--text-muted); font-style:italic;">Aucun personnage récurrent détecté automatiquement (vous pouvez toujours surligner un nom dans le texte).</div>`
            : fwAnalyzedData.characters.map((c, i) => `
                <div class="fw-analyze-item">
                    <label>
                        <input type="checkbox" ${c.checked ? 'checked' : ''} onchange="fwAnalyzedData.characters[${i}].checked=this.checked">
                        <div>
                            <strong style="color:#fde68a;">${escapeHtml(c.name)}</strong>
                            ${c.exists ? '<span class="badge" style="margin-left:6px; color:#6ee7b7;">Déjà dans l\'atelier</span>' : ''}
                            <div style="font-size:0.75rem; color:var(--text-muted);">${escapeHtml(c.note || '')}</div>
                        </div>
                    </label>
                    <select onchange="fwAnalyzedData.characters[${i}].archetype=this.value">
                        ${archList.map(a => `<option value="${a}" ${c.archetype === a ? 'selected' : ''}>${a}</option>`).join('')}
                    </select>
                </div>
            `).join('');

        const locsHtml = fwAnalyzedData.locations.length === 0
            ? `<div style="font-size:0.8rem; color:var(--text-muted); font-style:italic;">Aucun lieu spécifique détecté.</div>`
            : fwAnalyzedData.locations.map((l, i) => `
                <div class="fw-analyze-item">
                    <label>
                        <input type="checkbox" ${l.checked ? 'checked' : ''} onchange="fwAnalyzedData.locations[${i}].checked=this.checked">
                        <div>
                            <strong style="color:#e9d5ff;">${escapeHtml(l.title)}</strong>
                            <div style="font-size:0.75rem; color:var(--text-muted);">${escapeHtml(l.note || '')}</div>
                        </div>
                    </label>
                </div>
            `).join('');

        const scenesHtml = fwAnalyzedData.scenes.length === 0
            ? `<div style="font-size:0.8rem; color:var(--text-muted); font-style:italic;">Aucune scène proposée.</div>`
            : fwAnalyzedData.scenes.map((s, i) => `
                <div class="fw-analyze-item">
                    <label>
                        <input type="checkbox" ${s.checked ? 'checked' : ''} onchange="fwAnalyzedData.scenes[${i}].checked=this.checked">
                        <div style="min-width:0; flex:1;">
                            <div style="font-weight:700; color:#7dd3fc;">${escapeHtml(s.heading)} ${s.dlgCount > 0 ? `<span class="badge">💬 ${s.dlgCount}</span>` : ''}</div>
                            <div style="font-size:0.77rem; color:var(--text-muted); margin-top:2px;">${escapeHtml((s.synopsis || s.dialogue || '').slice(0, 150))}${(s.synopsis || s.dialogue || '').length > 150 ? '…' : ''}</div>
                            ${s.reason ? `<div style="font-size:0.73rem; color:#fde68a; margin-top:2px;">💡 ${escapeHtml(s.reason)}</div>` : ''}
                        </div>
                    </label>
                    <select onchange="fwAnalyzedData.scenes[${i}].stepId=parseInt(this.value,10)">
                        <option value="0" ${s.stepId === 0 ? 'selected' : ''}>📥 Non classé</option>
                        ${HERO_STEPS.map(st => `<option value="${st.id}" ${s.stepId === st.id ? 'selected' : ''}>${st.id}. ${st.short.replace(/^\d+\.\s*/, '')}</option>`).join('')}
                    </select>
                </div>
            `).join('');

        body.innerHTML = `
            <div class="fw-analyze-section">
                <div class="fw-analyze-sec-head"><strong style="color:var(--accent); font-size:0.86rem;">👤 Personnages candidats (${fwAnalyzedData.characters.length})</strong></div>
                ${charsHtml}
            </div>
            <div class="fw-analyze-section">
                <div class="fw-analyze-sec-head"><strong style="color:#7dd3fc; font-size:0.86rem;">🎬 Scènes proposées (${fwAnalyzedData.scenes.length})</strong></div>
                ${scenesHtml}
            </div>
            <div class="fw-analyze-section">
                <div class="fw-analyze-sec-head"><strong style="color:#67e8f9; font-size:0.86rem;">📍 Lieux détectés → Bible des Lieux (${fwAnalyzedData.locations.length})</strong></div>
                ${locsHtml}
            </div>
        `;
    }

    function commitFwAnalyzedSelection() {
        let addedChars = 0, addedScenes = 0, addedMoods = 0;

        fwAnalyzedData.characters.filter(c => c.checked).forEach(c => {
            const res = fwCreateCharacterHelper(c.name, c.archetype, c.note);
            if (res && res.created) {
                addedChars++;
                fwRecordExtract('char', res.char.name, res.char.id, 0);
            }
        });

        fwAnalyzedData.locations.filter(l => l.checked).forEach(l => {
            const res = fwCreateLocationHelper(l.title, l.note);
            if (res && res.created) {
                addedMoods++;
                fwRecordExtract('loc', res.loc.name, res.loc.id, 0);
            }
        });

        fwAnalyzedData.scenes.filter(s => s.checked).forEach((s, idx) => {
            const stId = Number(s.stepId) || 0;
            if (!appState.scenes[stId]) appState.scenes[stId] = [];
            // Auto-link detected characters present in the scene text
            const fullText = `${s.heading} ${s.synopsis} ${s.dialogue}`.toLowerCase();
            const linkedIds = new Set(s.characterIds || []);
            (appState.characters || []).forEach(c => {
                const first = (c.name || '').trim().split(/\s+/)[0];
                if (first && first.length >= 3 && new RegExp('\\b' + first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(fullText)) {
                    linkedIds.add(c.id);
                }
            });
            const sc = {
                id: createUID(),
                heading: s.heading || 'INT. SCÈNE - JOUR',
                synopsis: s.synopsis || '',
                dialogue: s.dialogue || '',
                soundAmbience: '', conflict: '', durationSec: 15,
                characterIds: Array.from(linkedIds),
                image: '', imagePrompt: '', videoPrompt: '', lockCharStyle: true
            };
            appState.scenes[stId].push(sc);
            addedScenes++;
            fwRecordExtract('scene', sc.heading, sc.id, stId);
        });

        if (addedChars + addedScenes + addedMoods === 0) {
            showToast("Aucun élément coché à importer.");
            return;
        }
        saveData();
        renderCharactersSidebar();
        renderWsBinder();
        renderWsInspector();
        updateWsLiveStats();
        renderFwExtractedRibbon();
        closeFwAnalyzeModal();
        showToast(`✅ Importé : ${addedChars} perso(s), ${addedScenes} scène(s), ${addedMoods} lieu(x) !`);
    }

    // Bind events for #freeDraftTextarea
    (function initFreeWriteEvents() {
        const ta = document.getElementById('freeDraftTextarea');
        if (!ta) return;
        ta.addEventListener('input', () => {
            appState.freeDraft = ta.value;
            updateFwStats();
            clearTimeout(fwSaveTimer);
            fwSaveTimer = setTimeout(() => {
                saveData();
                if (typeof updateUnifiedWelcomeUI === 'function') updateUnifiedWelcomeUI();
            }, 450);
        });
        ta.addEventListener('mouseup', (e) => {
            setTimeout(() => showFwSelectionBar(e.clientX, e.clientY), 10);
        });
        ta.addEventListener('keyup', (e) => {
            if (e.shiftKey || e.key === 'a') {
                const r = ta.getBoundingClientRect();
                showFwSelectionBar(r.left + r.width / 2, r.top + 80);
            } else if (ta.selectionStart === ta.selectionEnd) {
                hideFwSelectionBar();
            }
        });
        ta.addEventListener('scroll', () => {
            if (window.innerWidth > 950) hideFwSelectionBar();
        });
        document.addEventListener('mousedown', (e) => {
            const bar = document.getElementById('fwSelectionBar');
            const inlineBar = document.getElementById('fwInlineClassifyBar');
            if (bar && !bar.classList.contains('hidden') && !bar.contains(e.target) && (!inlineBar || !inlineBar.contains(e.target)) && e.target !== ta) {
                hideFwSelectionBar();
            }
        });
    })();
