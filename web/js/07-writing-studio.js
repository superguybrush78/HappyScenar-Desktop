// HappyScenar — 07-writing-studio.js : Mode Écriture Studio (Classeur, Scénario Final Draft, Liège, Frise, Inspecteur, Feuille Blanche)

    // =========================================================================
    // V63 : MODE ÉCRITURE RADICAL (ÉDITEUR TEXTE + MÉTATAGS + SYNCHRO BIDIRECTIONNELLE)
    // =========================================================================
    var zenScope = 'all'; // 'all' (12 étapes) ou 'step' (étape active)
    var zenSyncTimer = null;
    var zenDirty = false;
    var zenAssetSnapshot = {}; // Préserve images, clips vidéo, prompts IA, audio lors de l'édition texte

    function snapshotExistingScenesForZen() {
        zenAssetSnapshot = {};
        HERO_STEPS.forEach(st => {
            zenAssetSnapshot[st.id] = (appState.scenes[st.id] || []).map(sc => ({
                id: sc.id,
                heading: (sc.heading || '').trim().toUpperCase(),
                image: sc.image || '',
                imagePrompt: sc.imagePrompt || '',
                videoPrompt: sc.videoPrompt || '',
                videoClip: sc.videoClip || '',
                voiceAudio: sc.voiceAudio || '',
                lockCharStyle: sc.lockCharStyle !== false,
                music: sc.music ? JSON.parse(JSON.stringify(sc.music)) : null,
                characterIds: Array.isArray(sc.characterIds) ? [...sc.characterIds] : []
            }));
        });
    }

    function serializeAppStateToZenText(scope = 'all') {
        const stepsToExport = scope === 'step'
            ? HERO_STEPS.filter(s => s.id === appState.currentStepId)
            : HERO_STEPS;

        const blocks = [];
        stepsToExport.forEach(step => {
            const list = appState.scenes[step.id] || [];
            if (scope === 'all' && list.length === 0) return;

            let sec = `#etape ${step.id} — ${step.title.replace(/^\d+\.\s*/, '')}\n`;
            list.forEach(sc => {
                sec += `\n${(sc.heading || 'INT. LIEU - JOUR').trim()}\n`;
                if (sc.conflict && sc.conflict.trim()) sec += `[enjeu: ${sc.conflict.trim()}]\n`;
                if (sc.durationSec && Number(sc.durationSec) > 0) sec += `[duree: ${sc.durationSec}s]\n`;
                if (sc.soundAmbience && sc.soundAmbience.trim()) sec += `[son: ${sc.soundAmbience.trim()}]\n`;
                if (sc.music && sc.music.title && sc.music.title.trim()) sec += `[musique: ${sc.music.title.trim()}]\n`;
                if (sc.synopsis && sc.synopsis.trim()) {
                    sec += `${sc.synopsis.trim()}\n`;
                }
                if (sc.dialogue && sc.dialogue.trim()) {
                    const parsed = typeof parseDialogueText === 'function' ? parseDialogueText(sc.dialogue) : [];
                    if (parsed.length > 0) {
                        parsed.forEach(dl => {
                            if (dl.mode === 'stage') {
                                sec += `(${dl.text})\n`;
                            } else {
                                const modeTag = dl.mode === 'vo' ? ' (V.O.)' : dl.mode === 'hc' ? ' (H.C.)' : dl.mode === 'whisper' ? ' (chuchoté)' : '';
                                const dirVal = dl.dir || dl.direction || '';
                                const dirTag = dirVal ? ` (${dirVal})` : '';
                                const spk = dl.speaker ? `@${dl.speaker}${modeTag}${dirTag} : ` : '';
                                sec += `${spk}${dl.text}\n`;
                            }
                        });
                    } else {
                        sec += `${sc.dialogue.trim()}\n`;
                    }
                }
            });
            blocks.push(sec.trimEnd());
        });

        if (blocks.length === 0) {
            const cur = HERO_STEPS.find(s => s.id === appState.currentStepId) || HERO_STEPS[0];
            return `#etape ${cur.id} — ${cur.title.replace(/^\d+\.\s*/, '')}\n\nINT. LIEU - JOUR\n`;
        }
        return blocks.join('\n\n\n') + '\n';
    }

    function ensureCharacterByNameForZen(rawName) {
        const clean = String(rawName || '').trim();
        if (!clean) return null;
        if (typeof findCharacterBySpeakerName === 'function') {
            const existing = findCharacterBySpeakerName(clean);
            if (existing) return existing;
        }
        const norm = clean.toLowerCase();
        const found = (appState.characters || []).find(c => (c.name || '').trim().toLowerCase() === norm);
        if (found) return found;

        // Auto-création d'un personnage découvert via @Nom dans le texte
        if (norm === 'voix off' || norm === 'narrateur' || norm === 'voix-off') return null;
        const newChar = {
            id: createUID(),
            name: clean,
            archetype: 'Allié',
            avatarSource: 'archetype',
            spStudioConfig: getArchetypeSpConfig('Allié'),
            image: getArchetypeAvatarSVG('Allié'),
            appearance: '',
            imagePrompt: '',
            videoPrompt: '',
            wound: '', lie: '', want: '', need: '',
            arcStart: '', arcEnd: '',
            q_arch_1: '', q_arch_2: ''
        };
        if (!Array.isArray(appState.characters)) appState.characters = [];
        appState.characters.push(newChar);
        return newChar;
    }

    function parseZenTextToStepScenes(text, scope = 'all') {
        const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
        let currentStep = (scope === 'step') ? appState.currentStepId : 1;
        const resultByStep = {};
        const touchedSteps = new Set();
        if (scope === 'step') {
            touchedSteps.add(appState.currentStepId);
            resultByStep[appState.currentStepId] = [];
        }

        let currentScene = null;

        const flushScene = () => {
            if (!currentScene) return;
            const hasContent = (currentScene.heading && currentScene.heading !== 'INT. NOUVELLE SCÈNE - JOUR')
                || currentScene.synopsisLines.length > 0
                || currentScene.dialogueLines.length > 0
                || currentScene.conflict
                || currentScene.soundAmbience
                || currentScene.musicTitle;
            if (!hasContent) { currentScene = null; return; }

            if (!resultByStep[currentScene.stepId]) resultByStep[currentScene.stepId] = [];
            touchedSteps.add(currentScene.stepId);
            resultByStep[currentScene.stepId].push(currentScene);
            currentScene = null;
        };

        const ensureScene = (heading = 'INT. NOUVELLE SCÈNE - JOUR') => {
            if (!currentScene) {
                currentScene = {
                    stepId: currentStep,
                    heading: heading.trim(),
                    synopsisLines: [],
                    dialogueLines: [],
                    conflict: '',
                    soundAmbience: '',
                    musicTitle: '',
                    durationSec: 0,
                    charIds: new Set()
                };
            }
        };

        // Format scénario standard (Final Draft, Fountain, Word) : « NOM » en majuscules seul sur sa ligne, réplique dessous.
        // Un nom n'est reconnu que s'il est déjà un personnage, apparaît au moins 2 fois, ou est suivi d'une parenthèse :
        // cela évite de transformer une ligne d'action en majuscules (« SILENCE ») en personnage.
        const CUE_RE = /^([A-ZÀ-Ÿ][A-ZÀ-Ÿ0-9 .'’-]{1,29}?)(?:\s*\(([^)]+)\))?$/;
        const NOT_CUE_RE = /^(?:INT|EXT|FIN|NOIR|FONDU|COUPURE|CUT|FADE|SC[ÈE]NE|I\/E|SILENCE|FLASHBACK|G[ÉE]N[ÉE]RIQUE|MUSIQUE|PLUS TARD|RETOUR|TITRE|SUPER)\b/i;
        const looksLikeCue = (idx) => {
            const t = (lines[idx] || '').trim();
            const wasBlank = idx === 0 || !(lines[idx - 1] || '').trim();
            const nxt = (lines[idx + 1] || '').trim();
            const m = t.match(CUE_RE);
            if (!m || !wasBlank || !nxt) return null;
            const nm = m[1].trim();
            if (nm !== nm.toUpperCase() || /[!?]$/.test(t) || NOT_CUE_RE.test(nm)) return null;
            if (/^(?:#|\[|@|INT\.|EXT\.)/i.test(nxt)) return null;
            return { name: nm, paren: m[2] ? m[2].trim() : '' };
        };
        const cueCounts = {};
        for (let k = 0; k < lines.length; k++) { const c = looksLikeCue(k); if (c) cueCounts[c.name] = (cueCounts[c.name] || 0) + 1; }
        const knownCharNow = (nm) => (appState.characters || []).some(ch => normName(ch.name) === normName(nm));
        // Le nom apparaît aussi en minuscules/capitalisé dans le texte (« Sophie entre… ») : c'est bien un personnage
        const fullText = lines.join('\n');
        const mentionedInProse = (nm) => {
            const re = new RegExp("(^|[^A-Za-zÀ-ÿ])(" + nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ")(?![A-Za-zÀ-ÿ])", 'gi');
            let m;
            while ((m = re.exec(fullText)) !== null) { if (m[2] !== nm && /^[A-ZÀ-Ÿ]/.test(m[2])) return true; }
            return false;
        };

        for (let i = 0; i < lines.length; i++) {
            const raw = lines[i];
            const trimmed = raw.trim();
            if (!trimmed) continue;

            // 1. Balise d'étape : #etape 1..12 ou #étape 1..12
            const stepMatch = trimmed.match(/^#\s*(?:e|é)tape\s*(\d{1,2})\b/i);
            if (stepMatch) {
                const num = parseInt(stepMatch[1], 10);
                if (num >= 1 && num <= 12) {
                    flushScene();
                    currentStep = num;
                    if (!resultByStep[currentStep]) resultByStep[currentStep] = [];
                    touchedSteps.add(currentStep);
                    continue;
                }
            }

            // 2. En-tête de scène : INT. / EXT. / INT/EXT. / SCÈNE / ##
            if (/^(?:INT\.|EXT\.|INT\/EXT\.|EXT\/INT\.|I\/E\.|SC[ÈE]NE\b|##\s+)/i.test(trimmed)) {
                flushScene();
                const cleanHeading = trimmed.replace(/^##\s+/, '').trim();
                ensureScene(cleanHeading);
                continue;
            }

            // 3. Métatags entre crochets : [enjeu: ...], [son: ...], [musique: ...], [duree: 15s], [perso: ...]
            const metaMatch = trimmed.match(/^\[(enjeu|conflit|son|audio|musique|duree|durée|perso|personnages?|note)\s*:\s*(.*)\]$/i);
            if (metaMatch) {
                ensureScene();
                const key = metaMatch[1].toLowerCase();
                const val = metaMatch[2].trim();
                if (key === 'enjeu' || key === 'conflit') currentScene.conflict = val;
                else if (key === 'son' || key === 'audio') currentScene.soundAmbience = val;
                else if (key === 'musique') currentScene.musicTitle = val;
                else if (key === 'duree' || key === 'durée') {
                    const secM = val.match(/(\d+)/);
                    if (secM) currentScene.durationSec = parseInt(secM[1], 10);
                } else if (key.startsWith('perso')) {
                    val.split(',').map(s => s.trim()).filter(Boolean).forEach(name => {
                        const ch = ensureCharacterByNameForZen(name);
                        if (ch) currentScene.charIds.add(ch.id);
                    });
                }
                continue;
            }

            // 4. Dialogue avec @Personnage : ... ou NOM_MAJ : ...
            const atDlgMatch = trimmed.match(/^@([^:(]+?)(?:\s*\(([^)]+)\))?(?:\s*\(([^)]+)\))?\s*:\s*(.+)$/);
            if (atDlgMatch) {
                ensureScene();
                const speakerName = atDlgMatch[1].trim();
                const tag1 = atDlgMatch[2] ? ` (${atDlgMatch[2].trim()})` : '';
                const tag2 = atDlgMatch[3] ? ` (${atDlgMatch[3].trim()})` : '';
                const speech = atDlgMatch[4].trim();
                const ch = ensureCharacterByNameForZen(speakerName);
                if (ch) currentScene.charIds.add(ch.id);
                const canonicalSpeaker = ch ? ch.name : speakerName;
                currentScene.dialogueLines.push(`${canonicalSpeaker.toUpperCase()}${tag1}${tag2} : ${speech}`);
                continue;
            }

            // Dialogue classique "NOM : réplique" (nom en majuscules ou connu)
            const classicDlgMatch = trimmed.match(/^([A-ZÀ-Ÿ0-9][A-ZÀ-Ÿ0-9\s.'-]{1,28})(?:\s*\(([^)]+)\))?\s*:\s*(.+)$/);
            if (classicDlgMatch && classicDlgMatch[1].trim() === classicDlgMatch[1].trim().toUpperCase()) {
                ensureScene();
                const speakerName = classicDlgMatch[1].trim();
                const tag1 = classicDlgMatch[2] ? ` (${classicDlgMatch[2].trim()})` : '';
                const speech = classicDlgMatch[3].trim();
                const ch = ensureCharacterByNameForZen(speakerName);
                if (ch) currentScene.charIds.add(ch.id);
                currentScene.dialogueLines.push(`${speakerName}${tag1} : ${speech}`);
                continue;
            }

            // 4b. Réplique au format scénario standard : NOM / (jeu) / texte… jusqu'à la ligne vide
            const cue = looksLikeCue(i);
            if (cue && currentScene && (knownCharNow(cue.name) || cueCounts[cue.name] >= 2 || /^\(/.test((lines[i + 1] || '').trim()) || mentionedInProse(cue.name))) {
                let dir = cue.paren;
                const speech = [];
                let j = i + 1;
                while (j < lines.length && lines[j].trim()) {
                    const lt = lines[j].trim();
                    if (/^\([^)]*\)$/.test(lt) && speech.length === 0) { dir = dir || lt.slice(1, -1).trim(); }
                    else speech.push(lt);
                    j++;
                }
                if (speech.length > 0) {
                    // « PAUL » -> « Paul » à la création (les fiches personnages ne sont pas en majuscules)
                    const prettyName = cue.name.toLowerCase().replace(/(^|[\s'’-])([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase());
                    const ch = ensureCharacterByNameForZen(prettyName);
                    if (ch) currentScene.charIds.add(ch.id);
                    const spk = ch ? ch.name.toUpperCase() : cue.name;
                    currentScene.dialogueLines.push(`${spk}${dir ? ` (${dir})` : ''} : ${speech.join(' ')}`);
                    i = j - 1;
                    continue;
                }
            }

            // 5. Didascalie entre parenthèses seule sur sa ligne (si on est déjà dans des dialogues)
            if (/^\([^)]+\)$/.test(trimmed) && currentScene && currentScene.dialogueLines.length > 0) {
                currentScene.dialogueLines.push(trimmed);
                continue;
            }

            // 6. Texte narratif / Action de la scène
            ensureScene();
            currentScene.synopsisLines.push(trimmed);
        }

        flushScene();
        return { resultByStep, touchedSteps };
    }



    function changeZenScope(newScope) {
        if (zenDirty) syncZenTextToAppState(true);
        zenScope = (newScope === 'step') ? 'step' : 'all';
        openZenWriteView();
    }


    function toggleZenFullscreen() {
        const isFs = document.body.classList.toggle('zen-fullscreen');
        const btn = document.getElementById('zenFullscreenBtn');
        if (btn) btn.textContent = isFs ? '↙️ Quitter plein écran' : '⛶ Plein écran';
    }

    function toggleZenOutline() {
        const drawer = document.getElementById('zenOutlineDrawer');
        if (!drawer) return;
        const isHidden = drawer.classList.toggle('hidden');
        if (!isHidden) updateZenLiveStatsAndOutline();
    }

    function toggleZenSyntaxHelp() {
        const box = document.getElementById('zenSyntaxHelp');
        if (box) box.classList.toggle('hidden');
    }

    function renderZenQuickCharacters() {
        const box = document.getElementById('zenQuickCharButtons');
        if (!box) return;
        const chars = (appState.characters || []).slice(0, 6);
        box.innerHTML = chars.map(c =>
            `<button type="button" class="zen-tag-btn tag-char" onclick="insertZenSnippet(${jsArg('\n@' + c.name + ' : ')}, '')" title="Insérer une réplique de ${escapeHtml(c.name)}">@${escapeHtml(c.name)}</button>`
        ).join('');
    }

    function insertZenStepTag(stepNum) {
        const st = HERO_STEPS.find(s => s.id === stepNum);
        const label = st ? st.title.replace(/^\d+\.\s*/, '') : `Étape ${stepNum}`;
        insertZenSnippet(`\n\n#etape ${stepNum} — ${label}\n\nINT. LIEU - JOUR\n`, 'LIEU');
    }

    function insertZenSnippet(snippet, selectWord = '') {
        const ta = document.getElementById('zenScriptTextarea');
        if (!ta) return;
        const start = ta.selectionStart ?? ta.value.length;
        const end = ta.selectionEnd ?? ta.value.length;
        const before = ta.value.slice(0, start);
        const after = ta.value.slice(end);
        ta.value = before + snippet + after;

        ta.focus();
        if (selectWord && snippet.includes(selectWord)) {
            const idx = start + snippet.indexOf(selectWord);
            ta.setSelectionRange(idx, idx + selectWord.length);
        } else {
            const pos = start + snippet.length;
            ta.setSelectionRange(pos, pos);
        }
        onZenTextareaInput();
    }

    function jumpToStepInZenText(stepId) {
        const ta = document.getElementById('zenScriptTextarea');
        if (!ta) return;
        if (zenScope === 'step') {
            syncZenTextToAppState(true);
            appState.currentStepId = stepId;
            openZenWriteView();
            return;
        }
        const re = new RegExp(`^#\\s*(?:e|é)tape\\s*${stepId}\\b`, 'im');
        const match = ta.value.match(re);
        if (match && match.index !== undefined) {
            ta.focus();
            ta.setSelectionRange(match.index, match.index + match[0].length);
            const linesBefore = ta.value.slice(0, match.index).split('\n').length;
            ta.scrollTop = Math.max(0, (linesBefore - 3) * 28);
        } else {
            insertZenStepTag(stepId);
        }
    }

    function updateZenLiveStatsAndOutline() {
        const ta = document.getElementById('zenScriptTextarea');
        const statsEl = document.getElementById('zenLiveStats');
        const text = ta ? ta.value : '';
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;

        let totalScenes = 0;
        let coveredSteps = 0;
        HERO_STEPS.forEach(st => {
            const l = appState.scenes[st.id] || [];
            if (l.length > 0) coveredSteps++;
            totalScenes += l.length;
        });

        const totalSec = typeof getTotalFilmDurationSec === 'function' ? getTotalFilmDurationSec() : 0;
        const durLabel = totalSec > 0 && typeof formatDurationMMSS === 'function'
            ? formatDurationMMSS(totalSec)
            : (totalScenes > 0 ? `~${formatDurationMMSS(totalScenes * 6)}` : '0:00');

        if (statsEl) {
            statsEl.textContent = `${words} mots • ${totalScenes} scène${totalScenes > 1 ? 's' : ''} • ${coveredSteps}/12 étapes • ⏱️ ${durLabel}`;
        }

        const outline = document.getElementById('zenOutlineContent');
        const outlineDrawerEl = document.getElementById('zenOutlineDrawer');
        if (outline && outlineDrawerEl && !outlineDrawerEl.classList.contains('hidden')) {
            outline.innerHTML = HERO_STEPS.map(st => {
                const list = appState.scenes[st.id] || [];
                const scenesPreview = list.map((sc, i) => `<div class="zen-outline-scene-item">${i + 1}. ${escapeHtml(sc.heading || 'Sans titre')}</div>`).join('');
                return `
                    <div class="zen-outline-step ${list.length > 0 ? 'has-scenes' : ''}" onclick="jumpToStepInZenText(${st.id})">
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <strong style="color:${list.length > 0 ? '#f8fafc' : 'var(--text-muted)'};">${st.id}. ${escapeHtml(st.short.replace(/^\d+\.\s*/, ''))}</strong>
                            <span class="badge">${list.length}</span>
                        </div>
                        ${scenesPreview}
                    </div>
                `;
            }).join('');
        }
    }

    function onZenTextareaInput() {
        if (typeof renderZenSyntaxHighlight === 'function') renderZenSyntaxHighlight();
        if (typeof updateZenAutocomplete === 'function') updateZenAutocomplete();
        zenDirty = true;
        const badge = document.getElementById('zenSyncStatus');
        if (badge) { badge.textContent = '⋯ Synchro...'; badge.style.color = '#fbbf24'; }
        clearTimeout(zenSyncTimer);
        zenSyncTimer = setTimeout(() => syncZenTextToAppState(false), 600);
    }

    (function bindZenEditorEvents() {
        const ta = document.getElementById('zenScriptTextarea');
        if (ta) {
            ta.addEventListener('input', onZenTextareaInput);
            ta.addEventListener('keydown', (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
                    e.preventDefault();
                    syncZenTextToAppState(true);
                    showToast('💾 Texte synchronisé et sauvegardé !');
                }
            });
        }
        // Raccourci clavier global Ctrl+Shift+E : bascule Écriture <-> Normal
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
                e.preventDefault();
                const vw = document.getElementById('viewWrite');
                if (vw && !vw.classList.contains('hidden')) switchFromWriteToNormal();
                else switchView('write');
            }
        });
    })();


    // =========================================================================
    // V64 : COLORATION SYNTAXIQUE LIVE, AUTOCOMPLÉTION (@ / [ / #) & IMPORT PDF/WORD
    // =========================================================================
    var zenAcItems = [];
    var zenAcIndex = 0;
    var zenAcTrigger = null; // { start, end, kind }
    var zenPendingImport = null; // { fileName, text }
    var hjPdfJsLoadingPromise = null;

    // ---------- 1. COLORATION SYNTAXIQUE LIVE ----------
    function highlightZenLine(line) {
        const trimmed = line.trim();
        if (!trimmed) return escapeHtml(line);

        // #etape 1..12
        if (/^#\s*(?:e|é)tape\s*\d{1,2}\b/i.test(trimmed)) {
            return `<span class="zh-step">${escapeHtml(line)}</span>`;
        }
        // En-tête de scène INT. / EXT. / SCÈNE / ##
        if (/^(?:INT\.|EXT\.|INT\/EXT\.|EXT\/INT\.|I\/E\.|SC[ÈE]NE\b|##\s+)/i.test(trimmed)) {
            return `<span class="zh-heading">${escapeHtml(line)}</span>`;
        }
        // Métatag [cle: valeur]
        const metaM = line.match(/^(\s*)(\[(?:enjeu|conflit|son|audio|musique|duree|durée|perso|personnages?|note)\s*:)([^\]]*)(\])(\s*)$/i);
        if (metaM) {
            return `${escapeHtml(metaM[1])}<span class="zh-meta-key">${escapeHtml(metaM[2])}</span><span class="zh-meta-val">${escapeHtml(metaM[3])}</span><span class="zh-meta-key">${escapeHtml(metaM[4])}</span>${escapeHtml(metaM[5])}`;
        }
        // Dialogue @Nom (intention) : réplique
        const atM = line.match(/^(\s*)(@[^:(]+?)((?:\s*\([^)]+\))*)(\s*:\s*)(.*)$/);
        if (atM) {
            return `${escapeHtml(atM[1])}<span class="zh-speaker">${escapeHtml(atM[2])}</span><span class="zh-dir">${escapeHtml(atM[3])}</span><span class="zh-speaker">${escapeHtml(atM[4])}</span><span class="zh-speech">${escapeHtml(atM[5])}</span>`;
        }
        // Dialogue classique NOM_MAJ : réplique
        const clM = line.match(/^(\s*)([A-ZÀ-Ÿ0-9][A-ZÀ-Ÿ0-9\s.'-]{1,28})((?:\s*\([^)]+\))*)(\s*:\s*)(.*)$/);
        if (clM && clM[2].trim() === clM[2].trim().toUpperCase()) {
            return `${escapeHtml(clM[1])}<span class="zh-speaker">${escapeHtml(clM[2])}</span><span class="zh-dir">${escapeHtml(clM[3])}</span><span class="zh-speaker">${escapeHtml(clM[4])}</span><span class="zh-speech">${escapeHtml(clM[5])}</span>`;
        }
        // Didascalie seule entre parenthèses
        if (/^\([^)]+\)$/.test(trimmed)) {
            return `<span class="zh-stage">${escapeHtml(line)}</span>`;
        }
        return escapeHtml(line);
    }

    function renderZenSyntaxHighlight() {
        const ta = document.getElementById('zenScriptTextarea');
        const backdrop = document.getElementById('zenHighlightBackdrop');
        if (!ta || !backdrop) return;
        const val = ta.value || '';
        const htmlLines = val.split('\n').map(highlightZenLine).join('\n');
        // Un retour à la ligne final garantit la même hauteur scrollable quand la dernière ligne est vide
        backdrop.innerHTML = htmlLines + (val.endsWith('\n') ? '\n ' : '\n');
        backdrop.scrollTop = ta.scrollTop;
        backdrop.scrollLeft = ta.scrollLeft;
    }

    // ---------- 2. AUTOCOMPLÉTION (@Perso, [métatag], #etape) ----------
    function getZenCaretClientCoords(ta, pos) {
        const style = window.getComputedStyle(ta);
        const div = document.createElement('div');
        const props = [
            'boxSizing', 'width', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
            'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
            'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing',
            'whiteSpace', 'wordWrap', 'overflowWrap', 'tabSize'
        ];
        props.forEach(p => { div.style[p] = style[p]; });
        div.style.position = 'fixed';
        div.style.visibility = 'hidden';
        div.style.top = '-9999px';
        div.style.left = '-9999px';
        div.style.height = 'auto';
        div.textContent = ta.value.slice(0, pos);
        const marker = document.createElement('span');
        marker.textContent = '\u200b';
        div.appendChild(marker);
        document.body.appendChild(div);

        const taRect = ta.getBoundingClientRect();
        const top = taRect.top + marker.offsetTop - ta.scrollTop + parseFloat(style.lineHeight || 26);
        const left = taRect.left + marker.offsetLeft - ta.scrollLeft;
        document.body.removeChild(div);
        return {
            top: Math.max(12, Math.min(window.innerHeight - 250, top)),
            left: Math.max(12, Math.min(window.innerWidth - 270, left))
        };
    }

    function hideZenAutocomplete() {
        const menu = document.getElementById('zenAutocompleteMenu');
        if (menu) menu.classList.add('hidden');
        zenAcItems = [];
        zenAcTrigger = null;
        zenAcIndex = 0;
    }

    function updateZenAutocomplete() {
        const ta = document.getElementById('zenScriptTextarea');
        const menu = document.getElementById('zenAutocompleteMenu');
        if (!ta || !menu || document.activeElement !== ta) { hideZenAutocomplete(); return; }

        const pos = ta.selectionStart;
        if (pos !== ta.selectionEnd) { hideZenAutocomplete(); return; }
        const before = ta.value.slice(0, pos);
        const lineStart = before.lastIndexOf('\n') + 1;
        const linePrefix = before.slice(lineStart);

        let items = [];
        let trigger = null;

        // A. Déclencheur @Personnage
        const atMatch = linePrefix.match(/(?:^|\s)@([^\s:(\n]*)$/);
        if (atMatch) {
            const q = atMatch[1].toLowerCase();
            const startIdx = pos - atMatch[1].length - 1;
            trigger = { start: startIdx, end: pos, kind: 'char' };
            const chars = (appState.characters || []).map(c => ({
                label: `@${c.name}`,
                sub: c.archetype || 'Personnage',
                insert: `@${c.name} : `,
                cursorBack: 0,
                avatarHtml: typeof speakerAvatarHtml === 'function' ? speakerAvatarHtml(c.name, c, 'avatar-xs') : ''
            }));
            chars.push(
                { label: '@VOIX OFF', sub: 'Narration', insert: '@VOIX OFF : ', cursorBack: 0, avatarHtml: '' },
                { label: '@NARRATEUR', sub: 'Voix-Off', insert: '@NARRATEUR : ', cursorBack: 0, avatarHtml: '' }
            );
            items = chars.filter(it => it.label.toLowerCase().includes(q));
        }

        // B. Déclencheur [métatag
        if (!trigger) {
            const metaMatch = linePrefix.match(/\[([a-zA-Zéèêà]*)$/);
            if (metaMatch) {
                const q = metaMatch[1].toLowerCase();
                const startIdx = pos - metaMatch[1].length - 1;
                trigger = { start: startIdx, end: pos, kind: 'meta' };
                const metas = [
                    { label: '[enjeu: ]', sub: 'Tension / Conflit', insert: '[enjeu: ]', cursorBack: 1 },
                    { label: '[son: ]', sub: 'Ambiance / Foley', insert: '[son: ]', cursorBack: 1 },
                    { label: '[musique: ]', sub: 'Thème musical', insert: '[musique: ]', cursorBack: 1 },
                    { label: '[duree: 10s]', sub: 'Durée du plan', insert: '[duree: 10s]', cursorBack: 1 },
                    { label: '[perso: ]', sub: 'Personnages présents', insert: '[perso: ]', cursorBack: 1 }
                ];
                items = metas.filter(it => it.label.toLowerCase().includes(q));
            }
        }

        // C. Déclencheur #etape
        if (!trigger) {
            const hashMatch = linePrefix.match(/^#([a-zA-Zéèê0-9\s]*)$/);
            if (hashMatch) {
                const q = hashMatch[1].trim().toLowerCase();
                const startIdx = lineStart;
                trigger = { start: startIdx, end: pos, kind: 'step' };
                items = HERO_STEPS.map(st => ({
                    label: `#etape ${st.id}`,
                    sub: st.short.replace(/^\d+\.\s*/, ''),
                    insert: `#etape ${st.id} — ${st.title.replace(/^\d+\.\s*/, '')}\n\nINT. `,
                    cursorBack: 0
                })).filter(it => !q || it.label.includes(q) || it.sub.toLowerCase().includes(q) || 'etape'.startsWith(q));
            }
        }

        if (!trigger || items.length === 0) {
            hideZenAutocomplete();
            return;
        }

        zenAcTrigger = trigger;
        zenAcItems = items;
        zenAcIndex = 0;
        renderZenAutocompleteMenu(ta, pos);
    }

    function renderZenAutocompleteMenu(ta, pos) {
        const menu = document.getElementById('zenAutocompleteMenu');
        if (!menu) return;
        menu.innerHTML = zenAcItems.map((it, idx) => `
            <div class="zen-ac-item ${idx === zenAcIndex ? 'active' : ''}" role="option" aria-selected="${idx === zenAcIndex}" onmousedown="event.preventDefault(); applyZenAutocomplete(${idx});">
                <div class="zen-ac-left">
                    ${it.avatarHtml || ''}
                    <span class="zen-ac-label">${escapeHtml(it.label)}</span>
                </div>
                <span class="zen-ac-sub">${escapeHtml(it.sub || '')}</span>
            </div>
        `).join('');
        const coords = getZenCaretClientCoords(ta, pos);
        menu.style.top = coords.top + 'px';
        menu.style.left = coords.left + 'px';
        menu.classList.remove('hidden');
    }

    function applyZenAutocomplete(idx) {
        const ta = document.getElementById('zenScriptTextarea');
        const item = zenAcItems[idx];
        if (!ta || !item || !zenAcTrigger) { hideZenAutocomplete(); return; }

        const before = ta.value.slice(0, zenAcTrigger.start);
        const after = ta.value.slice(zenAcTrigger.end);
        ta.value = before + item.insert + after;
        const newPos = zenAcTrigger.start + item.insert.length - (item.cursorBack || 0);
        ta.focus();
        ta.setSelectionRange(newPos, newPos);
        hideZenAutocomplete();
        onZenTextareaInput();
    }

    // ---------- 3. IMPORT PDF / WORD (.docx) / TXT / MD DANS MODE ÉCRITURE ----------
    function normalizeImportedScriptText(rawText) {
        return String(rawText || '')
            .replace(/\r\n/g, '\n')
            .replace(/\r/g, '\n')
            .replace(/\u00a0/g, ' ')
            .replace(/[ \t]+\n/g, '\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
    }

    async function extractTextFromDocxArrayBuffer(arrayBuffer) {
        if (typeof readZipEntries !== 'function') {
            throw new Error("Lecteur ZIP interne indisponible pour lire ce .docx.");
        }
        const entries = await readZipEntries(arrayBuffer);
        const docEntry = entries.find(e => e.path.toLowerCase() === 'word/document.xml');
        if (!docEntry) {
            throw new Error("Fichier Word (.docx) invalide : word/document.xml introuvable.");
        }
        const xmlStr = new TextDecoder('utf-8').decode(docEntry.bytes);
        const xmlDoc = new DOMParser().parseFromString(xmlStr, 'application/xml');
        const paragraphs = Array.from(xmlDoc.getElementsByTagNameNS('*', 'p'));
        const outLines = [];

        paragraphs.forEach(p => {
            let line = '';
            const walk = (node) => {
                if (!node) return;
                if (node.nodeType === 1) {
                    const local = (node.localName || node.nodeName || '').toLowerCase();
                    if (local === 't') { line += node.textContent || ''; return; }
                    if (local === 'tab') { line += '    '; return; }
                    if (local === 'br' || local === 'cr') { line += '\n'; return; }
                }
                for (let c = node.firstChild; c; c = c.nextSibling) walk(c);
            };
            walk(p);
            outLines.push(line);
        });

        return normalizeImportedScriptText(outLines.join('\n'));
    }

    function ensurePdfJsLoaded() {
        if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
        if (hjPdfJsLoadingPromise) return hjPdfJsLoadingPromise;
        hjPdfJsLoadingPromise = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
            script.onload = () => {
                if (window.pdfjsLib) {
                    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
                    resolve(window.pdfjsLib);
                } else {
                    reject(new Error("PDF.js chargé mais pdfjsLib introuvable."));
                }
            };
            script.onerror = () => reject(new Error("Impossible de charger le lecteur PDF (connexion requise pour PDF.js). Astuce : enregistrez votre document en .docx ou .txt pour un import 100 % hors-ligne."));
            document.head.appendChild(script);
        });
        return hjPdfJsLoadingPromise;
    }

    async function extractTextFromPdfArrayBuffer(arrayBuffer) {
        const pdfjsLib = await ensurePdfJsLoaded();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const pageTexts = [];

        for (let p = 1; p <= pdf.numPages; p++) {
            const page = await pdf.getPage(p);
            const content = await page.getTextContent();
            let lastY = null;
            let pageOut = '';
            content.items.forEach(item => {
                const str = item.str || '';
                const y = item.transform ? item.transform[5] : null;
                if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
                    pageOut += '\n';
                } else if (pageOut && !pageOut.endsWith('\n') && !pageOut.endsWith(' ') && str && !str.startsWith(' ')) {
                    pageOut += ' ';
                }
                pageOut += str;
                if (item.hasEOL) pageOut += '\n';
                if (y !== null) lastY = y;
            });
            pageTexts.push(pageOut.trim());
        }
        return normalizeImportedScriptText(pageTexts.filter(Boolean).join('\n\n'));
    }

    async function processZenImportedFile(file) {
        if (!file) return;
        const name = (file.name || '').toLowerCase();
        try {
            showToast(`⏳ Lecture de « ${file.name} » en cours...`);
            let extracted = '';
            if (name.endsWith('.docx')) {
                extracted = await extractTextFromDocxArrayBuffer(await file.arrayBuffer());
            } else if (name.endsWith('.pdf')) {
                extracted = await extractTextFromPdfArrayBuffer(await file.arrayBuffer());
            } else if (name.endsWith('.txt') || name.endsWith('.md') || name.endsWith('.markdown')) {
                extracted = normalizeImportedScriptText(await file.text());
            } else if (name.endsWith('.doc')) {
                showToast("⚠️ L'ancien format .doc binaire n'est pas lisible par le navigateur : enregistrez-le en .docx dans Word ou LibreOffice.", 6000);
                return;
            } else {
                showToast("⚠️ Format non pris en charge. Utilisez .docx (Word), .pdf, .txt ou .md.", 4500);
                return;
            }

            if (!extracted) {
                showToast("⚠️ Aucun texte exploitable trouvé dans ce fichier (PDF scanné en image ?).", 5000);
                return;
            }

            const existingScenesCount = Object.values(appState.scenes || {}).reduce((acc, arr) => acc + (arr ? arr.length : 0), 0);
            const isDefaultBlank = existingScenesCount === 0;

            if (isDefaultBlank) {
                applyZenImportedText(extracted, 'replace', file.name);
            } else {
                zenPendingImport = { fileName: file.name, text: extracted };
                const words = extracted.split(/\s+/).filter(Boolean).length;
                const metaEl = document.getElementById('zenImportMeta');
                if (metaEl) metaEl.textContent = `Fichier : ${file.name} • ${words} mots extraits. Comment souhaitez-vous l'insérer ?`;
                const prevEl = document.getElementById('zenImportPreview');
                if (prevEl) prevEl.textContent = extracted.slice(0, 600) + (extracted.length > 600 ? '\n…' : '');
                document.getElementById('zenImportChoiceModal').classList.remove('hidden');
            }
        } catch (err) {
            console.error('Import PDF/Word échoué :', err);
            showToast(`❌ Erreur d'import : ${err.message || err}`, 6500);
        }
    }

    function handleZenDocumentImport(event) {
        const file = event.target && event.target.files ? event.target.files[0] : null;
        if (file) processZenImportedFile(file);
        if (event.target) event.target.value = '';
    }

    function closeZenImportChoiceModal() {
        document.getElementById('zenImportChoiceModal').classList.add('hidden');
        zenPendingImport = null;
    }

    function confirmZenImportChoice(mode) {
        if (!zenPendingImport) { closeZenImportChoiceModal(); return; }
        const { text, fileName } = zenPendingImport;
        closeZenImportChoiceModal();
        applyZenImportedText(text, mode, fileName);
    }


    (function bindZenV64Enhancements() {
        const ta = document.getElementById('zenScriptTextarea');
        const backdrop = document.getElementById('zenHighlightBackdrop');
        if (ta) {
            ta.addEventListener('scroll', () => {
                if (backdrop) {
                    backdrop.scrollTop = ta.scrollTop;
                    backdrop.scrollLeft = ta.scrollLeft;
                }
                hideZenAutocomplete();
            });
            ta.addEventListener('click', () => updateZenAutocomplete());
            ta.addEventListener('blur', () => setTimeout(hideZenAutocomplete, 160));
            ta.addEventListener('keydown', (e) => {
                const menu = document.getElementById('zenAutocompleteMenu');
                if (menu && !menu.classList.contains('hidden') && zenAcItems.length > 0) {
                    if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        zenAcIndex = (zenAcIndex + 1) % zenAcItems.length;
                        renderZenAutocompleteMenu(ta, ta.selectionStart);
                        return;
                    }
                    if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        zenAcIndex = (zenAcIndex - 1 + zenAcItems.length) % zenAcItems.length;
                        renderZenAutocompleteMenu(ta, ta.selectionStart);
                        return;
                    }
                    if (e.key === 'Enter' || e.key === 'Tab') {
                        e.preventDefault();
                        applyZenAutocomplete(zenAcIndex);
                        return;
                    }
                    if (e.key === 'Escape') {
                        e.preventDefault();
                        hideZenAutocomplete();
                        return;
                    }
                }
            });
        }

        // Glisser-déposer un PDF, Word (.docx) ou TXT directement dans la zone d'écriture
        const stage = document.getElementById('zenEditorStage');
        if (stage) {
            stage.addEventListener('dragover', (e) => {
                e.preventDefault();
                stage.classList.add('drop-zone-active');
            });
            stage.addEventListener('dragleave', () => stage.classList.remove('drop-zone-active'));
            stage.addEventListener('drop', (e) => {
                e.preventDefault();
                stage.classList.remove('drop-zone-active');
                const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
                if (file) processZenImportedFile(file);
            });
        }
    })();


    // =========================================================================
    // V65 : TIROIR UNIQUE 💡 COACH & AIDES (4 ONGLETS) + ACCUEIL UNIFIÉ (3 PORTES)
    // =========================================================================
    var coachDrawerTab = 'step';
    var unifiedWelcomeDismissedSession = false;

    function openCoachDrawer(tab) {
        const drawer = document.getElementById('coachDrawer');
        const backdrop = document.getElementById('coachDrawerBackdrop');
        if (!drawer) return;
        if (tab) coachDrawerTab = tab;
        drawer.classList.remove('hidden');
        if (backdrop) backdrop.classList.remove('hidden');
        setCoachDrawerTab(coachDrawerTab);
        const sel = document.getElementById('coachStepSelect');
        if (sel) sel.value = String(appState.currentStepId || 1);
        renderStepCoach();
        renderHeroWheel();
        renderPremiseWizard();
    }

    function closeCoachDrawer() {
        const drawer = document.getElementById('coachDrawer');
        const backdrop = document.getElementById('coachDrawerBackdrop');
        if (drawer) drawer.classList.add('hidden');
        if (backdrop) backdrop.classList.add('hidden');
    }

    function toggleCoachDrawer(tab) {
        const drawer = document.getElementById('coachDrawer');
        if (!drawer) return;
        if (drawer.classList.contains('hidden')) openCoachDrawer(tab || coachDrawerTab);
        else closeCoachDrawer();
    }

    function setCoachDrawerTab(tab) {
        coachDrawerTab = ['step', 'examples', 'wheel', 'premise'].includes(tab) ? tab : 'step';
        ['step', 'examples', 'wheel', 'premise'].forEach(t => {
            const btn = document.getElementById('coachTabBtn_' + t);
            const panel = document.getElementById('coachPanel_' + t);
            if (btn) btn.classList.toggle('active', t === coachDrawerTab);
            if (panel) panel.classList.toggle('hidden', t !== coachDrawerTab);
        });
        const stepBar = document.getElementById('coachStepSelectorBar');
        if (stepBar) stepBar.classList.toggle('hidden', coachDrawerTab === 'premise');
        if (coachDrawerTab === 'wheel') renderHeroWheel();
        if (coachDrawerTab === 'premise') renderPremiseWizard();
        if (coachDrawerTab === 'step' || coachDrawerTab === 'examples') renderStepCoach();
    }

    function syncBrainstormToZenIfOpen() {
        const vw = document.getElementById('viewWrite');
        if (vw && !vw.classList.contains('hidden') && typeof openZenWriteView === 'function') {
            openZenWriteView();
        }
    }

    function updateUnifiedWelcomeUI() {
        const card = document.getElementById('unifiedWelcomeCard');
        if (!card) return;
        const totalScenes = Object.values(appState.scenes || {}).reduce((acc, arr) => acc + (arr ? arr.length : 0), 0);
        const hasFreeDraft = !!(appState.freeDraft && appState.freeDraft.trim().length > 0);
        const shouldShow = (totalScenes === 0) && !hasFreeDraft && !unifiedWelcomeDismissedSession;
        card.classList.toggle('hidden', !shouldShow);
    }

    function dismissUnifiedWelcome(focusEditor = false) {
        unifiedWelcomeDismissedSession = true;
        updateUnifiedWelcomeUI();
        if (focusEditor) {
            const ta = document.getElementById('zenScriptTextarea');
            if (ta) ta.focus();
        }
    }

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key && e.key.toLowerCase() === 'a') {
            e.preventDefault();
            toggleCoachDrawer();
            return;
        }
        if (e.key === 'Escape') {
            const drawer = document.getElementById('coachDrawer');
            if (drawer && !drawer.classList.contains('hidden')) {
                closeCoachDrawer();
            }
        }
    });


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

    // ---------- VOLET GAUCHE : CLASSEUR SCRIVENER ----------
    function renderWsBinder() {
        const tree = document.getElementById('wsBinderTree');
        if (!tree) return;
        const q = (document.getElementById('wsBinderSearch')?.value || '').trim().toLowerCase();
        const acts = [
            { num: 1, title: 'Acte I — Le Départ', cls: 'act-1' },
            { num: 2, title: 'Acte II — L\'Initiation', cls: 'act-2' },
            { num: 3, title: 'Acte III — Le Retour', cls: 'act-3' }
        ];
        let out = '';
        // Bac à vrac : Scènes non classées (stepId = 0)
        const inboxScenes = (appState.scenes[0] || []).filter(sc => {
            if (!q) return true;
            return (sc.heading || '').toLowerCase().includes(q) || (sc.synopsis || '').toLowerCase().includes(q) || (sc.dialogue || '').toLowerCase().includes(q);
        });
        out += `
            <div class="ws-binder-inbox ${wsActiveStepId === 0 ? 'active-step' : ''}" ondragover="event.preventDefault(); this.classList.add('drag-over');" ondragleave="this.classList.remove('drag-over');" ondrop="wsBinderDropOnStep(event, 0, this)">
                <div class="ws-binder-step-row" onclick="wsActiveStepId=0; renderWsBinder();">
                    <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">📥 Non classé (Vrac)</span>
                    <div style="display:flex; align-items:center; gap:4px;">
                        <span style="font-size:0.68rem; color:#67e8f9;">${(appState.scenes[0] || []).length}</span>
                        <button type="button" class="ws-binder-add-btn" onclick="event.stopPropagation(); wsAddSceneInStep(0);" title="Ajouter une scène en vrac (Non classée)">+</button>
                    </div>
                </div>
                ${inboxScenes.length > 0 ? `<div class="ws-binder-scenes">${inboxScenes.map((sc, i) => `
                    <div class="ws-binder-scene ${sc.id === wsActiveSceneId ? 'active' : ''}" onclick="wsSelectScene(0, ${sc.id}, true)">
                        <span class="ws-binder-scene-title">${i + 1}. ${escapeHtml(sc.heading || 'Scène en vrac')}</span>
                        ${sc.image ? '<span title="Visuel attaché">🖼️</span>' : ''}
                    </div>
                `).join('')}</div>` : `<div style="font-size:0.69rem; color:var(--text-muted); padding:2px 8px 4px 8px; font-style:italic;">Scènes extraites de la Feuille Blanche</div>`}
            </div>
        `;
        acts.forEach(a => {
            out += `<div class="ws-binder-act ${a.cls}">${a.title}</div>`;
            HERO_STEPS.filter(s => s.act === a.num).forEach(st => {
                const scenes = (appState.scenes[st.id] || []).filter(sc => {
                    if (!q) return true;
                    return (sc.heading || '').toLowerCase().includes(q) || (sc.synopsis || '').toLowerCase().includes(q) || (sc.dialogue || '').toLowerCase().includes(q);
                });
                const isActiveStep = st.id === wsActiveStepId;
                out += `
                    <div class="ws-binder-step ${isActiveStep ? 'active-step' : ''}" data-step-id="${st.id}" ondragover="event.preventDefault(); this.classList.add('drag-over');" ondragleave="this.classList.remove('drag-over');" ondrop="wsBinderDropOnStep(event, ${st.id}, this)">
                        <div class="ws-binder-step-row" onclick="wsActiveStepId=${st.id}; appState.currentStepId=${st.id}; renderWsBinder();">
                            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${st.id}. ${st.title.replace(/^\d+\.\s*/, '')}</span>
                            <div style="display:flex; align-items:center; gap:4px;">
                                <span style="font-size:0.68rem; color:var(--text-muted);">${(appState.scenes[st.id] || []).length}</span>
                                <button type="button" class="ws-binder-add-btn" onclick="event.stopPropagation(); wsAddSceneInStep(${st.id});" title="Ajouter une scène dans l'étape ${st.id}">+</button>
                            </div>
                        </div>
                        ${scenes.length > 0 ? `<div class="ws-binder-scenes">${scenes.map((sc, i) => `
                            <div class="ws-binder-scene ${sc.id === wsActiveSceneId ? 'active' : ''}" onclick="wsSelectScene(${st.id}, ${sc.id}, false)">
                                <span class="ws-binder-scene-title">${i + 1}. ${escapeHtml(sc.heading || 'Scène sans titre')}</span>
                                ${sc.image ? '<span title="Visuel attaché">🖼️</span>' : ''}
                            </div>
                        `).join('')}</div>` : ''}
                    </div>
                `;
            });
        });
        tree.innerHTML = out;
    }

    // ---------- SOUS-VUE 1 : FEUILLE SCÉNARIO FINAL DRAFT / WRITERSOLO ----------
    function wsSceneToBlocks(sc) {
        // Ordre exact des blocs : conservé tant que synopsis/dialogue n'ont pas été modifiés ailleurs (Studio Dialogue, import…)
        if (Array.isArray(sc.wsBlocks) && sc.wsBlocks.length > 0 && sc.wsSig === wsSceneSig(sc)) {
            const copy = sc.wsBlocks.map(b => ({ type: b.type, text: b.text }));
            if (copy[0] && copy[0].type === 'heading' && sc.heading) copy[0].text = sc.heading;
            return copy;
        }
        const blocks = [];
        blocks.push({ type: 'heading', text: sc.heading || 'INT. LIEU - JOUR' });
        const synLines = (sc.synopsis || '').split('\n').map(l => l.trim()).filter(Boolean);
        if (synLines.length > 0) {
            synLines.forEach(line => blocks.push({ type: 'action', text: line }));
        } else if (!(sc.dialogue || '').trim()) {
            blocks.push({ type: 'action', text: '' });
        }

        const dlgLines = (sc.dialogue || '').split('\n').map(l => l.trim()).filter(Boolean);
        dlgLines.forEach(line => {
            if (line.startsWith('(') && line.endsWith(')')) {
                blocks.push({ type: 'action', text: line });
                return;
            }
            const m = line.match(/^([^:]{1,45}?)\s*(?:\(([^)]+)\))?\s*:\s*(.*)$/);
            if (m) {
                const spk = m[1].replace(/^@/, '').trim();
                const dir = (m[2] || '').trim();
                const speech = (m[3] || '').trim();
                blocks.push({ type: 'character', text: spk });
                if (dir) blocks.push({ type: 'parenthetical', text: `(${dir})` });
                blocks.push({ type: 'dialogue', text: speech });
            } else {
                blocks.push({ type: 'dialogue', text: line });
            }
        });
        return blocks;
    }

    function wsSceneSig(sc) { return (sc.synopsis || '') + '\u0001' + (sc.dialogue || ''); }

    function wsCommitBlocksToActiveScene(doSave = true) {
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (!sc) return;

        let heading = sc.heading || 'INT. LIEU - JOUR';
        const actionParts = [];
        const dlgLines = [];
        const mentionedCharIds = new Set(sc.characterIds || []);

        let i = 0;
        while (i < wsCurrentBlocks.length) {
            const b = wsCurrentBlocks[i];
            const txt = (b.text || '').trim();
            if (b.type === 'heading') {
                if (txt) heading = txt.toUpperCase();
                i++;
            } else if (b.type === 'action') {
                if (txt) actionParts.push(txt);
                i++;
            } else if (b.type === 'character') {
                const spk = txt.replace(/^@/, '').trim();
                let dir = '';
                const speeches = [];
                let j = i + 1;
                while (j < wsCurrentBlocks.length && (wsCurrentBlocks[j].type === 'parenthetical' || wsCurrentBlocks[j].type === 'dialogue')) {
                    const sub = (wsCurrentBlocks[j].text || '').trim();
                    if (wsCurrentBlocks[j].type === 'parenthetical' && sub) {
                        dir = sub.replace(/^\(/, '').replace(/\)$/, '').trim();
                    } else if (wsCurrentBlocks[j].type === 'dialogue' && sub) {
                        speeches.push(sub);
                    }
                    j++;
                }
                if (spk) {
                    const ch = wsFindOrCreateCharacterByName(spk);
                    if (ch) mentionedCharIds.add(ch.id);
                    const prefix = dir ? `${spk} (${dir})` : spk;
                    if (speeches.length > 0) {
                        dlgLines.push(`${prefix} : ${speeches.join(' ')}`);
                    } else {
                        dlgLines.push(`${prefix} : `);
                    }
                }
                i = j;
            } else if (b.type === 'parenthetical') {
                if (txt) dlgLines.push(txt.startsWith('(') ? txt : `(${txt})`);
                i++;
            } else if (b.type === 'dialogue') {
                if (txt) dlgLines.push(txt);
                i++;
            } else {
                i++;
            }
        }

        sc.heading = heading;
        sc.synopsis = actionParts.join('\n');
        sc.dialogue = dlgLines.join('\n');
        sc.characterIds = Array.from(mentionedCharIds);
        sc.wsBlocks = wsCurrentBlocks.map(b => ({ type: b.type, text: b.text }));
        sc.wsSig = wsSceneSig(sc);

        updateWsLiveStats();
        if (doSave) saveData();
    }

    function wsFindOrCreateCharacterByName(rawName) {
        const clean = (rawName || '').trim();
        if (!clean || clean.length < 2) return null;
        const lower = clean.toLowerCase();
        let ch = appState.characters.find(c => c.name.toLowerCase() === lower || c.name.toLowerCase().startsWith(lower + ' '));
        if (!ch) {
            // Auto-create only when name looks intentional (>= 3 chars and user finished typing)
            return null;
        }
        return ch;
    }

    function renderWsScriptSheet() {
        const page = document.getElementById('wsScriptPage');
        if (!page) return;
        wsEnsureValidSelection();

        // Render quick character strip in toolbar
        const qStrip = document.getElementById('wsQuickCharStrip');
        if (qStrip) {
            qStrip.innerHTML = appState.characters.slice(0, 6).map(c =>
                `<button type="button" class="dlg-quick-chip" onclick="wsInsertCharacterBlock('${escapeHtml(c.name).replace(/'/g, "\\'")}')" title="Insérer une réplique de ${escapeHtml(c.name)}">👤 ${escapeHtml(c.name.split(' ')[0])}</button>`
            ).join('');
        }

        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        const wsViewScriptEl = document.getElementById('wsViewScript');
        if (wsViewScriptEl) wsViewScriptEl.classList.toggle('ws-no-scene', !sc);
        if (!sc) {
            wsCurrentBlocks = [];
            page.innerHTML = `
                <div class="ws-empty-state" style="text-align:center; padding:64px 24px; color:var(--text-muted);">
                    <div style="font-size:2.4rem; margin-bottom:12px;">🎬</div>
                    <h3 style="color:var(--text-main); font-size:1.12rem; font-weight:700; margin-bottom:6px; letter-spacing:-0.015em;">Aucune scène sélectionnée</h3>
                    <p style="font-size:0.86rem; margin-bottom:20px; max-width:380px; margin-left:auto; margin-right:auto; line-height:1.5;">Créez votre première scène ou choisissez-en une dans le panneau <strong>Plan &amp; Scènes</strong> à gauche.</p>
                    <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
                        <button type="button" class="btn" onclick="wsAddSceneInStep(appState.currentStepId || 1)">+ Créer la Scène 1</button>
                        <button type="button" class="btn btn-secondary" onclick="openSceneStudioModal(appState.currentStepId || 1)">✨ Depuis un modèle (12 types)</button>
                    </div>
                </div>
            `;
            return;
        }

        wsCurrentBlocks = wsSceneToBlocks(sc);
        const flat = wsGetAllScenesFlat();
        const curPos = flat.findIndex(x => x.step.id === wsActiveStepId && x.scene.id === wsActiveSceneId);
        const prevItem = curPos > 0 ? flat[curPos - 1] : null;
        const nextItem = (curPos >= 0 && curPos < flat.length - 1) ? flat[curPos + 1] : null;
        const stepObj = wsGetStepMeta(wsActiveStepId);
        const stepLabelHtml = stepObj.id === 0
            ? `<strong style="color:#67e8f9;">📥 Non classé</strong> — Brouillon`
            : `<strong style="color:var(--accent);">Étape ${stepObj.id}</strong> — ${stepObj.title.replace(/^\d+\.\s*/, '')}`;
        const reclassOpts = `<option value="0" ${wsActiveStepId === 0 ? 'selected' : ''}>📥 Non classé</option>` +
            HERO_STEPS.map(s => `<option value="${s.id}" ${wsActiveStepId === s.id ? 'selected' : ''}>${s.id}. ${s.title.replace(/^\d+\.\s*/, '')}</option>`).join('');

        let htmlOut = `
            <div class="ws-page-scene-nav">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <span>${stepLabelHtml}</span>
                    <span style="color:var(--text-muted);">(Scène ${curPos + 1} / ${flat.length})</span>
                    <select class="ws-reclassify-select" onchange="wsMoveActiveSceneToStep(parseInt(this.value, 10))" title="Classer ou déplacer cette scène vers une étape">${reclassOpts}</select>
                </div>
                <div style="display:flex; gap:5px; flex-wrap:wrap;">
                    ${typeof renderWsVariantControlHtml === 'function' ? renderWsVariantControlHtml(sc) : ''}
                    <button type="button" class="btn-mini" style="border-color:var(--accent); color:#fde68a;" onclick="openWhatIfForActiveScene()" title="Débloqueur Et si…? &amp; Conflit à Deux basés sur votre Bible">⚡ Et si…?</button>
                    <button type="button" class="btn-mini" ${prevItem ? `onclick="wsSelectScene(${prevItem.step.id}, ${prevItem.scene.id}, true)"` : 'disabled style="opacity:0.4;"'}>◀ Préc.</button>
                    <button type="button" class="btn-mini" ${nextItem ? `onclick="wsSelectScene(${nextItem.step.id}, ${nextItem.scene.id}, true)"` : 'disabled style="opacity:0.4;"'}>Suiv. ▶</button>
                    <button type="button" class="btn-mini" style="border-color:var(--accent); color:#fde68a;" onclick="wsAddSceneInStep(${wsActiveStepId})">+ Nouvelle scène</button>
                </div>
            </div>
            <div id="wsBlocksContainer"></div>
            <div class="ws-fd-add-bar">
                <span style="font-size:0.74rem; color:var(--text-muted);">Ajouter :</span>
                <button type="button" class="btn-mini" onclick="wsAppendBlock('action')">+ Action</button>
                <button type="button" class="btn-mini" onclick="wsAppendBlock('character')">+ Personnage</button>
                <button type="button" class="btn-mini" onclick="wsAppendBlock('parenthetical')">+ (Didascalie)</button>
                <button type="button" class="btn-mini" onclick="wsAppendBlock('dialogue')">+ Dialogue</button>
            </div>
        `;
        page.innerHTML = htmlOut;
        wsRenderBlocksDOM();
    }

    function wsBlockPlaceholder(type) {
        if (type === 'heading') return 'INT. LIEU - JOUR';
        if (type === 'action') return 'Décrivez ce que l\'on voit et entend à l\'écran...';
        if (type === 'character') return 'NOM DU PERSONNAGE';
        if (type === 'parenthetical') return '(hésitant, à voix basse)';
        return 'Réplique du personnage...';
    }

    function wsBlockIcon(type) {
        if (type === 'heading') return '🎬 Lieu';
        if (type === 'action') return '¶ Action';
        if (type === 'character') return '👤 Perso';
        if (type === 'parenthetical') return '🎭 Ton';
        return '💬 Réplique';
    }

    function wsRenderBlocksDOM(focusIdx = null, caretAtEnd = true) {
        const container = document.getElementById('wsBlocksContainer');
        if (!container) return;
        container.innerHTML = wsCurrentBlocks.map((b, idx) => {
            const matchedChar = b.type === 'character' ? wsFindOrCreateCharacterByName(b.text) : null;
            const charAvatarHtml = (b.type === 'character' && matchedChar && typeof safeImageSrc === 'function' && safeImageSrc(matchedChar.image))
                ? `<img src="${safeImageAttr(matchedChar.image)}" alt="${escapeHtml(matchedChar.name)}" class="ws-fd-char-avatar" style="cursor:pointer;" onclick="openWsCharPeek(${matchedChar.id})" title="Cliquer pour ouvrir la fiche de ${escapeHtml(matchedChar.name)}">`
                : '';
            return `
                <div class="ws-fd-row type-${b.type}" data-bidx="${idx}">
                    <span class="ws-fd-gutter" onclick="wsCycleBlockType(${idx})" title="Changer le type de bloc : Action (¶) → Personnage → (Didascalie) → Dialogue (ou touche Tab)">${wsBlockIcon(b.type)}</span>
                    <span class="ws-fd-avatar-slot">${charAvatarHtml}</span>
                    <textarea class="ws-fd-input" rows="1" data-bidx="${idx}" placeholder="${wsBlockPlaceholder(b.type)}"
                        onfocus="wsOnBlockFocus(${idx})"
                        oninput="wsOnBlockInput(${idx}, this)"
                        onkeydown="wsOnBlockKeydown(event, ${idx})">${escapeHtml(b.text || '')}</textarea>
                    <span class="ws-fd-link-slot">${matchedChar ? `<button type="button" class="ws-fd-char-link" onclick="openWsCharPeek(${matchedChar.id})" title="Voir la fiche rapide de ${escapeHtml(matchedChar.name)} (Obsidian)">Fiche</button>` : ''}</span>
                </div>
            `;
        }).join('');

        container.querySelectorAll('.ws-fd-input').forEach(ta => wsAutoResizeTa(ta));
        if (focusIdx !== null && focusIdx >= 0 && focusIdx < wsCurrentBlocks.length) {
            const ta = container.querySelector(`.ws-fd-input[data-bidx="${focusIdx}"]`);
            if (ta) {
                ta.focus();
                if (caretAtEnd) {
                    const len = ta.value.length;
                    ta.setSelectionRange(len, len);
                }
            }
        }
        wsHighlightBlockToolbar();
    }

    function wsAutoResizeTa(ta) {
        if (!ta) return;
        ta.style.height = 'auto';
        ta.style.height = Math.max(30, ta.scrollHeight) + 'px';
    }

    function wsOnBlockFocus(idx) {
        wsFocusedBlockIdx = idx;
        wsHighlightBlockToolbar();
    }

    function wsHighlightBlockToolbar() {
        const cur = wsCurrentBlocks[wsFocusedBlockIdx];
        ['heading', 'action', 'character', 'parenthetical', 'dialogue'].forEach(t => {
            const btn = document.getElementById('wsBlkBtn_' + t);
            if (btn) btn.classList.toggle('active', cur && cur.type === t);
        });
    }

    function wsSetFocusedBlockType(newType) {
        if (!wsActiveSceneId) { wsAddSceneInStep(appState.currentStepId || 1); return; }
        if (!wsCurrentBlocks[wsFocusedBlockIdx]) {
            wsAppendBlock(newType);
            return;
        }
        if (wsFocusedBlockIdx === 0 && newType !== 'heading') {
            wsCurrentBlocks.splice(1, 0, { type: newType, text: '' });
            wsFocusedBlockIdx = 1;
            wsCommitBlocksToActiveScene(true);
            wsRenderBlocksDOM(1, true);
            return;
        }
        wsCurrentBlocks[wsFocusedBlockIdx].type = newType;
        if (newType === 'parenthetical' && wsCurrentBlocks[wsFocusedBlockIdx].text && !wsCurrentBlocks[wsFocusedBlockIdx].text.startsWith('(')) {
            wsCurrentBlocks[wsFocusedBlockIdx].text = `(${wsCurrentBlocks[wsFocusedBlockIdx].text})`;
        }
        wsCommitBlocksToActiveScene(true);
        wsRenderBlocksDOM(wsFocusedBlockIdx, true);
    }

    function wsCycleBlockType(idx) {
        if (idx === 0) return;
        const order = ['action', 'character', 'parenthetical', 'dialogue'];
        const cur = wsCurrentBlocks[idx]?.type || 'action';
        const next = order[(order.indexOf(cur) + 1) % order.length];
        wsCurrentBlocks[idx].type = next;
        wsFocusedBlockIdx = idx;
        wsCommitBlocksToActiveScene(true);
        wsRenderBlocksDOM(idx, true);
    }

    function wsAppendBlock(type, presetText = '') {
        if (!wsActiveSceneId) return;
        wsCurrentBlocks.push({ type, text: presetText });
        const newIdx = wsCurrentBlocks.length - 1;
        wsFocusedBlockIdx = newIdx;
        wsCommitBlocksToActiveScene(true);
        wsRenderBlocksDOM(newIdx, true);
    }

    function wsInsertCharacterBlock(charName) {
        if (!wsActiveSceneId) { wsAddSceneInStep(appState.currentStepId || 1); }
        wsCurrentBlocks.push({ type: 'character', text: charName });
        wsCurrentBlocks.push({ type: 'dialogue', text: '' });
        const dlgIdx = wsCurrentBlocks.length - 1;
        wsFocusedBlockIdx = dlgIdx;
        wsCommitBlocksToActiveScene(true);
        wsRenderBlocksDOM(dlgIdx, true);
    }

    function wsOnBlockInput(idx, ta) {
        if (!wsCurrentBlocks[idx]) return;
        wsCurrentBlocks[idx].text = ta.value;
        wsAutoResizeTa(ta);
        if (wsCurrentBlocks[idx].type === 'character') {
            const row = ta.closest('.ws-fd-row');
            if (row) {
                const matchedChar = wsFindOrCreateCharacterByName(ta.value);
                const avSlot = row.querySelector('.ws-fd-avatar-slot');
                const lkSlot = row.querySelector('.ws-fd-link-slot');
                if (avSlot) avSlot.innerHTML = (matchedChar && typeof safeImageSrc === 'function' && safeImageSrc(matchedChar.image)) ? `<img src="${safeImageAttr(matchedChar.image)}" alt="${escapeHtml(matchedChar.name)}" class="ws-fd-char-avatar">` : '';
                if (lkSlot) lkSlot.innerHTML = matchedChar ? `<button type="button" class="ws-fd-char-link" onclick="openWsCharPeek(${matchedChar.id})" title="Voir la fiche rapide de ${escapeHtml(matchedChar.name)} (Obsidian)">Fiche</button>` : '';
            }
        }
        wsCommitBlocksToActiveScene(true);
        if (idx === 0) renderWsBinder();
        wsCheckBlockAutocomplete(idx, ta);
    }

    function wsOnBlockKeydown(e, idx) {
        const menu = document.getElementById('zenAutocompleteMenu');
        const menuOpen = menu && !menu.classList.contains('hidden');
        if (menuOpen) {
            if (e.key === 'ArrowDown') { e.preventDefault(); wsAcSelected = (wsAcSelected + 1) % wsAcItems.length; wsRenderAcMenu(); return; }
            if (e.key === 'ArrowUp') { e.preventDefault(); wsAcSelected = (wsAcSelected - 1 + wsAcItems.length) % wsAcItems.length; wsRenderAcMenu(); return; }
            if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); wsApplyAcItem(wsAcSelected); return; }
            if (e.key === 'Escape') { e.preventDefault(); wsCloseAcMenu(); return; }
        }

        if (e.key === 'Tab') {
            e.preventDefault();
            wsCycleBlockType(idx);
            return;
        }
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            const cur = wsCurrentBlocks[idx];
            if (!cur) return;
            // Enter on empty dialogue/character/parenthetical -> convert to action
            if (idx > 0 && !(cur.text || '').trim() && cur.type !== 'action') {
                cur.type = 'action';
                wsCommitBlocksToActiveScene(true);
                wsRenderBlocksDOM(idx, true);
                return;
            }
            let nextType = 'action';
            if (cur.type === 'heading') nextType = 'action';
            else if (cur.type === 'character') nextType = 'dialogue';
            else if (cur.type === 'parenthetical') nextType = 'dialogue';
            else if (cur.type === 'dialogue') nextType = 'character';
            else nextType = 'action';

            wsCurrentBlocks.splice(idx + 1, 0, { type: nextType, text: '' });
            wsFocusedBlockIdx = idx + 1;
            wsCommitBlocksToActiveScene(true);
            wsRenderBlocksDOM(idx + 1, true);
            return;
        }
        if (e.key === 'Backspace' && idx > 0 && !(wsCurrentBlocks[idx].text || '')) {
            e.preventDefault();
            wsCurrentBlocks.splice(idx, 1);
            wsFocusedBlockIdx = idx - 1;
            wsCommitBlocksToActiveScene(true);
            wsRenderBlocksDOM(idx - 1, true);
            return;
        }
        if (e.key === 'ArrowUp' && idx > 0 && e.target.selectionStart === 0) {
            e.preventDefault();
            wsFocusedBlockIdx = idx - 1;
            const prevTa = document.querySelector(`#wsBlocksContainer .ws-fd-input[data-bidx="${idx - 1}"]`);
            if (prevTa) prevTa.focus();
            return;
        }
        if (e.key === 'ArrowDown' && idx < wsCurrentBlocks.length - 1 && e.target.selectionStart === e.target.value.length) {
            e.preventDefault();
            wsFocusedBlockIdx = idx + 1;
            const nextTa = document.querySelector(`#wsBlocksContainer .ws-fd-input[data-bidx="${idx + 1}"]`);
            if (nextTa) nextTa.focus();
        }
    }

    function wsCheckBlockAutocomplete(idx, ta) {
        const b = wsCurrentBlocks[idx];
        if (!b || (b.type !== 'character' && b.type !== 'heading')) { wsCloseAcMenu(); return; }
        const val = (ta.value || '').trim().toLowerCase();
        if (b.type === 'character') {
            wsAcItems = appState.characters
                .filter(c => !val || c.name.toLowerCase().includes(val))
                .slice(0, 7)
                .map(c => ({ label: c.name, sub: c.archetype || 'Personnage', value: c.name, avatar: c.image || '' }));
        } else {
            const presets = ['INT. ', 'EXT. ', 'INT./EXT. '];
            if (val.length > 5) { wsCloseAcMenu(); return; }
            wsAcItems = presets.filter(p => !val || p.toLowerCase().startsWith(val)).map(p => ({ label: p + 'LIEU - JOUR', sub: 'Lieu', value: p }));
        }
        if (wsAcItems.length === 0 || (wsAcItems.length === 1 && wsAcItems[0].value.toLowerCase() === val)) {
            wsCloseAcMenu();
            return;
        }
        wsAcBlockIdx = idx;
        wsAcSelected = 0;
        const rect = ta.getBoundingClientRect();
        const menu = document.getElementById('zenAutocompleteMenu');
        if (!menu) return;
        menu.style.left = Math.min(rect.left, window.innerWidth - 260) + 'px';
        menu.style.top = Math.min(rect.bottom + 4, window.innerHeight - 240) + 'px';
        menu.classList.remove('hidden');
        wsRenderAcMenu();
    }

    function wsRenderAcMenu() {
        const menu = document.getElementById('zenAutocompleteMenu');
        if (!menu) return;
        menu.innerHTML = wsAcItems.map((it, i) => `
            <div class="zen-ac-item ${i === wsAcSelected ? 'active' : ''}" onmousedown="event.preventDefault(); wsApplyAcItem(${i});">
                <div class="zen-ac-left">
                    ${it.avatar ? `<img src="${it.avatar}" class="avatar-xs" style="border-radius:50%;">` : ''}
                    <span class="zen-ac-label">${escapeHtml(it.label)}</span>
                </div>
                <span class="zen-ac-sub">${escapeHtml(it.sub)}</span>
            </div>
        `).join('');
    }

    function wsApplyAcItem(i) {
        const item = wsAcItems[i];
        if (!item || wsAcBlockIdx < 0 || !wsCurrentBlocks[wsAcBlockIdx]) { wsCloseAcMenu(); return; }
        wsCurrentBlocks[wsAcBlockIdx].text = item.value;
        wsCloseAcMenu();
        wsCommitBlocksToActiveScene(true);
        wsRenderBlocksDOM(wsAcBlockIdx, true);
    }

    function wsCloseAcMenu() {
        const menu = document.getElementById('zenAutocompleteMenu');
        if (menu) menu.classList.add('hidden');
        wsAcItems = [];
        wsAcBlockIdx = -1;
    }

    // ---------- SOUS-VUE 2 : TABLEAU DE LIÈGE (SCRIVENER / MILANOTE) ----------
    function setWsCorkFilter(f) {
        wsCorkFilter = f;
        ['all', '0', '1', '2', '3'].forEach(k => {
            const btn = document.getElementById('corkFilter_' + k);
            if (btn) btn.classList.toggle('active', k === f);
        });
        renderWsCorkboard();
    }

    function renderWsCorkboard() {
        const container = document.getElementById('wsCorkboardContent');
        if (!container) return;
        let steps;
        if (wsCorkFilter === '0') steps = [UNCLASSIFIED_STEP];
        else if (wsCorkFilter === 'all') steps = [UNCLASSIFIED_STEP, ...HERO_STEPS];
        else steps = HERO_STEPS.filter(s => String(s.act) === wsCorkFilter);
        const actColors = { 0: 'var(--ai-cyan)', 1: 'var(--act1)', 2: 'var(--act2)', 3: 'var(--act3)' };

        container.innerHTML = steps.map(st => {
            const list = appState.scenes[st.id] || [];
            const cardsHtml = list.length > 0 ? list.map(sc => {
                const chars = (sc.characterIds || []).map(id => appState.characters.find(c => c.id === id)).filter(Boolean);
                return `
                    <div class="ws-index-card ${sc.id === wsActiveSceneId ? 'active-card' : ''}"
                         style="border-top-color:${actColors[st.act]};"
                         draggable="true"
                         ondragstart="wsCorkDragStart(event, ${st.id}, ${sc.id})"
                         ondragend="this.classList.remove('dragging')"
                         onclick="wsSelectScene(${st.id}, ${sc.id}, false)">
                        ${((typeof getSceneEffectiveImage === 'function' ? getSceneEffectiveImage(sc) : sc.image) ? `<img class="ws-index-thumb" src="${safeImageAttr(typeof getSceneEffectiveImage === 'function' ? getSceneEffectiveImage(sc) : sc.image)}" alt="">` : '')}
                        <div class="ws-index-title">${escapeHtml(sc.heading || 'SCÈNE SANS TITRE')}</div>
                        <div class="ws-index-synopsis">${escapeHtml(sc.synopsis || sc.dialogue || 'Double-cliquez ou cliquez sur Écrire pour rédiger cette scène.')}</div>
                        <div class="ws-index-foot">
                            <div style="display:flex; gap:3px; align-items:center; flex-wrap:wrap;">
                                ${chars.slice(0, 4).map(c => c.image ? `<img src="${c.image}" class="avatar-xs" style="border-radius:50%; border:1px solid var(--accent);" title="${escapeHtml(c.name)}">` : `<span class="badge">${escapeHtml(c.name.slice(0, 6))}</span>`).join('')}
                                ${(sc.itemIds || []).map(iid => (appState.items || []).find(it => it.id === iid)).filter(Boolean).slice(0, 3).map(it => `<span class="badge" style="border:1px solid rgba(245,158,11,0.5); color:#fde68a; font-size:0.68rem;" title="${escapeHtml(it.name)}">🎒 ${escapeHtml(it.name.split('(')[0].trim().slice(0, 12))}</span>`).join('')}
                                ${(sc.factIds || []).map(fid => (appState.canonFacts || []).find(f => f.id === fid)).filter(Boolean).slice(0, 2).map(f => `<span class="badge" style="border:1px solid rgba(168,85,247,0.55); color:#e9d5ff; font-size:0.68rem;" title="${escapeHtml(f.title)}">📜 ${escapeHtml(f.title.split('&')[0].trim().slice(0, 14))}</span>`).join('')}
                                ${sc.durationSec ? `<span class="badge">⏱️ ${sc.durationSec}s</span>` : ''}
                                ${typeof renderSceneLinkPillHtml === 'function' ? renderSceneLinkPillHtml(st.id, sc) : ''}
                            </div>
                            <div style="display:flex; gap:5px; align-items:center;">
                                <select class="ws-cork-move-sel" onclick="event.stopPropagation()" onchange="event.stopPropagation(); wsMoveSceneToStep(${st.id}, ${sc.id}, parseInt(this.value,10))" title="Déplacer cette fiche vers une autre étape">
                                    <option value="0" ${st.id === 0 ? 'selected' : ''}>📥 Non cl.</option>
                                    ${HERO_STEPS.map(s => `<option value="${s.id}" ${s.id === st.id ? 'selected' : ''}>Ét.${s.id}</option>`).join('')}
                                </select>
                                <button type="button" class="btn-mini" onclick="event.stopPropagation(); wsSelectScene(${st.id}, ${sc.id}, true)">✍️ Écrire</button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('') : `<div style="font-size:0.78rem; color:var(--text-muted); font-style:italic; padding:8px 4px;">Déposez une fiche ici ou cliquez sur « + Scène ».</div>`;

            return `
                <div class="ws-cork-section"
                     ondragover="event.preventDefault(); this.classList.add('drag-over');"
                     ondragleave="this.classList.remove('drag-over');"
                     ondrop="wsCorkDropOnStep(event, ${st.id}, this)">
                    <div class="ws-cork-sec-head">
                        <strong style="color:${actColors[st.act]}; font-size:0.86rem;">${st.id === 0 ? st.title : st.id + '. ' + st.title.replace(/^\d+\.\s*/, '')} <span class="badge">${list.length}</span></strong>
                        <button type="button" class="btn-mini" onclick="wsAddSceneInStep(${st.id})">+ Scène</button>
                    </div>
                    <div class="ws-cork-grid">${cardsHtml}</div>
                </div>
            `;
        }).join('');
    }

    function wsCorkDragStart(e, fromStepId, sceneId) {
        wsDragCardPayload = { fromStepId, sceneId };
        e.currentTarget.classList.add('dragging');
        if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
    }

    function wsCorkDropOnStep(e, toStepId, el) {
        e.preventDefault();
        if (el) el.classList.remove('drag-over');
        if (!wsDragCardPayload) return;
        const { fromStepId, sceneId } = wsDragCardPayload;
        wsDragCardPayload = null;
        if (fromStepId === toStepId) return;
        const srcArr = appState.scenes[fromStepId] || [];
        const idx = srcArr.findIndex(s => s.id === sceneId);
        if (idx === -1) return;
        const [moved] = srcArr.splice(idx, 1);
        if (!appState.scenes[toStepId]) appState.scenes[toStepId] = [];
        appState.scenes[toStepId].push(moved);
        wsActiveStepId = toStepId;
        wsActiveSceneId = moved.id;
        saveData();
        renderWsBinder();
        renderWsCorkboard();
        renderWsInspector();
        showToast(toStepId === 0 ? '📥 Scène déplacée dans Non classé !' : `📌 Scène classée dans l'Étape ${toStepId} !`);
    }

    // ---------- SOUS-VUE 3 : FRISE VISUELLE (PLOTTR) ----------
    function renderWsTimeline() {
        const container = document.getElementById('wsTimelineContent');
        if (!container) return;
        const actColors = { 1: 'var(--act1)', 2: 'var(--act2)', 3: 'var(--act3)' };

        let thead = `<tr><th class="sticky-col">Fil / Personnage</th>` +
            HERO_STEPS.map(st => `<th style="border-top:3px solid ${actColors[st.act]};">${st.id}. ${st.short.replace(/^\d+\.\s*/, '')}</th>`).join('') +
            `</tr>`;

        // Row 1: Main plot (all scenes)
        let mainRow = `<tr><td class="sticky-col"><strong style="color:var(--accent); font-size:0.8rem;">🎬 Fil Principal</strong><div style="font-size:0.7rem; color:var(--text-muted);">Toutes les scènes</div></td>`;
        HERO_STEPS.forEach(st => {
            const list = appState.scenes[st.id] || [];
            mainRow += `<td class="ws-plottr-cell">
                ${list.map(sc => `<button type="button" class="ws-plottr-pill" style="border-left-color:${actColors[st.act]};" onclick="wsSelectScene(${st.id}, ${sc.id}, true)">${escapeHtml(sc.heading || 'Scène')}</button>`).join('')}
                <button type="button" class="ws-plottr-add" onclick="wsAddSceneInStep(${st.id})">+ Scène</button>
            </td>`;
        });
        mainRow += `</tr>`;

        // Rows per Character
        let charRows = appState.characters.map(ch => {
            let r = `<tr><td class="sticky-col">
                <div style="display:flex; align-items:center; gap:7px; cursor:pointer;" onclick="openWsCharPeek(${ch.id})" title="Voir la fiche rapide de ${escapeHtml(ch.name)}">
                    ${ch.image ? `<img src="${ch.image}" class="avatar-sm" style="width:28px; height:28px;">` : `<div class="avatar-placeholder" style="width:28px; height:28px;">👤</div>`}
                    <div style="min-width:0;">
                        <div style="font-size:0.78rem; font-weight:700; color:var(--text-main); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(ch.name)}</div>
                        <div style="font-size:0.68rem; color:var(--accent);">${escapeHtml(ch.archetype || '')}</div>
                    </div>
                </div>
            </td>`;
            HERO_STEPS.forEach(st => {
                const list = (appState.scenes[st.id] || []).filter(sc => (sc.characterIds || []).includes(ch.id));
                r += `<td class="ws-plottr-cell">
                    ${list.map(sc => `<button type="button" class="ws-plottr-pill" onclick="wsSelectScene(${st.id}, ${sc.id}, true)">${escapeHtml(sc.heading || 'Scène')}</button>`).join('')}
                    <button type="button" class="ws-plottr-add" onclick="wsAddSceneInStep(${st.id}, ${ch.id})" title="Ajouter une scène avec ${escapeHtml(ch.name)} à l'étape ${st.id}">+ ${escapeHtml(ch.name.split(' ')[0])}</button>
                </td>`;
            });
            r += `</tr>`;
            return r;
        }).join('');

        container.innerHTML = `<table class="ws-plottr-table"><thead>${thead}</thead><tbody>${mainRow}${charRows}</tbody></table>`;
    }

    // ---------- VOLET DROIT : INSPECTEUR SCRIVENER + ÉPINGLE PUREREF ----------
    function renderWsInspector() {
        const body = document.getElementById('wsInspectorBody');
        if (!body) return;
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        const inspEl = document.getElementById('wsInspector');
        if (inspEl) inspEl.classList.toggle('is-empty', !sc);   // v91 : replié tant qu'aucune scène n'est choisie
        if (!sc) {
            body.innerHTML = `<div style="font-size:0.8rem; color:var(--text-muted); padding:10px 4px;">Sélectionnez ou créez une scène pour éditer ses détails (Enjeu, Son, Musique, Durée, Visuel PureRef).</div>`;
            return;
        }
        const mTitle = (sc.music && sc.music.title) ? sc.music.title : '';
        body.innerHTML = `
            <div class="ws-insp-card">
                <div class="ws-insp-title">
                    <span>🖼️ Visuel & PureRef</span>
                    <button type="button" class="btn-mini" style="border-color:var(--ai-cyan); color:#a5f3fc;" onclick="openPureRefPin()" title="Épingler une image de référence flottante pendant l'écriture">📌 Épingler</button>
                </div>
                <div class="ws-insp-thumb-box" onclick="appState.currentStepId=${wsActiveStepId}; openAssetPicker('scene', ${sc.id})" title="Cliquer pour choisir une image du projet">
                    ${((typeof getSceneEffectiveImage === 'function' ? getSceneEffectiveImage(sc) : sc.image) ? `<img src="${safeImageAttr(typeof getSceneEffectiveImage === 'function' ? getSceneEffectiveImage(sc) : sc.image)}" alt="">` : `<span style="font-size:0.75rem; color:var(--text-muted); text-align:center; padding:8px;">Cliquer pour lier une image<br>(ou épingler le Moodboard)</span>`)}
                </div>
                <div style="display:flex; gap:5px; flex-wrap:wrap;">
                    <button type="button" class="btn-mini" style="flex:1;" onclick="appState.currentStepId=${wsActiveStepId}; openShot3DStudio(${sc.id})">🎥 Studio 3D</button>
                    <button type="button" class="btn-mini" style="flex:1; border-color:var(--accent); color:#fde68a;" onclick="regenerateSceneAutoVisual(${sc.id}, ${wsActiveStepId})" title="Composer automatiquement le plan 16:9 (Décor + Personnages)">🎬 Auto-Plan</button>
                    <button type="button" class="btn-mini" style="flex:1;" onclick="appState.currentStepId=${wsActiveStepId}; openDialogueStudio(${sc.id})">💬 Dialogues</button>
                </div>
            </div>

            <div class="ws-insp-card">
                <div class="ws-insp-title"><span>🎯 Dramaturgie &amp; Classement</span></div>
                <div>
                    <label>📌 Étape du Voyage du Héros</label>
                    <select onchange="wsMoveActiveSceneToStep(parseInt(this.value, 10))">
                        <option value="0" ${wsActiveStepId === 0 ? 'selected' : ''}>📥 Non classé (Brouillon)</option>
                        ${HERO_STEPS.map(s => `<option value="${s.id}" ${wsActiveStepId === s.id ? 'selected' : ''}>${s.id}. ${s.title.replace(/^\d+\.\s*/, '')}</option>`).join('')}
                    </select>
                </div>
                <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:3px;">
                        <label style="margin:0;">📍 Lieu (Bible)</label>
                        <button type="button" class="btn-mini" style="padding:1px 6px; font-size:0.68rem; border-color:var(--ai-cyan); color:#a5f3fc;" onclick="wsSaveCurrentHeadingAsLocation()" title="Cataloguer l'intitulé de cette scène comme un lieu réutilisable">+ Cataloguer</button>
                    </div>
                    <select onchange="wsLinkSceneLocation(this.value ? parseInt(this.value, 10) : null)">
                        <option value="">— Lieu libre (non catalogué) —</option>
                        ${(appState.locations || []).map(l => `<option value="${l.id}" ${sc.locationId === l.id ? 'selected' : ''}>${escapeHtml((l.prefix || 'INT.') + ' ' + l.name)}</option>`).join('')}
                    </select>
                    ${(() => {
                        if (!sc.locationId) return `<div style="font-size:0.71rem; color:var(--text-muted); margin-top:4px;">Aucune fiche Lieu liée — utilisez <strong>+ Cataloguer</strong> ou choisissez un lieu ci-dessus.</div>`;
                        const linkedLoc = (appState.locations || []).find(l => l.id === sc.locationId);
                        if (!linkedLoc) return '';
                        const countOther = (typeof getScenesForLocation === 'function') ? Math.max(0, getScenesForLocation(linkedLoc.id).length - 1) : 0;
                        return `<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-top:5px; padding:5px 7px; border-radius:6px; background:rgba(6,182,212,0.09); border:1px solid rgba(6,182,212,0.35); font-size:0.72rem; color:#a5f3fc;">
                            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">📍 <strong>${escapeHtml(linkedLoc.name)}</strong>${countOther > 0 ? ` • +${countOther} autre${countOther > 1 ? 's' : ''} scène${countOther > 1 ? 's' : ''}` : ''}</span>
                            <button type="button" class="btn-mini" style="padding:2px 6px; font-size:0.68rem; border-color:var(--ai-cyan); color:#a5f3fc; flex-shrink:0;" onclick="appState.selectedLocId=${linkedLoc.id}; switchView('characters'); if(typeof setBibleSection==='function') setBibleSection('locations');" title="Ouvrir la fiche de ce lieu dans la Bible">Fiche ↗</button>
                        </div>`;
                    })()}
                </div>
                <div>
                    <label>Enjeu / Conflit de la scène</label>
                    <textarea rows="2" placeholder="Que risque le héros dans cette scène ?" oninput="wsUpdateInspField('conflict', this.value)">${escapeHtml(sc.conflict || '')}</textarea>
                </div>
                <div>
                    <label>🔗 Lien vers la scène suivante (DONC / MAIS)</label>
                    <select onchange="wsUpdateInspField('linkType', this.value)">
                        <option value="" ${!sc.linkType ? 'selected' : ''}>— Non défini —</option>
                        <option value="donc" ${sc.linkType === 'donc' ? 'selected' : ''}>🔗 DONC (conséquence directe)</option>
                        <option value="mais" ${sc.linkType === 'mais' ? 'selected' : ''}>⚡ MAIS (obstacle / retournement)</option>
                        <option value="etpuis" ${sc.linkType === 'etpuis' ? 'selected' : ''}>⚠️ ET PUIS (lien faible à renforcer)</option>
                    </select>
                </div>
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                    <label style="margin:0;">⏱️ Durée estimée (sec)</label>
                    <input type="number" min="0" max="600" value="${sc.durationSec || 0}" style="width:74px !important; text-align:right;" oninput="wsUpdateInspField('durationSec', parseInt(this.value,10) || 0)">
                </div>
            </div>

            <div class="ws-insp-card">
                <div class="ws-insp-title"><span>🔊 Son & Musique</span></div>
                <div>
                    <label>Ambiance sonore / Foley</label>
                    <textarea rows="2" placeholder="Pluie, pas dans les graviers, rumeur..." oninput="wsUpdateInspField('soundAmbience', this.value)">${escapeHtml(sc.soundAmbience || '')}</textarea>
                </div>
                <div>
                    <label>🎵 Note / Thème musical</label>
                    <input type="text" placeholder="Ex : Piano mélancolique, cordes tendues..." value="${escapeHtml(mTitle)}" oninput="wsUpdateInspMusicTitle(this.value)">
                </div>
            </div>

            <div class="ws-insp-card">
                <div class="ws-insp-title"><span>🎭 Personnages (Obsidian)</span></div>
                <div style="display:flex; flex-wrap:wrap; gap:5px;">
                    ${appState.characters.map(c => {
                        const sel = (sc.characterIds || []).includes(c.id);
                        return `<span class="char-pill ${sel ? 'selected' : ''}" style="padding:3px 7px; font-size:0.74rem;" onclick="wsToggleInspChar(${c.id})">
                            ${c.image ? `<img src="${c.image}" class="avatar-xs" style="border-radius:50%;">` : ''}
                            ${escapeHtml(c.name.split(' ')[0])}
                            <span onclick="event.stopPropagation(); openWsCharPeek(${c.id});" title="Ouvrir la fiche rapide" style="margin-left:2px; opacity:0.8;">👁️</span>
                        </span>`;
                    }).join('')}
                </div>
            </div>

            <div class="ws-insp-card">
                <div class="ws-insp-title">
                    <span>🎒 Objets / Artefacts</span>
                    <button type="button" class="btn-mini" style="padding:1px 6px; font-size:0.68rem; border-color:#f59e0b; color:#fde68a;" onclick="openItemStudioModal()" title="Créer un nouvel objet/artefact">+ Objet</button>
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:5px;">
                    ${(appState.items || []).length === 0
                        ? `<span style="font-size:0.74rem; color:var(--text-muted); font-style:italic;">Aucun objet dans la Bible.</span>`
                        : (appState.items || []).map(it => {
                            const sel = (sc.itemIds || []).includes(it.id);
                            const thumb = it.image || (typeof buildItemStudioCardSVG === 'function' ? buildItemStudioCardSVG(it.name, it.category || 'Objet', it.status || 'Intact', '#f59e0b') : '');
                            return `<span class="char-pill ${sel ? 'selected' : ''}" style="padding:3px 7px; font-size:0.74rem; ${sel ? 'border-color:#f59e0b; background:rgba(245,158,11,0.2); color:#fde68a;' : ''}" onclick="wsToggleInspItem(${it.id})" title="${escapeHtml(it.name)} (${escapeHtml(it.category || 'Objet')})">
                                ${thumb ? `<img src="${safeImageAttr(thumb)}" class="avatar-xs" style="border-radius:3px;">` : '🎒'}
                                ${escapeHtml(it.name.split('(')[0].trim().slice(0, 20))}
                                <span onclick="event.stopPropagation(); jumpToBibleItem(${it.id});" title="Ouvrir la fiche Objet" style="margin-left:2px; opacity:0.8;">👁️</span>
                            </span>`;
                        }).join('')
                    }
                </div>
            </div>

            <div class="ws-insp-card">
                <div class="ws-insp-title">
                    <span>📜 Faits Canoniques</span>
                    <button type="button" class="btn-mini" style="padding:1px 6px; font-size:0.68rem; border-color:#a855f7; color:#e9d5ff;" onclick="openFactStudioModal()" title="Créer un nouveau fait canonique">+ Fait</button>
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:5px;">
                    ${(appState.canonFacts || []).length === 0
                        ? `<span style="font-size:0.74rem; color:var(--text-muted); font-style:italic;">Aucun fait canonique dans la Bible.</span>`
                        : (appState.canonFacts || []).map(f => {
                            const sel = (sc.factIds || []).includes(f.id);
                            const thumb = f.image || (typeof buildFactStudioCardSVG === 'function' ? buildFactStudioCardSVG(f.title, f.category || "Règle de l'univers", f.certainty || 'Canon établi') : '');
                            return `<span class="char-pill ${sel ? 'selected' : ''}" style="padding:3px 7px; font-size:0.74rem; ${sel ? 'border-color:#a855f7; background:rgba(168,85,247,0.22); color:#e9d5ff;' : ''}" onclick="wsToggleInspFact(${f.id})" title="${escapeHtml(f.title)} (${escapeHtml(f.category || 'Règle')} • ${escapeHtml(f.certainty || 'Canon établi')})">
                                ${thumb ? `<img src="${safeImageAttr(thumb)}" class="avatar-xs" style="border-radius:3px;">` : '📜'}
                                ${escapeHtml(f.title.split('&')[0].trim().slice(0, 22))}
                                <span onclick="event.stopPropagation(); jumpToBibleFact(${f.id});" title="Ouvrir la fiche Fait Canonique" style="margin-left:2px; opacity:0.8;">👁️</span>
                            </span>`;
                        }).join('')
                    }
                </div>
            </div>

            <div style="display:flex; justify-content:flex-end;">
                <button type="button" class="btn-danger" style="font-size:0.76rem;" onclick="wsDeleteActiveScene()">🗑️ Supprimer cette scène</button>
            </div>
        `;
    }

    function wsUpdateInspField(field, value) {
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (!sc) return;
        sc[field] = value;
        saveData();
        if (wsSubView === 'corkboard') renderWsCorkboard();
    }

    function wsUpdateInspMusicTitle(val) {
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (!sc) return;
        if (!sc.music) sc.music = { mode: 'synth', preset: 'melancholy_piano', title: '', volume: 0.35, loop: true };
        sc.music.title = val;
        saveData();
    }

    function wsToggleInspChar(charId) {
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (!sc) return;
        if (!sc.characterIds) sc.characterIds = [];
        const i = sc.characterIds.indexOf(charId);
        if (i >= 0) sc.characterIds.splice(i, 1);
        else sc.characterIds.push(charId);
        saveData();
        renderWsInspector();
        if (wsSubView === 'corkboard') renderWsCorkboard();
        if (wsSubView === 'timeline') renderWsTimeline();
    }

    function wsDeleteActiveScene() {
        const list = appState.scenes[wsActiveStepId] || [];
        const idx = list.findIndex(s => s.id === wsActiveSceneId);
        if (idx === -1) return;
        if (!confirm("Supprimer cette scène ?")) return;
        list.splice(idx, 1);
        wsActiveSceneId = null;
        wsEnsureValidSelection();
        saveData();
        openZenWriteView();
        showToast("🗑️ Scène supprimée.");
    }

    // ---------- OBSIDIAN-STYLE CHARACTER PEEK ----------
    function openWsCharPeek(charId) {
        const ch = appState.characters.find(c => c.id === charId);
        const box = document.getElementById('wsCharPeekCard');
        if (!ch || !box) return;
        box.innerHTML = `
            <div style="display:flex; gap:12px; align-items:flex-start;">
                ${ch.image ? `<img src="${ch.image}" class="avatar-sm" style="width:56px; height:56px; border-radius:10px;">` : `<div class="avatar-placeholder" style="width:56px; height:56px; border-radius:10px;">👤</div>`}
                <div style="flex:1; min-width:0;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                        <strong style="color:var(--accent); font-size:0.95rem;">${escapeHtml(ch.name)}</strong>
                        <button type="button" class="btn-mini" onclick="document.getElementById('wsCharPeekCard').classList.add('hidden')">✕</button>
                    </div>
                    <div style="font-size:0.74rem; color:#67e8f9; margin-bottom:6px;">🎭 ${escapeHtml(ch.archetype || 'Personnage')}</div>
                    ${ch.wound ? `<div style="font-size:0.78rem; margin-bottom:4px;"><strong style="color:#fde68a;">💔 Blessure :</strong> ${escapeHtml(ch.wound)}</div>` : ''}
                    ${ch.want ? `<div style="font-size:0.78rem; margin-bottom:4px;"><strong style="color:#fde68a;">🎯 Objectif :</strong> ${escapeHtml(ch.want)}</div>` : ''}
                    ${ch.lie ? `<div style="font-size:0.78rem; margin-bottom:6px;"><strong style="color:#fde68a;">🪞 Mensonge :</strong> ${escapeHtml(ch.lie)}</div>` : ''}
                    <div style="display:flex; gap:6px; justify-content:flex-end; margin-top:6px;">
                        <button type="button" class="btn-mini" onclick="wsInsertCharacterBlock('${escapeHtml(ch.name).replace(/'/g, "\\'")}'); document.getElementById('wsCharPeekCard').classList.add('hidden');">+ Insérer réplique</button>
                        <button type="button" class="btn-mini" style="border-color:var(--accent); color:#fde68a;" onclick="appState.selectedCharId=${ch.id}; document.getElementById('wsCharPeekCard').classList.add('hidden'); switchView('characters');">Ouvrir fiche complète</button>
                    </div>
                </div>
            </div>
        `;
        box.classList.remove('hidden');
    }

    // ---------- PUREREF FLOATING REFERENCE PIN ----------
    function openPureRefPin() {
        pureRefImages = [];
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (sc && sc.image) pureRefImages.push({ src: sc.image, label: sc.heading || 'Scène active' });
        (appState.moodboard || []).forEach((m, i) => {
            if (m && m.image) pureRefImages.push({ src: m.image, label: m.title || `Moodboard #${i + 1}` });
        });
        (appState.characters || []).forEach(c => {
            if (c && c.image) pureRefImages.push({ src: c.image, label: c.name });
        });
        if (pureRefImages.length === 0) {
            showToast("Ajoutez d'abord une image à la scène, au Moodboard ou un avatar pour utiliser l'épingle PureRef !");
            return;
        }
        pureRefIndex = 0;
        pureRefZoom = 1;
        renderPureRefImage();
        document.getElementById('pureRefFloat').classList.remove('hidden');
    }

    function closePureRefPin() {
        const el = document.getElementById('pureRefFloat');
        if (el) el.classList.add('hidden');
    }

    function cyclePureRefImage(delta) {
        if (pureRefImages.length === 0) return;
        pureRefIndex = (pureRefIndex + delta + pureRefImages.length) % pureRefImages.length;
        pureRefZoom = 1;
        renderPureRefImage();
    }

    function zoomPureRef(delta) {
        pureRefZoom = Math.max(0.6, Math.min(2.5, pureRefZoom + delta));
        const img = document.getElementById('pureRefImg');
        if (img) img.style.transform = `scale(${pureRefZoom})`;
    }

    function renderPureRefImage() {
        const item = pureRefImages[pureRefIndex];
        if (!item) return;
        const img = document.getElementById('pureRefImg');
        const cap = document.getElementById('pureRefCaption');
        if (img) { img.src = item.src; img.style.transform = `scale(${pureRefZoom})`; }
        if (cap) cap.textContent = `${pureRefIndex + 1}/${pureRefImages.length} • ${item.label}`;
    }

    // Make PureRef window draggable
    (function initPureRefDrag() {
        const win = document.getElementById('pureRefFloat');
        const handle = document.getElementById('pureRefDragHandle');
        if (!win || !handle) return;
        let dragging = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;
        handle.addEventListener('mousedown', (e) => {
            if (e.target.tagName === 'BUTTON') return;
            dragging = true;
            const r = win.getBoundingClientRect();
            origLeft = r.left; origTop = r.top;
            startX = e.clientX; startY = e.clientY;
            win.style.right = 'auto'; win.style.bottom = 'auto';
            win.style.left = origLeft + 'px'; win.style.top = origTop + 'px';
        });
        window.addEventListener('mousemove', (e) => {
            if (!dragging) return;
            win.style.left = Math.max(4, Math.min(window.innerWidth - 120, origLeft + (e.clientX - startX))) + 'px';
            win.style.top = Math.max(4, Math.min(window.innerHeight - 60, origTop + (e.clientY - startY))) + 'px';
        });
        window.addEventListener('mouseup', () => { dragging = false; });
    })();

    // Close char peek on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const pk = document.getElementById('wsCharPeekCard');
            if (pk && !pk.classList.contains('hidden')) pk.classList.add('hidden');
            wsCloseAcMenu();
            hideFwSelectionBar();
        }
    });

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
