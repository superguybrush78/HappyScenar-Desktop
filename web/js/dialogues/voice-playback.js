// HappyScenar — dialogues/voice-playback.js : moteur de lecture vocal Chrome natif (V53) (ex-05 §5)
    // ==================== MOTEUR DE LECTURE CHROME NATIF (V53) ====================
    // File FIFO synchrone dans le geste utilisateur :
    // - Chrome enchaîne nativement toutes les répliques sans setTimeout entre elles (pas de perte de geste utilisateur)
    // - Pas de watchdog sur onstart qui coupait les voix OS silencieusement
    // - Toutes les SpeechSynthesisUtterance restent référencées dans hjUtterancePool (anti-GC Chrome)
    // - Surveillance douce par polling pour réinitialiser le bouton ⏹️ -> 🔊 à la fin
    let hjSpeechRunId = 0;
    let hjUtterancePool = [];
    let hjSpeechTimer = null;
    let hjSpeechMonitor = null;
    let hjKeepAlive = null;
    let hjStartWatchdog = null;
    let hjLineSafetyTimer = null;
    let hjWorkingVoice = null;
    const hjBrokenVoices = new Set();
    var hjSpeech = { kind: null, sceneId: null };   // kind : 'table' | 'line' | 'scene' | 'test' | 'animatic' | null

    function ttsAvailable() { return 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'; }
    function ttsBusy() { const syn = window.speechSynthesis; return !!(syn && (syn.speaking || syn.pending)); }

    function cleanTextForSpeech(t) {
        return String(t == null ? '' : t)
            .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, ' ')
            .replace(/\[[^\]]*\]/g, ' ')
            .replace(/[*_#`~^|<>]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function splitForTTS(text, maxLen = 135) {
        if (!text) return [];
        const sentences = text.match(/[^.!?…;:]+[.!?…;:]*["»”)]*\s*/g) || [text];
        const pieces = [];
        sentences.forEach(sn => {
            if (sn.length <= maxLen) { pieces.push(sn); return; }
            (sn.match(/[^,]+,?\s*/g) || [sn]).forEach(part => {
                if (part.length <= maxLen) { pieces.push(part); return; }
                let acc = '';
                part.split(/\s+/).forEach(w => {
                    if (acc && (acc + ' ' + w).length > maxLen) { pieces.push(acc + ' '); acc = w; }
                    else acc = acc ? acc + ' ' + w : w;
                });
                if (acc) pieces.push(acc);
            });
        });
        const chunks = [];
        let cur = '';
        pieces.forEach(p => {
            if (cur && (cur + p).length > maxLen) { chunks.push(cur.trim()); cur = ''; }
            cur += p;
        });
        if (cur.trim()) chunks.push(cur.trim());
        return chunks.filter(Boolean);
    }

    function refreshSpeechUI() {
        const tableOn = hjSpeech.kind === 'table';
        const btn = document.getElementById('dlgSpeakBtn');
        if (btn) btn.textContent = tableOn ? '⏹️ Arrêter lecture' : '🔊 Lecture de table';
        document.querySelectorAll('.dlg-line-card.speaking').forEach(el => el.classList.remove('speaking'));
        if (hjSpeech.kind && dlgState.speakIdx >= 0) {
            const card = document.getElementById(`dlgCard_${dlgState.speakIdx}`);
            if (card) card.classList.add('speaking');
        }
        document.querySelectorAll('[data-scene-speak]').forEach(b => {
            const on = hjSpeech.kind === 'scene' && String(hjSpeech.sceneId) === b.dataset.sceneSpeak;
            b.textContent = on ? '⏹️' : '🔊';
            b.title = on ? 'Arrêter la lecture' : 'Écouter le dialogue à voix haute';
        });
    }

    function stopDialogueSpeech(skipCancel = false) {
        hjSpeechRunId++;
        if (hjSpeechTimer) { clearTimeout(hjSpeechTimer); hjSpeechTimer = null; }
        if (hjSpeechMonitor) { clearInterval(hjSpeechMonitor); hjSpeechMonitor = null; }
        if (hjKeepAlive) { clearInterval(hjKeepAlive); hjKeepAlive = null; }
        if (hjStartWatchdog) { clearTimeout(hjStartWatchdog); hjStartWatchdog = null; }
        if (hjLineSafetyTimer) { clearTimeout(hjLineSafetyTimer); hjLineSafetyTimer = null; }
        hjUtterancePool = [];
        hjSpeech = { kind: null, sceneId: null };
        if ('speechSynthesis' in window) {
            if (!skipCancel) {
                try { window.speechSynthesis.cancel(); } catch (e) {}
            }
            try { if (window.speechSynthesis.paused) window.speechSynthesis.resume(); } catch (e) {}
        }
        dlgState.isSpeaking = false;
        dlgState.speakIdx = -1;
        refreshSpeechUI();
    }

    function startSpeech(kind, sceneId, fn) {
        const wasBusy = ttsBusy();
        stopDialogueSpeech(!wasBusy);
        const runId = hjSpeechRunId;
        hjSpeech = { kind, sceneId };
        dlgState.isSpeaking = (kind === 'table');
        refreshSpeechUI();
        if (wasBusy) {
            hjSpeechTimer = setTimeout(() => { if (runId === hjSpeechRunId) fn(runId); }, 110);
        } else {
            fn(runId);
        }
    }

    // Empile toutes les répliques d'un coup dans la file native de Chrome (dans le même clic utilisateur)
    function enqueueDialogueQueue(lines, runId, hooks) {
        hooks = hooks || {};
        const items = [];
        (lines || []).forEach((line, idx) => {
            if (!line || !line.text) return;
            if (hooks.skipStage && line.mode === 'stage') {
                // V143 : Les didascalies de silence créent une vraie pause dramatique dans le rythme
                if (/(silence|pause|temps|soupir|respire)/i.test(line.text)) {
                    items.push({ isPauseBeat: true, pauseMs: 650, speaker: '', mode: 'stage', line, lineIdx: idx, isFirstChunk: true });
                }
                return;
            }
            const cleaned = cleanTextForSpeech(line.text);
            const chunks = splitForTTS(cleaned);
            const dir = line.dir || line.direction || '';
            chunks.forEach((chunk, cIdx) => {
                items.push({ chunk, speaker: line.speaker, mode: line.mode, direction: dir, line, lineIdx: idx, isFirstChunk: cIdx === 0 });
            });
        });

        if (items.length === 0) {
            if (hooks.onFinish) hooks.onFinish();
            return;
        }

        const syn = window.speechSynthesis;
        try { if (syn.paused) syn.resume(); } catch (e) {}

        let finished = false;
        const finishOnce = () => {
            if (finished || runId !== hjSpeechRunId) return;
            finished = true;
            if (hjStartWatchdog) { clearTimeout(hjStartWatchdog); hjStartWatchdog = null; }
            if (hjLineSafetyTimer) { clearTimeout(hjLineSafetyTimer); hjLineSafetyTimer = null; }
            if (hjKeepAlive) { clearInterval(hjKeepAlive); hjKeepAlive = null; }
            if (hooks.onFinish) hooks.onFinish();
        };

        const clearLineTimers = () => {
            if (hjStartWatchdog) { clearTimeout(hjStartWatchdog); hjStartWatchdog = null; }
            if (hjLineSafetyTimer) { clearTimeout(hjLineSafetyTimer); hjLineSafetyTimer = null; }
            if (hjKeepAlive) { clearInterval(hjKeepAlive); hjKeepAlive = null; }
        };

        const speakItem = (pos, isFallbackRetry = false, failedVoiceURI = '') => {
            if (finished || runId !== hjSpeechRunId) return;
            clearLineTimers();

            if (pos >= items.length) {
                finishOnce();
                return;
            }

            const item = items[pos];
            if (item.isPauseBeat) {
                if (hooks.onLine) hooks.onLine(item.line, item.lineIdx);
                hjSpeechTimer = setTimeout(() => speakItem(pos + 1, false), item.pauseMs || 600);
                return;
            }
            const u = buildConfiguredUtterance(item.chunk, item.speaker, item.mode, item.direction || '');

            const initialVoiceURI = u.voice ? u.voice.voiceURI : '';
            // En cas d'échec de la voix attribuée à ce personnage, bascule automatique sur une voix fiable
            // tout en conservant la hauteur (pitch) et le débit (rate) propres au personnage
            if (isFallbackRetry) {
                // Voix qui vient d'échouer : on ne la reprend jamais. L'attribution automatique l'écarte déjà (hjBrokenVoices) ;
                // à défaut on prend la voix fiable, et en dernier recours la voix système (null).
                const failed = failedVoiceURI || initialVoiceURI;
                const safeV = (u.voice && u.voice.voiceURI !== failed) ? u.voice : getReliableDefaultFrenchVoice();
                u.voice = (safeV && safeV.voiceURI !== failed) ? safeV : null;
                u.lang = (u.voice && u.voice.lang) ? u.voice.lang : 'fr-FR';
            }

            const attemptedVoiceURI = u.voice ? u.voice.voiceURI : '';
            let started = false;
            let startedAt = 0;
            let settled = false;

            // Surligner la réplique dès qu'on la lance
            if (item.isFirstChunk && hooks.onLine) hooks.onLine(item.line, item.lineIdx);

            const advanceToNext = (delayMs = 90) => {
                if (settled || runId !== hjSpeechRunId) return;
                settled = true;
                clearLineTimers();
                if (pos + 1 >= items.length) {
                    finishOnce();
                } else {
                    hjSpeechTimer = setTimeout(() => speakItem(pos + 1, false), delayMs);
                }
            };

            const retryWithFallback = () => {
                if (settled || runId !== hjSpeechRunId) return;
                settled = true;
                clearLineTimers();
                if (attemptedVoiceURI) hjBrokenVoices.add(attemptedVoiceURI);
                try { syn.cancel(); } catch (e) {}
                if (!isFallbackRetry) {
                    hjSpeechTimer = setTimeout(() => speakItem(pos, true, attemptedVoiceURI), 140);
                } else {
                    hjSpeechTimer = setTimeout(() => speakItem(pos + 1, false), 140);
                }
            };

            u.onstart = () => {
                if (settled || runId !== hjSpeechRunId) return;
                started = true;
                startedAt = Date.now();
                if (hjStartWatchdog) { clearTimeout(hjStartWatchdog); hjStartWatchdog = null; }
                if (item.isFirstChunk && hooks.onLine) hooks.onLine(item.line, item.lineIdx);

                // Heartbeat Chrome pour les voix Cloud (évite le gel au-delà de 15s)
                if (u.voice && !u.voice.localService) {
                    hjKeepAlive = setInterval(() => {
                        if (runId !== hjSpeechRunId) return;
                        if (syn.speaking && !syn.paused) {
                            try { syn.pause(); syn.resume(); } catch (e) {}
                        }
                    }, 10000);
                }

                // Filet de sécurité par réplique : si onend n'est jamais envoyé par le moteur OS
                const estMs = Math.max(4500, (item.chunk.length / (6 * Math.max(0.5, u.rate || 1))) * 1000 + 6000);
                hjLineSafetyTimer = setTimeout(() => {
                    if (!settled && runId === hjSpeechRunId) {
                        try { syn.cancel(); } catch (e) {}
                        advanceToNext(100);
                    }
                }, estMs);
            };

            u.onend = () => {
                if (runId !== hjSpeechRunId) return;
                const elapsed = startedAt ? (Date.now() - startedAt) : 0;
                // Bug Chrome/Windows : une voix défaillante déclenche parfois onstart + onend en < 250ms sans aucun son
                if (!isFallbackRetry && item.chunk.length > 12 && elapsed < 250) {
                    retryWithFallback();
                    return;
                }
                if (u.voice && elapsed >= 250) hjWorkingVoice = u.voice;
                const nextPause = computeNaturalSpeechPauseMs(item, items[pos + 1]);
                advanceToNext(nextPause);
            };

            u.onerror = (ev) => {
                if (runId !== hjSpeechRunId) return;
                const err = ev && ev.error;
                if (err === 'canceled' || err === 'interrupted') return;
                if (err === 'not-allowed') {
                    stopDialogueSpeech(true);
                    showToast("🔇 Le navigateur a bloqué le son : cliquez de nouveau sur 🔊.", 5000);
                    return;
                }
                retryWithFallback();
            };

            // Conserver la référence en mémoire (anti-GC Chrome)
            hjUtterancePool = [u];

            // Si cette voix ne démarre pas à temps (bug classique de changement de voix OS/Chrome),
            // on relance la même réplique avec la voix de secours. Les voix Cloud ont une latence réseau
            // normale de plusieurs secondes : on leur laisse 6 s avant de les déclarer défaillantes.
            const startTimeoutMs = (u.voice && !u.voice.localService) ? 6000 : 2200;
            hjStartWatchdog = setTimeout(() => {
                if (!started && !settled && runId === hjSpeechRunId) {
                    retryWithFallback();
                }
            }, startTimeoutMs);

            try {
                if (syn.paused) syn.resume();
                syn.speak(u);
            } catch (e) {
                retryWithFallback();
            }
        };

        speakItem(0, false);
    }

    function speakUtteranceChain(chunks, speaker, mode, runId, onAllDone) {
        const fakeLines = (chunks || []).map(ch => ({ text: ch, speaker, mode }));
        enqueueDialogueQueue(fakeLines, runId, { onFinish: onAllDone });
    }

    function speakSingleDlgLine(idx) {
        if (!ttsAvailable()) { showToast("⚠️ Synthèse vocale non disponible sur ce navigateur."); return; }
        const line = dlgState.lines[idx];
        if (!line || !String(line.text || '').trim()) return;
        if (hjSpeech.kind === 'line' && dlgState.speakIdx === idx) { stopDialogueSpeech(); return; }
        const toRead = line.mode === 'stage' ? Object.assign({}, line, { mode: 'vo', speaker: '' }) : line;
        startSpeech('line', null, runId => {
            dlgState.speakIdx = idx;
            refreshSpeechUI();
            enqueueDialogueQueue([toRead], runId, { onFinish: () => { if (runId === hjSpeechRunId) stopDialogueSpeech(true); } });
        });
    }

    function toggleSpeakDialogueStudio() {
        if (!ttsAvailable()) { showToast("⚠️ Synthèse vocale non disponible sur ce navigateur."); return; }
        if (hjSpeech.kind === 'table') { stopDialogueSpeech(); return; }
        if (!dlgState.lines.some(l => l.mode !== 'stage' && String(l.text || '').trim())) { showToast("Aucune réplique à lire."); return; }
        startSpeech('table', null, runId => {
            enqueueDialogueQueue(dlgState.lines, runId, {
                skipStage: true,
                onLine: (line, idx) => {
                    dlgState.speakIdx = idx;
                    refreshSpeechUI();
                    const card = document.getElementById(`dlgCard_${idx}`);
                    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                },
                onFinish: () => { if (runId === hjSpeechRunId) stopDialogueSpeech(true); }
            });
        });
    }

    function speakSceneDialogue(sceneId) {
        if (!ttsAvailable()) { showToast("⚠️ Synthèse vocale non disponible sur ce navigateur."); return; }
        if (hjSpeech.kind === 'scene' && hjSpeech.sceneId === sceneId) { stopDialogueSpeech(); return; }
        const stepScenes = appState.scenes[appState.currentStepId] || [];
        const scene = stepScenes.find(s => s.id === sceneId);
        if (!scene || !scene.dialogue) return;
        const lines = parseDialogueText(scene.dialogue).filter(l => l.mode !== 'stage' && String(l.text || '').trim());
        if (lines.length === 0) { showToast("Aucune réplique à lire dans cette scène."); return; }
        startSpeech('scene', sceneId, runId => {
            showToast(`🔊 Lecture de la scène (${lines.length} répliques)...`);
            enqueueDialogueQueue(lines, runId, { onFinish: () => { if (runId === hjSpeechRunId) stopDialogueSpeech(true); } });
        });
    }

    // --- PEAUFINAGE IA GEMINI (SOUS-TEXTE / ORAL / TENSION) ---
    async function rewriteDialogueWithGemini(goal) {
        if (dlgState.lines.length === 0) { showToast("Écrivez au moins une réplique d'abord."); return; }
        if (!getGeminiKey()) {
            showToast("⚙️ Ajoutez une clé API Gemini dans « ⚙️ IA Vision » pour utiliser le peaufinage IA.");
            return;
        }
        const stepScenes = appState.scenes[appState.currentStepId] || [];
        const scene = stepScenes.find(s => s.id === dlgState.sceneId);
        const chars = getDialogueStudioCharacters(scene).slice(0, 4);
        const profiles = chars.map(c => `- ${c.name} (${c.archetype}) : veut=${c.want || '?'}, cache=${c.secret || '?'}, défense=${c.defenseMechanism || '?'}`).join('\n');
        const goalDesc = {
            subtext: "Injecte davantage de sous-texte : les personnages ne disent pas frontalement ce qu'ils ressentent mais le laissent deviner.",
            oral: "Rends les répliques plus courtes, plus orales, naturelles et percutantes (zéro phrase écrite ou explicative).",
            tension: "Augmente la tension dramatique et le conflit sous-jacent entre les personnages."
        }[goal] || "Améliore le naturel cinématographique.";

        showToast("✨ Réécriture Gemini en cours...");
        try {
            const prompt = `Tu es un dialoguiste de cinéma. Réécris ce dialogue en français.\nObjectif : ${goalDesc}\nScène : ${scene ? scene.heading : ''} — Enjeu : ${scene ? scene.conflict : ''}\nPersonnages :\n${profiles}\n\nDialogue actuel :\n${serializeDialogueLines(dlgState.lines)}\n\nRéponds uniquement en JSON valide sous forme de tableau d'objets : [{"speaker":"Nom","mode":"normal|vo|hc|whisper|stage","dir":"courte didascalie optionnelle","text":"réplique"}]`;
            const res = await fetch(geminiEndpoint(), {
                method: "POST",
                headers: geminiHeaders(),
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { responseMimeType: "application/json" }
                })
            });
            if (!res.ok) throw new Error("HTTP " + res.status);
            const data = await res.json();
            const parsed = JSON.parse(data.candidates[0].content.parts[0].text);
            if (Array.isArray(parsed) && parsed.length > 0) {
                dlgState.lines = parsed.map(x => ({
                    speaker: x.speaker || '',
                    mode: ['normal', 'vo', 'hc', 'whisper', 'stage'].includes(x.mode) ? x.mode : 'normal',
                    dir: x.dir || '',
                    text: x.text || ''
                }));
                syncDialogueLinesToScene();
                renderDialogueStudio();
                showToast("✨ Dialogue peaufiné par Gemini !");
            }
        } catch (err) {
            console.error(err);
            showToast("⚠️ Erreur lors du peaufinage Gemini.");
        }
    }


