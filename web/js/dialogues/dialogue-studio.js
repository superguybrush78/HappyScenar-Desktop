// HappyScenar — dialogues/dialogue-studio.js : Studio dialogue ergonomique (saisie rapide, voix, audio, Gemini) + score qualité voix V143 (ex-05 §4)
    // =========================================================================
    // V48 : STUDIO DIALOGUE ERGONOMIQUE (SAISIE RAPIDE, VOIX, AUDIO & GEMINI)
    // =========================================================================
    const dlgState = {
        sceneId: null,
        lines: [],
        activeSpeaker: '',
        blindMode: false,
        isSpeaking: false,
        speakIdx: -1
    };

    const DLG_MODE_LABELS = {
        normal: '',
        vo: 'V.O.',
        hc: 'H.C.',
        whisper: 'chuchoté',
        stage: ''
    };

    function getDialogueQuickStats(raw) {
        const lines = parseDialogueText(raw);
        if (lines.length === 0) return '0 réplique';
        const words = lines.reduce((acc, l) => acc + (l.text ? l.text.trim().split(/\s+/).filter(Boolean).length : 0), 0);
        const sec = Math.max(2, Math.round((words / 140) * 60 + lines.length * 0.8));
        return `${lines.length} répl. • ~${sec}s`;
    }

    function quickInsertSpeakerInScene(sceneId, speakerName, isVO) {
        const ta = document.getElementById(`sceneDlg_${sceneId}`);
        if (!ta) return;
        const prefix = isVO ? `VOIX OFF : « ` : `${speakerName.toUpperCase()} : « `;
        const suffix = ` »`;
        const val = ta.value;
        const sep = val.trim().length > 0 && !val.endsWith('\n') ? '\n' : '';
        const insertStart = val.length + sep.length + prefix.length;
        ta.value = val + sep + prefix + suffix;
        ta.focus();
        ta.setSelectionRange(insertStart, insertStart);
        updateScene(sceneId, 'dialogue', ta.value);
        const st = document.getElementById(`dlgStat_${sceneId}`);
        if (st) st.textContent = getDialogueQuickStats(ta.value);
    }

    function parseDialogueText(raw) {
        const text = (raw || '').trim();
        if (!text) return [];
        const rawLines = text.split(/\n+/).map(l => l.trim()).filter(Boolean);
        return rawLines.map(line => {
            if (line.startsWith('[') && line.endsWith(']')) {
                return { speaker: '', mode: 'stage', dir: '', text: line.slice(1, -1).trim() };
            }
            const m = line.match(/^([^:]{1,60}):\s*(.*)$/);
            if (!m) {
                return { speaker: '', mode: 'stage', dir: '', text: line };
            }
            let head = m[1].trim();
            let body = m[2].trim();
            if ((body.startsWith('«') && body.endsWith('»')) || (body.startsWith('"') && body.endsWith('"'))) {
                body = body.slice(1, -1).trim();
            }

            let mode = 'normal';
            let dir = '';
            const voMatch = head.match(/^VOIX[\s-]?OFF\s*\(([^)]+)\)/i);
            if (voMatch) {
                mode = 'vo';
                const parts = voMatch[1].split(',').map(t => t.trim()).filter(Boolean);
                head = parts.shift() || 'NARRATEUR';
                dir = parts.join(', ');
            } else if (/^VOIX[\s-]?OFF$/i.test(head)) {
                mode = 'vo';
                head = 'NARRATEUR';
            } else {
                const paren = head.match(/^([^(]+)\(([^)]+)\)\s*$/);
                if (paren) {
                    head = paren[1].trim();
                    // « NOM (V.O., hésite) » : plusieurs étiquettes séparées par des virgules (mode + intention)
                    const dirs = [];
                    paren[2].split(',').map(t => t.trim()).filter(Boolean).forEach(tag => {
                        if (/^V\.?\s?O\.?$/i.test(tag) || /^VOIX[\s-]?OFF$/i.test(tag)) mode = 'vo';
                        else if (/^H\.?\s?C\.?$/i.test(tag) || /^HORS[\s-]?CHAMP$/i.test(tag)) mode = 'hc';
                        else if (/^chuchot\S*$/i.test(tag)) mode = 'whisper';
                        else dirs.push(tag);
                    });
                    dir = dirs.join(', ');
                }
            }
            // Match known character name case if present
            const matchedChar = findCharacterBySpeakerName(head);
            const speaker = matchedChar ? matchedChar.name : head;
            return { speaker, mode, dir, text: body };
        });
    }

    function serializeDialogueLines(lines) {
        return (lines || []).map(l => {
            // une réplique = une seule ligne (un retour à la ligne la transformerait en didascalie à la relecture)
            const cleanText = (l.text || '').replace(/\s*[\r\n]+\s*/g, ' ').trim();
            if (!cleanText) return '';
            if (l.mode === 'stage') return `[${cleanText}]`;
            const spk = (l.speaker || 'PERSONNAGE').trim().toUpperCase();
            const tags = [];
            if (l.mode === 'vo') tags.push('V.O.');
            else if (l.mode === 'hc') tags.push('H.C.');
            else if (l.mode === 'whisper') tags.push('chuchoté');
            const dirClean = (l.dir || '').replace(/\s*[\r\n]+\s*/g, ' ').replace(/[()]/g, '').trim();
            if (dirClean) tags.push(dirClean);
            const head = tags.length > 0 ? `${spk} (${tags.join(', ')})` : spk;
            return `${head} : « ${cleanText} »`;
        }).filter(Boolean).join('\n');
    }

    function getDialogueStudioCharacters(scene) {
        const ids = (scene && scene.characterIds) ? scene.characterIds : [];
        const inScene = ids.map(id => appState.characters.find(c => c.id === id)).filter(Boolean);
        const others = (appState.characters || []).filter(c => !ids.includes(c.id));
        return [...inScene, ...others];
    }

    function openDialogueStudio(sceneId = null) {
        const stepScenes = appState.scenes[appState.currentStepId] || [];
        let targetScene = sceneId ? stepScenes.find(s => s.id === sceneId) : (stepScenes[stepScenes.length - 1] || null);
        if (!targetScene) {
            addScene();
            const updated = appState.scenes[appState.currentStepId] || [];
            targetScene = updated[updated.length - 1];
        }
        dlgState.sceneId = targetScene.id;
        dlgState.lines = parseDialogueText(targetScene.dialogue || '');
        dlgState.blindMode = false;
        stopDialogueSpeech();

        const chars = getDialogueStudioCharacters(targetScene);
        dlgState.activeSpeaker = chars.length > 0 ? chars[0].name : 'Protagoniste';
        if (dlgState.lines.length > 0 && chars.length > 1) {
            const lastSpk = dlgState.lines[dlgState.lines.length - 1].speaker;
            const nextC = chars.find(c => normName(c.name) !== (lastSpk || '').toLowerCase());
            if (nextC) dlgState.activeSpeaker = nextC.name;
        }

        document.getElementById('dlgSceneSubtitle').textContent =
            `Scène : ${targetScene.heading || 'Sans titre'} • Tapez + Entrée (Alt+1..9 change de personnage)`;
        document.getElementById('dlgBlindBtn').textContent = '👁️ Test sans noms';
        document.getElementById('dialogueStudioModal').classList.remove('hidden');

        renderDialogueStudio();
        setTimeout(() => {
            const inp = document.getElementById('dlgNewInput');
            if (inp) inp.focus();
        }, 60);
    }

    function closeDialogueStudio() {
        stopDialogueSpeech();
        document.getElementById('dialogueStudioModal').classList.add('hidden');
        renderScenes();
    }

    function syncDialogueLinesToScene() {
        const stepScenes = appState.scenes[appState.currentStepId] || [];
        const scene = stepScenes.find(s => s.id === dlgState.sceneId);
        if (!scene) return;
        scene.dialogue = serializeDialogueLines(dlgState.lines);
        saveData();
        const ta = document.getElementById(`sceneDlg_${scene.id}`);
        if (ta) ta.value = scene.dialogue;
        const st = document.getElementById(`dlgStat_${scene.id}`);
        if (st) st.textContent = getDialogueQuickStats(scene.dialogue);
    }

    function renderDialogueStudio() {
        const stepScenes = appState.scenes[appState.currentStepId] || [];
        const scene = stepScenes.find(s => s.id === dlgState.sceneId);
        const chars = getDialogueStudioCharacters(scene);

        // 1. Fil de répliques
        const feed = document.getElementById('dlgLinesFeed');
        feed.classList.toggle('dlg-blind-mode', dlgState.blindMode);

        if (dlgState.lines.length === 0) {
            feed.innerHTML = `<div style="text-align:center; color:var(--text-muted); padding:34px 16px; font-size:0.86rem; line-height:1.5;">
                💬 Aucune réplique pour l'instant.<br>
                Sélectionnez un personnage ci-dessous, écrivez sa première phrase et appuyez sur <strong>Entrée</strong>.
            </div>`;
        } else {
            feed.innerHTML = dlgState.lines.map((line, idx) => {
                const isStage = line.mode === 'stage';
                const charObj = findCharacterBySpeakerName(line.speaker);
                const avatarHtml = (!isStage && charObj && safeImageSrc(charObj.image))
                    ? `<img src="${safeImageAttr(charObj.image)}" class="avatar-xs dlg-line-avatar">`
                    : '';
                const words = (line.text || '').trim().split(/\s+/).filter(Boolean).length;
                const tunnelWarn = (!isStage && words > 35)
                    ? `<span class="dlg-warn-badge" title="Réplique longue : envisagez de la couper en deux ou de passer par une action">⚠️ Tunnel (${words} mots)</span>`
                    : '';

                const speakerOptions = chars.map(c =>
                    `<option value="${escapeHtml(c.name)}" ${normName(c.name) === (line.speaker || '').toLowerCase() ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
                ).join('') + (!charObj && line.speaker ? `<option value="${escapeHtml(line.speaker)}" selected>${escapeHtml(line.speaker)}</option>` : '');

                return `
                <div class="dlg-line-card ${isStage ? 'is-stage' : ''} ${dlgState.speakIdx === idx ? 'speaking' : ''}" id="dlgCard_${idx}">
                    <div class="dlg-line-top">
                        <div class="dlg-speaker-meta">
                            ${avatarHtml}
                            ${isStage
                                ? `<span style="font-size:0.76rem; color:var(--text-muted); font-weight:700;">🎬 Didascalie / Silence</span>
                                   <select class="dlg-mode-select" onchange="updateDlgLine(${idx}, 'mode', this.value)">
                                       <option value="stage" selected>Didascalie</option>
                                       <option value="normal">↩️ Dialogue</option>
                                       <option value="vo">↩️ V.O.</option>
                                       <option value="hc">↩️ H.C.</option>
                                       <option value="whisper">↩️ Chuchoté</option>
                                   </select>`
                                : `<select class="dlg-speaker-select" onchange="updateDlgLine(${idx}, 'speaker', this.value)">${speakerOptions}</select>
                                   <select class="dlg-mode-select" onchange="updateDlgLine(${idx}, 'mode', this.value)">
                                       <option value="normal" ${line.mode === 'normal' ? 'selected' : ''}>Dialogue</option>
                                       <option value="vo" ${line.mode === 'vo' ? 'selected' : ''}>V.O.</option>
                                       <option value="hc" ${line.mode === 'hc' ? 'selected' : ''}>H.C.</option>
                                       <option value="whisper" ${line.mode === 'whisper' ? 'selected' : ''}>Chuchoté</option>
                                       <option value="stage">Didascalie</option>
                                   </select>
                                   <input type="text" class="dlg-dir-input" placeholder="(intention)" value="${escapeHtml(line.dir || '')}" onchange="updateDlgLine(${idx}, 'dir', this.value)">`
                            }
                            ${tunnelWarn}
                        </div>
                        <div class="dlg-line-actions">
                            <button type="button" class="btn-mini" onclick="speakSingleDlgLine(${idx})" title="Écouter cette réplique">🔊</button>
                            <button type="button" class="btn-mini" onclick="moveDlgLine(${idx}, -1)" title="Monter" ${idx === 0 ? 'disabled' : ''}>↑</button>
                            <button type="button" class="btn-mini" onclick="moveDlgLine(${idx}, 1)" title="Descendre" ${idx === dlgState.lines.length - 1 ? 'disabled' : ''}>↓</button>
                            <button type="button" class="btn-mini" style="color:var(--danger);" onclick="deleteDlgLine(${idx})" title="Supprimer">✕</button>
                        </div>
                    </div>
                    <textarea class="dlg-line-text" rows="1" oninput="updateDlgLine(${idx}, 'text', this.value, true)">${escapeHtml(line.text || '')}</textarea>
                </div>`;
            }).join('');
        }

        // 2. Barre de sélection rapide des personnages
        const spkBar = document.getElementById('dlgSpeakerBar');
        spkBar.innerHTML = chars.map((c, i) => {
            const active = normName(c.name) === (dlgState.activeSpeaker || '').toLowerCase();
            const av = safeImageSrc(c.image) ? `<img src="${safeImageAttr(c.image)}" class="avatar-xs">` : '';
            const shortcut = i < 9 ? `<span style="opacity:0.6; font-size:0.68rem;">[${i + 1}]</span>` : '';
            return `<button type="button" class="dlg-spk-pill ${active ? 'active' : ''}" onclick="selectDlgComposerSpeaker(${jsArg(c.name)})">${av} ${escapeHtml(c.name)} ${shortcut}</button>`;
        }).join('') + `<button type="button" class="dlg-spk-pill" style="border-style:dashed;" onclick="insertQuickSilenceLine()" title="Insérer un temps mort ou une action entre deux répliques">+ ⏸️ Silence</button>`;

        // 3. Fiche Voix & Sous-texte du personnage actif
        renderDialogueVoiceSidebar(scene, chars);
        renderDialogueStatsSidebar();
    }

    function selectDlgComposerSpeaker(name) {
        dlgState.activeSpeaker = name;
        const modeSel = document.getElementById('dlgNewMode');
        if (modeSel && modeSel.value === 'stage') modeSel.value = 'normal';
        renderDialogueStudio();
        const inp = document.getElementById('dlgNewInput');
        if (inp) inp.focus();
    }

    function setDlgQuickIntent(intent) {
        const el = document.getElementById('dlgNewDir');
        if (el) el.value = intent;
        const inp = document.getElementById('dlgNewInput');
        if (inp) inp.focus();
    }

    function handleDlgComposerKeydown(e) {
        if (e.altKey && e.key >= '1' && e.key <= '9') {
            e.preventDefault();
            const stepScenes = appState.scenes[appState.currentStepId] || [];
            const scene = stepScenes.find(s => s.id === dlgState.sceneId);
            const chars = getDialogueStudioCharacters(scene);
            const idx = parseInt(e.key, 10) - 1;
            if (chars[idx]) selectDlgComposerSpeaker(chars[idx].name);
            return;
        }
        if (e.key === 'Enter' && !e.shiftKey) {
            if (e.isComposing || e.keyCode === 229) return;   // validation d'un mot par clavier IME / prédictif
            e.preventDefault();
            addDialogueLineFromComposer();
        }
    }

    function addDialogueLineFromComposer() {
        const inp = document.getElementById('dlgNewInput');
        const dirEl = document.getElementById('dlgNewDir');
        const modeEl = document.getElementById('dlgNewMode');
        const text = (inp.value || '').trim();
        if (!text) return;

        const mode = modeEl ? modeEl.value : 'normal';
        dlgState.lines.push({
            speaker: mode === 'stage' ? '' : (dlgState.activeSpeaker || 'Protagoniste'),
            mode,
            dir: mode === 'stage' ? '' : (dirEl ? dirEl.value.trim() : ''),
            text
        });

        inp.value = '';
        if (dirEl) dirEl.value = '';
        if (modeEl && modeEl.value !== 'vo') modeEl.value = 'normal';

        // Alternance automatique A <-> B
        const autoAlt = document.getElementById('dlgAutoAlternate');
        if (autoAlt && autoAlt.checked && mode !== 'stage') {
            const stepScenes = appState.scenes[appState.currentStepId] || [];
            const scene = stepScenes.find(s => s.id === dlgState.sceneId);
            const chars = getDialogueStudioCharacters(scene);
            const pool = (scene && scene.characterIds && scene.characterIds.length >= 2)
                ? chars.slice(0, scene.characterIds.length)
                : chars.slice(0, 2);
            if (pool.length >= 2) {
                const curIdx = pool.findIndex(c => normName(c.name) === (dlgState.activeSpeaker || '').toLowerCase());
                dlgState.activeSpeaker = pool[(curIdx + 1) % pool.length].name;
            }
        }

        syncDialogueLinesToScene();
        renderDialogueStudio();
        const feed = document.getElementById('dlgLinesFeed');
        if (feed) feed.scrollTop = feed.scrollHeight;
        inp.focus();
    }

    function insertQuickSilenceLine() {
        dlgState.lines.push({ speaker: '', mode: 'stage', dir: '', text: 'Un silence lourd s\'installe.' });
        syncDialogueLinesToScene();
        renderDialogueStudio();
        const feed = document.getElementById('dlgLinesFeed');
        if (feed) feed.scrollTop = feed.scrollHeight;
    }

    function updateDlgLine(idx, field, val, silentRender = false) {
        if (!dlgState.lines[idx]) return;
        dlgState.lines[idx][field] = val;
        if (field === 'mode' && val !== 'stage' && !dlgState.lines[idx].speaker) {
            const stepScenes = appState.scenes[appState.currentStepId] || [];
            const scene = stepScenes.find(s => s.id === dlgState.sceneId);
            const chars = getDialogueStudioCharacters(scene);
            dlgState.lines[idx].speaker = dlgState.activeSpeaker || (chars[0] ? chars[0].name : 'Protagoniste');
        }
        syncDialogueLinesToScene();
        if (!silentRender) renderDialogueStudio();
        else renderDialogueStatsSidebar();
    }

    function moveDlgLine(idx, dir) {
        const target = idx + dir;
        if (target < 0 || target >= dlgState.lines.length) return;
        const tmp = dlgState.lines[idx];
        dlgState.lines[idx] = dlgState.lines[target];
        dlgState.lines[target] = tmp;
        syncDialogueLinesToScene();
        renderDialogueStudio();
    }

    function deleteDlgLine(idx) {
        dlgState.lines.splice(idx, 1);
        syncDialogueLinesToScene();
        renderDialogueStudio();
    }

    function toggleDialogueBlindMode() {
        dlgState.blindMode = !dlgState.blindMode;
        document.getElementById('dlgBlindBtn').textContent = dlgState.blindMode ? '👁️ Afficher noms' : '👁️ Test sans noms';
        document.getElementById('dlgLinesFeed').classList.toggle('dlg-blind-mode', dlgState.blindMode);
    }

    function renderDialogueVoiceSidebar(scene, chars) {
        const box = document.getElementById('dlgVoiceProfileBox');
        const startersBox = document.getElementById('dlgStartersBox');
        const c = chars.find(ch => normName(ch.name) === (dlgState.activeSpeaker || '').toLowerCase()) || chars[0];

        if (!c) {
            box.innerHTML = `<div class="dlg-voice-card">Ajoutez un personnage dans l'Atelier Personnages pour afficher sa voix et son sous-texte ici.</div>`;
            startersBox.innerHTML = '';
            return;
        }

        const voice = (c.charStudioConfig && c.charStudioConfig.csVoice) ? c.charStudioConfig.csVoice : 'Voix à définir dans la fiche';
        const av = safeImageSrc(c.image) ? `<img src="${safeImageAttr(c.image)}" class="avatar-sm">` : '';

        box.innerHTML = `
            <div class="dlg-voice-card">
                <div style="display:flex; align-items:center; gap:9px; margin-bottom:6px;">
                    ${av}
                    <div>
                        <div style="font-weight:700; color:var(--accent); font-size:0.88rem;">${escapeHtml(c.name)}</div>
                        <div style="font-size:0.72rem; color:var(--text-muted);">${escapeHtml(c.archetype)} • ${escapeHtml(voice)}</div>
                    </div>
                </div>
                ${scene && scene.conflict ? `<div class="dlg-voice-row"><strong>⚡ Enjeu scène :</strong> ${escapeHtml(scene.conflict)}</div>` : ''}
                ${c.want ? `<div class="dlg-voice-row"><strong>🎯 Veut :</strong> ${escapeHtml(c.want)}</div>` : ''}
                ${c.defenseMechanism ? `<div class="dlg-voice-row"><strong>🛡️ Défense :</strong> ${escapeHtml(c.defenseMechanism)}</div>` : ''}
                ${c.secret ? `<div class="dlg-voice-row"><strong>🗝️ Cache :</strong> ${escapeHtml(c.secret)}</div>` : ''}
                ${c.lie ? `<div class="dlg-voice-row"><strong>💭 Mensonge :</strong> ${escapeHtml(c.lie)}</div>` : ''}
                ${buildDialogueTTSControlsHTML(c)}
            </div>`;

        const startersByArch = {
            "Héros": [
                "Esquiver l'émotion : « Je n'ai pas le temps pour ça maintenant... »",
                "Aveu à demi-mot : « Tu crois vraiment que j'avais le choix ? »",
                "Doute intérieur : « Si je fais ça, il n'y aura plus de retour en arrière. »"
            ],
            "Ombre": [
                "Justification morale : « Quelqu'un devait bien faire ce que tu refuses de voir. »",
                "Miroir sombre : « Regarde-toi : nous voulons exactement la même chose. »",
                "Pression froide : « Tu sais très bien comment cette histoire se termine. »"
            ],
            "Mentor": [
                "Question miroir : « Et qu'est-ce qui te fait vraiment peur dans tout ça ? »",
                "Transmission brève : « Je ne peux pas le faire à ta place. »",
                "Rappel de vérité : « Ce que tu cherches n'est pas devant toi. »"
            ],
            "Allié": [
                "Soutien lucide : « Tu n'es pas obligé de porter ça tout seul. »",
                "Friction amicale : « Arrête de te mentir, je te connais trop bien. »",
                "Ancrage concret : « Dis-moi juste ce qu'on fait maintenant. »"
            ],
            "Métamorphe": [
                "Ambiguïté : « Ne me pose pas une question dont tu ne veux pas la réponse. »",
                "Détournement : « C'est drôle que tu penses encore me connaître. »",
                "Demi-vérité : « Je suis de ton côté... tant que nos intérêts coïncident. »"
            ],
            "Fripon": [
                "Dégonfler la tension : « Rassure-moi, c'est ça ton plan génial ? »",
                "Vérité par l'humour : « On va tous y passer, autant en rire maintenant. »",
                "Provocation : « Continue comme ça, tu vas presque devenir sérieux. »"
            ]
        };
        const list = startersByArch[c.archetype] || [
            "Contre-question : « Pourquoi tu me demandes ça maintenant ? »",
            "Esquive courte : « Ce n'est pas aussi simple que tu le crois. »",
            "Silence pesant : « Laisse tomber... oublie ce que j'ai dit. »"
        ];

        startersBox.innerHTML = list.map(item => {
            const m = item.match(/«\s*([^»]+)\s*»/);
            const quote = m ? m[1] : item;
            return `<button type="button" class="dlg-starter-btn" onclick="insertDlgStarter(${jsArg(quote)})">${escapeHtml(item)}</button>`;
        }).join('');
    }

    function insertDlgStarter(quote) {
        const inp = document.getElementById('dlgNewInput');
        if (!inp) return;
        inp.value = quote;
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
    }

    function renderDialogueStatsSidebar() {
        const box = document.getElementById('dlgStatsDetailBox');
        if (!box) return;
        const lines = dlgState.lines.filter(l => l.mode !== 'stage');
        if (lines.length === 0) {
            box.innerHTML = `<div style="font-size:0.76rem; color:var(--text-muted);">Ajoutez des répliques pour mesurer la durée et l'équilibre de parole.</div>`;
            return;
        }
        const counts = {};
        let totalWords = 0;
        lines.forEach(l => {
            const w = (l.text || '').trim().split(/\s+/).filter(Boolean).length;
            totalWords += w;
            const k = l.speaker || 'Inconnu';
            counts[k] = (counts[k] || 0) + w;
        });
        const estSec = Math.max(2, Math.round((totalWords / 140) * 60 + lines.length * 0.8));

        const rows = Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .map(([name, w]) => {
                const pct = totalWords > 0 ? Math.round((w / totalWords) * 100) : 0;
                return `<div class="dlg-share-row">
                    <div style="display:flex; justify-content:space-between;"><span>${escapeHtml(name)}</span><span>${pct}% (${w} mots)</span></div>
                    <div class="dlg-share-track"><div class="dlg-share-fill" style="width:${pct}%;"></div></div>
                </div>`;
            }).join('');

        box.innerHTML = `
            <div style="font-size:0.78rem; color:var(--text-main); margin-bottom:4px;">
                <strong>${lines.length}</strong> répliques • <strong>${totalWords}</strong> mots • <strong>~${estSec} s</strong>
            </div>
            ${rows}`;
    }

    function syncDialogueDurationToScene() {
        const lines = dlgState.lines.filter(l => l.mode !== 'stage');
        const totalWords = lines.reduce((acc, l) => acc + (l.text || '').trim().split(/\s+/).filter(Boolean).length, 0);
        const estSec = Math.max(5, Math.round((totalWords / 140) * 60 + lines.length * 1.2));
        const stepScenes = appState.scenes[appState.currentStepId] || [];
        const scene = stepScenes.find(s => s.id === dlgState.sceneId);
        if (!scene) return;
        scene.durationSec = estSec;
        saveData();
        showToast(`⏱️ Durée de la scène réglée sur ${estSec}s !`);
    }

