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

    // --- LECTURE DE TABLE AUDIO & CASTING VOCAL DISTINCT (V49) ---
    let ttsVoicesCache = [];

    function refreshTTSVoices() {
        if (!('speechSynthesis' in window)) return [];
        const list = window.speechSynthesis.getVoices() || [];
        if (list.length > 0) ttsVoicesCache = list;
        return ttsVoicesCache;
    }

    if ('speechSynthesis' in window) {
        refreshTTSVoices();
        const onVoicesChanged = () => {
            refreshTTSVoices();
            const m = document.getElementById('dialogueStudioModal');
            const editingVoice = document.activeElement && document.activeElement.closest && document.activeElement.closest('.dlg-tts-box');
            if (m && !m.classList.contains('hidden') && !editingVoice && !(window.hjSpeech && hjSpeech.kind)) renderDialogueStudio();
        };
        if (window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
        else window.speechSynthesis.onvoiceschanged = onVoicesChanged;
        // Chrome / Android : la liste peut rester vide un moment après le chargement
        setTimeout(refreshTTSVoices, 600);
        setTimeout(refreshTTSVoices, 2000);
        // Ne pas laisser une lecture « fantôme » continuer après un rechargement ou une fermeture d'onglet
        window.addEventListener('pagehide', () => { try { window.speechSynthesis.cancel(); } catch (e) {} });
    }

    const TTS_FEMALE_HINTS = /(hortense|julie|denise|vivienne|eloise|brigitte|celeste|coralie|sylvie|am[eé]lie|audrey|aur[eé]lie|virginie|c[eé]line|l[eé]a|chlo[eé]|marie|claire|alice|anna|jacqueline|yvette|ariane|caroline|charline|lucie|manon|margaux|female|femme|woman)/i;
    const TTS_MALE_HINTS = /(paul|henri|alain|claude|j[eé]r[oô]me|maurice|r[eé]mi|thomas|daniel|nicolas|antoine|jean|thierry|fabrice|mathieu|guillaume|pierre|g[eé]rard|lo[iï]c|bruno|julien|lucas|male|homme|\bman\b)/i;
    const TTS_NOVELTY_HINTS = /(albert|bad news|bahh|bells|boing|bubbles|cellos|eddy|flo|grandma|grandpa|jacques|jester|organ|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)/i;

    // V143 : Score de qualité naturelle des voix FR (privilégie Premium/Enhanced/Natural/Neural/Siri/Google)
    function scoreFrenchVoiceQuality(v) {
        if (!v) return -999;
        const name = String(v.name || '');
        const uri = String(v.voiceURI || '');
        const lang = String(v.lang || '');
        if (TTS_NOVELTY_HINTS.test(name)) return -200;
        let score = 0;
        if (/(premium|neural|natural|online\s*\(natural\)|siri)/i.test(name) || /(premium|neural|natural|siri)/i.test(uri)) score += 125;
        else if (/(enhanced|am[eé]lior[eé]e|studio|wavenet|\bhd\b)/i.test(name) || /(enhanced|premium)/i.test(uri)) score += 95;
        else if (/google\s+fran[cç]ais|google\s+french/i.test(name)) score += 75;
        if (/(audrey|thomas|am[eé]lie|aur[eé]lie|marie|daniel|denise|henri|vivienne|r[eé]mi|eloise|brigitte|celeste|coralie|alain|sylvie|hortense|paul|julie)/i.test(name)) score += 45;
        if (/^fr[-_]fr$/i.test(lang)) score += 24;
        else if (/^fr/i.test(lang)) score += 10;
        if (v.localService) score += 16;
        if (/compact/i.test(name) || /compact/i.test(uri)) score -= 18;
        if (v.default) score += 4;
        return score;
    }

    function isHighQualityFrenchVoice(v) {
        return scoreFrenchVoiceQuality(v) >= 95;
    }

    function getFrenchTTSVoices() {
        const all = refreshTTSVoices();
        const fr = all.filter(v => (v.lang || '').toLowerCase().startsWith('fr'));
        const seen = new Set();
        const unique = fr.filter(v => {
            const k = v.voiceURI || v.name;
            if (seen.has(k)) return false;
            seen.add(k);
            return true;
        });
        return unique.sort((a, b) => scoreFrenchVoiceQuality(b) - scoreFrenchVoiceQuality(a));
    }

    // Réservoir d'attribution automatique : exclut les voix fantaisie/défaillantes et privilégie les voix HD/naturelles
    function getAutoVoicePool() {
        const all = getFrenchTTSVoices().filter(v =>
            !TTS_NOVELTY_HINTS.test(v.name || '') &&
            !(typeof hjBrokenVoices !== 'undefined' && hjBrokenVoices.has(v.voiceURI))
        );
        const hq = all.filter(v => scoreFrenchVoiceQuality(v) >= 75);
        if (hq.length >= 2) return hq;
        const local = all.filter(v => v.localService);
        const base = local.length >= 2 ? local : (all.length > 0 ? all : local);
        const frFR = base.filter(v => /^fr[-_]fr$/i.test(v.lang || ''));
        return frFR.length >= 2 ? frFR : base;
    }

    // Sélectionne la voix FR la plus naturelle et fiable du navigateur (exclut toujours les voix fantaisie/Eloquence)
    function getReliableDefaultFrenchVoice() {
        const isNov = v => !v || TTS_NOVELTY_HINTS.test(v.name || '');
        const isBroken = v => (typeof hjBrokenVoices !== 'undefined' && hjBrokenVoices.has(v.voiceURI));
        if (typeof hjWorkingVoice !== 'undefined' && hjWorkingVoice && !isNov(hjWorkingVoice) && !isBroken(hjWorkingVoice)) {
            return hjWorkingVoice;
        }
        const pool = getAutoVoicePool().filter(v => !isNov(v) && !isBroken(v));
        if (pool.length > 0) return pool[0];
        // Si toutes les voix naturelles ont été marquées en échec (ex. navigateur sans audio), on repart sur les voix naturelles plutôt que Grandma/Eddy
        const naturalFr = getFrenchTTSVoices().filter(v => !isNov(v));
        if (naturalFr.length > 0) return naturalFr[0];
        const allFr = getFrenchTTSVoices().filter(v => !isBroken(v));
        return allFr[0] || null;
    }

    function inferCharacterGenderForTTS(charObj, speakerName = '') {
        if (charObj) {
            const g = charObj.charStudioConfig && charObj.charStudioConfig.csGender;
            if (g === 'woman') return 'female';
            if (g === 'man') return 'male';
        }
        const txt = `${speakerName || ''} ${charObj ? (charObj.name || '') : ''} ${charObj ? (charObj.appearance || '') : ''} ${charObj ? (charObj.voice || '') : ''}`.toLowerCase();
        if (/\b(femme|fille|jeune femme|elle|h[eé]ro[ïi]ne|m[eè]re|s[oœ]ur|reine|princesse|clara|samantha|catherine|amy|claire|elena|chihiro|hermione|trinity|marion|effie|aline|sophie|marie|anna|lisa|l[eé]a|chlo[eé]|emma|camille|julie|sarah|in[eè]s|zo[eé]|manon|alice|lucie|eva|nina|maya|[eé]lise|jeanne|margaux|mathilde|pauline|laura|am[eé]lie|audrey|julia|sofia|nora|lara|sarah)\b/i.test(txt)) return 'female';
        if (/\b(homme|gar[cç]on|monsieur|il|p[eè]re|fr[eè]re|roi|prince|theodore|th[eé]odore|luke|neo|indiana|frodon|gandalf|morpheus|vador|scar|joker|han|sam|jack|marc|marcus|lucas|hugo|l[eé]o|thomas|paul|louis|arthur|jules|adam|nathan|alex|david|julien|max|kael|victor|antoine|gabriel|rapha[eë]l|nicolas|pierre|romain|henri|eric|[eé]ric|bruno|olivier)\b/i.test(txt)) return 'male';
        return 'unknown';
    }

    // V143 : Calibrage naturel selon le profil vocal de la Bible (char.voice) et l'archétype
    function inferVoiceProfileAdjustments(charObj) {
        if (!charObj) return { pitchDelta: 0, rateDelta: 0 };
        const desc = String(charObj.voice || '').toLowerCase();
        const arch = String(charObj.archetype || '').toLowerCase();
        let pitchDelta = 0, rateDelta = 0;
        if (/(grave|profond|rocailleu|autoritaire|ferme|pos[eé]e|basse)/.test(desc)) { pitchDelta -= 0.06; rateDelta -= 0.04; }
        if (/(douce|h[eé]sitante|timide|fragile|calme|lente|apais)/.test(desc)) { pitchDelta += 0.03; rateDelta -= 0.06; }
        if (/(chaleureu|ironi|malic|vive|rapide|[eé]nerg|dynamique|nerveu)/.test(desc)) { pitchDelta += 0.03; rateDelta += 0.05; }
        if (/(feutr[eé]|myst[eé]rieu|sombre|inqui[eé]t|froide|s[eè]che)/.test(desc)) { pitchDelta -= 0.05; rateDelta -= 0.06; }
        if (/(aigu|jeune|enthousiaste|espi[eè]gle)/.test(desc)) { pitchDelta += 0.07; rateDelta += 0.04; }
        if (!desc) {
            if (arch.includes('mentor')) { pitchDelta -= 0.05; rateDelta -= 0.04; }
            else if (arch.includes('ombre') || arch.includes('gardien')) { pitchDelta -= 0.06; rateDelta -= 0.03; }
            else if (arch.includes('trickster') || arch.includes('farceur')) { pitchDelta += 0.04; rateDelta += 0.05; }
        }
        return { pitchDelta, rateDelta };
    }

    function getAutoAssignedVoice(charObj, speakerIdx, speakerName = '') {
        const allFrVoices = getFrenchTTSVoices();
        if (allFrVoices.length === 0) {
            const all = refreshTTSVoices();
            return all.length > 0 ? all[speakerIdx % all.length] : null;
        }
        const frVoices = getAutoVoicePool();
        const gender = inferCharacterGenderForTTS(charObj, speakerName);
        const femaleVoices = frVoices.filter(v => TTS_FEMALE_HINTS.test(v.name));
        const maleVoices = frVoices.filter(v => TTS_MALE_HINTS.test(v.name) && !TTS_FEMALE_HINTS.test(v.name));

        const chars = appState.characters || [];
        let sameGenderRank = 0;
        for (let i = 0; i < speakerIdx && i < chars.length; i++) {
            if (inferCharacterGenderForTTS(chars[i]) === gender) sameGenderRank++;
        }

        if (gender === 'female' && femaleVoices.length > 0) {
            return femaleVoices[sameGenderRank % femaleVoices.length];
        }
        if (gender === 'male' && maleVoices.length > 0) {
            return maleVoices[sameGenderRank % maleVoices.length];
        }
        // Si genre inconnu, alterner harmonieusement dans le pool trié par qualité
        return frVoices[speakerIdx % frVoices.length];
    }

    function getVoiceParamsForSpeaker(speakerName) {
        const normName = String(speakerName || '').trim().toLowerCase();
        // Voix dédiée Narrateur / Voix-Off générique
        if (normName === '__narrator__' || normName === 'narrateur' || normName === 'voix off' || normName === 'voix-off') {
            const narVoice = getReliableDefaultFrenchVoice();
            return { voice: narVoice, pitch: 0.95, rate: 0.95 };
        }

        const chars = appState.characters || [];
        const charObj = findCharacterBySpeakerName(speakerName);
        const idx = charObj ? chars.indexOf(charObj) : -1;
        const safeIdx = idx >= 0 ? idx : Math.abs((speakerName || 'x').split('').reduce((a, ch) => a + ch.charCodeAt(0), 0)) % 6;

        const allVoices = refreshTTSVoices();
        const frVoices = getAutoVoicePool();

        const useSafeSingleVoice = (typeof animaticSingleVoiceMode === 'undefined') ? false : !!animaticSingleVoiceMode;

        // 1. Voix choisie manuellement, sinon sélection automatique Multi-voix HD ou Voix fiable
        let chosenVoice = null;
        const hasManualVoice = !!(charObj && charObj.ttsVoice && charObj.ttsVoice.voiceURI);
        if (hasManualVoice) {
            chosenVoice = allVoices.find(v => v.voiceURI === charObj.ttsVoice.voiceURI) || null;
        }
        if (!chosenVoice) {
            chosenVoice = useSafeSingleVoice ? getReliableDefaultFrenchVoice() : getAutoAssignedVoice(charObj, safeIdx, speakerName);
        }

        if (chosenVoice && typeof hjBrokenVoices !== 'undefined' && hjBrokenVoices.has(chosenVoice.voiceURI)) {
            chosenVoice = getReliableDefaultFrenchVoice();
        }

        // 2. Hauteur & débit : plages humaines naturelles + profil char.voice de la Bible
        const gender = inferCharacterGenderForTTS(charObj, speakerName);
        const profAdj = inferVoiceProfileAdjustments(charObj);
        let defaultPitch = 1.0;
        let defaultRate = 1.0;

        if (useSafeSingleVoice || frVoices.length <= 1) {
            // Plages différenciées mais naturelles (évite l'effet robotique/Schtroumpf)
            const femalePitches = [1.14, 1.20, 1.08, 1.17];
            const malePitches = [0.96, 0.87, 0.92, 0.84, 1.01, 0.89];
            const mixPitches = [1.02, 0.90, 1.12, 0.86, 1.07, 0.94];
            defaultPitch = gender === 'female' ? femalePitches[safeIdx % femalePitches.length]
                : (gender === 'male' ? malePitches[safeIdx % malePitches.length] : mixPitches[safeIdx % mixPitches.length]);
            const rates = [0.98, 0.93, 1.03, 0.91, 1.05, 0.96];
            defaultRate = rates[safeIdx % rates.length];
        } else {
            // Multi-voix HD : nuances subtiles pour préserver le grain naturel de la voix
            const pitches = [1.0, 1.04, 0.95, 1.06, 0.98, 0.93];
            const rates = [0.99, 1.03, 0.95, 1.01, 1.04, 0.97];
            defaultPitch = pitches[safeIdx % pitches.length];
            defaultRate = rates[safeIdx % rates.length];
        }

        defaultPitch = Math.max(0.75, Math.min(1.28, defaultPitch + profAdj.pitchDelta));
        defaultRate = Math.max(0.82, Math.min(1.18, defaultRate + profAdj.rateDelta));

        const custom = (charObj && charObj.ttsVoice) ? charObj.ttsVoice : {};
        const pitchVal = typeof custom.pitch === 'number' ? custom.pitch
            : (charObj && typeof charObj.ttsPitch === 'number' ? charObj.ttsPitch : defaultPitch);
        const rateVal = typeof custom.rate === 'number' ? custom.rate
            : (charObj && typeof charObj.ttsRate === 'number' ? charObj.ttsRate : defaultRate);
        return {
            voice: chosenVoice,
            pitch: pitchVal,
            rate: rateVal
        };
    }

    function buildDialogueTTSControlsHTML(charObj) {
        if (!charObj) return '';
        const frVoices = getFrenchTTSVoices();
        const allVoices = refreshTTSVoices();
        const params = getVoiceParamsForSpeaker(charObj.name);
        const curURI = (charObj.ttsVoice && charObj.ttsVoice.voiceURI) ? charObj.ttsVoice.voiceURI : (params.voice ? params.voice.voiceURI : '');

        const voiceOptions = (frVoices.length > 0 ? frVoices : allVoices).map(v => {
            const tag = v.localService ? 'Local' : 'Cloud';
            const sel = v.voiceURI === curURI ? 'selected' : '';
            return `<option value="${escapeHtml(v.voiceURI)}" ${sel}>${escapeHtml(v.name)} (${escapeHtml(v.lang)} • ${tag})</option>`;
        }).join('');

        const onlyCloud = frVoices.length > 0 && frVoices.every(v => !v.localService);
        const poolSize = getAutoVoicePool().length;
        const safeModeOn = (typeof animaticSingleVoiceMode === 'undefined') ? true : !!animaticSingleVoiceMode;
        const hint = safeModeOn
            ? `<div style="font-size:0.69rem; color:#67e8f9; line-height:1.3;">✅ <strong>Sélection auto fiable active</strong> : tous les personnages utilisent la voix FR la plus sûre avec une <strong>Hauteur</strong> (grave/aigu) et un <strong>Débit</strong> propres pour garantir la lecture de 100 % des répliques. Vous pouvez aussi forcer une voix précise ci-dessous.</div>`
            : (poolSize <= 1
                ? `<div style="font-size:0.69rem; color:#fbbf24; line-height:1.3;">ℹ️ ${poolSize} voix FR locale disponible : ajustez la <strong>Hauteur</strong> (Grave/Aigu).${onlyCloud ? ' Cette voix « Cloud » peut ignorer la hauteur.' : ''}</div>`
                : `<div style="font-size:0.69rem; color:#67e8f9;">🎙️ Mode Multi-voix OS actif (${poolSize} voix FR filtrées, secours auto activé).</div>`);

        return `
            <div class="dlg-tts-box">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span style="font-size:0.74rem; font-weight:700; color:#67e8f9;">🎙️ Casting vocal (${escapeHtml(charObj.name)})</span>
                    <button type="button" class="btn-mini" onclick="testCharacterTTSVoice(${charObj.id})" title="Écouter un extrait avec cette voix">▶️ Tester</button>
                </div>
                <select onchange="updateCharacterTTSConfig(${charObj.id}, 'voiceURI', this.value)">
                    <option value="">Auto (${params.voice ? escapeHtml(params.voice.name) : 'Défaut'})</option>
                    ${voiceOptions}
                </select>
                <div class="dlg-tts-slider-row">
                    <span>Hauteur</span>
                    <input type="range" min="0.5" max="1.6" step="0.05" value="${params.pitch.toFixed(2)}" oninput="updateCharacterTTSConfig(${charObj.id}, 'pitch', parseFloat(this.value)); this.nextElementSibling.textContent=parseFloat(this.value).toFixed(2);">
                    <span>${params.pitch.toFixed(2)}</span>
                </div>
                <div class="dlg-tts-slider-row">
                    <span>Débit</span>
                    <input type="range" min="0.75" max="1.35" step="0.05" value="${params.rate.toFixed(2)}" oninput="updateCharacterTTSConfig(${charObj.id}, 'rate', parseFloat(this.value)); this.nextElementSibling.textContent=parseFloat(this.value).toFixed(2);">
                    <span>${params.rate.toFixed(2)}</span>
                </div>
                ${hint}
            </div>`;
    }

    function updateCharacterTTSConfig(charId, field, value) {
        const c = (appState.characters || []).find(ch => ch.id === charId);
        if (!c) return;
        if (!c.ttsVoice) c.ttsVoice = {};
        c.ttsVoice[field] = value;
        saveData();
    }

    function testCharacterTTSVoice(charId) {
        if (!ttsAvailable()) { showToast("⚠️ Synthèse vocale non disponible."); return; }
        const c = (appState.characters || []).find(ch => ch.id === charId);
        if (!c) return;
        const sample = `Bonjour, je suis ${c.name || 'ce personnage'}. Voici le timbre de ma voix pour la lecture de table.`;
        startSpeech('test', null, runId => {
            speakUtteranceChain([sample], c.name, 'normal', runId, () => { if (runId === hjSpeechRunId) stopDialogueSpeech(); });
        });
    }

    function buildConfiguredUtterance(text, speakerName, mode = 'normal', direction = '') {
        const u = new SpeechSynthesisUtterance(text);
        const p = getVoiceParamsForSpeaker(mode === 'narrator' ? '__narrator__' : speakerName);
        if (p.voice) {
            u.voice = p.voice;
            u.lang = p.voice.lang || 'fr-FR';
        } else {
            u.lang = 'fr-FR';
        }

        const rateScale = (typeof animaticVoiceRateScale === 'number' && animaticVoiceRateScale > 0.5) ? animaticVoiceRateScale : 1.0;
        const prosodyOn = (typeof animaticVoiceProsody === 'undefined') ? true : !!animaticVoiceProsody;

        let pitch = p.pitch;
        let rate = p.rate * rateScale;
        let volume = 1.0;

        if (mode === 'narrator') {
            rate = Math.max(0.75, 0.94 * rateScale);
            pitch = 0.95;
            volume = 0.86;
        } else if (mode === 'whisper') {
            rate *= 0.86;
            pitch -= 0.03;
            volume = 0.65;
        } else if (mode === 'vo') {
            rate *= 0.93;
            pitch -= 0.02;
            volume = 0.94;
        } else if (mode === 'hc') {
            volume = 0.78;
        }

        // V143 : Prosodie & nuances d'interprétation (didascalies + ponctuation)
        if (prosodyOn && mode !== 'narrator') {
            const dir = String(direction || '').toLowerCase();
            if (/(chuchot|murmur|voix basse|tout bas|secret)/.test(dir)) {
                rate *= 0.86; pitch -= 0.03; volume = Math.min(volume, 0.65);
            } else if (/(cri|hurl|col[eè]re|furieu|nerveu|paniqu|urgent|press[eé]|exalt)/.test(dir)) {
                rate *= 1.11; pitch += 0.05; volume = 1.0;
            } else if (/(trist|las|bris[eé]|h[eé]sit|[eé]mu|lent|douc|tendr|fatigu|d[eé]sol|pleur)/.test(dir)) {
                rate *= 0.86; pitch -= 0.05; volume = Math.min(volume, 0.88);
            } else if (/(ironi|sarcast|amus|rieur|souri|moqu)/.test(dir)) {
                rate *= 1.04; pitch += 0.04;
            } else if (/(froid|sec|autoritaire|menaç|grave|solennel)/.test(dir)) {
                rate *= 0.92; pitch -= 0.06;
            }

            const trimmed = String(text || '').trim();
            if (trimmed.endsWith('?')) pitch += 0.04;
            else if (trimmed.endsWith('!')) { rate *= 1.04; pitch += 0.03; }
            else if (/(…|\.\.\.)\s*$/.test(trimmed)) rate *= 0.92;
        }

        u.pitch = Math.max(0.55, Math.min(1.65, pitch));
        u.rate = Math.max(0.65, Math.min(1.55, rate));
        u.volume = Math.max(0.25, Math.min(1.0, volume));
        return u;
    }

    function computeNaturalSpeechPauseMs(curItem, nextItem) {
        if (!curItem || !nextItem) return 90;
        if (nextItem.isPauseBeat) return 60;
        const txt = String(curItem.chunk || '').trim();
        // Changement de personnage : respiration naturelle de répartie
        if (curItem.speaker !== nextItem.speaker || curItem.mode !== nextItem.mode) {
            if (curItem.mode === 'narrator') return 360;
            return 280;
        }
        // Même personnage : rythme selon ponctuation
        if (/(…|\.\.\.)\s*$/.test(txt)) return 360;
        if (/[!?]\s*["»”)]*$/.test(txt)) return 210;
        if (/\.\s*["»”)]*$/.test(txt)) return 165;
        return 75;
    }

