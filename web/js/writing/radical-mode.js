// HappyScenar — writing/radical-mode.js : mode écriture radical, éditeur texte + métatags + synchro bidirectionnelle (ex-07 §1)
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
